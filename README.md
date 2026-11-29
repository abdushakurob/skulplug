# Skulplug

Skulplug is a student-marketplace payments project. It combines a web application for campus commerce with a Solana program for token payments, escrow, and group settlement.

> **Development status:** The smart contract is under development. It has not been deployed or audited. Do not use real funds.

## Contents

- [Project overview](#project-overview)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Smart contract](#smart-contract)
- [Security and limitations](#security-and-limitations)

## Project overview

The repository contains:

- A React and TypeScript frontend with Supabase authentication and Solana wallet/payment flows.
- An Anchor program for SPL Token payments, escrow, and group settlement.
- A Supabase database schema in [`supabase/schema.sql`](supabase/schema.sql).

## Repository structure

```text
frontend/                 React, TypeScript, and Vite application
smart contract/           Anchor workspace and Solana program
  programs/skulplug/       Anchor program source
  tests/                   Contract tests
supabase/schema.sql        Supabase schema
```

## Getting started

### Prerequisites

- Node.js and pnpm for the frontend.
- A Supabase project for authentication.
- A Solana wallet for wallet-connected flows.
- Rust, Solana CLI, and Anchor CLI to build and test the smart contract. On Windows, use WSL for the Solana and Anchor toolchain.

### Run the frontend

From the repository root:

```sh
cd frontend
pnpm install
cp .env.example .env.local
```

Set the Supabase project URL and publishable key in `frontend/.env.local`, then start the development server:

```sh
pnpm dev
```

The Vite server prints the local URL when it starts. Restart it after changing environment variables.

Required frontend configuration:

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

`VITE_SOLANA_RPC_URL` is optional; the frontend defaults to Solana Devnet. See [`frontend/.env.example`](frontend/.env.example) for the variable names.

Useful frontend checks, run from `frontend/`:

```sh
pnpm build
pnpm lint
```

### Build and test the smart contract

The Anchor workspace is in [`smart contract/`](smart%20contract/). From that directory:

```sh
anchor build
cargo check
cargo test
```

See the [smart contract README](smart%20contract/README.md) for the instruction lifecycle, relayer details, and additional build notes.

## Smart contract

The Anchor program supports:

- **Direct payments:** Transfer tokens and emit a 32-byte reference.
- **Escrow:** Create and fund an escrow, accept it, mark delivery, release funds, cancel before acceptance, or refund after the deadline when delivery has not been marked. Either party can open a dispute after acceptance; the named arbiter can resolve it by splitting the funds.
- **Group settlement:** Create groups, manage assigned participants, contribute, settle, cancel or expire a group, and claim eligible refunds.
- **Contribution modes:** Assigned amounts, one fixed contribution per wallet, or flexible contributions up to the target. The target is a hard cap in each mode.
- **Settlement modes:** Immediate payments to the beneficiary, target-based release from a vault, or manual release by the group creator.

The program currently supports the classic SPL Token program; native SOL and Token-2022 are not supported. Users sign each instruction. A separate `sponsor` signer can pay rent when creating escrows, groups, or contribution accounts, and a relayer can pay transaction fees. Standalone off-chain authorizations that a relayer can submit without the user's transaction signature are not implemented.

Vault-backed groups can enable refunds when cancelled or expired. Immediate group payments cannot be reversed by the program. See the [smart contract README](smart%20contract/README.md) for additional implementation details.

## Security and limitations

- The program has not been audited and has not been deployed.
- Use localnet and test tokens only until deployment and security review are complete.
- Never commit `.env.local`, private keys, or Supabase service-role credentials. Frontend `VITE_*` values are included in browser code; only use public client credentials there.
- The frontend and program are under active development; behavior and configuration may change.
