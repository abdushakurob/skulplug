import {
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from '@solana/web3.js'
import { Buffer } from 'buffer'
import { commerceProgramId, devnetUsdcMint, solanaConnection } from '@/lib/solana'
import {
  anchorDiscriminator,
  concatBytes,
  decodeContributionAccount,
  decodeGroupAccount,
  decodeU64LE,
  encodeI64LE,
  encodeU64LE,
  tokenAmountToBaseUnits,
} from './codec'
import type {
  CampaignActivity,
  CampaignChainState,
  CampaignContributor,
  CampaignStatus,
} from './types'

export const CAMPAIGN_TOKEN_DECIMALS = 6
export const CAMPAIGN_TOKEN_LABEL = 'Devnet USDC'

const DEVNET_GENESIS_HASH = 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1'
const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey(
  'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
)
const PROGRAM_ID = new PublicKey(commerceProgramId)
const MINT = new PublicKey(devnetUsdcMint)

function randomU64(): bigint {
  let value = 0n
  for (const [index, byte] of crypto.getRandomValues(new Uint8Array(8)).entries()) {
    value |= BigInt(byte) << BigInt(index * 8)
  }
  return value || 1n
}

function associatedTokenAddress(owner: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [owner.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), MINT.toBuffer()],
    ASSOCIATED_TOKEN_PROGRAM_ID,
  )[0]
}

function groupAddress(creator: PublicKey, id: bigint): PublicKey {
  return PublicKey.findProgramAddressSync(
    [new TextEncoder().encode('group'), creator.toBuffer(), encodeU64LE(id)],
    PROGRAM_ID,
  )[0]
}

function contributionAddress(group: PublicKey, contributor: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [
      new TextEncoder().encode('contribution'),
      group.toBuffer(),
      contributor.toBuffer(),
    ],
    PROGRAM_ID,
  )[0]
}

function associatedTokenInstruction(payer: PublicKey, owner: PublicKey): TransactionInstruction {
  const address = associatedTokenAddress(owner)
  return new TransactionInstruction({
    programId: ASSOCIATED_TOKEN_PROGRAM_ID,
    keys: [
      { pubkey: payer, isSigner: true, isWritable: true },
      { pubkey: address, isSigner: false, isWritable: true },
      { pubkey: owner, isSigner: false, isWritable: false },
      { pubkey: MINT, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    ],
    data: Buffer.from(Uint8Array.of(1)),
  })
}

async function instruction(
  name: string,
  keys: ConstructorParameters<typeof TransactionInstruction>[0]['keys'],
  args: Uint8Array = new Uint8Array(),
): Promise<TransactionInstruction> {
  const discriminator = await anchorDiscriminator('global', name)
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys,
    data: Buffer.from(concatBytes(discriminator, args)),
  })
}

async function verifyDevnetConfiguration(): Promise<void> {
  const [genesisHash, programAccount, mintAccount] = await Promise.all([
    solanaConnection.getGenesisHash(),
    solanaConnection.getAccountInfo(PROGRAM_ID, 'confirmed'),
    solanaConnection.getAccountInfo(MINT, 'confirmed'),
  ])
  if (genesisHash !== DEVNET_GENESIS_HASH) {
    throw new Error('Campaigns are configured for Solana Devnet. Select the Devnet RPC endpoint.')
  }
  if (!programAccount?.executable) {
    throw new Error(`The SkulPlug program is not deployed at ${PROGRAM_ID.toBase58()} on Devnet.`)
  }
  if (!mintAccount || !mintAccount.owner.equals(TOKEN_PROGRAM_ID) || mintAccount.data.length < 45) {
    throw new Error('The configured Devnet USDC mint is unavailable or is not a classic SPL Token mint.')
  }
  if (mintAccount.data[44] !== CAMPAIGN_TOKEN_DECIMALS) {
    throw new Error('The configured Devnet USDC mint has unexpected token decimals.')
  }
}

