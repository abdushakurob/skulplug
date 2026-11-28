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

type Wallet = ReturnType<ReturnType<typeof getWallets>['get']>[number]
type WalletAccount = Wallet['accounts'][number]
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  type ConfirmedSignatureInfo,
} from '@solana/web3.js'
import { devnetRpcUrl } from './solana'

const STORAGE_KEY = 'skulplug_wallet_session_v1'
const LOCAL_KEYPAIR_STORAGE_KEY = 'skulplug_local_devnet_kp_v1'
const DEVNET_USDC_MINT = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'

export type WalletMode = 'standard' | 'local-devnet'

interface PersistedWalletSession {
  mode: WalletMode
  walletName: string
  address: string
  connectedAt: string
}

export interface DetectedWallet {
  name: string
  icon: string
  wallet: Wallet
}

export interface WalletContextValue {
  address: string
  walletName: string
  mode: WalletMode | null
  connected: boolean
  connecting: boolean
  refreshing: boolean
  solBalance: number | null
  onChainUsdcBalance: number | null
  signatures: ConfirmedSignatureInfo[]
  detectedWallets: DetectedWallet[]
  error: string
  clearError: () => void
  connectStandardWallet: (walletName?: string) => Promise<boolean>
  connectLocalDevnetWallet: () => Promise<boolean>
  disconnect: () => Promise<void>
  refreshBalance: (overrideAddress?: string) => Promise<void>
  requestDevnetAirdrop: (solAmount?: number) => Promise<{ ok: boolean; message: string; signature?: string }>
  sendDevnetSol: (recipientAddress: string, solAmount: number) => Promise<{ ok: boolean; message: string; signature?: string }>
}

const connection = new Connection(devnetRpcUrl, 'confirmed')

function readPersistedSession(): PersistedWalletSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PersistedWalletSession
    if (!parsed?.address || !parsed?.mode) return null
    // Validate public key format
    new PublicKey(parsed.address)
    return parsed
  } catch {
    return null
  }
}

