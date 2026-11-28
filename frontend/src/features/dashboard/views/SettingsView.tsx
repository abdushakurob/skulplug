import { useState, type FormEvent } from 'react'
import { ExternalLink, RotateCcw, Save, Store, Wallet } from 'lucide-react'
import { commerceProgramId } from '@/lib/solana'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import type { CampusLocation } from '../types'
import { explorerAddressUrl, shortenAddress } from '../utils'

export function SettingsView({ onOpenWalletModal }: { onOpenWalletModal: () => void }) {
  const wallet = useWallet()
  const {
    profile,
    businessMode,
    offlineReserveUsdc,
    updateProfile,
    toggleBusinessMode,
    updateOfflineReserve,
    resetDemoData,
  } = useDashboard()

  const [fullName, setFullName] = useState(profile.fullName)
  const [handle, setHandle] = useState(profile.handle)
  const [university, setUniversity] = useState(profile.university)
  const [campus, setCampus] = useState<CampusLocation>(profile.campus)
  const [department, setDepartment] = useState(profile.department)

  const handleSave = (e: FormEvent) => {
    e.preventDefault()
    updateProfile({
      fullName: fullName.trim() || profile.fullName,
      handle: handle.startsWith('@') ? handle.trim() : `@${handle.trim()}`,
      university: university.trim() || 'FUTMinna',
      campus,
      campusShort: campus === 'Gidan Kwano' ? 'GK' : 'Bosso',
      department: department.trim(),
    })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">Settings</h1>
        <p className="mt-0.5 text-sm text-muted">
          Manage your campus profile, persistent Solana Devnet wallet, and counter preferences.
        </p>
      </div>

      {/* Campus Profile */}
      <form
        onSubmit={handleSave}
        className="rounded-[22px] border border-border bg-white p-6 shadow-2xs"
      >
        <h2 className="font-display text-base font-bold text-ink">Campus Profile</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-muted">Full Name</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-muted">SkulPlug Handle</span>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-muted">University</span>
            <input
              type="text"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-muted">Campus Location</span>
            <select
              value={campus}
              onChange={(e) => setCampus(e.target.value as CampusLocation)}
              className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            >
              <option value="Gidan Kwano">Gidan Kwano</option>
              <option value="Bosso">Bosso</option>
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-muted">Level &amp; Department</span>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            />
          </label>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-plug-600 px-5 text-xs font-semibold text-white hover:bg-plug-700"
          >
            <Save size={14} />
            Save Profile
          </button>
        </div>
      </form>

      {/* Wallet Persistence & Contract */}
      <div className="rounded-[22px] border border-border bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#eef2fb] text-[#0e2560]">
              <Wallet size={20} />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-ink">Solana Devnet Wallet</h2>
              <p className="text-xs text-muted">
                {wallet.connected
                  ? `${wallet.walletName} • ${shortenAddress(wallet.address, 6)} (Persists across refresh)`
                  : 'No wallet connected yet.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenWalletModal}
              className="h-9 cursor-pointer rounded-full bg-[#0b1936] px-4 text-xs font-semibold text-white hover:bg-plug-600"
            >
              {wallet.connected ? 'Manage / Switch Wallet' : 'Connect Wallet'}
            </button>
            {wallet.connected && (
              <button
                type="button"
                onClick={() => void wallet.disconnect()}
                className="h-9 cursor-pointer rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                Disconnect
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs">
          <span className="text-muted">
            Campus Commerce Program:{' '}
            <code className="font-mono text-ink">{shortenAddress(commerceProgramId, 8)}</code>
          </span>
          <a
            href={explorerAddressUrl(commerceProgramId)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-plug-700 hover:underline"
          >
            View on Solana Explorer <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Business Mode & Demo Reset */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-[22px] border border-border bg-white p-5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-plug-50 text-plug-600">
              <Store size={18} />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-ink">Campus Business Mode</p>
              <p className="text-xs text-muted">Counter QR &amp; order tracking</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={businessMode}
            onClick={toggleBusinessMode}
            className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${
              businessMode ? 'bg-plug-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`block size-5 rounded-full bg-white shadow-xs transition-transform ${
                businessMode ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between rounded-[22px] border border-border bg-white p-5">
          <div>
            <p className="font-display text-sm font-bold text-ink">Offline Reserve Cap</p>
            <p className="text-xs text-muted">{offlineReserveUsdc.toFixed(2)} USDC allocated</p>
          </div>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={offlineReserveUsdc}
            onChange={(e) => updateOfflineReserve(Number(e.target.value))}
            className="w-28 accent-plug-600"
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-[22px] border border-border bg-white p-5">
        <div>
          <p className="font-display text-sm font-bold text-ink">Reset Demo Campus State</p>
          <p className="text-xs text-muted">
            Restore initial FUTMinna listings, escrows, split bills, and offline queue.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body hover:bg-surface"
        >
          <RotateCcw size={13} />
          Reset Demo Data
        </button>
      </div>
    </div>
  )
}
