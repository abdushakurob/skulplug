use anchor_lang::prelude::*;
use anchor_spl::associated_token::AssociatedToken;
use anchor_spl::token::{self, Mint, Token, TokenAccount, TransferChecked};

declare_id!("B5PAMmDJBArfbekW33EFupcGBJhK8Mv768CtCbLH6tHp");

#[program]
pub mod skulplug {
    use super::*;

    pub fn direct_payment(
        ctx: Context<DirectPayment>,
        amount: u64,
        reference: [u8; 32],
    ) -> Result<()> {
        require!(amount > 0, CommerceError::InvalidAmount);
        transfer_from_user(
            &ctx.accounts.token_program,
            &ctx.accounts.sender_tokens,
            &ctx.accounts.recipient_tokens,
            &ctx.accounts.sender,
            &ctx.accounts.mint,
            amount,
        )?;
        emit!(PaymentMade {
            sender: ctx.accounts.sender.key(),
            recipient: ctx.accounts.recipient.key(),
            mint: ctx.accounts.mint.key(),
            amount,
            reference,
        });
        Ok(())
    }

    pub fn create_escrow(
        ctx: Context<CreateEscrow>,
        id: u64,
        amount: u64,
        deadline: i64,
        reference: [u8; 32],
        terms_hash: [u8; 32],
    ) -> Result<()> {
        require!(
            amount > 0 && deadline > Clock::get()?.unix_timestamp,
            CommerceError::InvalidEscrow
        );
        require!(
            ctx.accounts.payer.key() != ctx.accounts.beneficiary.key(),
            CommerceError::InvalidEscrow
        );
        require!(
            ctx.accounts.arbiter.key() != ctx.accounts.payer.key()
                && ctx.accounts.arbiter.key() != ctx.accounts.beneficiary.key(),
            CommerceError::InvalidEscrow
        );
        let escrow = &mut ctx.accounts.escrow;
        escrow.id = id;
        escrow.payer = ctx.accounts.payer.key();
        escrow.beneficiary = ctx.accounts.beneficiary.key();
        escrow.arbiter = ctx.accounts.arbiter.key();
        escrow.mint = ctx.accounts.mint.key();
        escrow.amount = amount;
        escrow.deadline = deadline;
        escrow.reference = reference;
        escrow.terms_hash = terms_hash;
        escrow.status = EscrowStatus::Funded;
        escrow.bump = ctx.bumps.escrow;
        transfer_from_user(
            &ctx.accounts.token_program,
            &ctx.accounts.payer_tokens,
            &ctx.accounts.vault,
            &ctx.accounts.payer,
            &ctx.accounts.mint,
            amount,
        )?;
        Ok(())
    }

    pub fn accept_escrow(ctx: Context<EscrowBeneficiary>) -> Result<()> {
        require!(
            ctx.accounts.escrow.status == EscrowStatus::Funded,
            CommerceError::InvalidStatus
        );
        require!(
            Clock::get()?.unix_timestamp < ctx.accounts.escrow.deadline,
            CommerceError::Expired
        );
        ctx.accounts.escrow.status = EscrowStatus::Accepted;
        Ok(())
    }

    pub fn mark_delivered(ctx: Context<EscrowBeneficiary>) -> Result<()> {
        require!(
            ctx.accounts.escrow.status == EscrowStatus::Accepted,
            CommerceError::InvalidStatus
        );
        ctx.accounts.escrow.status = EscrowStatus::Delivered;
        Ok(())
    }

    pub fn release_escrow(ctx: Context<EscrowPayout>) -> Result<()> {
        require!(
            ctx.accounts.payer.key() == ctx.accounts.escrow.payer,
            CommerceError::Unauthorized
        );
        require!(
            ctx.accounts.escrow.status == EscrowStatus::Delivered,
            CommerceError::InvalidStatus
        );
        require!(
            ctx.accounts.destination.owner == ctx.accounts.escrow.beneficiary,
            CommerceError::InvalidDestination
        );
        escrow_payout(
            &ctx.accounts.escrow,
            &ctx.accounts.vault,
            &ctx.accounts.destination,
            &ctx.accounts.mint,
            &ctx.accounts.token_program,
        )?;
        ctx.accounts.escrow.status = EscrowStatus::Released;
        Ok(())
    }

