import { clusterApiUrl } from '@solana/web3.js'

export const devnetRpcUrl = import.meta.env.VITE_SOLANA_RPC_URL || clusterApiUrl('devnet')
export const commerceProgramId = 'B5PAMmDJBArfbekW33EFupcGBJhK8Mv768CtCbLH6tHp'