function savePersistedSession(session: PersistedWalletSession | null) {
  try {
    if (!session) {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function getOrCreateLocalDevnetKeypair(): Keypair {
  try {
    const raw = localStorage.getItem(LOCAL_KEYPAIR_STORAGE_KEY)
    if (raw) {
      const secret = Uint8Array.from(JSON.parse(raw) as number[])
      if (secret.length === 64) return Keypair.fromSecretKey(secret)
    }
  } catch {
    // Regenerate below if corrupted
  }
  const kp = Keypair.generate()
  try {
    localStorage.setItem(LOCAL_KEYPAIR_STORAGE_KEY, JSON.stringify(Array.from(kp.secretKey)))
  } catch {
    // Ignore
  }
  return kp
}

function isSolanaStandardWallet(w: Wallet): boolean {
  const hasSolanaChain = w.chains.some((c) => c.startsWith('solana:'))
  return hasSolanaChain && 'standard:connect' in w.features
}

function listSolanaWallets(): DetectedWallet[] {
  try {
    const wallets = getWallets().get().filter(isSolanaStandardWallet)
    const seen = new Set<string>()
    const result: DetectedWallet[] = []
    for (const w of wallets) {
      if (seen.has(w.name)) continue
      seen.add(w.name)
      result.push({ name: w.name, icon: w.icon, wallet: w })
    }
    return result
  } catch {
    return []
  }
}

const WalletContext = createContext<WalletContextValue | null>(null)

export function WalletProvider({ children }: { children: ReactNode }) {
  const initialSession = useMemo(() => readPersistedSession(), [])

  const [address, setAddress] = useState<string>(initialSession?.address ?? '')
  const [walletName, setWalletName] = useState<string>(initialSession?.walletName ?? '')
  const [mode, setMode] = useState<WalletMode | null>(initialSession?.mode ?? null)
  const [connecting, setConnecting] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [solBalance, setSolBalance] = useState<number | null>(null)
  const [onChainUsdcBalance, setOnChainUsdcBalance] = useState<number | null>(null)
  const [signatures, setSignatures] = useState<ConfirmedSignatureInfo[]>([])
  const [detectedWallets, setDetectedWallets] = useState<DetectedWallet[]>(() => listSolanaWallets())
  const [error, setError] = useState('')

  const activeWalletRef = useRef<Wallet | null>(null)
  const activeAccountRef = useRef<WalletAccount | null>(null)
  const silentReconnectTriedRef = useRef<string>('')

  const refreshBalance = useCallback(async (overrideAddress?: string) => {
    const target = overrideAddress ?? address
    if (!target) return
    setRefreshing(true)
    try {
      const pubkey = new PublicKey(target)
      const [lamports, txs, tokenAccounts] = await Promise.all([
        connection.getBalance(pubkey).catch(() => null),
        connection.getSignaturesForAddress(pubkey, { limit: 8 }).catch(() => [] as ConfirmedSignatureInfo[]),
        connection
          .getParsedTokenAccountsByOwner(pubkey, { mint: new PublicKey(DEVNET_USDC_MINT) })
          .catch(() => null),
      ])

      if (lamports !== null) {
        setSolBalance(lamports / LAMPORTS_PER_SOL)
      }
      setSignatures(txs)

      if (tokenAccounts && tokenAccounts.value.length > 0) {
        const total = tokenAccounts.value.reduce((acc, item) => {
          const parsed = item.account.data.parsed as {
            info?: { tokenAmount?: { uiAmount?: number | null } }
          }
          return acc + (parsed?.info?.tokenAmount?.uiAmount ?? 0)
        }, 0)
        setOnChainUsdcBalance(total)
      } else {
        setOnChainUsdcBalance(0)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Solana Devnet RPC.')
    } finally {
      setRefreshing(false)
    }
  }, [address])

  // Subscribe to Wallet Standard registry updates (extensions often register shortly after page load)
  useEffect(() => {
    const syncWallets = () => {
      setDetectedWallets(listSolanaWallets())
    }
    syncWallets()
    const registry = getWallets()
    const offRegister = registry.on('register', syncWallets)
    const offUnregister = registry.on('unregister', syncWallets)
    return () => {
      offRegister()
      offUnregister()
    }
  }, [])

  // Fetch balance immediately whenever an address is hydrated or changes
  useEffect(() => {
    if (!address) {
      setSolBalance(null)
      setOnChainUsdcBalance(null)
      setSignatures([])
      return
    }
    void refreshBalance(address)
  }, [address, refreshBalance])

  // Silent auto-reconnect for persisted standard wallets after refresh
  useEffect(() => {
    if (mode !== 'standard' || !walletName) return
    const found = detectedWallets.find((d) => d.name === walletName)
    if (!found) return

    activeWalletRef.current = found.wallet

    // Already authorized accounts exposed directly on wallet
    const matchingExisting = found.wallet.accounts.find((a) => a.address === address) ?? found.wallet.accounts[0]
    if (matchingExisting) {
      activeAccountRef.current = matchingExisting
      if (matchingExisting.address !== address) {
        setAddress(matchingExisting.address)
        savePersistedSession({
          mode: 'standard',
          walletName: found.name,
          address: matchingExisting.address,
          connectedAt: new Date().toISOString(),
        })
      }
    } else if (silentReconnectTriedRef.current !== found.name) {
      silentReconnectTriedRef.current = found.name
      const connectFeature = found.wallet.features['standard:connect'] as
        | { connect(input?: { silent?: boolean }): Promise<{ accounts: readonly WalletAccount[] }> }
        | undefined
      if (connectFeature) {
        connectFeature
          .connect({ silent: true })
          .then(({ accounts }) => {
            if (accounts[0]) {
              activeAccountRef.current = accounts[0]
              const nextAddr = new PublicKey(accounts[0].address).toBase58()
              setAddress(nextAddr)
              savePersistedSession({
                mode: 'standard',
                walletName: found.name,
                address: nextAddr,
                connectedAt: new Date().toISOString(),
              })
            }
          })
          .catch(() => {
            // Keep persisted read-only address until user signs a transaction
          })
      }
    }

    // Listen for account switch / disconnect inside the wallet extension
    const eventsFeature = found.wallet.features['standard:events'] as
      | {
          on(
            event: 'change',
            listener: (properties: { accounts?: readonly WalletAccount[] }) => void,
          ): () => void
        }
      | undefined

    if (!eventsFeature) return
    const offChange = eventsFeature.on('change', ({ accounts }) => {
      if (!accounts) return
      if (accounts.length === 0) {
        activeAccountRef.current = null
        activeWalletRef.current = null
        setAddress('')
        setWalletName('')
        setMode(null)
        savePersistedSession(null)
        return
      }
      const next = accounts[0]
      activeAccountRef.current = next
      const nextAddr = new PublicKey(next.address).toBase58()
      setAddress(nextAddr)
      savePersistedSession({
        mode: 'standard',
        walletName: found.name,
        address: nextAddr,
        connectedAt: new Date().toISOString(),
      })
    })
    return () => offChange()
  }, [detectedWallets, mode, walletName, address])

  const connectStandardWallet = useCallback(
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
            'No Solana browser wallet extension detected. Install Phantom, Solflare, or Backpack — or use the Campus Devnet Wallet below.',
          )
        }

        const connectFeature = target.wallet.features['standard:connect'] as {
          connect(input?: { silent?: boolean }): Promise<{ accounts: readonly WalletAccount[] }>
        }
        const { accounts } = await connectFeature.connect()
        if (!accounts[0]) {
          throw new Error('Select a wallet account to continue.')
        }

        const pubkey = new PublicKey(accounts[0].address).toBase58()
        activeWalletRef.current = target.wallet
        activeAccountRef.current = accounts[0]
        setAddress(pubkey)
        setWalletName(target.name)
        setMode('standard')
        savePersistedSession({
          mode: 'standard',
          walletName: target.name,
          address: pubkey,
          connectedAt: new Date().toISOString(),
        })
        await refreshBalance(pubkey)
        return true
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not connect wallet.')
        return false
      } finally {
        setConnecting(false)
      }
    },
    [refreshBalance],
  )

  const connectLocalDevnetWallet = useCallback(async (): Promise<boolean> => {
    setConnecting(true)
    setError('')
    try {
      const kp = getOrCreateLocalDevnetKeypair()
      const pubkey = kp.publicKey.toBase58()
      activeWalletRef.current = null
      activeAccountRef.current = null
      setAddress(pubkey)
      setWalletName('SkulPlug Campus Wallet')
      setMode('local-devnet')
      savePersistedSession({
        mode: 'local-devnet',
        walletName: 'SkulPlug Campus Wallet',
        address: pubkey,
        connectedAt: new Date().toISOString(),
      })
      await refreshBalance(pubkey)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not initialize local devnet wallet.')
      return false
    } finally {
      setConnecting(false)
    }
  }, [refreshBalance])

  const disconnect = useCallback(async () => {
    setError('')
    try {
      const wallet = activeWalletRef.current
      if (wallet && 'standard:disconnect' in wallet.features) {
        const disconnectFeature = wallet.features['standard:disconnect'] as {
          disconnect(): Promise<void>
        }
        await disconnectFeature.disconnect().catch(() => undefined)
      }
    } finally {
      activeWalletRef.current = null
      activeAccountRef.current = null
      silentReconnectTriedRef.current = ''
      setAddress('')
      setWalletName('')
      setMode(null)
      setSolBalance(null)
      setOnChainUsdcBalance(null)
      setSignatures([])
      savePersistedSession(null)
    }
  }, [])

  const requestDevnetAirdrop = useCallback(
    async (solAmount = 1): Promise<{ ok: boolean; message: string; signature?: string }> => {
      if (!address) {
        return { ok: false, message: 'Connect a wallet first to request Devnet SOL.' }
      }
      try {
        const pubkey = new PublicKey(address)
        const sig = await connection.requestAirdrop(pubkey, Math.round(solAmount * LAMPORTS_PER_SOL))
        await connection.confirmTransaction(sig, 'confirmed')
        await refreshBalance(address)
        return {
          ok: true,
          message: `Received ${solAmount} Test SOL on Solana Devnet.`,
          signature: sig,
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Devnet faucet rate-limited.'
        return {
          ok: false,
          message: msg.includes('429') || msg.toLowerCase().includes('limit')
            ? 'Solana Devnet faucet is rate-limited right now. Try faucet.solana.com with your wallet address.'
            : msg,
        }
      }
    },
    [address, refreshBalance],
  )

  const sendDevnetSol = useCallback(
    async (
      recipientAddress: string,
      solAmount: number,
    ): Promise<{ ok: boolean; message: string; signature?: string }> => {
      if (!address) {
        return { ok: false, message: 'Connect your wallet first.' }
      }
      let toPubkey: PublicKey
      try {
        toPubkey = new PublicKey(recipientAddress.trim())
      } catch {
        return { ok: false, message: 'Invalid Solana recipient address.' }
      }
      const fromPubkey = new PublicKey(address)
      const lamports = Math.round(solAmount * LAMPORTS_PER_SOL)
      if (lamports <= 0) {
        return { ok: false, message: 'Amount must be greater than zero.' }
      }

      try {
        const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed')
        const tx = new Transaction({
          feePayer: fromPubkey,
          blockhash,
          lastValidBlockHeight,
        }).add(
          SystemProgram.transfer({
            fromPubkey,
            toPubkey,
            lamports,
          }),
        )

        let signature = ''

        if (mode === 'local-devnet') {
          const kp = getOrCreateLocalDevnetKeypair()
          tx.sign(kp)
          signature = await connection.sendRawTransaction(tx.serialize())
          await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, 'confirmed')
        } else {
          const wallet = activeWalletRef.current ?? listSolanaWallets().find((w) => w.name === walletName)?.wallet
          if (!wallet) {
            return { ok: false, message: 'Wallet extension is not available. Reconnect your wallet.' }
          }
          let account = activeAccountRef.current ?? wallet.accounts[0]
          if (!account) {
            const connectFeature = wallet.features['standard:connect'] as {
              connect(): Promise<{ accounts: readonly WalletAccount[] }>
            }
            const { accounts } = await connectFeature.connect()
            account = accounts[0]
            activeAccountRef.current = account ?? null
          }
          if (!account) {
            return { ok: false, message: 'No authorized wallet account found.' }
          }

          const signAndSend = wallet.features['solana:signAndSendTransaction'] as
            | {
                signAndSendTransaction(
                  ...inputs: { transaction: Uint8Array; account: WalletAccount; chain: string }[]
                ): Promise<{ signature: Uint8Array }[]>
              }
            | undefined

          if (!signAndSend) {
            return { ok: false, message: 'Connected wallet does not support signing Solana transactions.' }
          }

          const serialized = tx.serialize({ requireAllSignatures: false, verifySignatures: false })
          const [res] = await signAndSend.signAndSendTransaction({
            transaction: serialized,
            account,
            chain: 'solana:devnet',
          })

          // Encode 64-byte signature to base58 using Web3 bs58-free helper or hex fallback
          signature = encodeBase58(res.signature)
          await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, 'confirmed')
        }

        await refreshBalance(address)
        return {
          ok: true,
          message: `Sent ${solAmount} SOL on Solana Devnet.`,
          signature,
        }
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : 'Transaction failed on Solana Devnet.',
        }
      }
    },
    [address, mode, walletName, refreshBalance],
  )

  const clearError = useCallback(() => setError(''), [])

  const value = useMemo<WalletContextValue>(
    () => ({
      address,
      walletName,
      mode,
      connected: Boolean(address),
      connecting,
      refreshing,
      solBalance,
      onChainUsdcBalance,
      signatures,
      detectedWallets,
      error,
      clearError,
      connectStandardWallet,
      connectLocalDevnetWallet,
      disconnect,
      refreshBalance,
      requestDevnetAirdrop,
      sendDevnetSol,
    }),
    [
      address,
      walletName,
      mode,
      connecting,
      refreshing,
      solBalance,
      onChainUsdcBalance,
      signatures,
      detectedWallets,
      error,
      clearError,
      connectStandardWallet,
      connectLocalDevnetWallet,
      disconnect,
      refreshBalance,
      requestDevnetAirdrop,
      sendDevnetSol,
    ],
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

// Minimal RFC base58 encoder for Solana transaction signatures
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
  for (let i = 0; i < bytes.length && bytes[i] === 0; i++) {
    leadingZeros += '1'
  }
  return (
    leadingZeros +
    digits
      .reverse()
      .map((d) => BASE58_ALPHABET[d])
      .join('')
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider')
  return ctx
}
