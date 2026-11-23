# Sigurnosni pregled: ZTN

| # | Provjera | Rezultat | Napomena |
|---|---|---|---|
| P1 | Za svaku funkciju koja mijenja stanje: tko je smije pozvati? Odgovara
li to matrici ovlasti u SPEC-u? | Da. Administratorske funkcije su ograničene na administratora; prijedloge mogu stvarati svi, a glasati svi koji imaju dovoljno ZTN-a. Odgovara SPEC-u, koji članstvo provjerava izvan ugovora. | |
| P2 | Postoji li funkcija koja mijenja stanje, a nema nikakvu provjeru
pozivatelja? Je li to namjerno? | Da. Predlaganje i glasanje ne provjeravaju članstvo ni adresu pozivatelja; to je namjerno jer se članstvo ne provjerava na lancu. | |
| P3 | Koristi li ugovor igdje tx.origin? | Ne. | |
| P4 | Provjeravaju li se svi ulazi: nulta adresa, 0, najveći iznos, duljina
teksta? | Djelomično. Provjeravaju se nulte adrese i količina 0 gdje je potrebno; nema zadanog gornjeg limita iznosa, a prekoračenje `uint256` uzrokuje neuspjeh. Tekst mora biti neprazan, ali nema ograničenja duljine. | |
| P5 | Može li netko zaobići pravilo preko naslijeđene funkcije (npr.
transfer, transferFrom, approve, renounceOwnership)? | Djelomično. `transfer` i `transferFrom` prolaze kroz provjeru odobrenja administratora, ali `transferFrom` omogućuje odobrenom spenderu da izvrši prijenos umjesto pošiljatelja. Za to su potrebni i ERC-20 allowance pošiljatelja i odobrenje administratora za isti prijenos. `approve` sam ne prenosi tokene; `renounceOwnership` ne postoji. | |
| P6 | Ima li blok unchecked ili verziju Solidityja ispod 0.8? | Ne. Nema bloka `unchecked`, a verzija je `^0.8.24`. | |
| P7 | Ima li petlju preko niza koji raste? | Nema petlje preko rastućeg niza. `_jePrazno` prolazi kroz cijeli tekst koji je dao pozivatelj; duljina teksta nije ograničena. | |
| P8 | Ima li ugovor tajnu ili osobni podatak u varijabli? | Nema privatnih ključeva ni pohranjenih osobnih podataka, ali adrese novčanika te tekst prijedloga i razloga dodjele javni su na lancu. Ne unositi osobne podatke u tekst. | |
| P9 | Emitira li svaka promjena ovlasti događaj? | Da. Promjena administratora emitira `AdministratorPromijenjen`. | |
| P10 | Što se dogodi ako vlasnik izgubi ključ ili pozove renounceOwnership? | Ne postoji `owner` ni `renounceOwnership`; ako administrator izgubi ključ, nova administratorska adresa ne može se postaviti. Administratorske radnje tada su nedostupne. | |

## Nalazi AI pregledavača
| # | Nalaz | Ozbiljnost (AI) | Odluka | Razlog | Test |
|---|---|---|---|---|---|
| N1 | Ne provjerava se članstvo pri predlaganju i glasanju | Srednja | Odbijen | `SPEC.md` navodi da se članstvo provjerava izvan lanca; ugovor zato ne mora provoditi provjeru članstva (`SPEC.md:202`). | - |
| N2 | Treća strana može izvršiti prijenos preko `transferFrom` | Srednja | Prihvaćen | Pozivatelj `S` pozove `approve(A, 1000)`, administrator odobri `odobriPrijenos(S, R, 1000)`, a `A` zatim pozove `transferFrom(S, R, 1000)`. Prijenos uspije iako ga `S` nije izravno izvršio; matrica ovlasti dopušta izvršenje samo pošiljatelju. | - |