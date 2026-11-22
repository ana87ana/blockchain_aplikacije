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