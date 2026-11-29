import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { getWallets } from '@wallet-standard/app'
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  type ConfirmedSignatureInfo,
} from '@solana/web3.js'
import { devnetUsdcMint, solanaConnection } from './solana'

type Wallet = ReturnType<ReturnType<typeof getWallets>['get']>[number]
type WalletAccount = Wallet['accounts'][number]

const SESSION_KEY = 'skulplug_solana_wallet_v2'
const CACHE_KEY = 'skulplug_wallet_cache_v2'

interface PersistedWalletSession {
  walletName: string
  address: string
  connectedAt: string
}

interface CachedWalletSnapshot {
  address: string
  solBalance: number | null
  usdcBalance: number | null
  lastUpdated: string
  recentBlockhash?: string
  blockhashUpdatedAt?: string
}

export interface DetectedWallet {
  name: string
  icon: string
  wallet: Wallet
}

export interface TxResult {
  ok: boolean
  message: string
  signature?: string
}

export interface SignedOfflineTxResult {
  ok: boolean
  message: string
  payload?: string // skulplug-relay:<base64>
  base64?: string
  from?: string
  to?: string
  amountSol?: number
}

export interface DecodedRelayTx {
  base64: string
  rawBytes: Uint8Array
  from: string
  to: string
  amountSol: number
  recentBlockhash: string
  hasSignature: boolean
}

export interface WalletContextValue {
  address: string
  walletName: string
  connected: boolean
  connecting: boolean
  refreshing: boolean
  solBalance: number | null
  usdcBalance: number | null
  lastUpdated: string | null
  cachedBlockhash: string | null
  signatures: ConfirmedSignatureInfo[]
  detectedWallets: DetectedWallet[]
  error: string
  clearError: () => void
  connectWallet: (walletName?: string) => Promise<boolean>
  disconnect: () => Promise<void>
  refreshBalance: (overrideAddress?: string) => Promise<void>
  requestDevnetAirdrop: (solAmount?: number) => Promise<TxResult>
  sendDevnetTransaction: (transaction: Transaction) => Promise<TxResult>
  sendDevnetSol: (recipientAddress: string, solAmount: number) => Promise<TxResult>
  signSolTxForRelay: (recipientAddress: string, solAmount: number) => Promise<SignedOfflineTxResult>
  inspectRelayPayload: (raw: string) => DecodedRelayTx | null
  broadcastRelayPayload: (raw: string) => Promise<TxResult>
}

function readPersistedSession(): PersistedWalletSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PersistedWalletSession
    if (!parsed?.address || !parsed?.walletName) return null
    new PublicKey(parsed.address)
    return parsed
  } catch {
    return null
  }
}

function savePersistedSession(session: PersistedWalletSession | null) {
  try {
    if (!session) localStorage.removeItem(SESSION_KEY)
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // Ignore
  }
}

function readCachedSnapshot(address: string): CachedWalletSnapshot | null {
  if (!address) return null
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedWalletSnapshot
    return parsed.address === address ? parsed : null
  } catch {
    return null
  }
}

function writeCachedSnapshot(snapshot: CachedWalletSnapshot | null) {
  try {
    if (!snapshot) localStorage.removeItem(CACHE_KEY)
    else localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot))
  } catch {
    // Ignore
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64.trim())
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
function encodeBase58(bytes: Uint8Array): string {
  const digits = [0]
  for (let i = 0; i < bytes.length; i++) {
    let carry = bytes[i]
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] << 8
      digits[j] = carry % 58
      carry = (carry / 58) | 0
    }
    while (carry > 0) {
      digits.push(carry % 58)
      carry = (carry / 58) | 0
    }
  }
  let leadingZeros = ''
  for (let i = 0; i < bytes.length && bytes[i] === 0; i++) leadingZeros += '1'
  return (
    leadingZeros +
    digits
      .reverse()
      .map((d) => BASE58_ALPHABET[d])
      .join('')
  )
}

function isSolanaStandardWallet(w: Wallet): boolean {
  return w.chains.some((c) => c.startsWith('solana:')) && 'standard:connect' in w.features
}