async function readGroup(group: PublicKey) {
  await verifyDevnetConfiguration()
  const account = await solanaConnection.getAccountInfo(group, 'confirmed')
  if (!account) throw new Error('Campaign account was not found on Solana Devnet.')
  if (!account.owner.equals(PROGRAM_ID)) {
    throw new Error('Campaign account is not owned by the configured SkulPlug program.')
  }
  const discriminator = await anchorDiscriminator('account', 'Group')
  const state = decodeGroupAccount(account.data, discriminator)
  const creator = new PublicKey(state.creator)
  const beneficiary = new PublicKey(state.beneficiary)
  const mint = new PublicKey(state.mint)
  if (!mint.equals(MINT)) {
    throw new Error('This campaign uses a token mint that this demo does not support.')
  }
  const statuses: CampaignStatus[] = ['active', 'settled', 'refunding']
  const status = statuses[state.status]
  if (!status) throw new Error('Campaign has an unknown on-chain status.')
  return { creator, beneficiary, mint, state, status }
}

function readBase64(value: string): Uint8Array {
  const binary = atob(value)
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

async function getActivity(group: PublicKey): Promise<CampaignActivity[]> {
  const eventDiscriminator = await anchorDiscriminator('event', 'GroupContribution')
  const signatures = await solanaConnection.getSignaturesForAddress(group, { limit: 25 }, 'confirmed')
  const confirmed = signatures.filter((signature) => signature.err === null)
  const transactions = await Promise.all(
    confirmed.map((signature) =>
      solanaConnection.getTransaction(signature.signature, {
        commitment: 'confirmed',
        maxSupportedTransactionVersion: 0,
      }),
    ),
  )

  const activity: CampaignActivity[] = []
  for (let index = 0; index < transactions.length; index += 1) {
    const transaction = transactions[index]
    if (!transaction || transaction.meta?.err) continue
    for (const log of transaction.meta?.logMessages ?? []) {
      if (!log.startsWith('Program data: ')) continue
      const event = readBase64(log.slice('Program data: '.length))
      if (event.length !== 80) continue
      if (!eventDiscriminator.every((byte, position) => event[position] === byte)) continue
      const eventGroup = new PublicKey(event.slice(8, 40))
      if (!eventGroup.equals(group)) continue
      activity.push({
        contributor: new PublicKey(event.slice(40, 72)).toBase58(),
        amount: decodeU64LE(event, 72),
        signature: confirmed[index].signature,
        blockTime: transaction.blockTime ?? null,
      })
    }
  }
  return activity
}

export function parseCampaignAmount(value: string): bigint {
  return tokenAmountToBaseUnits(value, CAMPAIGN_TOKEN_DECIMALS)
}

export async function buildCreateCampaignTransaction(input: {
  creatorAddress: string
  beneficiaryAddress: string
  target: bigint
  expiresAt: number
}): Promise<{ transaction: Transaction; groupAddress: string }> {
  await verifyDevnetConfiguration()
  const creator = new PublicKey(input.creatorAddress)
  const beneficiary = new PublicKey(input.beneficiaryAddress)
  const id = randomU64()
  const group = groupAddress(creator, id)
  const vault = associatedTokenAddress(group)
  const createGroup = await instruction(
    'create_group',
    [
      { pubkey: creator, isSigner: true, isWritable: true },
      { pubkey: creator, isSigner: true, isWritable: false },
      { pubkey: beneficiary, isSigner: false, isWritable: false },
      { pubkey: MINT, isSigner: false, isWritable: false },
      { pubkey: group, isSigner: false, isWritable: true },
      { pubkey: vault, isSigner: false, isWritable: true },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    concatBytes(
      encodeU64LE(id),
      encodeU64LE(input.target),
      Uint8Array.of(2),
      Uint8Array.of(1),
      encodeU64LE(0n),
      encodeI64LE(BigInt(input.expiresAt)),
      crypto.getRandomValues(new Uint8Array(32)),
    ),
  )
  return {
    transaction: new Transaction()
      .add(associatedTokenInstruction(creator, beneficiary))
      .add(createGroup),
    groupAddress: group.toBase58(),
  }
}

export async function buildContributionTransaction(input: {
  groupAddress: string
  contributorAddress: string
  amount: bigint
}): Promise<Transaction> {
  const group = new PublicKey(input.groupAddress)
  const contributor = new PublicKey(input.contributorAddress)
  const campaign = await readGroup(group)
  if (campaign.status !== 'active') throw new Error('This campaign is no longer accepting contributions.')
  if (Number(campaign.state.expiresAt) <= Math.floor(Date.now() / 1000)) {
    throw new Error('This campaign has expired and cannot accept contributions.')
  }
  if (campaign.state.total + input.amount > campaign.state.target) {
    throw new Error('Contribution exceeds the remaining campaign amount.')
  }

  const contribution = contributionAddress(group, contributor)
  const createContribution = await instruction(
    'contribute',
    [
      { pubkey: contributor, isSigner: true, isWritable: true },
      { pubkey: contributor, isSigner: true, isWritable: true },
      { pubkey: group, isSigner: false, isWritable: true },
      { pubkey: campaign.beneficiary, isSigner: false, isWritable: false },
      { pubkey: campaign.mint, isSigner: false, isWritable: false },
      { pubkey: contribution, isSigner: false, isWritable: true },
      {
        pubkey: associatedTokenAddress(contributor),
        isSigner: false,
        isWritable: true,
      },
      {
        pubkey: associatedTokenAddress(campaign.beneficiary),
        isSigner: false,
        isWritable: true,
      },
      {
        pubkey: associatedTokenAddress(group),
        isSigner: false,
        isWritable: true,
      },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    encodeU64LE(input.amount),
  )
  return new Transaction()
    .add(associatedTokenInstruction(contributor, contributor))
    .add(createContribution)
}

export async function buildSettleCampaignTransaction(input: {
  groupAddress: string
  authorityAddress: string
}): Promise<Transaction> {
  const group = new PublicKey(input.groupAddress)
  const authority = new PublicKey(input.authorityAddress)
  const campaign = await readGroup(group)
  if (campaign.status !== 'active' || campaign.state.total !== campaign.state.target) {
    throw new Error('The campaign target has not been reached or the campaign is no longer active.')
  }
  const settle = await instruction('settle_group', [
    { pubkey: authority, isSigner: true, isWritable: false },
    { pubkey: group, isSigner: false, isWritable: true },
    { pubkey: campaign.beneficiary, isSigner: false, isWritable: false },
    { pubkey: campaign.mint, isSigner: false, isWritable: false },
    {
      pubkey: associatedTokenAddress(campaign.beneficiary),
      isSigner: false,
      isWritable: true,
    },
    { pubkey: associatedTokenAddress(group), isSigner: false, isWritable: true },
    { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
  ])
  return new Transaction()
    .add(associatedTokenInstruction(authority, campaign.beneficiary))
    .add(settle)
}

export async function buildCancelCampaignTransaction(input: {
  groupAddress: string
  creatorAddress: string
}): Promise<Transaction> {
  const group = new PublicKey(input.groupAddress)
  const creator = new PublicKey(input.creatorAddress)
  const campaign = await readGroup(group)
  if (!campaign.creator.equals(creator)) {
    throw new Error('Only the campaign creator can cancel this campaign.')
  }
  if (campaign.status !== 'active') throw new Error('This campaign is no longer active.')
  return new Transaction().add(
    await instruction('cancel_group', [
      { pubkey: creator, isSigner: true, isWritable: false },
      { pubkey: group, isSigner: false, isWritable: true },
    ]),
  )
}

export async function buildExpireCampaignTransaction(groupAddressValue: string): Promise<Transaction> {
  const group = new PublicKey(groupAddressValue)
  const campaign = await readGroup(group)
  if (campaign.status !== 'active') throw new Error('This campaign is no longer active.')
  if (Number(campaign.state.expiresAt) > Math.floor(Date.now() / 1000)) {
    throw new Error('This campaign deadline has not passed.')
  }
  return new Transaction().add(
    await instruction('expire_group', [{ pubkey: group, isSigner: false, isWritable: true }]),
  )
}

export async function buildClaimRefundTransaction(input: {
  groupAddress: string
  contributorAddress: string
}): Promise<Transaction> {
  const group = new PublicKey(input.groupAddress)
  const contributor = new PublicKey(input.contributorAddress)
  const campaign = await readGroup(group)
  if (campaign.status !== 'refunding') throw new Error('Refunds are not available for this campaign.')
  const contribution = contributionAddress(group, contributor)
  const contributionAccount = await solanaConnection.getAccountInfo(contribution, 'confirmed')
  if (!contributionAccount) throw new Error('No contribution account was found for this wallet.')
  const discriminator = await anchorDiscriminator('account', 'Contribution')
  const contributionState = decodeContributionAccount(contributionAccount.data, discriminator)
  if (contributionState.paid <= 0n) throw new Error('This wallet has no remaining amount to refund.')

  const claim = await instruction('claim_refund', [
    { pubkey: contributor, isSigner: true, isWritable: false },
    { pubkey: group, isSigner: false, isWritable: false },
    { pubkey: campaign.mint, isSigner: false, isWritable: false },
    { pubkey: contribution, isSigner: false, isWritable: true },
    {
      pubkey: associatedTokenAddress(contributor),
      isSigner: false,
      isWritable: true,
    },
    { pubkey: associatedTokenAddress(group), isSigner: false, isWritable: true },
    { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
  ])
  return new Transaction()
    .add(associatedTokenInstruction(contributor, contributor))
    .add(claim)
}

export async function fetchCampaignChainState(groupAddressValue: string): Promise<CampaignChainState> {
  const group = new PublicKey(groupAddressValue)
  const campaign = await readGroup(group)
  const contributionDiscriminator = await anchorDiscriminator('account', 'Contribution')
  const contributionAccounts = await solanaConnection.getProgramAccounts(PROGRAM_ID, {
    commitment: 'confirmed',
    filters: [
      { dataSize: 88 },
      { memcmp: { offset: 8, bytes: group.toBase58() } },
    ],
  })
  const contributors: CampaignContributor[] = contributionAccounts
    .map(({ account }) => {
      const contribution = decodeContributionAccount(account.data, contributionDiscriminator)
      return {
        address: new PublicKey(contribution.contributor).toBase58(),
        paid: contribution.paid,
      }
    })
    .filter((contributor) => contributor.paid > 0n)
    .sort((left, right) => (left.paid < right.paid ? 1 : left.paid > right.paid ? -1 : 0))

  let activity: CampaignActivity[] = []
  let activityWarning: string | undefined
  try {
    activity = await getActivity(group)
  } catch (error) {
    activityWarning =
      error instanceof Error ? error.message : 'On-chain contribution history could not be loaded.'
  }

  return {
    address: group.toBase58(),
    creator: campaign.creator.toBase58(),
    beneficiary: campaign.beneficiary.toBase58(),
    mint: campaign.mint.toBase58(),
    target: campaign.state.target,
    total: campaign.state.total,
    expiresAt: Number(campaign.state.expiresAt),
    status: campaign.status,
    contributors,
    activity,
    activityWarning,
  }
}

export async function verifyCampaignGroup(groupAddressValue: string, creatorAddress: string) {
  const campaign = await readGroup(new PublicKey(groupAddressValue))
  if (campaign.creator.toBase58() !== creatorAddress) {
    throw new Error('The on-chain campaign creator does not match the connected wallet.')
  }
  return campaign
}
