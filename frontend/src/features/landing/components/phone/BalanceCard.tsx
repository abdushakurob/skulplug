import { PHONE } from '../../data/phone'

export function BalanceCard() {
  const { label, amount, currency, reserved } = PHONE.balance

  return (
    <div className="gradient-balance flex flex-col gap-1.5 rounded-[20px] bg-navy-900 p-4">
      <p className="text-xs text-white/70">{label}</p>

      <div className="flex items-baseline gap-1.5">
        <span className="font-display text-[30px] font-bold tracking-[-1.2px] text-white">{amount}</span>
        <span className="text-[13px] font-medium text-white/70">{currency}</span>
      </div>

      <div className="flex items-center gap-1.5 self-start rounded-full bg-white/10 px-2.5 py-1">
        <span className="size-1.5 rounded-full bg-pending-on-dark" aria-hidden="true" />
        <span className="text-[11px] font-medium text-white/90">{reserved}</span>
      </div>
    </div>
  )
}