    pub fn cancel_escrow(ctx: Context<EscrowPayout>) -> Result<()> {
        require!(
            ctx.accounts.payer.key() == ctx.accounts.escrow.payer,
            CommerceError::Unauthorized
        );
        require!(
            ctx.accounts.escrow.status == EscrowStatus::Funded,
            CommerceError::InvalidStatus
        );
        require!(
            ctx.accounts.destination.owner == ctx.accounts.escrow.payer,
            CommerceError::InvalidDestination
        );
        escrow_payout(
            &ctx.accounts.escrow,
            &ctx.accounts.vault,
            &ctx.accounts.destination,
            &ctx.accounts.mint,
            &ctx.accounts.token_program,
        )?;
        ctx.accounts.escrow.status = EscrowStatus::Refunded;
        Ok(())
    }

    pub fn refund_escrow(ctx: Context<EscrowPayout>) -> Result<()> {
        require!(
            ctx.accounts.payer.key() == ctx.accounts.escrow.payer,
            CommerceError::Unauthorized
        );
        require!(
            Clock::get()?.unix_timestamp >= ctx.accounts.escrow.deadline,
            CommerceError::NotExpired
        );
        require!(
            matches!(
                ctx.accounts.escrow.status,
                EscrowStatus::Funded | EscrowStatus::Accepted
            ),
            CommerceError::InvalidStatus
        );
        require!(
            ctx.accounts.destination.owner == ctx.accounts.escrow.payer,
            CommerceError::InvalidDestination
        );
        escrow_payout(
            &ctx.accounts.escrow,
            &ctx.accounts.vault,
            &ctx.accounts.destination,
            &ctx.accounts.mint,
            &ctx.accounts.token_program,
        )?;
        ctx.accounts.escrow.status = EscrowStatus::Refunded;
        Ok(())
    }

    pub fn open_dispute(ctx: Context<DisputeEscrow>) -> Result<()> {
        let escrow = &mut ctx.accounts.escrow;
        require!(
            ctx.accounts.actor.key() == escrow.payer
                || ctx.accounts.actor.key() == escrow.beneficiary,
            CommerceError::Unauthorized
        );
        require!(
            matches!(
                escrow.status,
                EscrowStatus::Accepted | EscrowStatus::Delivered
            ),
            CommerceError::InvalidStatus
        );
        escrow.status = EscrowStatus::Disputed;
        Ok(())
    }

    pub fn resolve_dispute(ctx: Context<ResolveDispute>, beneficiary_amount: u64) -> Result<()> {
        let escrow = &ctx.accounts.escrow;
        require!(
            escrow.status == EscrowStatus::Disputed,
            CommerceError::InvalidStatus
        );
        require!(
            beneficiary_amount <= escrow.amount,
            CommerceError::ExceedsLimit
        );
        let payer_amount = escrow.amount - beneficiary_amount;
        let id_bytes = escrow.id.to_le_bytes();
        let bump = [escrow.bump];
        let seeds: &[&[u8]] = &[b"escrow", escrow.payer.as_ref(), &id_bytes, &bump];
        if beneficiary_amount > 0 {
            transfer_from_escrow(
                &ctx.accounts.token_program,
                &ctx.accounts.vault,
                &ctx.accounts.beneficiary_tokens,
                escrow,
                &ctx.accounts.mint,
                beneficiary_amount,
                seeds,
            )?;
        }
        if payer_amount > 0 {
            transfer_from_escrow(
                &ctx.accounts.token_program,
                &ctx.accounts.vault,
                &ctx.accounts.payer_tokens,
                escrow,
                &ctx.accounts.mint,
                payer_amount,
                seeds,
            )?;
        }
        ctx.accounts.escrow.status = EscrowStatus::Resolved;
        Ok(())
    }