function listSolanaWallets(): DetectedWallet[] {
  try {
    const seen = new Set<string>()
    const result: DetectedWallet[] = []
    for (const w of getWallets().get()) {
      if (!isSolanaStandardWallet(w) || seen.has(w.name)) continue
      seen.add(w.name)
      result.push({ name: w.name, icon: w.icon, wallet: w })
    }
    return result
  } catch {
    return []
  }
}

async function disconnectStandardWallet(wallet: Wallet | null): Promise<void> {
  if (wallet && 'standard:disconnect' in wallet.features) {
    const disconnectFeature = wallet.features['standard:disconnect'] as {
      disconnect(): Promise<void>
    }
    await disconnectFeature.disconnect().catch(() => undefined)
  }
}

const WalletContext = createContext<WalletContextValue | null>(null)

export function WalletProvider({ children }: { children: ReactNode }) {
  const initialSession = useMemo(() => readPersistedSession(), [])
  const initialCache = useMemo(
    () => (initialSession ? readCachedSnapshot(initialSession.address) : null),
    [initialSession],
  )

  const [address, setAddress] = useState<string>(initialSession?.address ?? '')
  const [walletName, setWalletName] = useState<string>(initialSession?.walletName ?? '')
  const [connecting, setConnecting] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [solBalance, setSolBalance] = useState<number | null>(initialCache?.solBalance ?? null)
  const [usdcBalance, setUsdcBalance] = useState<number | null>(initialCache?.usdcBalance ?? null)
  const [lastUpdated, setLastUpdated] = useState<string | null>(initialCache?.lastUpdated ?? null)
  const [cachedBlockhash, setCachedBlockhash] = useState<string | null>(
    initialCache?.recentBlockhash ?? null,
  )
  const [signatures, setSignatures] = useState<ConfirmedSignatureInfo[]>([])
  const [detectedWallets, setDetectedWallets] = useState<DetectedWallet[]>(() => listSolanaWallets())
  const [error, setError] = useState('')

  const activeWalletRef = useRef<Wallet | null>(null)
  const activeAccountRef = useRef<WalletAccount | null>(null)
  const silentReconnectTriedRef = useRef<string>('')

  const refreshBalance = useCallback(
    async (overrideAddress?: string) => {
      const target = overrideAddress ?? address
      if (!target || !navigator.onLine) return
      setRefreshing(true)
      try {
        const pubkey = new PublicKey(target)
        const [lamports, txs, tokenAccounts, blockhashInfo] = await Promise.all([
          solanaConnection.getBalance(pubkey),
          solanaConnection.getSignaturesForAddress(pubkey, { limit: 12 }),
          solanaConnection
            .getParsedTokenAccountsByOwner(pubkey, { mint: new PublicKey(devnetUsdcMint) })
            .catch(() => null),
          solanaConnection.getLatestBlockhash('confirmed').catch(() => null),
        ])

        const sol = lamports / LAMPORTS_PER_SOL
        const usdc =
          tokenAccounts && tokenAccounts.value.length > 0
            ? tokenAccounts.value.reduce((acc, item) => {
                const parsed = item.account.data.parsed as {
                  info?: { tokenAmount?: { uiAmount?: number | null } }
                }
                return acc + (parsed?.info?.tokenAmount?.uiAmount ?? 0)
              }, 0)
            : 0

        const updatedIso = new Date().toISOString()
        setSolBalance(sol)
        setUsdcBalance(usdc)
        setSignatures(txs)
        setLastUpdated(updatedIso)
        if (blockhashInfo?.blockhash) setCachedBlockhash(blockhashInfo.blockhash)

        writeCachedSnapshot({
          address: target,
          solBalance: sol,
          usdcBalance: usdc,
          lastUpdated: updatedIso,
          recentBlockhash: blockhashInfo?.blockhash ?? cachedBlockhash ?? undefined,
          blockhashUpdatedAt: updatedIso,
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to reach Solana Devnet RPC.')
      } finally {
        setRefreshing(false)
      }
    },
    [address, cachedBlockhash],
  )

  // Listen to Wallet Standard registry changes (extensions register async after page load)
  useEffect(() => {
    const sync = () => setDetectedWallets(listSolanaWallets())
    sync()
    const registry = getWallets()
    const offReg = registry.on('register', sync)
    const offUnreg = registry.on('unregister', sync)
    return () => {
      offReg()
      offUnreg()
    }
  }, [])

  // Fetch live Devnet balances on mount / address change / reconnect online
  useEffect(() => {
    if (!address) return
    const timer = window.setTimeout(() => {
      void refreshBalance(address)
    }, 0)
    const onOnline = () => void refreshBalance(address)
    window.addEventListener('online', onOnline)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('online', onOnline)
    }
  }, [address, refreshBalance])

  // Persist & auto-reattach Wallet Standard session on page refresh
  useEffect(() => {
    if (!walletName || !address) return
    const found = detectedWallets.find((w) => w.name === walletName)
    if (!found) return

    activeWalletRef.current = found.wallet
    const existingAccount =
      found.wallet.accounts.find((a) => a.address === address) ?? found.wallet.accounts[0]

    if (existingAccount) {
      activeAccountRef.current = existingAccount
    } else if (silentReconnectTriedRef.current !== found.name) {
      silentReconnectTriedRef.current = found.name
      const connectFeature = found.wallet.features['standard:connect'] as
        | { connect(input?: { silent?: boolean }): Promise<{ accounts: readonly WalletAccount[] }> }
        | undefined
      connectFeature
        ?.connect({ silent: true })
        .then(({ accounts }) => {
          if (!accounts[0]) return
          activeAccountRef.current = accounts[0]
          const normalized = new PublicKey(accounts[0].address).toBase58()
          setAddress(normalized)
          savePersistedSession({
            walletName: found.name,
            address: normalized,
            connectedAt: new Date().toISOString(),
          })
        })
        .catch(() => {
          // Persisted address stays active; wallet authorizes cleanly on next sign
        })
    }

    const eventsFeature = found.wallet.features['standard:events'] as
      | {
          on(
            event: 'change',
            listener: (properties: { accounts?: readonly WalletAccount[] }) => void,
          ): () => void
        }
      | undefined
    if (!eventsFeature) return
    return eventsFeature.on('change', ({ accounts }) => {
      if (!accounts) return
      if (accounts.length === 0) {
        activeAccountRef.current = null
        activeWalletRef.current = null
        setAddress('')
        setWalletName('')
        savePersistedSession(null)
        writeCachedSnapshot(null)
        return
      }
      activeAccountRef.current = accounts[0]
      const normalized = new PublicKey(accounts[0].address).toBase58()
      setAddress(normalized)
      savePersistedSession({
        walletName: found.name,
        address: normalized,
        connectedAt: new Date().toISOString(),
      })
    })
  }, [detectedWallets, walletName, address])

  const ensureAuthorizedAccount = useCallback(async (): Promise<{
    wallet: Wallet
    account: WalletAccount
  } | null> => {
    const wallet =
      activeWalletRef.current ??
      listSolanaWallets().find((w) => w.name === walletName)?.wallet ??
      listSolanaWallets()[0]?.wallet
    if (!wallet) return null
    activeWalletRef.current = wallet

    let account = activeAccountRef.current ?? wallet.accounts[0]
    if (!account) {
      const connectFeature = wallet.features['standard:connect'] as {
        connect(): Promise<{ accounts: readonly WalletAccount[] }>
      }
      const { accounts } = await connectFeature.connect()
      account = accounts[0]
      activeAccountRef.current = account ?? null
    }
    if (!account) return null
    return { wallet, account }
  }, [walletName])

  const connectWallet = useCallback(
    async (preferredName?: string): Promise<boolean> => {
      setConnecting(true)
      setError('')
      try {
        const available = listSolanaWallets()
        setDetectedWallets(available)
        const target = preferredName
          ? available.find((w) => w.name === preferredName)
          : available[0]
        if (!target) {
          throw new Error(
            'No Solana wallet extension found. Install Phantom, Solflare, or Backpack and refresh.',
          )
        }
        const connectFeature = target.wallet.features['standard:connect'] as {
          connect(): Promise<{ accounts: readonly WalletAccount[] }>
        }
        const { accounts } = await connectFeature.connect()
        if (!accounts[0]) throw new Error('Select a Solana wallet account to continue.')

        const pubkey = new PublicKey(accounts[0].address).toBase58()
        activeWalletRef.current = target.wallet
        activeAccountRef.current = accounts[0]
        setAddress(pubkey)
        setWalletName(target.name)
        savePersistedSession({
          walletName: target.name,
          address: pubkey,
          connectedAt: new Date().toISOString(),
        })
        await refreshBalance(pubkey)
        return true
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to connect Solana wallet.')
        return false
      } finally {
        setConnecting(false)
      }
    },
    [refreshBalance],
  )

  const disconnect = useCallback(async () => {
    setError('')
    const currentWallet = activeWalletRef.current
    activeWalletRef.current = null
    activeAccountRef.current = null
    silentReconnectTriedRef.current = ''
    setAddress('')
    setWalletName('')
    setSolBalance(null)
    setUsdcBalance(null)
    setLastUpdated(null)
    setCachedBlockhash(null)
    setSignatures([])
    savePersistedSession(null)
    writeCachedSnapshot(null)
    await disconnectStandardWallet(currentWallet)
  }, [])

  const requestDevnetAirdrop = useCallback(
    async (solAmount = 1): Promise<TxResult> => {
      if (!address) return { ok: false, message: 'Connect a Solana wallet first.' }
      if (!navigator.onLine) return { ok: false, message: 'You are currently offline.' }
      try {
        const sig = await solanaConnection.requestAirdrop(
          new PublicKey(address),
          Math.round(solAmount * LAMPORTS_PER_SOL),
        )
        await solanaConnection.confirmTransaction(sig, 'confirmed')
        await refreshBalance(address)
        return {
          ok: true,
          message: `Airdropped ${solAmount} Test SOL on Solana Devnet.`,
          signature: sig,
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Devnet faucet unavailable.'
        return {
          ok: false,
          message:
            msg.includes('429') || msg.toLowerCase().includes('limit')
              ? 'Solana Devnet faucet is rate-limited right now. Fund your address at faucet.solana.com.'
              : msg,
        }
      }
    },
    [address, refreshBalance],
  )

  const sendDevnetTransaction = useCallback(
    async (transaction: Transaction): Promise<TxResult> => {
      if (!address) return { ok: false, message: 'Connect your Solana wallet first.' }
      if (!navigator.onLine) return { ok: false, message: 'You are currently offline.' }

      try {
        const authorized = await ensureAuthorizedAccount()
        if (!authorized) {
          return { ok: false, message: 'Reconnect your Solana wallet extension to sign transactions.' }
        }
        const { wallet, account } = authorized
        const feePayer = new PublicKey(account.address)
        const { blockhash, lastValidBlockHeight } =
          await solanaConnection.getLatestBlockhash('confirmed')

        transaction.feePayer = feePayer
        transaction.recentBlockhash = blockhash
        transaction.lastValidBlockHeight = lastValidBlockHeight
        const serialized = transaction.serialize({
          requireAllSignatures: false,
          verifySignatures: false,
        })
        let signature = ''

        const signAndSend = wallet.features['solana:signAndSendTransaction'] as
          | {
              signAndSendTransaction(
                ...inputs: { transaction: Uint8Array; account: WalletAccount; chain: string }[]
              ): Promise<{ signature: Uint8Array }[]>
            }
          | undefined
        const signOnly = wallet.features['solana:signTransaction'] as
          | {
              signTransaction(
                ...inputs: { transaction: Uint8Array; account: WalletAccount; chain: string }[]
              ): Promise<{ signedTransaction: Uint8Array }[]>
            }
          | undefined

        if (signAndSend) {
          const [result] = await signAndSend.signAndSendTransaction({
            transaction: serialized,
            account,
            chain: 'solana:devnet',
          })
          signature = encodeBase58(result.signature)
        } else if (signOnly) {
          const [result] = await signOnly.signTransaction({
            transaction: serialized,
            account,
            chain: 'solana:devnet',
          })
          signature = await solanaConnection.sendRawTransaction(result.signedTransaction)
        } else {
          return { ok: false, message: `${wallet.name} does not expose a Solana signing feature.` }
        }

        await solanaConnection.confirmTransaction(
          { signature, blockhash, lastValidBlockHeight },
          'confirmed',
        )
        await refreshBalance(feePayer.toBase58())
        return { ok: true, message: 'Transaction confirmed on Solana Devnet.', signature }
      } catch (err) {
        return {
          ok: false,
          message:
            err instanceof Error ? err.message : 'Transaction rejected or failed on Solana Devnet.',
        }
      }
    },
    [address, ensureAuthorizedAccount, refreshBalance],
  )

  const sendDevnetSol = useCallback(
    async (recipientAddress: string, solAmount: number): Promise<TxResult> => {
      if (!address) return { ok: false, message: 'Connect your Solana wallet first.' }
      if (!navigator.onLine) {
        return {
          ok: false,
          message: 'You are offline. Sign an Offline Relay QR instead so a nearby online relayer can broadcast it.',
        }
      }
      let toPubkey: PublicKey
      try {
        toPubkey = new PublicKey(recipientAddress.trim())
      } catch {
        return { ok: false, message: 'Invalid Solana recipient address.' }
      }
      const lamports = Math.round(solAmount * LAMPORTS_PER_SOL)
      if (lamports <= 0) return { ok: false, message: 'Amount must be greater than 0 SOL.' }

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: new PublicKey(address),
          toPubkey,
          lamports,
        }),
      )
      const result = await sendDevnetTransaction(transaction)
      return result.ok
        ? { ...result, message: `Sent ${solAmount} SOL on Solana Devnet.` }
        : result
    },
    [address, sendDevnetTransaction],
  )

  /**
   * Signs a REAL Solana SystemProgram.transfer WITHOUT broadcasting it.
   * Uses a fresh Devnet blockhash when online or the last cached blockhash when offline.
   * Encodes the signed raw transaction as `skulplug-relay:<base64>` so ANY online relayer
   * can scan the QR code and broadcast it immediately to Solana Devnet!
   */
  const signSolTxForRelay = useCallback(
    async (recipientAddress: string, solAmount: number): Promise<SignedOfflineTxResult> => {
      if (!address) return { ok: false, message: 'Connect your Solana wallet first.' }
      let toPubkey: PublicKey
      try {
        toPubkey = new PublicKey(recipientAddress.trim())
      } catch {
        return { ok: false, message: 'Invalid recipient Solana address.' }
      }
      const lamports = Math.round(solAmount * LAMPORTS_PER_SOL)
      if (lamports <= 0) return { ok: false, message: 'Amount must be greater than 0 SOL.' }

      try {
        const authorized = await ensureAuthorizedAccount()
        if (!authorized) return { ok: false, message: 'Reconnect your Solana wallet to sign.' }
        const { wallet, account } = authorized

        const signOnly = wallet.features['solana:signTransaction'] as
          | {
              signTransaction(
                ...inputs: { transaction: Uint8Array; account: WalletAccount; chain: string }[]
              ): Promise<{ signedTransaction: Uint8Array }[]>
            }
          | undefined

        if (!signOnly) {
          return {
            ok: false,
            message: `${wallet.name} does not support offline signing (solana:signTransaction).`,
          }
        }

        let blockhash = cachedBlockhash
        if (navigator.onLine) {
          try {
            const fresh = await solanaConnection.getLatestBlockhash('confirmed')
            blockhash = fresh.blockhash
            setCachedBlockhash(fresh.blockhash)
          } catch {
            // Fall back to cached blockhash if RPC fails
          }
        }
        if (!blockhash) {
          return {
            ok: false,
            message: 'No cached Devnet blockhash available yet. Refresh your wallet once while online.',
          }
        }

        const fromPubkey = new PublicKey(account.address)
        const tx = new Transaction({
          feePayer: fromPubkey,
          recentBlockhash: blockhash,
        }).add(SystemProgram.transfer({ fromPubkey, toPubkey, lamports }))

        const unsignedBytes = tx.serialize({ requireAllSignatures: false, verifySignatures: false })
        const [signed] = await signOnly.signTransaction({
          transaction: unsignedBytes,
          account,
          chain: 'solana:devnet',
        })

        const base64 = bytesToBase64(signed.signedTransaction)
        return {
          ok: true,
          message: 'Transaction signed! Have any online relayer scan this QR to broadcast on Solana Devnet.',
          base64,
          payload: `skulplug-relay:${base64}`,
          from: fromPubkey.toBase58(),
          to: toPubkey.toBase58(),
          amountSol: solAmount,
        }
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : 'Failed to sign transaction for relay.',
        }
      }
    },
    [address, cachedBlockhash, ensureAuthorizedAccount],
  )

  /**
   * Decodes a scanned/pasted `skulplug-relay:<base64>` (or raw base64 Solana tx)
   * so the online relayer can verify sender, recipient, and SOL amount before broadcasting.
   */
  const inspectRelayPayload = useCallback((raw: string): DecodedRelayTx | null => {
    try {
      const cleaned = raw.trim().replace(/^skulplug-relay:/i, '')
      if (!cleaned) return null
      const rawBytes = base64ToBytes(cleaned)
      const tx = Transaction.from(rawBytes)
      const transferIx = tx.instructions.find((ix) => ix.programId.equals(SystemProgram.programId))
      const from =
        tx.feePayer?.toBase58() ?? transferIx?.keys[0]?.pubkey.toBase58() ?? 'Unknown sender'
      const to = transferIx?.keys[1]?.pubkey.toBase58() ?? 'Unknown recipient'

      let amountSol = 0
      if (transferIx && transferIx.data.length >= 12) {
        const view = new DataView(
          transferIx.data.buffer,
          transferIx.data.byteOffset,
          transferIx.data.byteLength,
        )
        const lamportsLow = view.getUint32(4, true)
        const lamportsHigh = view.getUint32(8, true)
        const totalLamports = lamportsLow + lamportsHigh * 2 ** 32
        amountSol = totalLamports / LAMPORTS_PER_SOL
      }

      const hasSignature = tx.signatures.some((s) => s.signature && s.signature.some((b) => b !== 0))

      return {
        base64: cleaned,
        rawBytes,
        from,
        to,
        amountSol,
        recentBlockhash: tx.recentBlockhash ?? '',
        hasSignature,
      }
    } catch {
      return null
    }
  }, [])

  /**
   * Online relayer broadcasts a scanned offline-signed Solana transaction directly to Solana Devnet!
   * Does NOT even require the relayer to sign anything — the payer already signed it offline!
   */
  const broadcastRelayPayload = useCallback(
    async (raw: string): Promise<TxResult> => {
      if (!navigator.onLine) {
        return { ok: false, message: 'Relayer device must be online to broadcast to Solana Devnet.' }
      }
      const decoded = inspectRelayPayload(raw)
      if (!decoded || !decoded.hasSignature) {
        return { ok: false, message: 'Invalid or unsigned Solana relay payload.' }
      }
      try {
        const signature = await solanaConnection.sendRawTransaction(decoded.rawBytes, {
          skipPreflight: false,
          preflightCommitment: 'confirmed',
        })
        await solanaConnection.confirmTransaction(signature, 'confirmed')
        if (address) void refreshBalance(address)
        return {
          ok: true,
          message: `Relayed ${decoded.amountSol} SOL to Solana Devnet!`,
          signature,
        }
      } catch (err) {
        return {
          ok: false,
          message:
            err instanceof Error
              ? err.message
              : 'Solana Devnet rejected this transaction (blockhash may have expired or insufficient SOL).',
        }
      }
    },
    [address, inspectRelayPayload, refreshBalance],
  )

  const clearError = useCallback(() => setError(''), [])

  const value = useMemo<WalletContextValue>(
    () => ({
      address,
      walletName,
      connected: Boolean(address),
      connecting,
      refreshing,
      solBalance,
      usdcBalance,
      lastUpdated,
      cachedBlockhash,
      signatures,
      detectedWallets,
      error,
      clearError,
      connectWallet,
      disconnect,
      refreshBalance,
      requestDevnetAirdrop,
      sendDevnetTransaction,
      sendDevnetSol,
      signSolTxForRelay,
      inspectRelayPayload,
      broadcastRelayPayload,
    }),
    [
      address,
      walletName,
      connecting,
      refreshing,
      solBalance,
      usdcBalance,
      lastUpdated,
      cachedBlockhash,
      signatures,
      detectedWallets,
      error,
      clearError,
      connectWallet,
      disconnect,
      refreshBalance,
      requestDevnetAirdrop,
      sendDevnetTransaction,
      sendDevnetSol,
      signSolTxForRelay,
      inspectRelayPayload,
      broadcastRelayPayload,
    ],
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider')
  return ctx
}
