export async function anchorDiscriminator(namespace: string, name: string): Promise<Uint8Array> {
  const input = new TextEncoder().encode(`${namespace}:${name}`)
  const digest = await crypto.subtle.digest('SHA-256', input)
  return new Uint8Array(digest).slice(0, 8)
}

export function encodeU64LE(value: bigint): Uint8Array {
  if (value < 0n || value > 0xffff_ffff_ffff_ffffn) {
    throw new Error('Value is outside the unsigned 64-bit range.')
  }
  const bytes = new Uint8Array(8)
  let remainder = value
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number(remainder & 0xffn)
    remainder >>= 8n
  }
  return bytes
}

export function encodeI64LE(value: bigint): Uint8Array {
  if (value < -0x8000_0000_0000_0000n || value > 0x7fff_ffff_ffff_ffffn) {
    throw new Error('Value is outside the signed 64-bit range.')
  }
  return encodeU64LE(BigInt.asUintN(64, value))
}

export function decodeU64LE(bytes: Uint8Array, offset: number): bigint {
  if (offset < 0 || offset + 8 > bytes.length) {
    throw new Error('Not enough bytes to decode a 64-bit value.')
  }
  let value = 0n
  for (let index = 7; index >= 0; index -= 1) {
    value = (value << 8n) | BigInt(bytes[offset + index])
  }
  return value
}

export function decodeI64LE(bytes: Uint8Array, offset: number): bigint {
  return BigInt.asIntN(64, decodeU64LE(bytes, offset))
}

export interface DecodedGroupAccount {
  creator: Uint8Array
  beneficiary: Uint8Array
  mint: Uint8Array
  id: bigint
  target: bigint
  total: bigint
  expiresAt: bigint
  contributionMode: number
  settlementMode: number
  status: number
}

export function decodeGroupAccount(
  bytes: Uint8Array,
  expectedDiscriminator: Uint8Array,
): DecodedGroupAccount {
  if (bytes.length !== 180 || expectedDiscriminator.length !== 8) {
    throw new Error('Invalid group account size.')
  }
  for (let index = 0; index < expectedDiscriminator.length; index += 1) {
    if (bytes[index] !== expectedDiscriminator[index]) {
      throw new Error('Account is not a SkulPlug group.')
    }
  }

  return {
    creator: bytes.slice(8, 40),
    beneficiary: bytes.slice(40, 72),
    mint: bytes.slice(72, 104),
    id: decodeU64LE(bytes, 104),
    target: decodeU64LE(bytes, 112),
    total: decodeU64LE(bytes, 120),
    expiresAt: decodeI64LE(bytes, 136),
    contributionMode: bytes[176],
    settlementMode: bytes[177],
    status: bytes[178],
  }
}

export interface DecodedContributionAccount {
  group: Uint8Array
  contributor: Uint8Array
  assignedAmount: bigint
  paid: bigint
}

export function decodeContributionAccount(
  bytes: Uint8Array,
  expectedDiscriminator: Uint8Array,
): DecodedContributionAccount {
  if (bytes.length !== 88 || expectedDiscriminator.length !== 8) {
    throw new Error('Invalid contribution account size.')
  }
  for (let index = 0; index < expectedDiscriminator.length; index += 1) {
    if (bytes[index] !== expectedDiscriminator[index]) {
      throw new Error('Account is not a SkulPlug contribution.')
    }
  }

  return {
    group: bytes.slice(8, 40),
    contributor: bytes.slice(40, 72),
    assignedAmount: decodeU64LE(bytes, 72),
    paid: decodeU64LE(bytes, 80),
  }
}

export function tokenAmountToBaseUnits(value: string, decimals: number): bigint {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    throw new Error('Invalid token decimals.')
  }
  const trimmed = value.trim()
  const match = /^(\d+)(?:\.(\d+))?$/.exec(trimmed)
  if (!match) throw new Error('Enter a valid positive token amount.')
  const fraction = match[2] ?? ''
  if (fraction.length > decimals) {
    throw new Error(`Amount supports at most ${decimals} decimal places.`)
  }
  const scale = 10n ** BigInt(decimals)
  const baseUnits = BigInt(match[1]) * scale + BigInt(fraction.padEnd(decimals, '0') || '0')
  if (baseUnits <= 0n) throw new Error('Amount must be greater than zero.')
  return baseUnits
}

export function formatTokenAmount(value: bigint, decimals: number): string {
  const scale = 10n ** BigInt(decimals)
  const whole = value / scale
  const fraction = (value % scale).toString().padStart(decimals, '0').replace(/0+$/, '')
  return fraction ? `${whole}.${fraction}` : whole.toString()
}

export function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0))
  let offset = 0
  for (const part of parts) {
    result.set(part, offset)
    offset += part.length
  }
  return result
}
