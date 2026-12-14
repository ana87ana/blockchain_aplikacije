# AI dnevnik

## T1 — Postavljanje projekta (19.10.2026.)
- Cilj termina: Postaviti projekt
- Najkorisniji prompt (kopiran u cijelosti): možeš li mi urediti da bude još jednostavnije, bez previše slika i ikona, kako bi to mogla kasnije dodavat
- Što je AI napravio dobro: vrlo dobro je shvatio zahtjeve aplikacije
- Što je AI napravio drugačije nego što sam očekivao: na prvom upitu je napravio puno više nego što je prvo napisano u promptu
- Što sam dodao u AGENTS.md: Osnovne informacije o projektu
- Provjera: Čitanje kroz kod
- Commit: Uvodni sat i početni frontend aplikacije


## T2 — Napraviti Wallet i osnovne transakcije(26.10.2026.)
- Cilj termina: Napraviti Wallet u MetaMasku i napraviti prvu transakciju
- Najkorisniji prompt (kopiran u cijelosti): na frontendu napravi da se mogu spojiti sa svojim metamask walletom i da mogu poslati transakciju kolegi
- Što je AI napravio dobro: nakon prompta me pitao što točno želim poslati i ponudio točan odgovor
- Što je AI napravio drugačije nego što sam očekivao: prvobitno je samo napravio promjene na frontendu, a iako nisam napisala, očekivala sam da će i backend dio isto napraviti
- Što sam dodao u AGENTS.md: Ništa
- Provjera: npm run dev i slanje Sepolie kolegi
- Commit: Dodana mogućnost povezivanja Walleta i mogućnost transakcije

## T3 — Specifikacija prije koda (02.11.2026.)
- Cilj termina: napisati specifikaciju svog tokena i modula koja je dovoljno precizna da AI iz nje može napisati
pametni ugovor bez nagađanja
- Najkorisniji prompt (kopiran u cijelosti): Ti si strogi recenzent specifikacija pametnih ugovora. Pročitaj specifikaciju u nastavku
i pronađi:
1. kontradikcije,
2. rubne slučajeve koje nijedan kriterij prihvaćanja ne pokriva,
3. načine na koje bi korisnik ili administrator mogao zloupotrijebiti pravila,
4. kriterije koji nisu provjerljivi.
Za svaki nalaz navedi točan odjeljak i predloži konkretan kriterij prihvaćanja.
Ne prepravljaj specifikaciju i ne hvali je.
to moraš napraviti za spec.md koji ti je dodan u kontekst

- Što je AI napravio dobro: postavlja pitanja prije svake odluke
- Što je AI napravio drugačije nego što sam očekivao: 
- Što sam dodao u AGENTS.md: Promjena teme projekta, novi naziv i opis
- Provjera: npm run dev radi i interface prolazi u remix.live bez grešaka
- Commit: 72da7a3654037b8cc44f105133950cbf84688571

| Nalaz | Odluka (prihvaćeno / odbijeno) | Obrazloženje |
|---|---|---|
| 1. Izdavanje nakon aktivnosti je istodobno opisano kao pravilo i kao nerazrađeno | prihvaćeno | Detalji neki su još podložni promjenama pa u odgovorima nisu dani speifični uvjeti |

| 3. Administratorska uloga je obvezna, ali početno postavljanje i oporavak nisu definirani | prihvaćeno | U prvoj verziji specifikacije nije spomenuto ni postavljanje ni oporavak, što je AI kao kritičar uočio i to je sad ispravljeno |

| 4. Prijenosno odobrenje nije dovoljno precizno definirano da bi se znalo što točno odobrava | odbijeno | Nalaz je odbijen jer iako je kritika dobro postavljena, rješenje nije bilo zadovoljavajuće. Predloženo je povezivanje odobravanja s korisnicima, a ne s adminom |

| 5. Nisu određeni rubni uvjeti iznosa i adresa | prihvaćeno | Na početku nisu bili specificirani uvjeti, sada je točno određeno koliko se smije prenijesti i tko smije poslati token kako bi glasanje bilo moguće|