    pub fn create_group(
        ctx: Context<CreateGroup>,
        id: u64,
        target: u64,
        contribution_mode: ContributionMode,
        settlement_mode: SettlementMode,
        fixed_amount: u64,
        expires_at: i64,
        reference: [u8; 32],
    ) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        require!(target > 0 && expires_at > now, CommerceError::InvalidGroup);
        require!(
            (contribution_mode == ContributionMode::Fixed && fixed_amount > 0)
                || (contribution_mode != ContributionMode::Fixed && fixed_amount == 0),
            CommerceError::InvalidGroup
        );
        if contribution_mode == ContributionMode::Fixed && settlement_mode == SettlementMode::Target
        {
            require!(target % fixed_amount == 0, CommerceError::InvalidGroup);
        }
        let group = &mut ctx.accounts.group;
        group.id = id;
        group.creator = ctx.accounts.creator.key();
        group.beneficiary = ctx.accounts.beneficiary.key();
        group.mint = ctx.accounts.mint.key();
        group.target = target;
        group.total = 0;
        group.fixed_amount = fixed_amount;
        group.expires_at = expires_at;
        group.reference = reference;
        group.contribution_mode = contribution_mode;
        group.settlement_mode = settlement_mode;
        group.status = GroupStatus::Active;
        group.bump = ctx.bumps.group;
        Ok(())
    }

    pub fn add_participant(ctx: Context<AddParticipant>, assigned_amount: u64) -> Result<()> {
        let group = &ctx.accounts.group;
        require!(
            group.status == GroupStatus::Active,
            CommerceError::InvalidStatus
        );
        require!(
            group.contribution_mode == ContributionMode::Assigned,
            CommerceError::WrongMode
        );
        require!(assigned_amount > 0, CommerceError::InvalidAmount);
        let contribution = &mut ctx.accounts.contribution;
        contribution.group = group.key();
        contribution.contributor = ctx.accounts.participant.key();
        contribution.assigned_amount = assigned_amount;
        contribution.paid = 0;
        Ok(())
    }

    pub fn contribute(ctx: Context<Contribute>, amount: u64) -> Result<()> {
        let group = &mut ctx.accounts.group;
        require!(
            group.status == GroupStatus::Active,
            CommerceError::InvalidStatus
        );
        require!(
            Clock::get()?.unix_timestamp < group.expires_at,
            CommerceError::Expired
        );
        require!(amount > 0, CommerceError::InvalidAmount);
        let contribution = &mut ctx.accounts.contribution;
        if group.contribution_mode == ContributionMode::Assigned {
            require!(
                contribution.group == group.key()
                    && contribution.contributor == ctx.accounts.contributor.key(),
                CommerceError::NotAssigned
            );
            require!(
                contribution
                    .paid
                    .checked_add(amount)
                    .ok_or(CommerceError::Overflow)?
                    <= contribution.assigned_amount,
                CommerceError::ExceedsLimit
            );
        } else {
            if contribution.group == Pubkey::default() {
                contribution.group = group.key();
                contribution.contributor = ctx.accounts.contributor.key();
            }
            require!(
                contribution.group == group.key()
                    && contribution.contributor == ctx.accounts.contributor.key(),
                CommerceError::InvalidContributor
            );
            if group.contribution_mode == ContributionMode::Fixed {
                require!(
                    contribution.paid == 0 && amount == group.fixed_amount,
                    CommerceError::WrongAmount
                );
            }
        }
        let new_total = group
            .total
            .checked_add(amount)
            .ok_or(CommerceError::Overflow)?;
        require!(new_total <= group.target, CommerceError::ExceedsLimit);
        let destination = if group.settlement_mode == SettlementMode::Immediate {
            &ctx.accounts.beneficiary_tokens
        } else {
            &ctx.accounts.vault
        };
        transfer_from_user(
            &ctx.accounts.token_program,
            &ctx.accounts.contributor_tokens,
            destination,
            &ctx.accounts.contributor,
            &ctx.accounts.mint,
            amount,
        )?;
        contribution.paid = contribution
            .paid
            .checked_add(amount)
            .ok_or(CommerceError::Overflow)?;
        group.total = new_total;
        emit!(GroupContribution {
            group: group.key(),
            contributor: ctx.accounts.contributor.key(),
            amount
        });
        if group.settlement_mode == SettlementMode::Immediate && new_total == group.target {
            group.status = GroupStatus::Settled;
        }
        Ok(())
    }

    pub fn settle_group(ctx: Context<SettleGroup>) -> Result<()> {
        let group = &ctx.accounts.group;
        require!(
            group.status == GroupStatus::Active,
            CommerceError::InvalidStatus
        );
        require!(
            group.settlement_mode != SettlementMode::Immediate,
            CommerceError::WrongMode
        );
        if group.settlement_mode == SettlementMode::Target {
            require!(group.total == group.target, CommerceError::TargetNotMet);
        } else {
            require!(
                ctx.accounts.authority.key() == group.creator,
                CommerceError::Unauthorized
            );
        }
        require!(group.total > 0, CommerceError::InvalidAmount);
        let id_bytes = group.id.to_le_bytes();
        let bump = [group.bump];
        let seeds: &[&[u8]] = &[b"group", group.creator.as_ref(), &id_bytes, &bump];
        transfer_from_vault(
            &ctx.accounts.token_program,
            &ctx.accounts.vault,
            &ctx.accounts.beneficiary_tokens,
            &ctx.accounts.group,
            &ctx.accounts.mint,
            group.total,
            seeds,
        )?;
        ctx.accounts.group.status = GroupStatus::Settled;
        Ok(())
    }

    pub fn cancel_group(ctx: Context<CancelGroup>) -> Result<()> {
        require!(
            ctx.accounts.group.status == GroupStatus::Active,
            CommerceError::InvalidStatus
        );
        require!(
            ctx.accounts.group.settlement_mode != SettlementMode::Immediate
                || ctx.accounts.group.total == 0,
            CommerceError::Irreversible
        );
        ctx.accounts.group.status = GroupStatus::Refunding;
        Ok(())
    }

    pub fn expire_group(ctx: Context<ExpireGroup>) -> Result<()> {
        let group = &mut ctx.accounts.group;
        require!(
            group.status == GroupStatus::Active,
            CommerceError::InvalidStatus
        );
        require!(
            Clock::get()?.unix_timestamp >= group.expires_at,
            CommerceError::NotExpired
        );
        group.status = if group.settlement_mode == SettlementMode::Immediate {
            GroupStatus::Settled
        } else {
            GroupStatus::Refunding
        };
        Ok(())
    }

    pub fn claim_refund(ctx: Context<ClaimRefund>) -> Result<()> {
        let group = &ctx.accounts.group;
        require!(
            group.status == GroupStatus::Refunding,
            CommerceError::InvalidStatus
        );
        let amount = ctx.accounts.contribution.paid;
        require!(amount > 0, CommerceError::NothingToRefund);
        let id_bytes = group.id.to_le_bytes();
        let bump = [group.bump];
        let seeds: &[&[u8]] = &[b"group", group.creator.as_ref(), &id_bytes, &bump];
        transfer_from_vault(
            &ctx.accounts.token_program,
            &ctx.accounts.vault,
            &ctx.accounts.contributor_tokens,
            &ctx.accounts.group,
            &ctx.accounts.mint,
            amount,
            seeds,
        )?;
        ctx.accounts.contribution.paid = 0;
        Ok(())
    }
}

