import { useMemo, useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  PenTool,
  QrCode,
  Radio,
  Send,
  ShieldCheck,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { QrCodeImage } from '../components/QrCodeImage'
import { QrScannerBox } from '../components/QrScannerBox'
import { useDashboard } from '../store'
import type { OfflinePaymentItem } from '../types'
import {
  explorerTxUrl,
  formatRelativeDate,
  formatSolWithUnit,
  parseSolanaPayUri,
  shortenAddress,
} from '../utils'

export function OfflinePayView() {
  const wallet = useWallet()
  const {
    isOnline,
    profile,
    offlinePayments,
    queueOfflinePayment,
    settleOfflinePayment,
    removeOfflinePayment,
    pushToast,
  } = useDashboard()

  const [activeTab, setActiveTab] = useState<'relay' | 'sign'>('relay')

  // Tab 1: Online Relayer state
  const [relayRaw, setRelayRaw] = useState('')
  const [broadcasting, setBroadcasting] = useState(false)
  const [relayResult, setRelayResult] = useState<{
    ok: boolean
    message: string
    signature?: string
  } | null>(null)

  // Tab 2: Offline Payer Signer state
  const [showRecipientScanner, setShowRecipientScanner] = useState(false)
  const [recipientWallet, setRecipientWallet] = useState('')
  const [amount, setAmount] = useState('')
  const [merchant, setMerchant] = useState('')
  const [memo, setMemo] = useState('')
  const [signing, setSigning] = useState(false)
  const [latestSigned, setLatestSigned] = useState<OfflinePaymentItem | null>(null)
  const [expandedQrId, setExpandedQrId] = useState<string | null>(null)

  const decodedRelay = useMemo(
    () => (relayRaw.trim() ? wallet.inspectRelayPayload(relayRaw) : null),
    [relayRaw, wallet],
  )

  const handleBroadcastRelay = async () => {
    if (!relayRaw.trim()) return
    setBroadcasting(true)
    setRelayResult(null)
    try {
      const res = await wallet.broadcastRelayPayload(relayRaw)
      setRelayResult(res)
      if (res.ok) {
        pushToast(
          'Relayed to Solana Devnet!',
          res.message,
          'success',
          res.signature ? explorerTxUrl(res.signature) : undefined,
        )
      } else {
        pushToast('Relay broadcast failed', res.message, 'error')
      }
    } finally {
      setBroadcasting(false)
    }
  }

  const handleRecipientQrDecoded = (raw: string) => {
    const parsed = parseSolanaPayUri(raw)
    if (!parsed) {
      pushToast('Unrecognized QR code', 'Scan a Solana Pay QR or Solana Devnet address.', 'error')
      return
    }
    setRecipientWallet(parsed.recipient)
    if (parsed.amount) setAmount(parsed.amount.toString())
    if (parsed.label) setMerchant(parsed.label)
    if (parsed.memo) setMemo(parsed.memo)
    setShowRecipientScanner(false)
    pushToast('Recipient loaded from QR', shortenAddress(parsed.recipient, 6), 'success')
  }

  const handleSignOffline = async (e: FormEvent) => {
    e.preventDefault()
    const num = Number.parseFloat(amount)
    if (!recipientWallet.trim() || Number.isNaN(num) || num <= 0) return

    setSigning(true)
    try {
      const item = await queueOfflinePayment({
        recipientWallet: recipientWallet.trim(),
        merchant: merchant.trim() || 'Campus Peer / Merchant',
        location: profile.campus,
        amountSol: num,
        memo: memo.trim(),
      })
      if (item) {
        setLatestSigned(item)
        setExpandedQrId(item.id)
      }
    } finally {
      setSigning(false)
    }
  }

  const handleCopyPayload = async (payload: string) => {
    try {
      await navigator.clipboard.writeText(payload)
      pushToast('Relay payload copied', 'Share or paste into any online relayer device.', 'info')
    } catch {
      pushToast('Unable to copy', 'Select and copy the payload string manually.', 'error')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Network Readiness */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
            Peer-to-Peer Offline Relay Hub
          </h1>
          <p className="mt-0.5 text-sm text-muted">
            Sign real Solana transactions offline and let any online nearby device scan and broadcast them to Solana Devnet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              isOnline
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-700'
            }`}
          >
            {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
            {isOnline ? 'Online • Can Broadcast Relays' : 'Offline • Sign & Show QR'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-muted">
            <ShieldCheck size={13} className={wallet.cachedBlockhash ? 'text-emerald-600' : 'text-amber-500'} />
            {wallet.cachedBlockhash ? 'Blockhash Cached' : 'Refresh Wallet Online Once'}
          </span>
        </div>
      </div>

      {/* Two Clean Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('relay')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'relay'
              ? 'bg-[#0b1936] text-white'
              : 'bg-white text-muted hover:bg-surface hover:text-ink'
          }`}
        >
          <Radio size={14} />
          Relay &amp; Broadcast (Online Relayer)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sign')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'sign'
              ? 'bg-[#0b1936] text-white'
              : 'bg-white text-muted hover:bg-surface hover:text-ink'
          }`}
        >
          <PenTool size={14} />
          Sign Offline QR (Payer)
        </button>
      </div>

      {/* TAB 1: Relay & Broadcast (Online Relayer) */}
      {activeTab === 'relay' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-[22px] border border-border bg-white p-5">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                1. Scan or Paste Signed Relay Payload
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Scan a peer&apos;s <code className="font-mono text-ink">skulplug-relay:...</code> QR via camera or upload an image, or paste the payload below.
              </p>
            </div>

            <QrScannerBox
              onDecoded={(payload) => {
                setRelayRaw(payload)
                setRelayResult(null)
              }}
              hint="Point camera at a payer's signed SkulPlug Relay QR code"
            />

            <label className="block">
              <span className="text-xs font-semibold text-muted">Or paste skulplug-relay:... payload</span>
              <textarea
                rows={3}
                value={relayRaw}
                onChange={(e) => {
                  setRelayRaw(e.target.value)
                  setRelayResult(null)
                }}
                placeholder="skulplug-relay:AQAAAA..."
                className="mt-1 w-full rounded-xl border border-border-strong bg-[#f9fafc] p-3 font-mono text-xs text-ink focus:border-plug-600 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-col justify-between rounded-[22px] border border-border bg-white p-5">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                2. Inspect &amp; Broadcast to Solana Devnet
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Verify the decoded transaction details before submitting to the Solana Devnet network. No wallet signature is required from the relayer.
              </p>

              {decodedRelay ? (
                <div className="mt-4 space-y-3 rounded-2xl border border-border bg-[#fbfcfe] p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Signature Status</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        decodedRelay.hasSignature
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {decodedRelay.hasSignature ? 'Signed by Payer' : 'Unsigned / Invalid'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">From</span>
                    <code className="font-mono font-semibold text-ink">
                      {shortenAddress(decodedRelay.from, 6)}
                    </code>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">To</span>
                    <code className="font-mono font-semibold text-ink">
                      {shortenAddress(decodedRelay.to, 6)}
                    </code>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Amount (SOL)</span>
                    <strong className="text-sm text-ink">
                      {formatSolWithUnit(decodedRelay.amountSol)}
                    </strong>
                  </div>
                  {decodedRelay.recentBlockhash && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Blockhash</span>
                      <code className="font-mono text-[11px] text-muted">
                        {shortenAddress(decodedRelay.recentBlockhash, 6)}
                      </code>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-[#fbfcfe] px-4 py-10 text-center">
                  <QrCode size={24} className="text-muted" />
                  <p className="mt-2 text-xs font-semibold text-ink">Waiting for relay payload</p>
                  <p className="mt-0.5 max-w-xs text-[11px] text-muted">
                    Scan or paste a signed <code className="font-mono">skulplug-relay:...</code> string to preview From, To, Amount, and Signed status.
                  </p>
                </div>
              )}

              {relayResult && (
                <div
                  className={`mt-4 rounded-2xl border p-3.5 text-xs ${
                    relayResult.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  <p className="font-semibold">{relayResult.message}</p>
                  {relayResult.signature && (
                    <a
                      href={explorerTxUrl(relayResult.signature)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-semibold underline"
                    >
                      View on Solana Explorer <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!decodedRelay?.hasSignature || broadcasting || !isOnline}
              onClick={() => void handleBroadcastRelay()}
              className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-plug-600 px-5 text-xs font-semibold text-white shadow-button transition-colors hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={14} />
              {!isOnline
                ? 'Go Online to Broadcast'
                : broadcasting
                  ? 'Broadcasting to Solana Devnet…'
                  : 'Broadcast to Solana Devnet'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Sign Offline QR (Payer) */}
      {activeTab === 'sign' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <form
            onSubmit={(e) => void handleSignOffline(e)}
            className="space-y-4 rounded-[22px] border border-border bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Sign Offline Transaction
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Signs via <code className="font-mono">solana:signTransaction</code> without broadcasting.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRecipientScanner((v) => !v)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3 text-[11px] font-semibold text-ink hover:bg-plug-50 hover:text-plug-700"
              >
                <QrCode size={13} />
                {showRecipientScanner ? 'Hide Scanner' : 'Scan Recipient QR'}
              </button>
            </div>

            {showRecipientScanner && (
              <QrScannerBox
                onDecoded={handleRecipientQrDecoded}
                hint="Scan a recipient's Solana Pay QR or Devnet wallet QR"
              />
            )}

            <label className="block">
              <span className="text-xs font-semibold text-muted">Recipient Solana Address</span>
              <input
                type="text"
                required
                placeholder="Solana Devnet public key"
                value={recipientWallet}
                onChange={(e) => setRecipientWallet(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 font-mono text-xs text-ink focus:border-plug-600 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-muted">Amount (SOL)</span>
                <input
                  type="number"
                  required
                  min="0.001"
                  step="0.001"
                  placeholder="0.05"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm font-semibold text-ink focus:border-plug-600 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-muted">Merchant / Label</span>
                <input
                  type="text"
                  placeholder="e.g., Campus Print Hub"
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-muted">Memo (optional)</span>
              <input
                type="text"
                placeholder="e.g., Textbook deposit"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={signing || !wallet.connected}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-plug-600 px-5 text-xs font-semibold text-white shadow-button transition-colors hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PenTool size={14} />
              {!wallet.connected
                ? 'Connect Wallet to Sign'
                : signing
                  ? 'Awaiting Wallet Signature…'
                  : 'Sign Offline Transaction'}
            </button>
          </form>

          {/* Signed Relay QR Display */}
          <div className="flex flex-col items-center justify-center rounded-[22px] border border-border bg-white p-5 text-center">
            {latestSigned?.voucherSignature ? (
              <div className="w-full space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={13} />
                  Signed Relay QR Ready
                </div>
                <div className="flex justify-center">
                  <QrCodeImage
                    value={latestSigned.voucherSignature}
                    size={210}
                    alt="Signed SkulPlug offline relay QR code"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">
                    {formatSolWithUnit(latestSigned.amountSol)} → {latestSigned.merchant}
                  </p>
                  <p className="text-xs text-muted">
                    Have any online relayer scan this QR in the Relay &amp; Broadcast tab.
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-[#f9fafc] p-2.5 text-left">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                      Signed Relay String
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyPayload(latestSigned.voucherSignature ?? '')}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-plug-600 hover:underline"
                    >
                      <Copy size={11} />
                      Copy
                    </button>
                  </div>
                  <p className="break-all font-mono text-[10px] text-body line-clamp-3">
                    {latestSigned.voucherSignature}
                  </p>
                </div>
              </div>
            ) : (
              <div className="max-w-xs py-8">
                <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-plug-50 text-plug-600">
                  <QrCode size={22} />
                </div>
                <p className="mt-3 font-display text-sm font-bold text-ink">
                  Your signed relay QR appears here
                </p>
                <p className="mt-1 text-xs text-muted">
                  Sign a transaction on the left to generate a scannable <code className="font-mono">skulplug-relay:...</code> QR code for peer relaying.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Saved Signed Offline Transactions List */}
      <div className="rounded-[22px] border border-border bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Saved Offline Transactions ({offlinePayments.length})
            </h2>
            <p className="text-xs text-muted">
              Show any queued QR to an online relayer, broadcast it yourself once online, or remove it.
            </p>
          </div>
        </div>

        {offlinePayments.length > 0 ? (
          <div className="space-y-3">
            {offlinePayments.map((item) => {
              const isExpanded = expandedQrId === item.id
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border bg-[#fafbfd] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-sm font-bold text-ink">{item.merchant}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                            item.status === 'settled'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.status === 'settling'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        To: <code className="font-mono">{shortenAddress(item.recipientWallet, 5)}</code> •{' '}
                        {item.location} • {formatRelativeDate(item.createdAt)}
                        {item.memo ? ` • "${item.memo}"` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-1 text-sm font-bold text-ink">
                        {formatSolWithUnit(item.amountSol)}
                      </span>

                      {item.voucherSignature && item.status !== 'settled' && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedQrId((prev) => (prev === item.id ? null : item.id))
                          }
                          className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-full border border-border-strong bg-white px-3 text-xs font-semibold text-body hover:bg-surface"
                        >
                          <QrCode size={13} />
                          {isExpanded ? 'Hide QR' : 'Show QR'}
                        </button>
                      )}

                      {item.status === 'queued' && (
                        <button
                          type="button"
                          disabled={!isOnline}
                          onClick={() => void settleOfflinePayment(item.id)}
                          className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-full bg-plug-600 px-3.5 text-xs font-semibold text-white hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Send size={12} />
                          Broadcast
                        </button>
                      )}

                      {item.status === 'settled' && item.txSignature && (
                        <a
                          href={explorerTxUrl(item.txSignature)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8.5 items-center gap-1 rounded-full bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          Explorer <ExternalLink size={12} />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => void removeOfflinePayment(item.id)}
                        aria-label={`Delete offline payment for ${item.merchant}`}
                        className="inline-flex size-8.5 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && item.voucherSignature && (
                    <div className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row">
                      <QrCodeImage
                        value={item.voucherSignature}
                        size={156}
                        alt={`Relay QR for ${item.merchant}`}
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <p className="text-xs font-semibold text-ink">
                          Relayer Scan Payload ({formatSolWithUnit(item.amountSol)})
                        </p>
                        <p className="break-all rounded-lg border border-border bg-surface p-2 font-mono text-[10px] text-muted">
                          {item.voucherSignature}
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleCopyPayload(item.voucherSignature ?? '')}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border-strong bg-white px-3 py-1 text-[11px] font-semibold text-ink hover:bg-surface"
                        >
                          <Copy size={11} />
                          Copy Payload
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center py-8 text-center">
            <CheckCircle2 size={26} className="text-emerald-500" />
            <p className="mt-2 text-sm font-semibold text-ink">No saved offline transactions</p>
            <p className="text-xs text-muted">
              Switch to the Sign Offline QR tab to create a signed relay transaction.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
