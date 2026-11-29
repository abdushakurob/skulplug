import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import {
  anchorDiscriminator,
  decodeContributionAccount,
  decodeGroupAccount,
  decodeI64LE,
  decodeU64LE,
  encodeI64LE,
  encodeU64LE,
  tokenAmountToBaseUnits,
} from './codec.ts'

test('Anchor discriminators follow the program namespace convention', async () => {
  const actual = await anchorDiscriminator('global', 'create_group')
  const expected = createHash('sha256').update('global:create_group').digest().subarray(0, 8)
  assert.deepEqual(Array.from(actual), Array.from(expected))
})

test('integer codecs preserve unsigned and signed little-endian values', () => {
  const unsigned = 123456789012345n
  assert.equal(decodeU64LE(encodeU64LE(unsigned), 0), unsigned)

  const signed = -123456789n
  assert.equal(decodeI64LE(encodeI64LE(signed), 0), signed)
  assert.throws(() => encodeU64LE(-1n), /unsigned 64-bit range/)
  assert.throws(() => encodeI64LE(0x8000_0000_0000_0000n), /signed 64-bit range/)
})

test('campaign token amounts use exact base units and reject excess precision', () => {
  assert.equal(tokenAmountToBaseUnits('12.340001', 6), 12340001n)
  assert.equal(tokenAmountToBaseUnits('3', 6), 3000000n)
  assert.throws(() => tokenAmountToBaseUnits('1.0000001', 6), /decimal places/)
  assert.throws(() => tokenAmountToBaseUnits('0', 6), /greater than zero/)
})

test('group and contribution account decoders validate their layouts', () => {
  const groupDiscriminator = new Uint8Array(8).fill(1)
  const groupData = new Uint8Array(180)
  groupData.set(groupDiscriminator)
  groupData.set(new Uint8Array(32).fill(2), 8)
  groupData.set(encodeU64LE(5000000n), 112)
  groupData.set(encodeU64LE(1750000n), 120)
  groupData.set(encodeI64LE(2000000000n), 136)
  groupData.set([2, 1, 0], 176)
  const group = decodeGroupAccount(groupData, groupDiscriminator)
  assert.equal(group.target, 5000000n)
  assert.equal(group.total, 1750000n)
  assert.equal(group.expiresAt, 2000000000n)
  assert.equal(group.contributionMode, 2)
  assert.throws(() => decodeGroupAccount(groupData, new Uint8Array(8)), /not a SkulPlug group/)

  const contributionDiscriminator = new Uint8Array(8).fill(3)
  const contributionData = new Uint8Array(88)
  contributionData.set(contributionDiscriminator)
  contributionData.set(new Uint8Array(32).fill(4), 8)
  contributionData.set(new Uint8Array(32).fill(5), 40)
  contributionData.set(encodeU64LE(250000n), 80)
  const contribution = decodeContributionAccount(contributionData, contributionDiscriminator)
  assert.equal(contribution.paid, 250000n)
  assert.equal(contribution.contributor[0], 5)
  assert.throws(
    () => decodeContributionAccount(contributionData, new Uint8Array(8)),
    /not a SkulPlug contribution/,
  )
})