fn transfer_from_user<'info>(
    token_program: &Program<'info, Token>,
    source: &Account<'info, TokenAccount>,
    destination: &Account<'info, TokenAccount>,
    authority: &Signer<'info>,
    mint: &Account<'info, Mint>,
    amount: u64,
) -> Result<()> {
    token::transfer_checked(
        CpiContext::new(
            token_program.to_account_info(),
            TransferChecked {
                from: source.to_account_info(),
                mint: mint.to_account_info(),
                to: destination.to_account_info(),
                authority: authority.to_account_info(),
            },
        ),
        amount,
        mint.decimals,
    )
}

fn transfer_from_vault<'info>(
    token_program: &Program<'info, Token>,
    source: &Account<'info, TokenAccount>,
    destination: &Account<'info, TokenAccount>,
    authority: &Account<'info, Group>,
    mint: &Account<'info, Mint>,
    amount: u64,
    seeds: &[&[u8]],
) -> Result<()> {
    token::transfer_checked(
        CpiContext::new_with_signer(
            token_program.to_account_info(),
            TransferChecked {
                from: source.to_account_info(),
                mint: mint.to_account_info(),
                to: destination.to_account_info(),
                authority: authority.to_account_info(),
            },
            &[seeds],
        ),
        amount,
        mint.decimals,
    )
}

