const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const anchor = require('@coral-xyz/anchor');
const {
  createMint, getOrCreateAssociatedTokenAccount, getAssociatedTokenAddressSync,
  mintTo, getAccount, TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID,
} = require('@solana/spl-token');

const { Keypair, PublicKey, SystemProgram, Connection } = anchor.web3;
const endpoint = process.env.ANCHOR_PROVIDER_URL || 'https://api.devnet.solana.com';
const walletPath = process.env.ANCHOR_WALLET || path.join(process.env.HOME, '.config/solana/id.json');
const payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(walletPath, 'utf8'))));
const connection = new Connection(endpoint, 'confirmed');
const provider = new anchor.AnchorProvider(connection, new anchor.Wallet(payer), { commitment: 'confirmed' });
anchor.setProvider(provider);
const idl = JSON.parse(fs.readFileSync(path.join(__dirname, '../target/idl/skulplug.json'), 'utf8'));
const program = new anchor.Program(idl, provider);
const reference = Buffer.alloc(32, 7);
const token = (n) => new anchor.BN(n * 1_000_000);
const groupId = () => new anchor.BN((BigInt(Date.now()) * 1_000n + BigInt(Math.floor(Math.random() * 1_000))).toString());
const future = () => new anchor.BN(Math.floor(Date.now() / 1000) + 3600);

