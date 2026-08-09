/**
 * Blockchain configuration.
 *
 * The contract address and chain id come from build-time env vars, with a
 * per-browser override (Issuer → Settings) so a locally deployed Hardhat
 * contract can be pointed at without rebuilding the app.
 * No private keys are ever read or stored here.
 */

const ADDRESS_KEY = "skillchain.contractAddress";
const CHAIN_KEY = "skillchain.chainId";

const ENV_ADDRESS = (import.meta.env["VITE_SKILLCHAIN_CONTRACT_ADDRESS"] as string | undefined) ?? "";
const ENV_CHAIN_ID = Number(import.meta.env["VITE_SKILLCHAIN_CHAIN_ID"] ?? 31337);

export const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

export const KNOWN_NETWORKS: Record<number, string> = {
  1: "Ethereum Mainnet",
  11155111: "Sepolia Testnet",
  137: "Polygon",
  80002: "Polygon Amoy",
  31337: "Hardhat Local (31337)",
  1337: "Localhost (1337)",
};

export function networkName(chainId: number | null | undefined): string {
  if (chainId == null) return "Unknown network";
  return KNOWN_NETWORKS[chainId] ?? `Chain ${chainId}`;
}

export function getContractAddress(): string {
  if (typeof window !== "undefined") {
    const stored = window.localStorage.getItem(ADDRESS_KEY);
    if (stored && ADDRESS_RE.test(stored)) return stored;
  }
  return ADDRESS_RE.test(ENV_ADDRESS) ? ENV_ADDRESS : "";
}

export function getExpectedChainId(): number {
  if (typeof window !== "undefined") {
    const stored = Number(window.localStorage.getItem(CHAIN_KEY));
    if (Number.isFinite(stored) && stored > 0) return stored;
  }
  return Number.isFinite(ENV_CHAIN_ID) && ENV_CHAIN_ID > 0 ? ENV_CHAIN_ID : 31337;
}

export function setChainConfig(address: string, chainId: number) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADDRESS_KEY, address);
  window.localStorage.setItem(CHAIN_KEY, String(chainId));
}

export function clearChainConfig() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ADDRESS_KEY);
  window.localStorage.removeItem(CHAIN_KEY);
}

export function isChainConfigured(): boolean {
  return ADDRESS_RE.test(getContractAddress());
}

/** Public verification URL embedded in QR codes — contains no private data. */
export function verificationUrl(credentialId: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/verify?credentialId=${credentialId}`;
}