fn transfer_from_escrow<'info>(
    token_program: &Program<'info, Token>,
    source: &Account<'info, TokenAccount>,
    destination: &Account<'info, TokenAccount>,
    authority: &Account<'info, Escrow>,
    mint: &Account<'info, Mint>,
    amount: u64,
    seeds: &[&[u8]],
) -> Result<()> {
    token::transfer_checked(
        CpiContext::new_with_signer(
            token_program.to_account_info(),
            TransferChecked {
                from: source.to_account_info(),
                mint: mint.to_account_info(),
                to: destination.to_account_info(),
                authority: authority.to_account_info(),
            },
            &[seeds],
        ),
        amount,
        mint.decimals,
    )
}

fn escrow_payout<'info>(
    escrow: &Account<'info, Escrow>,
    vault: &Account<'info, TokenAccount>,
    destination: &Account<'info, TokenAccount>,
    mint: &Account<'info, Mint>,
    token_program: &Program<'info, Token>,
) -> Result<()> {
    let id_bytes = escrow.id.to_le_bytes();
    let bump = [escrow.bump];
    let seeds: &[&[u8]] = &[b"escrow", escrow.payer.as_ref(), &id_bytes, &bump];
    transfer_from_escrow(
        token_program,
        vault,
        destination,
        escrow,
        mint,
        escrow.amount,
        seeds,
    )
}

#[derive(Accounts)]
#[instruction(id: u64)]
pub struct CreateEscrow<'info> {
    #[account(mut)]
    pub sponsor: Signer<'info>,
    pub payer: Signer<'info>,
    /// CHECK: Stored as the beneficiary; payout token owner is checked separately.
    pub beneficiary: UncheckedAccount<'info>,
    /// CHECK: Stored as the dispute authority; must sign resolution.
    pub arbiter: UncheckedAccount<'info>,
    pub mint: Account<'info, Mint>,
    #[account(init, payer = sponsor, space = 8 + Escrow::INIT_SPACE, seeds = [b"escrow", payer.key().as_ref(), &id.to_le_bytes()], bump)]
    pub escrow: Account<'info, Escrow>,
    #[account(init, payer = sponsor, associated_token::mint = mint, associated_token::authority = escrow)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = mint, token::authority = payer)]
    pub payer_tokens: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct EscrowBeneficiary<'info> {
    #[account(address = escrow.beneficiary)]
    pub beneficiary: Signer<'info>,
    #[account(mut)]
    pub escrow: Account<'info, Escrow>,
}

#[derive(Accounts)]
pub struct EscrowPayout<'info> {
    pub payer: Signer<'info>,
    #[account(mut, has_one = mint, seeds = [b"escrow", escrow.payer.as_ref(), &escrow.id.to_le_bytes()], bump = escrow.bump)]
    pub escrow: Account<'info, Escrow>,
    pub mint: Account<'info, Mint>,
    #[account(mut, associated_token::mint = mint, associated_token::authority = escrow)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = mint)]
    pub destination: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct DisputeEscrow<'info> {
    pub actor: Signer<'info>,
    #[account(mut)]
    pub escrow: Account<'info, Escrow>,
}

