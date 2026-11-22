# Pravila projekta

## Projekt
- Naziv: Zeleni glas
- Zajednica: Udruga za zaštitu okoliša
- Opis: Aplikacija članovima omogućuje predlaganje ekoloških inicijativa i glasanje o njihovoj provedbi putem pametnih ugovora na Ethereum Sepolia mreži. Glasanje se provodi ZTN tokenima; administrator potvrđuje sudjelovanje i zasebno odobrava prijenose.

## Stack (koristi točno ove verzije)
- Frontend: Vue 3 (script setup), Pinia, Vite, u mapi frontend/
- Pametni ugovori (od T4): Solidity ^0.8.24, OpenZeppelin Contracts 5.x,
  Hardhat 3 (ESM, TypeScript), testovi: Mocha + ethers v6
- Mreža: Sepolia (chainId 11155111)

## Pravila rada
- Prije pisanja koda predloži kratak plan i pričekaj potvrdu.
- Mijenjaj samo datoteke potrebne za zadatak.
- Ne dodaj nove biblioteke bez pitanja.
- Svaka nova funkcija ugovora mora imati test, uključujući neuspješan slučaj.
- Za slanje ETH-a koristi call s provjerom, nikad transfer.
- Poruke u require piši bez dijakritike.
- Nikad ne traži, ne ispisuj i ne spremaj privatne ključeve.
- Na kraju ukratko objasni što si promijenio i zašto.

## Greške koje je AI već radio u ovom projektu
- (dopunjava student)