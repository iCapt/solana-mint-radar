import type { SafetyCheck } from './types';

/**
 * Solana on-chain safety checks via public JSON-RPC. Read-only:
 * getAccountInfo / getTokenLargestAccounts / getTokenSupply only.
 * No wallet, no signing, no transactions.
 */

/**
 * RPC failover chain. api.mainnet-beta.solana.com now answers 403 to
 * browser/public traffic (verified live 12 Dec 2026: getHealth,
 * getAccountInfo, getTokenLargestAccounts all 403), which turned every
 * on-chain check "unverified" in whichever run hit it. PublicNode serves
 * getAccountInfo with CORS; indexed methods (largest accounts / supply)
 * may still be gated there, so the chain keeps mainnet-beta and OnFinality
 * as later fallbacks and remembers, per method, the last endpoint that
 * actually answered. A custom VITE_SOLANA_RPC_URL goes first.
 */
export const PUBLIC_RPC_ENDPOINTS = [
  'https://solana-rpc.publicnode.com',
  'https://api.mainnet-beta.solana.com',
  'https://solana.api.onfinality.io/public',
];

export function rpcEndpoints(custom?: string | null): string[] {
  const c = custom?.trim();
  const list = c ? [c, ...PUBLIC_RPC_ENDPOINTS] : [...PUBLIC_RPC_ENDPOINTS];
  return [...new Set(list)];
}

/** HTTP statuses worth failing over / retrying on another endpoint. */
export function isRetryableRpcStatus(status: number): boolean {
  return status === 403 || status === 408 || status === 429 || status >= 500;
}

export function orderEndpoints(endpoints: string[], lastGood?: string): string[] {
  if (!lastGood || !endpoints.includes(lastGood)) return endpoints;
  return [lastGood, ...endpoints.filter((e) => e !== lastGood)];
}

const CUSTOM_RPC =
  (import.meta.env?.VITE_SOLANA_RPC_URL as string | undefined)?.trim() || null;
const lastGoodByMethod = new Map<string, string>();

async function rpcOnce<T>(url: string, method: string, params: unknown[]): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8_000);
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: ctrl.signal,
    });
  } catch (e) {
    throw new Error(e instanceof Error && e.name === 'AbortError' ? 'Solana RPC timed out (8s)' : 'Solana RPC unreachable');
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    const err = new Error(`Solana RPC ${res.status}`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  const json = (await res.json()) as { result?: T; error?: { code?: number; message: string } };
  if (json.error) {
    const err = new Error(json.error.message) as Error & { code?: number };
    err.code = json.error.code;
    throw err;
  }
  if (json.result === undefined) throw new Error('Solana RPC returned no result');
  return json.result as T;
}

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const endpoints = orderEndpoints(rpcEndpoints(CUSTOM_RPC), lastGoodByMethod.get(method));
  let lastError: Error = new Error('Solana RPC unreachable');
  for (const url of endpoints) {
    // One same-endpoint retry on 429 (rate limit), then fail over.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const result = await rpcOnce<T>(url, method, params);
        lastGoodByMethod.set(method, url);
        return result;
      } catch (e) {
        lastError = e instanceof Error ? e : new Error('RPC error');
        const status = (e as { status?: number })?.status;
        const code = (e as { code?: number })?.code;
        if (status === 429 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 900));
          continue;
        }
        // Fail over on 403/408/429/5xx, timeouts, network errors, and
        // endpoint-gated methods (-32602 indexed-request gate, 403 code).
        // A genuine JSON-RPC error (bad params etc.) is not an endpoint
        // problem: surface it instead of masking it behind fallbacks.
        const retryable =
          (status !== undefined && isRetryableRpcStatus(status)) ||
          code === -32602 || code === 403 ||
          /timed out|unreachable|no result/i.test(lastError.message);
        if (!retryable) throw lastError;
        break;
      }
    }
  }
  throw new Error(`${lastError.message} (all ${endpoints.length} RPC endpoints tried)`);
}

interface MintExtension { extension?: string; state?: Record<string, unknown> }
interface MintInfo {
  mintAuthority: string | null;
  freezeAuthority: string | null;
  supply: string;
  decimals: number;
  isInitialized: boolean;
  extensions?: MintExtension[];
}

export const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
export const TOKEN_2022_PROGRAM = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';

