import type { SafetyCheck } from './types';

/**
 * Solana on-chain safety checks via public JSON-RPC. Read-only:
 * getAccountInfo / getTokenLargestAccounts / getTokenSupply only.
 * No wallet, no signing, no transactions.
 */

const RPC_URL =
  (import.meta.env.VITE_SOLANA_RPC_URL as string | undefined)?.trim() ||
  'https://api.mainnet-beta.solana.com';

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const res = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`Solana RPC ${res.status}`);
  const json = (await res.json()) as { result?: T; error?: { message: string } };
  if (json.error) throw new Error(json.error.message);
  return json.result as T;
}

interface MintInfo {
  mintAuthority: string | null;
  freezeAuthority: string | null;
  supply: string;
  decimals: number;
  isInitialized: boolean;
}

export async function checkMintAuthorities(tokenAddress: string): Promise<SafetyCheck[]> {
  const evidence = 'Solana RPC getAccountInfo (jsonParsed)';
  try {
    const result = await rpc<{ value: { data?: { parsed?: { info?: MintInfo } } } | null }>(
      'getAccountInfo',
      [tokenAddress, { encoding: 'jsonParsed' }],
    );
    const info = result.value?.data?.parsed?.info;
    if (!info) {
      return [{
        id: 'mint-account', label: 'Mint account readable', status: 'unknown',
        detail: 'Mint account not found or not a parsed SPL mint.', evidence,
      }];
    }
    return [
      {
        id: 'mint-authority', label: 'Mint authority',
        status: info.mintAuthority ? 'fail' : 'pass',
        detail: info.mintAuthority
          ? `Still active (${short(info.mintAuthority)}): supply can be inflated.`
          : 'Revoked: supply cannot be inflated.',
        evidence,
      },
      {
        id: 'freeze-authority', label: 'Freeze authority',
        status: info.freezeAuthority ? 'warn' : 'pass',
        detail: info.freezeAuthority
          ? `Still active (${short(info.freezeAuthority)}): holder accounts can be frozen.`
          : 'Revoked: accounts cannot be frozen.',
        evidence,
      },
    ];
  } catch (e) {
    return [{
      id: 'mint-authority', label: 'Mint / freeze authority', status: 'unknown',
      detail: `Could not verify: ${e instanceof Error ? e.message : 'RPC error'}`,
      evidence,
    }];
  }
}

export async function checkHolderConcentration(tokenAddress: string): Promise<SafetyCheck> {
  const evidence = 'Solana RPC getTokenLargestAccounts + getTokenSupply';
  try {
    const [largest, supply] = await Promise.all([
      rpc<{ value: { uiAmount: number | null }[] }>('getTokenLargestAccounts', [tokenAddress]),
      rpc<{ value: { uiAmount: number | null } }>('getTokenSupply', [tokenAddress]),
    ]);
    const total = supply.value.uiAmount ?? 0;
    const top = largest.value.slice(0, 10).reduce((s, a) => s + (a.uiAmount ?? 0), 0);
    if (!total) throw new Error('zero supply reported');
    const pct = (top / total) * 100;
    return {
      id: 'holder-concentration', label: 'Top-10 holder concentration',
      status: pct > 60 ? 'fail' : pct > 35 ? 'warn' : 'pass',
      detail: `Top 10 accounts hold ${pct.toFixed(1)}% of supply (includes pool/LP accounts).`,
      evidence,
    };
  } catch (e) {
    return {
      id: 'holder-concentration', label: 'Top-10 holder concentration', status: 'unknown',
      detail: `Could not verify: ${e instanceof Error ? e.message : 'RPC error'}`,
      evidence,
    };
  }
}

function short(addr: string): string {
  return addr.length > 12 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;
}
