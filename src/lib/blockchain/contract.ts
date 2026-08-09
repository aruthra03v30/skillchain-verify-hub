import { BrowserProvider, Contract, JsonRpcProvider, type Signer } from "ethers";
import { SKILLCHAIN_CREDENTIAL_ABI } from "./abi";
import { getContractAddress, getExpectedChainId } from "./config";

export type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: never[]) => void) => void;
  removeListener?: (event: string, handler: (...args: never[]) => void) => void;
  isMetaMask?: boolean;
};

export function getInjectedProvider(): EthereumProvider | null {
  if (typeof window === "undefined") return null;
  return ((window as unknown as { ethereum?: EthereumProvider }).ethereum as EthereumProvider) ?? null;
}

export function hasMetaMask(): boolean {
  return !!getInjectedProvider();
}

export class ChainNotConfiguredError extends Error {
  constructor() {
    super("No SkillChain contract address is configured for this browser.");
    this.name = "ChainNotConfiguredError";
  }
}

/** Read-only contract using the injected wallet provider (no permissions requested). */
export function getReadContract(): Contract {
  const address = getContractAddress();
  if (!address) throw new ChainNotConfiguredError();
  const injected = getInjectedProvider();
  const provider = injected
    ? new BrowserProvider(injected)
    : new JsonRpcProvider(
        getExpectedChainId() === 31337 ? "http://127.0.0.1:8545" : "http://127.0.0.1:8545",
      );
  return new Contract(address, SKILLCHAIN_CREDENTIAL_ABI, provider);
}

/** Write contract bound to the connected MetaMask signer. */
export function getWriteContract(signer: Signer): Contract {
  const address = getContractAddress();
  if (!address) throw new ChainNotConfiguredError();
  return new Contract(address, SKILLCHAIN_CREDENTIAL_ABI, signer);
}

export function describeChainError(error: unknown): string {
  const e = error as { code?: string | number; shortMessage?: string; reason?: string; message?: string };
  if (e?.code === "ACTION_REJECTED" || e?.code === 4001) return "You rejected the transaction in MetaMask.";
  if (e?.code === "NETWORK_ERROR" || e?.code === "SERVER_ERROR")
    return "Could not reach the blockchain node. Is your local network running?";
  if (e?.code === "CALL_EXCEPTION" && (e.reason ?? "").includes("CredentialDoesNotExist"))
    return "This credential is not registered on the blockchain.";
  if (e?.reason?.includes("NotAuthorizedIssuer") || e?.shortMessage?.includes("NotAuthorizedIssuer"))
    return "This wallet is not authorized to issue or revoke credentials on the contract.";
  if (e?.reason?.includes("CredentialAlreadyExists"))
    return "This credential is already registered on the blockchain.";
  return e?.shortMessage ?? e?.reason ?? e?.message ?? "Blockchain request failed.";
}
