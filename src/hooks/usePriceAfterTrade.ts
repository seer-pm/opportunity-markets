import { useQuery } from '@tanstack/react-query';
import { getPriceFromVolume, type Market } from '@seer-pm/sdk';
import type { Address } from 'viem';
import { fetchCollateralPools, getBestPoolByToken } from '../lib/chainedMarket';
import { fetchTicksByPool } from '../lib/liquidityCap';

/**
 * The outcome's price in its main collateral pool once `volume` outcome tokens
 * are bought or sold there, or null while unknown.
 */
export function usePriceAfterTrade(
  market: Market,
  outcome: Address | undefined,
  swapType: 'buy' | 'sell',
  volume: number
): number | null {
  const { data } = useQuery({
    // Prefixed with `useMarketOdds` so the SDK's invalidateAfterTrade refreshes it.
    queryKey: [
      'useMarketOdds',
      'poolTicks',
      market.chainId,
      market.collateralToken.toLowerCase(),
      outcome?.toLowerCase(),
    ],
    enabled: outcome != null,
    queryFn: async () => {
      const pools = await fetchCollateralPools(market.chainId, [outcome!], market.collateralToken);
      const pool = getBestPoolByToken(market.collateralToken, pools)[outcome!.toLowerCase()];
      if (!pool || pool.tick == null) return null;
      const ticks = (await fetchTicksByPool(market.chainId, [pool.id]))[pool.id] ?? [];
      return { pool, ticks };
    },
    staleTime: 30_000,
  });

  if (!data || !outcome || volume <= 0) return null;
  const { pool, ticks } = data;
  return getPriceFromVolume(
    {
      liquidity: BigInt(pool.liquidity),
      // Required by the type but unused by the volume math.
      tickSpacing: 0,
      tick: Number(pool.tick),
      token0: pool.token0.id as Address,
      token1: pool.token1.id as Address,
    },
    ticks,
    volume,
    outcome,
    swapType
  );
}
