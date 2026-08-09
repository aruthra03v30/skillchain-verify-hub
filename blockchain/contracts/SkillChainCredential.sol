// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title SkillChainCredential
/// @notice On-chain registry of academic / professional credential fingerprints.
/// @dev Only verification-critical data is stored. No personal information is
///      ever written on-chain: the student is referenced by an opaque hash and
///      the document is referenced by its SHA-256 digest.
contract SkillChainCredential {
    struct Credential {
        bytes32 credentialId; // keccak256 of the off-chain credential UUID
        bytes32 documentHash; // SHA-256 digest of the supporting document
        bytes32 studentRef; // keccak256 of the off-chain student UUID (opaque)
        address issuer; // wallet that issued the credential
        uint64 issuedAt; // unix seconds
        uint64 expiryDate; // unix seconds, 0 = never expires
        bool revoked;
        string credentialType; // internship | skill | certificate | achievement | course
    }

    address public owner;

    mapping(address => bool) public authorizedIssuers;
    mapping(bytes32 => Credential) private credentials;
    mapping(bytes32 => bool) private exists;

    event CredentialIssued(
        bytes32 indexed credentialId,
        bytes32 indexed studentRef,
        address indexed issuer,
        bytes32 documentHash,
        uint64 issuedAt,
        uint64 expiryDate,
        string credentialType
    );
    event CredentialRevoked(bytes32 indexed credentialId, address indexed revokedBy, uint64 revokedAt);
    event IssuerAuthorized(address indexed issuer);
    event IssuerRevoked(address indexed issuer);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    error NotOwner();
    error NotAuthorizedIssuer();
    error CredentialAlreadyExists();
    error CredentialDoesNotExist();
    error AlreadyRevoked();
    error InvalidInput();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyAuthorizedIssuer() {
        if (!authorizedIssuers[msg.sender]) revert NotAuthorizedIssuer();
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedIssuers[msg.sender] = true;
        emit OwnershipTransferred(address(0), msg.sender);
        emit IssuerAuthorized(msg.sender);
    }

    // ---------------------------------------------------------------- admin

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert InvalidInput();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function authorizeIssuer(address issuer) external onlyOwner {
        if (issuer == address(0)) revert InvalidInput();
        authorizedIssuers[issuer] = true;
        emit IssuerAuthorized(issuer);
    }

    function revokeIssuer(address issuer) external onlyOwner {
        authorizedIssuers[issuer] = false;
        emit IssuerRevoked(issuer);
    }

    function isAuthorizedIssuer(address issuer) external view returns (bool) {
        return authorizedIssuers[issuer];
    }

    // ------------------------------------------------------------ lifecycle

    function issueCredential(
        bytes32 credentialId,
        bytes32 documentHash,
        bytes32 studentRef,
        uint64 issuedAt,
        uint64 expiryDate,
        string calldata credentialType
    ) external onlyAuthorizedIssuer {
        if (credentialId == bytes32(0) || documentHash == bytes32(0) || studentRef == bytes32(0)) {
            revert InvalidInput();
        }
        if (expiryDate != 0 && expiryDate <= issuedAt) revert InvalidInput();
        if (exists[credentialId]) revert CredentialAlreadyExists();

        credentials[credentialId] = Credential({
            credentialId: credentialId,
            documentHash: documentHash,
            studentRef: studentRef,
            issuer: msg.sender,
            issuedAt: issuedAt == 0 ? uint64(block.timestamp) : issuedAt,
            expiryDate: expiryDate,
            revoked: false,
            credentialType: credentialType
        });
        exists[credentialId] = true;

        emit CredentialIssued(
            credentialId,
            studentRef,
            msg.sender,
            documentHash,
            credentials[credentialId].issuedAt,
            expiryDate,
            credentialType
        );
    }

    /// @notice Revocation keeps the record; it only flips the revoked flag.
    function revokeCredential(bytes32 credentialId) external {
        if (!exists[credentialId]) revert CredentialDoesNotExist();
        Credential storage c = credentials[credentialId];
        if (msg.sender != c.issuer && msg.sender != owner) revert NotAuthorizedIssuer();
        if (c.revoked) revert AlreadyRevoked();
        c.revoked = true;
        emit CredentialRevoked(credentialId, msg.sender, uint64(block.timestamp));
    }

    // --------------------------------------------------------------- reads

    function getCredential(bytes32 credentialId) external view returns (Credential memory) {
        if (!exists[credentialId]) revert CredentialDoesNotExist();
        return credentials[credentialId];
    }

    function credentialExists(bytes32 credentialId) external view returns (bool) {
        return exists[credentialId];
    }

    function isExpired(bytes32 credentialId) public view returns (bool) {
        if (!exists[credentialId]) revert CredentialDoesNotExist();
        uint64 expiry = credentials[credentialId].expiryDate;
        return expiry != 0 && block.timestamp > expiry;
    }

    /// @notice Full integrity check. Pass bytes32(0) as documentHash to skip
    ///         the document comparison and only check registry state.
    function verifyCredential(bytes32 credentialId, bytes32 documentHash)
        external
        view
        returns (
            bool found,
            bool documentMatches,
            bool revoked,
            bool expired,
            address issuer,
            uint64 issuedAt,
            uint64 expiryDate,
            bytes32 storedDocumentHash,
            bytes32 studentRef,
            string memory credentialType
        )
    {
        if (!exists[credentialId]) {
            return (false, false, false, false, address(0), 0, 0, bytes32(0), bytes32(0), "");
        }
        Credential storage c = credentials[credentialId];
        return (
            true,
            documentHash == bytes32(0) ? false : documentHash == c.documentHash,
            c.revoked,
            c.expiryDate != 0 && block.timestamp > c.expiryDate,
            c.issuer,
            c.issuedAt,
            c.expiryDate,
            c.documentHash,
            c.studentRef,
            c.credentialType
        );
    }
}
