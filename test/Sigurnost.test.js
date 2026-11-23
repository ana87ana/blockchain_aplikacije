import { network } from "hardhat";
const { ethers } = await network.connect();
import { expect } from "chai";

describe("Sigurnost", function () {
  let token;
  let administrator;
  let sender;
  let recipient;
  let attacker;

  beforeEach(async function () {
    [administrator, sender, recipient, attacker] = await ethers.getSigners();
    token = await ethers.deployContract("ZTN", [administrator.address]);
    await token.waitForDeployment();
  });

  it("S1: napadac ne moze izvrsiti tudji odobreni prijenos", async function () {
    const amount = 1000n;
    await token.dodijeliZTN(sender.address, amount, "Nagrada");
    await token.connect(sender).approve(attacker.address, amount);
    await token.odobriPrijenos(sender.address, recipient.address, amount);

    await expect(token.connect(attacker).transferFrom(sender.address, recipient.address, amount))
      .to.be.revertedWith("Samo posiljatelj moze izvrsiti prijenos.");

    expect(await token.balanceOf(sender.address)).to.equal(amount);
    expect(await token.balanceOf(recipient.address)).to.equal(0n);
    expect(await token.allowance(sender.address, attacker.address)).to.equal(amount);
    expect(await token.prijenosOdobren(sender.address, recipient.address, amount)).to.equal(true);
  });
});