/**
 * Token-2022 extension risk, pure for tests. Dangerous = an authority can
 * seize/freeze/block transfers after launch: permanent delegate,
 * non-transferable, default account state frozen, active transfer hook.
 * Transfer fee >0 and mint-close authority are warnings (exit can be taxed
 * / mint can be closed). Classic SPL mints pass with that stated.
 */
export function evaluateTokenProgram(owner: string | undefined, extensions: MintExtension[] | undefined): SafetyCheck {
  const evidence = 'Solana RPC getAccountInfo owner + parsed mint extensions';
  const base = { id: 'token2022-extensions', label: 'Token program / Token-2022 extensions', evidence };
  if (owner === TOKEN_PROGRAM) return { ...base, status: 'pass', detail: 'Classic SPL Token program; no Token-2022 extensions exist on this mint.' };
  if (owner !== TOKEN_2022_PROGRAM) return { ...base, status: 'unknown', detail: `Mint owner is neither SPL Token nor Token-2022 (${owner ? short(owner) : 'unreadable'}); extension risk not verified.` };
  const exts = Array.isArray(extensions) ? extensions : [];
  const names = exts.map((e) => e.extension).filter((x): x is string => typeof x === 'string');
  const dangerous: string[] = [];
  const warnings: string[] = [];
  for (const e of exts) {
    const st = (e.state ?? {}) as Record<string, any>;
    if (e.extension === 'permanentDelegate' && st.delegate) dangerous.push('permanent delegate can transfer/burn any holder balance');
    if (e.extension === 'nonTransferable') dangerous.push('non-transferable: tokens cannot be sold or moved');
    if (e.extension === 'defaultAccountState' && String(st.accountState ?? st.state ?? '').toLowerCase() === 'frozen') dangerous.push('default account state is frozen');
    if (e.extension === 'transferHook' && st.programId) dangerous.push('active transfer hook program can block transfers');
    if (e.extension === 'transferFeeConfig') {
      const bps = Math.max(Number(st.newerTransferFee?.transferFeeBasisPoints ?? 0), Number(st.olderTransferFee?.transferFeeBasisPoints ?? 0));
      if (bps > 0) warnings.push(`transfer fee ${bps} bps taxes every transfer`);
      else if (st.transferFeeConfigAuthority) warnings.push('transfer-fee authority exists (fee currently 0, can be raised)');
    }
    if (e.extension === 'mintCloseAuthority' && st.closeAuthority) warnings.push('mint close authority exists');
    if (e.extension === 'pausable' || e.extension === 'pausableConfig') warnings.push('transfers can be paused by authority');
  }
  if (dangerous.length) return { ...base, status: 'fail', detail: `Token-2022 dangerous extension(s): ${dangerous.join('; ')}. Extensions present: ${names.join(', ') || 'none parsed'}.` };
  if (warnings.length) return { ...base, status: 'warn', detail: `Token-2022 warning(s): ${warnings.join('; ')}. Extensions present: ${names.join(', ')}.` };
  return { ...base, status: 'pass', detail: `Token-2022 mint, no dangerous extension found. Extensions present: ${names.join(', ') || 'none'}.` };
}

export async function checkMintAuthorities(tokenAddress: string): Promise<SafetyCheck[]> {
  const evidence = 'Solana RPC getAccountInfo (jsonParsed)';
  try {
    const result = await rpc<{ value: { owner?: string; data?: { parsed?: { info?: MintInfo } } } | null }>(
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
      evaluateTokenProgram(result.value?.owner, info.extensions),
    ];
  } catch (e) {
    return [{
      id: 'mint-authority', label: 'Mint / freeze authority', status: 'unknown',
      detail: `Could not verify: ${e instanceof Error ? e.message : 'RPC error'}`,
      evidence,
    }];
  }
}

/**
 * Holder concentration excluding pool/program escrow accounts.
 * Largest token accounts are classified by their owner: an owner that is a
 * plain system account is treated as a wallet; an owner whose account is
 * missing (PDA) or owned by a non-system program is treated as pool/program
 * escrow and excluded. This is a disclosed heuristic, not proof — both the
 * raw and ex-pool percentages are reported.
 */
export function concentrationPct(amounts: number[], total: number): number {
  if (!total) return 0;
  return Math.min(100, (amounts.reduce((a, b) => a + b, 0) / total) * 100);
}

