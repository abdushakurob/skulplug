import { useState } from 'react'
import { getWallets } from '@wallet-standard/app'
import { Connection, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui'
import { commerceProgramId, devnetRpcUrl } from '@/lib/solana'

const connection = new Connection(devnetRpcUrl, 'confirmed')
const explorer = 'https://explorer.solana.com'

export default function DashboardPage() {
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState<number | null>(null)
  const [history, setHistory] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function load() {
    setBusy(true)
    setError('')
    try {
      const wallet = getWallets().get().find(w => w.chains.includes('solana:devnet') && 'standard:connect' in w.features)
      if (!wallet) throw new Error('Open this page in a Solana wallet browser or enable a wallet extension.')
      const feature = wallet.features['standard:connect'] as { connect(): Promise<{ accounts: readonly { address: string }[] }> }
      const { accounts } = await feature.connect()
      if (!accounts[0]) throw new Error('Choose a wallet account to continue.')
      const key = new PublicKey(accounts[0].address)
      setAddress(key.toBase58())
      setBalance(null)
      setHistory([])
      const [lamports, transactions] = await Promise.all([
        connection.getBalance(key), connection.getSignaturesForAddress(key, { limit: 5 }),
      ])
      setBalance(lamports / LAMPORTS_PER_SOL)
      setHistory(transactions.map(tx => tx.signature))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your wallet.')
    } finally { setBusy(false) }
  }
  return <main className="min-h-screen bg-surface px-5 py-8 text-ink">
    <div className="mx-auto max-w-4xl space-y-7">
      <header className="flex items-center justify-between"><Logo /><span className="text-sm text-muted">Solana devnet</span></header>
      <h1 className="font-display text-3xl font-semibold">Your dashboard</h1>
      <section className="space-y-4 rounded-3xl bg-navy-900 p-8 text-white">
        <h2>Wallet balance</h2><p className="font-display text-4xl">{balance === null ? '—' : balance.toLocaleString()} SOL</p>
        {address && <p className="break-all font-mono text-sm">{address}</p>}
        <Button disabled={busy} onClick={load}>{busy ? 'Loading…' : address ? 'Refresh wallet' : 'Connect wallet'}</Button>
        {error && <p role="alert">{error}</p>}
      </section>
      <section className="rounded-2xl border bg-white p-6"><h2 className="mb-3 text-xl font-semibold">Recent wallet activity</h2>
        {history.length ? <ul>{history.map(sig => <li key={sig}><a className="block truncate py-2 text-plug-700 underline" href={explorer+'/tx/'+sig+'?cluster=devnet'}>{sig}</a></li>)}</ul>
        : <p className="text-muted">{balance !== null ? 'No recent devnet transactions.' : 'Connect and load your wallet to view transactions.'}</p>}
      </section>
      <a className="text-plug-700 underline" href={explorer+'/address/'+commerceProgramId+'?cluster=devnet'}>View Skulplug contract on Explorer</a>
    </div>
  </main>
}