#[derive(Accounts)]
pub struct ResolveDispute<'info> {
    #[account(address = escrow.arbiter)]
    pub arbiter: Signer<'info>,
    #[account(mut, has_one = mint, seeds = [b"escrow", escrow.payer.as_ref(), &escrow.id.to_le_bytes()], bump = escrow.bump)]
    pub escrow: Account<'info, Escrow>,
    pub mint: Account<'info, Mint>,
    #[account(mut, associated_token::mint = mint, associated_token::authority = escrow)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = mint, token::authority = escrow.payer)]
    pub payer_tokens: Account<'info, TokenAccount>,
    #[account(mut, token::mint = mint, token::authority = escrow.beneficiary)]
    pub beneficiary_tokens: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct DirectPayment<'info> {
    pub sender: Signer<'info>,
    /// CHECK: Only used as the owner of the recipient token account.
    pub recipient: UncheckedAccount<'info>,
    pub mint: Account<'info, Mint>,
    #[account(mut, token::mint = mint, token::authority = sender)]
    pub sender_tokens: Account<'info, TokenAccount>,
    #[account(mut, token::mint = mint, token::authority = recipient)]
    pub recipient_tokens: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
#[instruction(id: u64)]
pub struct CreateGroup<'info> {
    #[account(mut)]
    pub sponsor: Signer<'info>,
    pub creator: Signer<'info>,
    /// CHECK: Stored as beneficiary; token destination is validated when paid.
    pub beneficiary: UncheckedAccount<'info>,
    pub mint: Account<'info, Mint>,
    #[account(init, payer = sponsor, space = 8 + Group::INIT_SPACE, seeds = [b"group", creator.key().as_ref(), &id.to_le_bytes()], bump)]
    pub group: Account<'info, Group>,
    #[account(init, payer = sponsor, associated_token::mint = mint, associated_token::authority = group)]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct AddParticipant<'info> {
    #[account(mut)]
    pub sponsor: Signer<'info>,
    #[account(address = group.creator)]
    pub creator: Signer<'info>,
    /// CHECK: Address only; signs when making a contribution.
    pub participant: UncheckedAccount<'info>,
    pub group: Account<'info, Group>,
    #[account(init, payer = sponsor, space = 8 + Contribution::INIT_SPACE, seeds = [b"contribution", group.key().as_ref(), participant.key().as_ref()], bump)]
    pub contribution: Account<'info, Contribution>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Contribute<'info> {
    #[account(mut)]
    pub sponsor: Signer<'info>,
    #[account(mut)]
    pub contributor: Signer<'info>,
    #[account(mut, has_one = beneficiary, has_one = mint, seeds = [b"group", group.creator.as_ref(), &group.id.to_le_bytes()], bump = group.bump)]
    pub group: Account<'info, Group>,
    /// CHECK: Matched to group's beneficiary.
    pub beneficiary: UncheckedAccount<'info>,
    pub mint: Account<'info, Mint>,
    #[account(init_if_needed, payer = sponsor, space = 8 + Contribution::INIT_SPACE, seeds = [b"contribution", group.key().as_ref(), contributor.key().as_ref()], bump)]
    pub contribution: Account<'info, Contribution>,
    #[account(mut, token::mint = mint, token::authority = contributor)]
    pub contributor_tokens: Account<'info, TokenAccount>,
    #[account(mut, token::mint = mint, token::authority = beneficiary)]
    pub beneficiary_tokens: Account<'info, TokenAccount>,
    #[account(mut, associated_token::mint = mint, associated_token::authority = group)]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SettleGroup<'info> {
    pub authority: Signer<'info>,
    #[account(mut, has_one = beneficiary, has_one = mint, seeds = [b"group", group.creator.as_ref(), &group.id.to_le_bytes()], bump = group.bump)]
    pub group: Account<'info, Group>,
    /// CHECK: Matched to group's beneficiary.
    pub beneficiary: UncheckedAccount<'info>,
    pub mint: Account<'info, Mint>,
    #[account(mut, token::mint = mint, token::authority = beneficiary)]
    pub beneficiary_tokens: Account<'info, TokenAccount>,
    #[account(mut, associated_token::mint = mint, associated_token::authority = group)]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct CancelGroup<'info> {
    #[account(address = group.creator)]
    pub creator: Signer<'info>,
    #[account(mut)]
    pub group: Account<'info, Group>,
}

