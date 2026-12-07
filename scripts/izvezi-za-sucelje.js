import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { network } from "hardhat";

const nazivUgovora = "ZTN";
const adresa = "0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f";
const hashTransakcijeObjave =
  "0x8c1c6d78e3403f9926ebe77a666023443f74ea200e35a0e4a1b942016202e2dd";

const { ethers, networkName } = await network.connect();
const { chainId } = await ethers.provider.getNetwork();

const kod = await ethers.provider.getCode(adresa.toLowerCase());
if (kod === "0x") {
  throw new Error(
    `Ugovor ${nazivUgovora} ne postoji na mrezi ${networkName} (chainId ${chainId}) na adresi ${adresa}.`,
  );
}

let potvrda = null;
for (let pokusaj = 0; pokusaj < 5 && !potvrda; pokusaj += 1) {
  potvrda = await ethers.provider.getTransactionReceipt(hashTransakcijeObjave);
  if (!potvrda && pokusaj < 4) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

if (!potvrda) {
  throw new Error(
    `Potvrda transakcije objave ${hashTransakcijeObjave} nije pronadena na mrezi ${networkName} (chainId ${chainId}). Provjeri RPC URL i odabranu mrezu.`,
  );
}

if (!potvrda.contractAddress) {
  throw new Error(`Transakcija ${hashTransakcijeObjave} nije objava ugovora.`);
}

if (potvrda.contractAddress.toLowerCase() !== adresa.toLowerCase()) {
  throw new Error(
    `Adresa iz potvrde (${potvrda.contractAddress}) ne odgovara upisanoj adresi (${adresa}).`,
  );
}

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const artifactPath = path.resolve(
  scriptDirectory,
  `../artifacts/contracts/Iapp_klub_mladih.sol/${nazivUgovora}.json`,
);
const artifact = JSON.parse(await readFile(artifactPath, "utf8"));
if (!Array.isArray(artifact.abi)) {
  throw new Error(`Artefakt ${artifactPath} ne sadrzi ABI.`);
}

const podaciZaSucelje = {
  adresa,
  chainId: Number(chainId),
  blokObjave: potvrda.blockNumber,
  abi: artifact.abi,
};

const outputDirectory = path.resolve(scriptDirectory, "../frontend/src/ugovori");
const outputPath = path.join(outputDirectory, `${nazivUgovora}.json`);
await mkdir(outputDirectory, { recursive: true });
await writeFile(outputPath, `${JSON.stringify(podaciZaSucelje, null, 2)}\n`, "utf8");

console.log(`Zapisano u ${outputPath}:`);
console.log(JSON.stringify(podaciZaSucelje, null, 2));