export async function checkHolderConcentration(tokenAddress: string): Promise<SafetyCheck> {
  const evidence = 'Solana RPC getTokenLargestAccounts + getMultipleAccounts (owner classification) + getTokenSupply';
  try {
    const largest = await rpc<{ value: { address: string; uiAmount: number | null }[] }>(
      'getTokenLargestAccounts', [tokenAddress]);
    // Supply: getTokenSupply is an indexed method some public endpoints
    // gate; fall back to the mint account's parsed supply/decimals, which
    // plain getAccountInfo serves everywhere.
    let total = 0;
    try {
      const supply = await rpc<{ value: { uiAmount: number | null } }>('getTokenSupply', [tokenAddress]);
      total = supply.value.uiAmount ?? 0;
    } catch { /* fall through to mint account */ }
    if (!total) {
      const mint = await rpc<{ value: { data?: { parsed?: { info?: MintInfo } } } | null }>(
        'getAccountInfo', [tokenAddress, { encoding: 'jsonParsed' }]);
      const info = mint.value?.data?.parsed?.info;
      if (info) total = Number(info.supply) / 10 ** info.decimals;
    }
    if (!total) throw new Error('zero supply reported');
    const top = largest.value.slice(0, 10);
    const rawPct = concentrationPct(top.map((a) => a.uiAmount ?? 0), total);
    // Classify owners of the largest token accounts.
    const acctInfos = await rpc<{ value: ({ data?: { parsed?: { info?: { owner?: string } } } } | null)[] }>(
      'getMultipleAccounts', [top.map((a) => a.address), { encoding: 'jsonParsed' }]);
    const owners = acctInfos.value.map((v) => v?.data?.parsed?.info?.owner ?? null);
    const uniqueOwners = [...new Set(owners.filter((o): o is string => !!o))];
    const ownerInfos = uniqueOwners.length
      ? await rpc<{ value: ({ owner?: string } | null)[] }>('getMultipleAccounts', [uniqueOwners, { encoding: 'base64' }])
      : { value: [] };
    const SYSTEM = '11111111111111111111111111111111';
    const isWalletOwner = new Map(uniqueOwners.map((o, i) => {
      const info = ownerInfos.value[i];
      return [o, !!info && info.owner === SYSTEM];
    }));
    let excluded = 0;
    const walletAmounts: number[] = [];
    top.forEach((a, i) => {
      const owner = owners[i];
      if (owner && isWalletOwner.get(owner)) walletAmounts.push(a.uiAmount ?? 0);
      else excluded++;
    });
    const exPoolPct = concentrationPct(walletAmounts, total);
    return {
      id: 'holder-concentration', label: 'Top-10 holder concentration (ex-pool)',
      status: exPoolPct > 60 ? 'fail' : exPoolPct > 35 ? 'warn' : 'pass',
      detail: `Wallet holders in top 10 hold ${exPoolPct.toFixed(1)}% of supply excluding ${excluded} pool/program escrow account(s); raw top-10 including escrow is ${rawPct.toFixed(1)}%. Owner classification is a heuristic (system-account owner = wallet).`,
      evidence,
    };
  } catch (e) {
    // Indexed RPC methods (getTokenLargestAccounts) are gated/403 on the
    // public endpoints; fall back to Rugcheck topHolders, labeled as a
    // third-party raw figure (includes pool escrow, so it overstates
    // wallet concentration — conservative, never a silent pass).
    try {
      const res = await fetch(`https://api.rugcheck.xyz/v1/tokens/${tokenAddress}/report`, {
        headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8_000),
      });
      if (res.ok) {
        const fb = parseHolderFallback(await res.json());
        if (fb) return fb;
      }
    } catch { /* keep unknown below */ }
    return {
      id: 'holder-concentration', label: 'Top-10 holder concentration (ex-pool)', status: 'unknown',
      detail: `Could not verify: ${e instanceof Error ? e.message : 'RPC error'}`,
      evidence,
    };
  }
}

/** Rugcheck topHolders fallback, pure for tests. Null when unusable. */
export function parseHolderFallback(json: unknown): SafetyCheck | null {
  const holders = (json as { topHolders?: unknown } | null)?.topHolders;
  if (!Array.isArray(holders) || holders.length === 0) return null;
  const pcts = holders.slice(0, 10).map((h) => (h as { pct?: unknown })?.pct)
    .filter((x): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 100);
  if (pcts.length === 0) return null;
  const pct = Math.min(100, pcts.reduce((a, b) => a + b, 0));
  return {
    id: 'holder-concentration', label: 'Top-10 holder concentration (ex-pool)',
    status: pct > 60 ? 'fail' : pct > 35 ? 'warn' : 'pass',
    detail: `RPC largest-accounts gated on public endpoints; Rugcheck reports top-${pcts.length} holders at ${pct.toFixed(1)}% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this).`,
    evidence: 'Rugcheck public API GET /v1/tokens/{mint}/report (topHolders pct) — fallback when Solana RPC getTokenLargestAccounts is gated',
  };
}