function groupAddress(id) {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('group'), payer.publicKey.toBuffer(), id.toArrayLike(Buffer, 'le', 8)], program.programId,
  )[0];
}
function escrowAddress(id) {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('escrow'), payer.publicKey.toBuffer(), id.toArrayLike(Buffer, 'le', 8)], program.programId,
  )[0];
}
function contributionAddress(group, contributor) {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('contribution'), group.toBuffer(), contributor.toBuffer()], program.programId,
  )[0];
}
async function balance(address) {
  return Number((await getAccount(connection, address)).amount);
}
async function run() {
  assert.equal(connection.rpcEndpoint.includes('devnet'), true, 'Test must run on devnet');
  const mint = await createMint(connection, payer, payer.publicKey, null, 6);
  const beneficiary = Keypair.generate();
  const arbiter = Keypair.generate();
  const payerTokens = (await getOrCreateAssociatedTokenAccount(connection, payer, mint, payer.publicKey)).address;
  const beneficiaryTokens = (await getOrCreateAssociatedTokenAccount(connection, payer, mint, beneficiary.publicKey)).address;
  await mintTo(connection, payer, mint, payerTokens, payer, 20_000_000);
  const common = { sponsor: payer.publicKey, creator: payer.publicKey, beneficiary: beneficiary.publicKey,
    mint, tokenProgram: TOKEN_PROGRAM_ID, associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
    systemProgram: SystemProgram.programId };

  let before = await balance(beneficiaryTokens);
  await program.methods.directPayment(token(1), [...reference]).accountsStrict({
    sender: payer.publicKey, recipient: beneficiary.publicKey, mint,
    senderTokens: payerTokens, recipientTokens: beneficiaryTokens, tokenProgram: TOKEN_PROGRAM_ID,
  }).rpc();
  assert.equal(await balance(beneficiaryTokens), before + 1_000_000);
  console.log('direct payment passed');

  async function createGroup(contributionMode, settlementMode, target, fixed) {
    const id = groupId();
    const group = groupAddress(id);
    const vault = getAssociatedTokenAddressSync(mint, group, true);
    await program.methods.createGroup(id, token(target), contributionMode, settlementMode,
      token(fixed), future(), [...reference]).accountsStrict({ ...common, group, vault }).rpc();
    return { group, vault };
  }
  async function contribute({ group, vault }, amount) {
    await program.methods.contribute(token(amount)).accountsStrict({
      sponsor: payer.publicKey, contributor: payer.publicKey, group,
      beneficiary: beneficiary.publicKey, mint,
      contribution: contributionAddress(group, payer.publicKey),
      contributorTokens: payerTokens, beneficiaryTokens, vault,
      tokenProgram: TOKEN_PROGRAM_ID, systemProgram: SystemProgram.programId,
    }).rpc();
  }
  async function settle({ group, vault }) {
    await program.methods.settleGroup().accountsStrict({
      authority: payer.publicKey, group, beneficiary: beneficiary.publicKey,
      mint, beneficiaryTokens, vault, tokenProgram: TOKEN_PROGRAM_ID,
    }).rpc();
  }

  const immediate = await createGroup({ fixed: {} }, { immediate: {} }, 1, 1);
  before = await balance(beneficiaryTokens);
  await contribute(immediate, 1);
  assert.equal(await balance(beneficiaryTokens), before + 1_000_000);
  assert.equal((await program.account.group.fetch(immediate.group)).status.settled !== undefined, true);
  console.log('immediate group settlement passed');

  const target = await createGroup({ assigned: {} }, { target: {} }, 2, 0);
  await program.methods.addParticipant(token(2)).accountsStrict({
    sponsor: payer.publicKey, creator: payer.publicKey, participant: payer.publicKey,
    group: target.group, contribution: contributionAddress(target.group, payer.publicKey),
    systemProgram: SystemProgram.programId,
  }).rpc();
  await contribute(target, 2);
  assert.equal(await balance(target.vault), 2_000_000);
  before = await balance(beneficiaryTokens);
  await settle(target);
  assert.equal(await balance(beneficiaryTokens), before + 2_000_000);
  console.log('target group settlement passed');

  const manual = await createGroup({ flexible: {} }, { manual: {} }, 3, 0);
  await contribute(manual, 1);
  before = await balance(beneficiaryTokens);
  await settle(manual);
  assert.equal(await balance(beneficiaryTokens), before + 1_000_000);
  console.log('manual group settlement passed');

  const refundable = await createGroup({ flexible: {} }, { target: {} }, 3, 0);
  await contribute(refundable, 1);
  await program.methods.cancelGroup().accountsStrict({ creator: payer.publicKey, group: refundable.group }).rpc();
  before = await balance(payerTokens);
  await program.methods.claimRefund().accountsStrict({
    contributor: payer.publicKey, group: refundable.group, mint,
    contribution: contributionAddress(refundable.group, payer.publicKey),
    contributorTokens: payerTokens, vault: refundable.vault, tokenProgram: TOKEN_PROGRAM_ID,
  }).rpc();
  assert.equal(await balance(payerTokens), before + 1_000_000);
  console.log('group refund passed');

  const id = groupId();
  const escrow = escrowAddress(id);
  const vault = getAssociatedTokenAddressSync(mint, escrow, true);
  await program.methods.createEscrow(id, token(2), future(), [...reference], [...reference]).accountsStrict({
    sponsor: payer.publicKey, payer: payer.publicKey, beneficiary: beneficiary.publicKey,
    arbiter: arbiter.publicKey, mint, escrow, vault, payerTokens,
    tokenProgram: TOKEN_PROGRAM_ID, associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
    systemProgram: SystemProgram.programId,
  }).rpc();
  await program.methods.acceptEscrow().accountsStrict({ beneficiary: beneficiary.publicKey, escrow })
    .signers([beneficiary]).rpc();
  await program.methods.markDelivered().accountsStrict({ beneficiary: beneficiary.publicKey, escrow })
    .signers([beneficiary]).rpc();
  before = await balance(beneficiaryTokens);
  await program.methods.releaseEscrow().accountsStrict({
    payer: payer.publicKey, escrow, mint, vault, destination: beneficiaryTokens,
    tokenProgram: TOKEN_PROGRAM_ID,
  }).rpc();
  assert.equal(await balance(beneficiaryTokens), before + 2_000_000);
  console.log('escrow release passed');

  console.log('All devnet smoke tests passed. Program:', program.programId.toBase58());
}
run().catch((error) => { console.error(error); process.exitCode = 1; });
