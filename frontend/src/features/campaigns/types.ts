export interface CampaignMetadata {
  id: string
  creator_id: string
  group_address: string
  title: string
  description: string
  image_url: string | null
  published: boolean
  created_at: string
}

export type CampaignStatus = 'active' | 'settled' | 'refunding'

export interface CampaignContributor {
  address: string
  paid: bigint
}

export interface CampaignActivity {
  contributor: string
  amount: bigint
  signature: string
  blockTime: number | null
}

export interface CampaignChainState {
  address: string
  creator: string
  beneficiary: string
  mint: string
  target: bigint
  total: bigint
  expiresAt: number
  status: CampaignStatus
  contributors: CampaignContributor[]
  activity: CampaignActivity[]
  activityWarning?: string
}
