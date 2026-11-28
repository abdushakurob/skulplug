# Skulplug smart contract

An Anchor program for SPL Token payments, escrows, and group settlement. All amounts use the mint's smallest unit. The program currently supports the classic SPL Token program; native SOL and Token-2022 are outside this version.

## Operations

- `direct_payment`: transfer tokens and emit a 32-byte reference.
- Escrow: `create_escrow` funds a vault; the beneficiary can `accept_escrow` and `mark_delivered`; the payer can `release_escrow`, cancel before acceptance, or refund after the deadline while funds are not marked delivered. Either party can `open_dispute` after acceptance. The named arbiter can `resolve_dispute` by splitting funds between both parties.
- Group: `create_group`, `add_participant` for assigned groups, `contribute`, `settle_group`, `cancel_group`, `expire_group`, and `claim_refund`.

Group contribution modes are **assigned** (a participant has a maximum assigned amount), **fixed** (one fixed contribution per wallet), and **flexible** (any positive amount up to the target). The target is a hard cap in every mode.

Group settlement modes are **immediate** (each contribution goes to the beneficiary), **target** (vaulted funds can be released when the target is met), and **manual** (the creator can release vaulted funds). Cancelling or expiring a vault-backed group enables individual refunds. Immediate payments cannot be reversed by the program.

## Relayers

Solana verifies the user signature on each instruction. A separate `sponsor` signer can pay rent when creating escrows, groups, or contribution accounts; a relayer can also pay the transaction fee. Users still sign the transaction. Standalone offchain authorizations that a relayer can later submit without a user transaction signature are not implemented.

## Build

Install Solana CLI and Anchor CLI in WSL on Windows, then run `anchor build` from this folder. Host-side Rust checks run with `cargo check` and `cargo test`. The program ID in `Anchor.toml` and `declare_id!` matches the local keypair at `target/deploy/skulplug-keypair.json`; that keypair is ignored by Git and must be preserved securely for deployment. No devnet deployment has been performed.

The protocol has not been audited. Use localnet and test tokens until transaction-level tests and a security review are complete.
