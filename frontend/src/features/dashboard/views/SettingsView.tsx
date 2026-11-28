import { useState, type FormEvent } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Database,
  ExternalLink,
  RefreshCw,
  Save,
  Store,
  Wallet,
} from 'lucide-react'
import { commerceProgramId } from '@/lib/solana'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import type { CampusLocation, UserProfile } from '../types'
import { explorerAddressUrl, formatRelativeDate, shortenAddress } from '../utils'

function CampusProfileForm({
  profile,
  onSave,
}: {
  profile: UserProfile
  onSave: (patch: Partial<UserProfile>) => Promise<void>
}) {
  const [fullName, setFullName] = useState(profile.fullName)
  const [handle, setHandle] = useState(profile.handle)
  const [university, setUniversity] = useState(profile.university)
  const [campus, setCampus] = useState<CampusLocation>(profile.campus)
  const [department, setDepartment] = useState(profile.department)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const normalizedHandle = handle.trim()
        ? handle.trim().startsWith('@')
          ? handle.trim()
          : `@${handle.trim()}`
        : profile.handle
      await onSave({
        fullName: fullName.trim() || profile.fullName,
        handle: normalizedHandle,
        university: university.trim() || 'FUTMinna',
        campus,
        department: department.trim(),
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-[22px] border border-border bg-white p-6 shadow-2xs"
    >
      <h2 className="font-display text-base font-bold text-ink">Campus Profile</h2>
      <p className="mt-0.5 text-xs text-muted">
        Saved to your Supabase Auth metadata and <code className="font-mono">profiles</code> table.
      </p>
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
            placeholder="e.g., 400L Computer Science"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
          />
        </label>
      </div>
      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-plug-600 px-5 text-xs font-semibold text-white hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={14} />
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </div>
    </form>
  )
}

export function SettingsView({ onOpenWalletModal }: { onOpenWalletModal: () => void }) {
  const wallet = useWallet()
  const {
    profile,
    supabaseTablesReady,
    loadingData,
    reloadData,
    updateProfile,
    toggleBusinessMode,
  } = useDashboard()

  const [schemaInfoOpen, setSchemaInfoOpen] = useState(false)

  const profileKey = `${profile.fullName}|${profile.handle}|${profile.university}|${profile.campus}|${profile.department}`

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">Settings</h1>
        <p className="mt-0.5 text-sm text-muted">
          Manage your Supabase campus profile, Solana Devnet wallet, and database connection.
        </p>
      </div>

      {/* Campus Profile Editor */}
      <CampusProfileForm key={profileKey} profile={profile} onSave={updateProfile} />

      {/* Solana Wallet Status Card */}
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
                  ? `${wallet.walletName} • ${shortenAddress(wallet.address, 6)}${
                      wallet.lastUpdated
                        ? ` • Synced ${formatRelativeDate(wallet.lastUpdated)}`
                        : ''
                    }`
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
              {wallet.connected ? 'Manage / Switch' : 'Connect Wallet'}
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
            View campus contract <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Campus Business Mode Toggle */}
      <div className="flex items-center justify-between rounded-[22px] border border-border bg-white p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-plug-50 text-plug-600">
            <Store size={18} />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-ink">Campus Business Mode</p>
            <p className="text-xs text-muted">
              Enable Solana Pay Counter QR &amp; campus order tracking on your dashboard
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={profile.businessMode}
          onClick={() => void toggleBusinessMode()}
          className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${
            profile.businessMode ? 'bg-plug-600' : 'bg-slate-300'
          }`}
        >
          <span
            className={`block size-5 rounded-full bg-white shadow-xs transition-transform ${
              profile.businessMode ? 'translate-x-5.5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Supabase Database Status Card */}
      <div className="rounded-[22px] border border-border bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={`flex size-10 items-center justify-center rounded-xl ${
                supabaseTablesReady
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-amber-50 text-amber-600'
              }`}
            >
              <Database size={18} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-bold text-ink">
                  Supabase Database Status
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    supabaseTablesReady
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {supabaseTablesReady ? 'Connected to Supabase Postgres' : 'Local Cache Fallback'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted">
                {supabaseTablesReady
                  ? 'Listings, escrows, split bills, offline relay records, and counter orders sync live.'
                  : 'Shared Postgres tables were not detected yet. Using browser storage until tables exist.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loadingData}
            onClick={() => void reloadData()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={13} className={loadingData ? 'animate-spin' : ''} />
            Re-check Connection
          </button>
        </div>

        {!supabaseTablesReady && (
          <div className="mt-4 border-t border-border pt-3">
            <button
              type="button"
              onClick={() => setSchemaInfoOpen((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-plug-700 hover:underline"
            >
              {schemaInfoOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              How to enable shared multi-user cloud tables
            </button>
            {schemaInfoOpen && (
              <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-body">
                Paste and run <code className="font-mono font-semibold">supabase/schema.sql</code> in
                your Supabase Dashboard <strong>SQL Editor</strong> to create the{' '}
                <code className="font-mono">profiles</code>, <code className="font-mono">listings</code>,{' '}
                <code className="font-mono">escrows</code>, <code className="font-mono">split_bills</code>,{' '}
                <code className="font-mono">offline_payments</code>, and{' '}
                <code className="font-mono">business_orders</code> tables, then click{' '}
                <strong>Re-check Connection</strong>.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
