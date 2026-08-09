// Deploys SkillChainCredential and prints the values you must copy into the app.
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const factory = await hre.ethers.getContractFactory("SkillChainCredential");
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const network = await hre.ethers.provider.getNetwork();

  // Optionally authorize extra issuer wallets: AUTHORIZED_ISSUERS=0xabc,0xdef
  const extra = (process.env.AUTHORIZED_ISSUERS || "")
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);
  for (const issuer of extra) {
    const tx = await contract.authorizeIssuer(issuer);
    await tx.wait();
    console.log("authorized issuer:", issuer);
  }

  console.log("\n=== SkillChainCredential deployed ===");
  console.log("network   :", network.name, "chainId", network.chainId.toString());
  console.log("deployer  :", deployer.address, "(contract owner + authorized issuer)");
  console.log("address   :", address);
  console.log("\nAdd to your app .env (or paste into Issuer → Settings → Blockchain):");
  console.log(`VITE_SKILLCHAIN_CONTRACT_ADDRESS="${address}"`);
  console.log(`VITE_SKILLCHAIN_CHAIN_ID="${network.chainId.toString()}"`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
