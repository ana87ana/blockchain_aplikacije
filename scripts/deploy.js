import { network } from "hardhat";

const { ethers, networkName } = await network.connect();
const [vlasnik] = await ethers.getSigners();

console.log("Mreza:", networkName, "| racun:", vlasnik.address);
console.log("Saldo:", ethers.formatEther(await ethers.provider.getBalance(vlasnik.address)), "ETH");

const token = await ethers.deployContract("ZTN", [vlasnik.address]);
console.log("Transakcija objave:", token.deploymentTransaction().hash);
await token.waitForDeployment();

const adresa = await token.getAddress();
console.log("Token objavljen na adresi:", adresa);

if (networkName === "sepolia") {
console.log("Etherscan:",
`https://sepolia.etherscan.io/address/${adresa}`);
}
