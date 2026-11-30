import { network } from "hardhat";

const { ethers, networkName } = await network.connect();
const [vlasnik] = await ethers.getSigners();

console.log("Mreza:", networkName, "| racun:", vlasnik.address);
console.log("Saldo:", ethers.formatEther(await ethers.provider.getBalance(vlasnik.address)), "ETH");

const token = await ethers.deployContract("ZTN", [vlasnik.address]);
console.log("Transakcija objave:", token.deploymentTransaction().hash);
await token.waitForDeployment();
// za provjeru korištenog gasa na lokalnoj mreži kako bi se moglo usporediti s sepoliom
const receipt = await token.deploymentTransaction().wait();
console.log("Gas used:", receipt.gasUsed.toString());

const adresa = await token.getAddress();
console.log("Token objavljen na adresi:", adresa);

if (networkName === "sepolia") {
console.log("Etherscan:",
`https://sepolia.etherscan.io/address/${adresa}`);
}
