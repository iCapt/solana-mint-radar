import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePools, parseTokenInfo } from '../src/lib/coingecko.ts';

const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const POOL = 'BY8ArQQLMm1cJgwmx9to5JNNWX9vRWpQpowbqDZxTeGa';

test('parseTokenInfo accepts a real-shaped CoinGecko payload', () => {
  const info = parseTokenInfo({
    data: {
      attributes: {
        address: USDC, name: 'USD Coin', symbol: 'USDC', decimals: 6,
        image_url: 'https://coin-images.coingecko.com/coins/images/6319/large/USDC.png',
        coingecko_coin_id: 'usd-coin',
        normalized_total_supply: '8499020683.91597',
        price_usd: '1.0009902129', fdv_usd: '8507436523.96523',
        total_reserve_in_usd: '296059617.01',
        volume_usd: { h24: '483105853.76' }, market_cap_usd: '69790561023.95',
      },
      relationships: { top_pools: { data: [{ id: `solana_${POOL}` }] } },
    },
  }, USDC, 'geckoterminal-keyless');
  assert.ok(info);
  assert.equal(info.name, 'USD Coin');
  assert.equal(info.decimals, 6);
  assert.equal(info.coingeckoCoinId, 'usd-coin');
  assert.equal(info.topPoolCount, 1);
  assert.ok((info.totalReserveUsd ?? 0) > 0);
});

test('parseTokenInfo rejects address mismatch and garbage', () => {
  assert.equal(parseTokenInfo({ data: { attributes: { address: POOL } } }, USDC, 'demo'), null);
  assert.equal(parseTokenInfo(null, USDC, 'demo'), null);
  assert.equal(parseTokenInfo({ data: {} }, USDC, 'demo'), null);
});

test('parseTokenInfo sanitizes attacker-controlled fields', () => {
  const info = parseTokenInfo({
    data: {
      attributes: {
        address: USDC, name: 'x'.repeat(500), symbol: 'S'.repeat(100),
        decimals: 99, image_url: 'http://evil.example/x.png',
        coingecko_coin_id: '../../etc/passwd',
        price_usd: '-5', fdv_usd: '12abc',
      },
    },
  }, USDC, 'geckoterminal-keyless');
  assert.ok(info);
  assert.equal(info.name?.length, 64);
  assert.equal(info.symbol?.length, 24);
  assert.equal(info.decimals, null);
  assert.equal(info.imageUrl, null); // https only
  assert.equal(info.coingeckoCoinId, null); // slug shape only
  assert.equal(info.priceUsd, null); // negative dropped
  assert.equal(info.fdvUsd, null); // strict number parsing
});

test('parsePools drops invalid rows, keeps valid ones', () => {
  const good = {
    attributes: {
      address: POOL, name: 'USDC / SOL',
      pool_created_at: new Date(Date.now() - 3_600_000).toISOString(),
      base_token_price_usd: '1.0', fdv_usd: '1000', reserve_in_usd: '5000',
      volume_usd: { h24: '100' }, price_change_percentage: { h24: '-2.5' },
      transactions: { h24: { buys: 10, sells: 9 } },
    },
    relationships: {
      base_token: { data: { id: `solana_${USDC}` } },
      dex: { data: { id: 'raydium' } },
    },
  };
  const badAddr = structuredClone(good);
  badAddr.attributes.address = 'not-base58!!';
  const future = structuredClone(good);
  future.attributes.pool_created_at = new Date(Date.now() + 86_400_000).toISOString();
  const rows = parsePools({ data: [good, badAddr, future] }, 'geckoterminal-keyless');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].symbol, 'USDC');
  assert.equal(rows[0].priceChange24hPct, -2.5); // signed pct preserved
  assert.deepEqual(parsePools({ data: 'nope' }, 'demo'), []);
  assert.deepEqual(parsePools(null, 'demo'), []);
});