/** LP lock share from Rugcheck public summary; supplementary, labelled. */
export function parseLpLock(json: unknown): SafetyCheck {
  const evidence = 'Rugcheck public API GET /v1/tokens/{mint}/report/summary (lpLockedPct)';
  const base = { id: 'lp-lock', label: 'LP locked share', evidence };
  const pct = (json as { lpLockedPct?: unknown } | null)?.lpLockedPct;
  if (typeof pct !== 'number' || !Number.isFinite(pct) || pct < 0 || pct > 100) {
    return { ...base, status: 'unknown', detail: 'Rugcheck did not report a usable LP locked percentage.' };
  }
  return {
    ...base,
    status: pct >= 50 ? 'pass' : pct >= 10 ? 'warn' : 'fail',
    detail: `${pct.toFixed(1)}% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). ${pct < 10 ? 'Essentially unlocked: liquidity can be pulled.' : ''}`.trim(),
  };
}

export async function checkLpLock(tokenAddress: string): Promise<SafetyCheck> {
  try {
    const res = await fetch(`https://api.rugcheck.xyz/v1/tokens/${tokenAddress}/report/summary`, {
      headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error(`Rugcheck ${res.status}`);
    return parseLpLock(await res.json());
  } catch (e) {
    return {
      id: 'lp-lock', label: 'LP locked share', status: 'unknown',
      detail: `Could not verify: ${e instanceof Error ? e.message : 'Rugcheck unreachable'}`,
      evidence: 'Rugcheck public API GET /v1/tokens/{mint}/report/summary (lpLockedPct)',
    };
  }
}

function short(addr: string): string {
  return addr.length > 12 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;
}

/**
 * Metaplex metadata mutability check.
 *
 * Derives the metadata PDA (seeds ["metadata", program, mint]) locally —
 * SHA-256 + ed25519 off-curve test, no dependency — then reads the account
 * via getAccountInfo (base64) and parses the Token Metadata layout up to
 * `is_mutable`. Mutable metadata means name/symbol/URI can be rewritten
 * after launch (a classic impersonation vector); immutable is a pass.
 * No metadata account (e.g. Token-2022 embedded metadata) is "unknown",
 * never a silent pass.
 */

const METADATA_PROGRAM = 'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s';
const B58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function base58Decode(s: string): Uint8Array {
  const bytes: number[] = [0];
  for (const ch of s) {
    const v = B58_ALPHABET.indexOf(ch);
    if (v < 0) throw new Error('invalid base58');
    let carry = v;
    for (let i = 0; i < bytes.length; i++) {
      carry += bytes[i] * 58;
      bytes[i] = carry & 0xff;
      carry >>= 8;
    }
    while (carry) { bytes.push(carry & 0xff); carry >>= 8; }
  }
  let zeros = 0;
  while (zeros < s.length && s[zeros] === '1') zeros++;
  const out = new Uint8Array(zeros + bytes.length);
  for (let i = 0; i < bytes.length; i++) out[zeros + i] = bytes[bytes.length - 1 - i];
  return out.slice(0, zeros + (bytes.length === 1 && bytes[0] === 0 ? 0 : bytes.length));
}

function base58Encode(bytes: Uint8Array): string {
  const digits: number[] = [0];
  for (const b of bytes) {
    let carry = b;
    for (let i = 0; i < digits.length; i++) {
      carry += digits[i] << 8;
      digits[i] = carry % 58;
      carry = Math.floor(carry / 58);
    }
    while (carry) { digits.push(carry % 58); carry = Math.floor(carry / 58); }
  }
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++;
  return '1'.repeat(zeros) + digits.reverse().map((d) => B58_ALPHABET[d]).join('');
}

/** True if the 32 bytes decompress to a valid ed25519 point (not a PDA). */
function isOnCurve(bytes: Uint8Array): boolean {
  const P = (1n << 255n) - 19n;
  const D = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;
  let y = 0n;
  for (let i = 31; i >= 0; i--) y = (y << 8n) | BigInt(bytes[i]);
  y &= (1n << 255n) - 1n; // strip sign bit
  if (y >= P) return false;
  const mod = (a: bigint) => ((a % P) + P) % P;
  const pow = (a: bigint, e: bigint) => {
    let r = 1n; let b = mod(a);
    while (e) { if (e & 1n) r = (r * b) % P; b = (b * b) % P; e >>= 1n; }
    return r;
  };
  const y2 = (y * y) % P;
  const u = mod(y2 - 1n);
  const v = mod(D * y2 + 1n);
  if (v === 0n) return false;
  const x2 = (u * pow(v, P - 2n)) % P;
  // Legendre symbol: x2 is a quadratic residue iff x exists.
  return x2 === 0n || pow(x2, (P - 1n) / 2n) === 1n;
}

async function metadataPda(mint: string): Promise<string> {
  const program = base58Decode(METADATA_PROGRAM);
  const mintBytes = base58Decode(mint);
  const enc = new TextEncoder();
  for (let bump = 255; bump >= 0; bump--) {
    const parts = [enc.encode('metadata'), program, mintBytes, new Uint8Array([bump]), program, enc.encode('ProgramDerivedAddress')];
    const buf = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
    let off = 0;
    for (const p of parts) { buf.set(p, off); off += p.length; }
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
    if (!isOnCurve(hash)) return base58Encode(hash);
  }
  throw new Error('no off-curve bump found');
}

interface ParsedMetadata { name: string; symbol: string; isMutable: boolean }

function parseMetadata(data: Uint8Array): ParsedMetadata | null {
  // Layout: key u8 | updateAuthority 32 | mint 32 | name str | symbol str |
  // uri str | sellerFee u16 | creators Option<Vec> | primarySale bool | isMutable bool
  let o = 1 + 32 + 32;
  const readStr = (): string | null => {
    if (o + 4 > data.length) return null;
    const len = data[o] | (data[o + 1] << 8) | (data[o + 2] << 16) | (data[o + 3] << 24);
    o += 4;
    if (len < 0 || o + len > data.length) return null;
    const s = new TextDecoder().decode(data.slice(o, o + len)).replace(/\0+$/, '');
    o += len;
    return s;
  };
  const name = readStr(); if (name === null) return null;
  const symbol = readStr(); if (symbol === null) return null;
  if (readStr() === null) return null; // uri
  o += 2; // seller fee basis points
  if (o >= data.length) return null;
  const hasCreators = data[o++];
  if (hasCreators === 1) {
    if (o + 4 > data.length) return null;
    const count = data[o] | (data[o + 1] << 8) | (data[o + 2] << 16) | (data[o + 3] << 24);
    if (count < 0 || count > 5) return null; // Metaplex caps creators at 5
    o += 4 + count * 34; // address 32 + verified u8 + share u8
  } else if (hasCreators !== 0) return null;
  o += 1; // primary sale happened
  if (o >= data.length || (data[o] !== 0 && data[o] !== 1)) return null;
  return { name: name.trim(), symbol: symbol.trim(), isMutable: data[o] === 1 };
}

export async function checkMetadataMutability(tokenAddress: string): Promise<SafetyCheck> {
  const evidence = 'Solana RPC getAccountInfo on Metaplex metadata PDA (parsed locally)';
  const unknown = (detail: string): SafetyCheck => ({
    id: 'metadata-mutability', label: 'Metadata mutability', status: 'unknown', detail, evidence,
  });
  try {
    const pda = await metadataPda(tokenAddress);
    const result = await rpc<{ value: { data?: [string, string]; owner?: string } | null }>(
      'getAccountInfo', [pda, { encoding: 'base64' }],
    );
    if (result.value && result.value.owner !== METADATA_PROGRAM) return unknown('Account at metadata PDA is not owned by the Metaplex program.');
    const b64 = result.value?.data?.[0];
    if (!b64) return unknown('No Metaplex metadata account found (Token-2022 embedded metadata is not read yet).');
    const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const meta = parseMetadata(raw);
    if (!meta) return unknown('Metadata account exists but could not be parsed.');
    return {
      id: 'metadata-mutability', label: 'Metadata mutability',
      status: meta.isMutable ? 'warn' : 'pass',
      detail: meta.isMutable
        ? `Mutable: name/symbol/URI ("${meta.name}" / ${meta.symbol}) can still be rewritten by the update authority.`
        : `Immutable: name/symbol/URI ("${meta.name}" / ${meta.symbol}) are locked.`,
      evidence,
    };
  } catch (e) {
    return unknown(`Could not verify: ${e instanceof Error ? e.message : 'RPC error'}`);
  }
}
