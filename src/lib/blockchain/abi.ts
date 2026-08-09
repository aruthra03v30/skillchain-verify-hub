/**
 * Human-readable ABI for SkillChainCredential (blockchain/contracts/SkillChainCredential.sol).
 * Keep in sync with the Solidity source after any contract change.
 */
export const SKILLCHAIN_CREDENTIAL_ABI = [
  "function owner() view returns (address)",
  "function authorizedIssuers(address) view returns (bool)",
  "function isAuthorizedIssuer(address issuer) view returns (bool)",
  "function authorizeIssuer(address issuer)",
  "function revokeIssuer(address issuer)",
  "function issueCredential(bytes32 credentialId, bytes32 documentHash, bytes32 studentRef, uint64 issuedAt, uint64 expiryDate, string credentialType)",
  "function revokeCredential(bytes32 credentialId)",
  "function credentialExists(bytes32 credentialId) view returns (bool)",
  "function isExpired(bytes32 credentialId) view returns (bool)",
  "function getCredential(bytes32 credentialId) view returns (tuple(bytes32 credentialId, bytes32 documentHash, bytes32 studentRef, address issuer, uint64 issuedAt, uint64 expiryDate, bool revoked, string credentialType))",
  "function verifyCredential(bytes32 credentialId, bytes32 documentHash) view returns (bool found, bool documentMatches, bool revoked, bool expired, address issuer, uint64 issuedAt, uint64 expiryDate, bytes32 storedDocumentHash, bytes32 studentRef, string credentialType)",
  "event CredentialIssued(bytes32 indexed credentialId, bytes32 indexed studentRef, address indexed issuer, bytes32 documentHash, uint64 issuedAt, uint64 expiryDate, string credentialType)",
  "event CredentialRevoked(bytes32 indexed credentialId, address indexed revokedBy, uint64 revokedAt)",
] as const;
