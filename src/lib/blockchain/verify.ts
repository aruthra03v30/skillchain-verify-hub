import { ZeroHash } from "ethers";
import { supabase } from "@/integrations/supabase/client";
import { getReadContract, describeChainError, ChainNotConfiguredError } from "./contract";
import { isChainConfigured, getExpectedChainId } from "./config";
import { toBytes32Ref } from "./hash";

export type VerificationOutcome =
  | "valid"
  | "tampered"
  | "revoked"
  | "expired"
  | "pending"
  | "not_found";

export type ChainRecord = {
  found: boolean;
  documentMatches: boolean;
  revoked: boolean;
  expired: boolean;
  issuer: string;
  issuedAt: number;
  expiryDate: number;
  storedDocumentHash: string;
  credentialType: string;
};

export type DbRecord = {
  id: string;
  title: string;
  credential_type: string;
  description: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  status: string;
  document_hash: string | null;
  student_name: string;
  issuer_name: string;
  blockchain_transaction_id: string | null;
  blockchain_network: string | null;
  wallet_address: string | null;
  contract_address: string | null;
  chain_id: number | null;
  block_number: number | null;
  on_chain_confirmed: boolean;
  confirmed_at: string | null;
};

export type VerificationResultData = {
  outcome: VerificationOutcome;
  db: DbRecord | null;
  chain: ChainRecord | null;
  chainError: string | null;
  uploadedHash: string | null;
};

async function readChain(credentialId: string, documentHash: string | null) {
  if (!isChainConfigured()) {
    return { chain: null, chainError: "No contract address is configured in this browser." };
  }
  try {
    const contract = getReadContract();
    const res = await contract["verifyCredential"]!(
      toBytes32Ref(credentialId),
      documentHash ?? ZeroHash,
    );
    const chain: ChainRecord = {
      found: Boolean(res[0]),
      documentMatches: Boolean(res[1]),
      revoked: Boolean(res[2]),
      expired: Boolean(res[3]),
      issuer: String(res[4]),
      issuedAt: Number(res[5]),
      expiryDate: Number(res[6]),
      storedDocumentHash: String(res[7]),
      credentialType: String(res[9]),
    };
    return { chain, chainError: null as string | null };
  } catch (e) {
    if (e instanceof ChainNotConfiguredError) {
      return { chain: null, chainError: e.message };
    }
    return { chain: null, chainError: describeChainError(e) };
  }
}

function isExpiredByDate(expiry: string | null): boolean {
  if (!expiry) return false;
  return new Date(expiry).getTime() < Date.now();
}

export async function verifyByCredentialId(
  credentialId: string,
  documentHash: string | null = null,
): Promise<VerificationResultData> {
  const { data, error } = await supabase.rpc("verify_credential", { _credential_id: credentialId });
  if (error) throw error;
  const db = ((data?.[0] as DbRecord | undefined) ?? null) as DbRecord | null;

  const { chain, chainError } = await readChain(credentialId, documentHash);

  let outcome: VerificationOutcome;
  if (!db && !chain?.found) outcome = "not_found";
  else if (chain?.found) {
    if (chain.revoked) outcome = "revoked";
    else if (documentHash && !chain.documentMatches) outcome = "tampered";
    else if (chain.expired) outcome = "expired";
    else outcome = "valid";
  } else {
    // Record exists in the application database but not (yet) on the blockchain.
    if (db?.status === "revoked") outcome = "revoked";
    else if (db && isExpiredByDate(db.expiry_date)) outcome = "expired";
    else outcome = "pending";
  }

  return { outcome, db, chain, chainError, uploadedHash: documentHash };
}

export async function verifyByDocumentHash(
  documentHash: string,
): Promise<VerificationResultData> {
  const { data, error } = await supabase.rpc("find_credential_by_hash", {
    _document_hash: documentHash,
  });
  if (error) throw error;
  const match = data?.[0]?.id as string | undefined;
  if (!match) {
    return { outcome: "not_found", db: null, chain: null, chainError: null, uploadedHash: documentHash };
  }
  return verifyByCredentialId(match, documentHash);
}

export function expectedNetworkLabel() {
  return getExpectedChainId();
}
