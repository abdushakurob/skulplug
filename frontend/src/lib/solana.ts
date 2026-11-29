import { clusterApiUrl, Connection } from '@solana/web3.js'

export const devnetRpcUrl = import.meta.env.VITE_SOLANA_RPC_URL || clusterApiUrl('devnet')
export const solanaConnection = new Connection(devnetRpcUrl, 'confirmed')
export const commerceProgramId = 'B5PAMmDJBArfbekW33EFupcGBJhK8Mv768CtCbLH6tHp'
export const devnetUsdcMint = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'
