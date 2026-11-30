import { network } from "hardhat";
// Upisi adresu svog tokena (iz ispisa deploy.js) i adresu clana
const ADRESA_TOKENA = "0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f";
const ADRESA_CLANA = "0x73D927F74F716205b59693A26dC610B4c91de90A";
const { ethers } = await network.connect();
const token = await ethers.getContractAt("ZTN", ADRESA_TOKENA);
const tx = await token.dodijeliZTN(ADRESA_CLANA, 10, "Prva dodjela");
console.log("Transakcija dodjele:", tx.hash);
await tx.wait();
console.log("Saldo clana:", (await token.balanceOf(ADRESA_CLANA)).toString());