| 6. Kriterij ne pokriva ponovljeno izdavanje za isto sudjelovanje | prihvaćeno | Nije bilo specificirano prije, član može dobiti određenu količinu tokena za sudjelovanje samo jednom|

## T4 — Testovi(16.11.2026.)
- Cilj termina: Upoznati se s Hardhatom i provesti testove
- Najkorisniji prompt (kopiran u cijelosti): U docs/SPEC.md su kriteriji prihvaćanja za token (K1, K2, ...), a u
contracts/lapp:klub_mladih.sol je ugovor.
Napiši Hardhat 3 testove u test/ZTN.test.js: JavaScript (ne TypeScript),
ESM,
mocha + chai, ethers v6, na početku:
import { network } from "hardhat"; const { ethers } = await
network.connect();
Pravila:
- jedan it() po kriteriju tokena, naziv počinje oznakom kriterija (npr. "K3:
...");
- za neuspješne kriterije koristi revertedWith s točnom porukom iz ugovora;
- za događaje koristi emit(...).withArgs(...);
- svaki test sam priprema stanje u beforeEach, bez ovisnosti o drugim
testovima;
- ne mijenjaj ugovor; ako kriterij nije moguće testirati, napiši to kao
komentar.

- Što je AI napravio dobro: Konstantno pita dodatna pitanja kako bi vrlo precizno napravio što prompt traži
- Što je AI napravio drugačije nego što sam očekivao: dodao mape koje nisam očekivala da će dodati
- Što sam dodao u AGENTS.md: ništa
- Provjera: npx hardhat test 
- Commit: 3ee0c14980cdd8fe85b60b7beb2527997ede8991
- Prompt: Napiši Hardhat 3 testove u 'test/ZTN.test.js' za kriterije tokena iz 'docs/SPEC.md', koristeći JavaScript, ESM, Mocha, Chai i ethers v6; svaki test neka bude neovisan, a kriteriji koji se ne mogu testirati neka budu označeni komentarom.
- Testova: 11, prolazi: 8
- Greška AI-ja koju sam uočio: nije bilo pada testa, 'network.connect()' prikazao je bezopasno upozorenje o zastarijevanju.
- Mutacijska provjera: maknuo sam 'require(msg.sender == owner(), "Samo administrator moze dodijeliti ZTN.");', pao je test 'K4: odbija dodjelu tokena od ne-administratora', a 'require' je vraćen.
- Contract Deployment:
Contract deployment: ZTN
  Contract address:    0x5fbdb2315678afecb367f032d93f642f64180aa3
  Transaction:         0x0d2f4dbfc3e54a09506b75a458ab57628c4fbb45b87dc8de4ad42d4d3121d408
  From:                0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266
  Value:               0 ETH
  Gas used:            1463256 of 1463256
  Block #1:            0x2cfca6942512d1bddff63fe3dcf3ac3cb0d86d8851c0ef4c708613efae769657
### Vježba 4: objava na lokalnoj mreži
- Adresa ugovora / hash transakcije / blok / gas: 
  Ugovor ZTN objavljen je na adresi "0x5fbdb2315678afecb367f032d93f642f64180aa3", transakcija je "0x0d2f4dbfc3e54a09506b75a458ab57628c4fbb45b87dc8de4ad42d4d3121d408", blok je 1, a potrošeno je 1.463.256 gasa.
- Zašto objava troši gas, a čitanje salda ne?
  Objava zapisuje bytecode i početno stanje ugovora na blockchain, dok je čitanje salda uobičajeno "eth_call" koji ne mijenja stanje i ne troši gas korisnika.
- Zašto je druga transakcija (postaviAdministratora) potrošila puno manje
gasa od objave?
  U ovoj objavi nije bilo druge transakcije "postaviAdministratora" jer se vlasnik postavlja u konstruktoru, a općenito promjena jedne vrijednosti stanja troši manje gasa od objave cijelog ugovora.
- Što bi se dogodilo s ugovorom da sad ugasim npx hardhat node?
  Ugovor i njegovo stanje nestali bi s ugašenom privremenom lokalnom mrežom, ali ugovor objavljen na Sepoliji ne bi bio pogođen.

## T4.5 — Popravljanje prijašnjih pogrešaka
- Cilj: Popraviti sve greške sa prijašnjih termina i nadopuniti sve nedostatke s termina
- Najkorisniji prompt (kopiran u cijelosti): ispravi sve datoteke da imaju iste funkcije i da sve rade ispravno, samo da sad odgovaraju sa novim spec.md sadržajem, jedino ne diraj dnevnik.md datoteku
- Popravak: Promjena teme
- Nadopuna: Nadopunjeni kriteriji tokena

## T5 — Pregled koda i sigurnosti(23.11.2026.)
- Cilj termina: Napisati napadački test za prihvaćeni nalaz `transferFrom`, dokazati da pada prije popravka, zatim popraviti ugovor i ponovno pokrenuti sve testove.
- Najkorisniji prompt: Za prihvaćeni nalaz napiši napadački test prije popravka, zabilježi njegov pad, popravi ugovor, pokreni isti test i cijeli skup testova te zabilježi rezultate.
- Što je AI napravio dobro: S1 je prvo pokrenut nad ranjivim kodom i pao jer je napadački `transferFrom` uspio; nakon popravka isti test prolazi.
- Što je AI napravio drugačije nego što sam očekivao: `transferFrom` sada dopušta izvršenje samo pošiljatelju; prijenos ide kroz postojeću provjeru administratorskog odobrenja.
- Što sam dodao u AGENTS.md: Ništa.
- Provjera:
  - Prije popravka, `npx hardhat test test\Sigurnost.test.js`: `0 passing`, `1 failing`; očekivana poruka `Samo posiljatelj moze izvrsiti prijenos.`, ali transakcija se nije vratila pogreškom.
  - Nakon popravka, isti test: `1 passing`.
  - `npm test`: `24 passing`.
- `npx hardhat run scripts\tajne.js`:
  - Slotovi 0–2 su nule: mapiranja stanja računa i dozvola te ukupna količina tokena još nemaju upisane vrijednosti.
  - Slot 3 sadrži naziv `Žeton` (UTF-8 bajtovi `c5bd65746f6e`); slot 4 sadrži oznaku `ZTN` (`5a544e`).
  - Slot 5 sadrži adresu administratora; ovaj ugovor nema `owner` varijablu.
  slot 0: 0x0000000000000000000000000000000000000000000000000000000000000000
  slot 1: 0x0000000000000000000000000000000000000000000000000000000000000000
  slot 2: 0x0000000000000000000000000000000000000000000000000000000000000000
  slot 3: 0xc5bd65746f6e000000000000000000000000000000000000000000000000000c
  slot 4: 0x5a544e0000000000000000000000000000000000000000000000000000000006
  slot 5: 0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266
- Privatnost: Lozinke, kodove za popust i osobne podatke ne spremam u ugovor jer je stanje blockchaina javno čitljivo, čak i za varijable označene kao `private`.
- Commit: f00da12416c83f53e0eb9d9c3191d6aea4bafa40

## T6 — Objava na Sepoliji(30.11.2026.)
- Cilj termina: Objaviti token na Sepoliji
- Najkorisniji prompt (kopiran u cijelosti): prompt gdje pitam da mi se objasni greška tijekom objave tokena 
- Što je AI napravio dobro: Dobro je objasnio greške
- Što je AI napravio drugačije nego što sam očekivao: Pokušavao je mijenjati kod umjesto da je samo objasnio greške
- Što sam dodao u AGENTS.md: Ništa 
- Provjera: npx hardhat test
- Commit: 4b72fefeeca9b7317192cad97d1054864ad14fe0

### Objava na Sepoliji
- Token: `0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f` ([Etherscan](https://sepolia.etherscan.io/address/0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f))
- Transakcija objave: [0x8c1c6d78e3403f9926ebe77a666023443f74ea200e35a0e4a1b942016202e2dd](https://sepolia.etherscan.io/tx/0x8c1c6d78e3403f9926ebe77a666023443f74ea200e35a0e4a1b942016202e2dd)
- Prva dodjela bodova: [0x3aa034433e45943bf304d1d7820b187195cc408d48fec1553d839631c3a67d42](https://sepolia.etherscan.io/tx/0x3aa034433e45943bf304d1d7820b187195cc408d48fec1553d839631c3a67d42)

| Polje na Etherscanu | Što znači | Tvoja vrijednost |
|---|---|---|
| Status | Uspjela ili pala | Success |
| Block | Broj bloka | 12242509 |
| From | Tvoj razvojni račun | `0x4D873AccBE117bD1cAf5d0A88e933164420fdC78` |
| To | Odredište objave | Contract Creation (novi ugovor: `0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f`) |
| Value | ETH poslan u transakciji | 0 ETH |
| Gas Used | Koliko je posla mreža napravila | 24.102.670 |
| Gas Price | Cijena jedne jedinice gasa | 10 wei (`0,00000001 Gwei`) |
| Transaction Fee | Gas Used × Gas Price | 0,0000000002410267 ETH |

- Transakcija objave: https://sepolia.etherscan.io/tx/0x8c1c6d78e3403f9926ebe77a666023443f74ea200e35a0e4a1b942016202e2dd, blok 12242509, gas 24,102,670 , naknada 0.0000000002410267 ETH
- Gas lokalno (Vježba 4): 1.463.256(novi:34.212.58), Gas na Sepoliji: 24.102.670  Zašto su isti ili
različiti: različiti su jer se između 4 i 6 vježbe mijenjao ugovor, sad su bliži, ali još uvijek ima razlika
- Događaji u transakciji dodjele: Transfer (index_topic_1 address from, index_topic_2 address to, uint256 tokens) i drugi neimenovani događaj
- Greška ili prijedlog AI-ja koji sam odbio: X

### Verifikacija koda

✅ Contract verified successfully on Sourcify!

  contracts/Iapp_klub_mladih.sol:ZTN
  Explorer: https://sourcify.dev/server/repo-ui/11155111/0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f


## T7 — Web sučelje: novčanik i čitanje(07.12.2026.)
- Cilj termina: Dodati web sučelje u Vueu koje se spaja na MetaMask i čita podatke s lanca: saldo, ulogu i povijest dodjela

- Najkorisniji prompt (kopiran u cijelosti): Radim Vue 3 sučelje (Vite, Pinia, Composition API, JavaScript) za svoj ERC-20
token.
U frontend/src/ugovori/ZTN.json su polja adresa, chainId, blokObjave i
abi.
Koristim ethers v6 i MetaMask. Napravi:
1. frontend/src/blockchain.js: BrowserProvider nad window.ethereum, funkcija
koja
vraća ugovor samo za čitanje (Contract s providerom, bez signera).
Provider drži
u običnoj varijabli modula, NE u ref, reactive ni u Pinia storeu.
2. frontend/src/stores/novcanik.js (Pinia, setup store): adresa, chainId,
saldo,
jeAdmin, greska; funkcija spoji() s eth_requestAccounts; osvjezi() koja
provjeri
chainId i tek onda čita saldo i ulogu; slušanje accountsChanged i
chainChanged.
U storeu su samo obični podaci (string, bigint, boolean), nikad ethers
objekti.
3. App.vue: gumb za spajanje, poruka kad MetaMask nije instaliran, poruka kad
je
chainId pogrešan (napiši koji se očekuje), prikaz adrese, salda i uloge.
Ne dodaj slanje transakcija. Ne koristi ethers v5 (providers.Web3Provider) ni
web3.js.

- Što je AI napravio dobro: Konstanto me pitao podpitanja kako bi napravio točno ono što se traži
- Što je AI napravio drugačije nego što sam očekivao: 
- Što sam dodao u AGENTS.md: Ništa
- Provjera:
  - Točni podaci (`npx hardhat run scripts\izvezi-za-sucelje.js --network sepolia`): JSON je zapisan u `frontend/src/ugovori/ZTN.json`; `chainId: 11155111`, `blokObjave: 12242509`, ABI: 43 stavke. Ispis je sadržavao upozorenje o zastarijevanju `network.connect()`, ali je skripta uspješno završila.
  - Pogrešna adresa (`npx hardhat run scripts\izvezi-za-sucelje.js --network sepolia`): `Error: Ugovor ZTN ne postoji na mrezi sepolia (chainId 11155111) na adresi 0xfdC049BF4F9263753ee71fe3b7D9C0D4d56D281f.` Skripta se prekinula prije zapisivanja JSON-a.
  - Bez `--network sepolia` (`npx hardhat run scripts\izvezi-za-sucelje.js`): `Error: Ugovor ZTN ne postoji na mrezi default (chainId 31337) na adresi 0xfdC049BF4F9263753ee71fe3b7D9C0D3d56D281f.` Skripta se prekinula prije zapisivanja JSON-a.

- Funkcije blockchain.js:
    - isMetaMaskAvailable: funkcija koja provjerava ako he MetaMask dostupan
    - resetProvider: funkcija koja "zaboravlja" provider, tj. postavi ga na "undefined"
    - getProvider: funkcija koja stvara i sprema provider za MetaMask
    - getReadOnlyContract: funkcija koja stvara instancu ZTN pametnog ugovora za čitanje blockchain podataka

### Vježba 7: sučelje, novčanik i čitanje

- Što je AI napisao krivo ili zastarjelo (npr. ethers v5, provider u storeu)
i kako sam to našao: Nije korišten ethers v5 ni provider u Pinia storeu. Isprva nije bilo jasno da se račun mijenja u MetaMasku, a ne u sučelju.
- Provjera:
  - Pogrešna mreža: sučelje prikazuje `Pogrešna mreža (chainId 59144). Očekuje se Sepolia (chainId 11155111).`; povratkom na Sepoliju podaci se vrate bez osvježavanja stranice.
  - Administrator i drugi račun: uloga i saldo prikazuju se ispravno te se automatski promijene pri promjeni računa u MetaMasku.
  - Saldo u sučelju i saldo na Blockscoutu za isti račun podudaraju se. Točna brojčana vrijednost nije zabilježena.
  - Broj dodjela u tablici: 1. Na Etherscanu: 1 događaj `DodatniZTNdodijeljen`.
  - Povijest se učitava od bloka objave iz `ZTN.json`. Frontend build (`npm run build` u `frontend/`) prolazi.
  - Čitanje salda ne otvara MetaMask jer je riječ o read-only pozivu ugovora (`eth_call`), bez potpisivanja ili slanja transakcije.

- Commit: 0c963de9243dba974a28b86b58862c83869d091a

## T8 — Web sučelje: slanje transakcija(14.12.2026.)
- Cilj termina: Omogući slanje transakcija unutar aplikacije
- Najkorisniji prompt (kopiran u cijelosti): „U svom Vue 3 + Pinia + ethers v6 sučelju (frontend/src/blockchain.js i frontend/src/stores/novcanik.js iz prošle vježbe) dodaj slanje transakcije slanjeTransakcije(funkcija)(adresa, iznos, razlog) mog ugovora. Dodaj tokenZaPisanje() koji vraća Contract sa signerom; signer i ugovor ne spremaj u reaktivno stanje. Prikaži status, hash i poruku. Transakciju pošalji, pričekaj tx.wait(), osvježi saldo i povijest, pa prikaži broj bloka. Provjeri adresu s isAddress, iznos pretvori u BigInt, obradi odbijanje, revert, nedostatak ETH-a i ostale greške. Ne mijenjaj ugovor ni ethers verziju.”
- Što je AI napravio dobro: Ugovor za pisanje koristi signer, dok čitanje ostaje na provideru. Hash se sprema prije čekanja potvrde, zatim se osvježavaju saldo i povijest. Nema ručno zadanih gas postavki
- Što je AI napravio drugačije nego što sam očekivao: Početna verzija nije čistila transakcijski status, hash i poruku pri promjeni računa, a koraci nisu bili označeni komentarima
- Što sam dodao u AGENTS.md: Ništa

- Provjera:
  - Unos: nevaljana adresa se odbija s porukom; iznos koji se ne može pretvoriti u BigInt javlja da mora biti cijeli broj. Ugovor se ne poziva prije provjere.
  - Pisanje: tokenZaPisanje() se poziva neposredno prije slanja, a status prelazi redom potpis → cekanje → uspjeh ili greska.
  - Potvrda: hash se sprema prije tx.wait(); poslije potvrde osvježavaju se saldo i povijest, a poruka uspjeha sadrži broj bloka.
  - Greške: ACTION_REJECTED, e.reason, INSUFFICIENT_FUNDS i shortMessage obrađuju se zasebno/prema prioritetu.
  - accountsChanged čisti status, hash i poruku prije osvježavanja računa. Ručni gasLimit/gasPrice nisu dodani.
  - Administratorski obrazac za dodatnu dodjelu poziva slanjeTransakcije; iznos je pozitivan cijeli broj najmanjih jedinica ZTN-a, gumb je onemogućen tijekom potpisa/čekanja, a status, poruka i hash s Etherscan poveznicom prikazuju se ispod obrasca.
  - Frontend build (`npm run build` u `frontend/`) prolazi.

### Obrazac i ishodi
 - Uspjeh: prvo prikazuje Status: cekanje i hash vrijednost, nakon toga prikazuje Status: uspjeh Transakcija je potvrđena u bloku 12334822 i hash vrijednost
 - Ugovor odbija: pojavljuje se pop up greška
 - Korisnik odbija: pokazuje Status: greska Zahtjev je odbijen u MetaMasku.
 - Neispravan unos: pokazuje Status: greska Unesi valjanu adresu.
 - Nije administrator: pokazuje Status: greska Samo administrator moze dodijeliti ZTN.
 
| Polje | Što pronaći ili usporediti | Rezultat |
|---|---|---|
| From | Račun odabran u MetaMasku | 0x4D873AccBE117bD1cAf5d0A88e933164420fdC78 (adresa admina)|
| To | Adresa ZTN tokena (ne Contract Creation) | 0x93872BdE7652373c87Afd53b6659054cCAb060D2 |
| Input Data → Decode Input | Ime funkcije i argumenti iz obrasca | Input data sadrži: _permissionContexts, _modes, _executionCallDatas |
| Logs | Događaji kao kod dodjele iz `dodijeli.js` (Vježba 6) | 3 loga: 1. Transfer (index_topic_1 address from, index_topic_2 address to, uint256 tokens), 2. DodatniZTNdodijeljen, 3. RedeemedDelegation (index_topic_1 address rootDelegator, index_topic_2 address redeemer, tuple delegation) - ima jedan više log nego u vježbi 6 |
| Gas Used | Usporediti s `dodijeli.js`; prva dodjela i dulji razlog mogu koristiti više gasa |  615,629, vježba 6: : 686.981, količine nisu jako različite jer nije bilo previše promjena što se tiče ovog dijela|

- Zašto pokušaja s iznosom 99 nema na Etherscanu: Zato što je on odmah u početku zaustavljen jer je u kodu ograničenje
- Što bi bilo da je provjera ovlasti samo u sučelju: Korisnik bi mogao zaobići sučelje i pozvati ugovor izravno, primjerice skriptom ili drugim sučeljem. Bez provjere u ugovoru mogao bi dodjeljivati ZTN; zato je provjera administratora u ugovoru nužna.

- Commit: 6e5b71f010a94e94468e43b9257517a29291bda3



