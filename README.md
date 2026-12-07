# Zeleni glas

### Autor: Ana Rogalo

### Smjer: Diplomski studij informatike

### Godina: 2. godina

Članovi udruge za zaštitu okoliša predlažu ekološke inicijative i glasaju o njima. Žeton ZTN služi za glasanje, a aplikacija koristi Ethereum Sepolia mrežu.

## Pametni ugovor

Ugovor `ZTN` objedinjuje ERC-20 token i modul inicijativa. Administrator dodjeljuje 10 ZTN nakon potvrde sudjelovanja, može napraviti dodatnu dodjelu uz razlog i zasebno odobrava svaki prijenos. Svaki član može glasati jednom po inicijativi unutar sedam dana, uz potrošnju 1 ZTN.

Instaliraj ovisnosti i pokreni testove/kompilaciju iz korijena projekta:

```sh
npm install
npm test
npm run compile
```

Za lokalnu objavu pokreni Hardhat čvor u jednom terminalu (`npx hardhat node`), a zatim u drugom:

```sh
npm run deploy -- --network localhost
```

Skripta ispisuje adresu ugovora i administratorsku adresu. Za objavu na Sepoliji konfiguriraj RPC i koristi lokalno odobren način potpisivanja transakcija, zatim pokreni `npm run deploy -- --network sepolia`. Tajne podatke nikad ne stavljaj u repozitorij ni frontend.

## Frontend

Frontend koristi Vue 3, Pinia, Vite i ethers v6. U `frontend/` instaliraj ovisnosti, postavi adresu objavljenog ugovora u lokalnu varijablu okruženja `VITE_ZTN_CONTRACT_ADDRESS`, a zatim pokreni:

```sh
npm install
npm run dev
```

Poveži MetaMask na Ethereum Sepolia. Sučelje učitava prijedloge i stanje tokena s ugovora te omogućuje predlaganje, glasanje, prijenose ZTN-a i administratorske radnje. Za svaku transakciju potreban je Sepolia ETH za mrežnu naknadu.

### Objava na Sepoliji

- Token: `0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f` ([Etherscan](https://sepolia.etherscan.io/address/0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f))
- Transakcija objave: [0x8c1c6d78e3403f9926ebe77a666023443f74ea200e35a0e4a1b942016202e2dd](https://sepolia.etherscan.io/tx/0x8c1c6d78e3403f9926ebe77a666023443f74ea200e35a0e4a1b942016202e2dd)
- Prva dodjela bodova: [0x3aa034433e45943bf304d1d7820b187195cc408d48fec1553d839631c3a67d42](https://sepolia.etherscan.io/tx/0x3aa034433e45943bf304d1d7820b187195cc408d48fec1553d839631c3a67d42)

### Verifikacija koda

- Blockscout: [Verificirani ugovor ZTN](https://eth-sepolia.blockscout.com/address/0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f?tab=contract). Kartica **Contract** prikazuje Solidity kod s oznakom **Contract source code verified (exact match)**.
- Na kartici **Contract** > **Read/Write contract**, poziv `balanceOf(0x73D927F74F716205b59693A26dC610B4c91de90A)` vraća `10` za člana kojem je izvršena [prva dodjela bodova](https://sepolia.etherscan.io/tx/0x3aa034433e45943bf304d1d7820b187195cc408d48fec1553d839631c3a67d42).
- Sourcify: [Verificirani ugovor ZTN](https://sourcify.dev/server/repo-ui/11155111/0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f) — `contracts/Iapp_klub_mladih.sol:ZTN`.