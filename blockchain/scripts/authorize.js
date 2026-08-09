// Authorize (or revoke) an issuer wallet on an already deployed contract.
//   CONTRACT_ADDRESS=0x... ISSUER=0x... npx hardhat run scripts/authorize.js --network localhost
//   add REVOKE=true to remove the issuer instead.
const hre = require("hardhat");

async function main() {
  const address = process.env.CONTRACT_ADDRESS;
  const issuer = process.env.ISSUER;
  if (!address || !issuer) throw new Error("Set CONTRACT_ADDRESS and ISSUER env vars");

  const contract = await hre.ethers.getContractAt("SkillChainCredential", address);
  const tx = process.env.REVOKE === "true"
    ? await contract.revokeIssuer(issuer)
    : await contract.authorizeIssuer(issuer);
  const receipt = await tx.wait();
  console.log(process.env.REVOKE === "true" ? "revoked" : "authorized", issuer);
  console.log("tx:", receipt.hash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
