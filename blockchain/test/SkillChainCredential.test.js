const { expect } = require("chai");
const { ethers } = require("hardhat");

const id = (s) => ethers.id(s);

describe("SkillChainCredential", function () {
  async function deploy() {
    const [owner, issuer, other] = await ethers.getSigners();
    const factory = await ethers.getContractFactory("SkillChainCredential");
    const contract = await factory.deploy();
    await contract.waitForDeployment();
    await (await contract.authorizeIssuer(issuer.address)).wait();
    return { contract, owner, issuer, other };
  }

  it("issues a credential and emits CredentialIssued", async () => {
    const { contract, issuer } = await deploy();
    const now = Math.floor(Date.now() / 1000);
    await expect(
      contract
        .connect(issuer)
        .issueCredential(id("cred-1"), id("doc-1"), id("student-1"), now, 0, "certificate"),
    ).to.emit(contract, "CredentialIssued");

    const c = await contract.getCredential(id("cred-1"));
    expect(c.issuer).to.equal(issuer.address);
    expect(c.revoked).to.equal(false);
  });

  it("rejects unauthorized issuers", async () => {
    const { contract, other } = await deploy();
    await expect(
      contract.connect(other).issueCredential(id("c2"), id("d2"), id("s2"), 0, 0, "skill"),
    ).to.be.revertedWithCustomError(contract, "NotAuthorizedIssuer");
  });

  it("detects document tampering", async () => {
    const { contract, issuer } = await deploy();
    await contract.connect(issuer).issueCredential(id("c3"), id("d3"), id("s3"), 0, 0, "course");
    const ok = await contract.verifyCredential(id("c3"), id("d3"));
    const bad = await contract.verifyCredential(id("c3"), id("tampered"));
    expect(ok.documentMatches).to.equal(true);
    expect(bad.documentMatches).to.equal(false);
  });

  it("revokes without deleting the record", async () => {
    const { contract, issuer, other } = await deploy();
    await contract.connect(issuer).issueCredential(id("c4"), id("d4"), id("s4"), 0, 0, "skill");
    await expect(contract.connect(other).revokeCredential(id("c4"))).to.be.revertedWithCustomError(
      contract,
      "NotAuthorizedIssuer",
    );
    await expect(contract.connect(issuer).revokeCredential(id("c4"))).to.emit(
      contract,
      "CredentialRevoked",
    );
    const c = await contract.getCredential(id("c4"));
    expect(c.revoked).to.equal(true);
  });

  it("reports expiry", async () => {
    const { contract, issuer } = await deploy();
    const past = Math.floor(Date.now() / 1000) - 3600;
    await contract
      .connect(issuer)
      .issueCredential(id("c5"), id("d5"), id("s5"), past - 3600, past, "certificate");
    expect(await contract.isExpired(id("c5"))).to.equal(true);
  });

  it("returns found=false for unknown credentials", async () => {
    const { contract } = await deploy();
    const res = await contract.verifyCredential(id("nope"), ethers.ZeroHash);
    expect(res.found).to.equal(false);
  });
});