#[derive(Accounts)]
pub struct ExpireGroup<'info> {
    #[account(mut)]
    pub group: Account<'info, Group>,
}

#[derive(Accounts)]
pub struct ClaimRefund<'info> {
    pub contributor: Signer<'info>,
    #[account(has_one = mint, seeds = [b"group", group.creator.as_ref(), &group.id.to_le_bytes()], bump = group.bump)]
    pub group: Account<'info, Group>,
    pub mint: Account<'info, Mint>,
    #[account(mut, has_one = group, has_one = contributor, seeds = [b"contribution", group.key().as_ref(), contributor.key().as_ref()], bump)]
    pub contribution: Account<'info, Contribution>,
    #[account(mut, token::mint = mint, token::authority = contributor)]
    pub contributor_tokens: Account<'info, TokenAccount>,
    #[account(mut, associated_token::mint = mint, associated_token::authority = group)]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[account]
#[derive(InitSpace)]
pub struct Group {
    pub creator: Pubkey,
    pub beneficiary: Pubkey,
    pub mint: Pubkey,
    pub id: u64,
    pub target: u64,
    pub total: u64,
    pub fixed_amount: u64,
    pub expires_at: i64,
    pub reference: [u8; 32],
    pub contribution_mode: ContributionMode,
    pub settlement_mode: SettlementMode,
    pub status: GroupStatus,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Contribution {
    pub group: Pubkey,
    pub contributor: Pubkey,
    pub assigned_amount: u64,
    pub paid: u64,
}

#[account]
#[derive(InitSpace)]
pub struct Escrow {
    pub payer: Pubkey,
    pub beneficiary: Pubkey,
    pub arbiter: Pubkey,
    pub mint: Pubkey,
    pub id: u64,
    pub amount: u64,
    pub deadline: i64,
    pub reference: [u8; 32],
    pub terms_hash: [u8; 32],
    pub status: EscrowStatus,
    pub bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace)]
pub enum EscrowStatus {
    Funded,
    Accepted,
    Delivered,
    Disputed,
    Released,
    Refunded,
    Resolved,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace)]
pub enum ContributionMode {
    Assigned,
    Fixed,
    Flexible,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace)]
pub enum SettlementMode {
    Immediate,
    Target,
    Manual,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace)]
pub enum GroupStatus {
    Active,
    Settled,
    Refunding,
}

#[event]
pub struct PaymentMade {
    pub sender: Pubkey,
    pub recipient: Pubkey,
    pub mint: Pubkey,
    pub amount: u64,
    pub reference: [u8; 32],
}

#[event]
pub struct GroupContribution {
    pub group: Pubkey,
    pub contributor: Pubkey,
    pub amount: u64,
}

#[error_code]
pub enum CommerceError {
    #[msg("Invalid escrow configuration")]
    InvalidEscrow,
    #[msg("Destination token account has the wrong owner")]
    InvalidDestination,
    #[msg("Amount must be positive")]
    InvalidAmount,
    #[msg("Invalid group configuration")]
    InvalidGroup,
    #[msg("Group is not active or refundable")]
    InvalidStatus,
    #[msg("Operation is not allowed for this mode")]
    WrongMode,
    #[msg("Group has expired")]
    Expired,
    #[msg("Group has not expired")]
    NotExpired,
    #[msg("Contributor was not assigned")]
    NotAssigned,
    #[msg("Invalid contributor account")]
    InvalidContributor,
    #[msg("Amount exceeds assigned or target amount")]
    ExceedsLimit,
    #[msg("Incorrect fixed contribution amount")]
    WrongAmount,
    #[msg("Arithmetic overflow")]
    Overflow,
    #[msg("Target has not been met")]
    TargetNotMet,
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Immediate payments cannot be refunded")]
    Irreversible,
    #[msg("No contribution to refund")]
    NothingToRefund,
}
