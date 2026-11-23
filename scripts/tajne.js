import { network } from "hardhat";

const { ethers } = await network.connect();
const [administrator] = await ethers.getSigners();
const token = await ethers.deployContract("ZTN", [await administrator.getAddress()]);
await token.waitForDeployment();
const adresa = await token.getAddress();

for (let slot = 0; slot < 6; slot++) {
    const vrijednost = await ethers.provider.getStorage(adresa, slot);
    console.log(`slot ${slot}: ${vrijednost}`);
}
