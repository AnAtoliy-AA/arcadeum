import type { ConfigService } from '@nestjs/config';

export type SolanaCluster = 'mainnet-beta' | 'devnet';

/**
 * Cluster the explorer link points at. `SOLANA_CLUSTER` wins; otherwise a
 * devnet RPC URL means devnet and anything else (including unset) mainnet.
 */
export function resolveCluster(config: ConfigService): SolanaCluster {
  const explicit = config.get<string>('SOLANA_CLUSTER')?.trim().toLowerCase();
  if (explicit === 'devnet') return 'devnet';
  if (explicit === 'mainnet-beta' || explicit === 'mainnet')
    return 'mainnet-beta';
  const rpc = config.get<string>('SOLANA_RPC_URL') ?? '';
  return /devnet/i.test(rpc) ? 'devnet' : 'mainnet-beta';
}

/** Public block explorer link for a Solana transaction signature. */
export function explorerTxUrl(
  config: ConfigService,
  signature: string,
): string {
  const base = `https://solscan.io/tx/${encodeURIComponent(signature)}`;
  return resolveCluster(config) === 'devnet' ? `${base}?cluster=devnet` : base;
}
