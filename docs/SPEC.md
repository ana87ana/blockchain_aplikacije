# Specifikacija

## Opis
Članovi udruge za zaštitu okoliša predlažu ekološke inicijative i glasaju o tome koje će inicijative udruga provesti, primjerice čišćenje plaža, sadnju stabala, uređenje zelenih površina i akcije recikliranja. Token služi za sudjelovanje u glasanju. Glasanje se provodi putem pametnih ugovora na Ethereum Sepolia mreži.

Članovi dobivaju tokene nakon što administrator potvrdi njihovo sudjelovanje u provedenoj ekološkoj inicijativi. Tokeni se troše prilikom glasanja o novim prijedlozima.

## Korisnici i uloge

### Administrator
- Postoji jedan administrator.
- Potvrđuje sudjelovanje člana u ekološkoj inicijativi i time odobrava izdavanje tokena.
- Za svaku potvrđenu kombinaciju inicijative i člana može izdati tokene samo jednom.
- Može dodijeliti tokene i izvan potvrde sudjelovanja, ali mora navesti razlog dodjele.
- Zasebno odobrava svaki prijenos tokena.
- Može promijeniti administratorski novčanik. Promjenu može izvršiti samo trenutačni administrator, a nova adresa ne smije biti nulta adresa.

### Član udruge
- Predlaže ekološke inicijative.
- Sudjeluje u glasanju o predloženim inicijativama.
- Za svaki prijedlog može glasati samo jednom.
- Za prihvaćeni glas troši 1 ZTN.
- Može primati i slati tokene, ali slanje je moguće samo nakon prethodnog odobrenja administratora.

## Odluke o tokenu
- Naziv: `Žeton`
- Oznaka: `ZTN`
- Broj decimala: `3`
- Izdavanje: administrator odobrava izdavanje 10 ZTN članu nakon potvrde njegova sudjelovanja u ekološkoj inicijativi.
- Jedinstvenost izdavanja: za istu kombinaciju ekološke inicijative i člana tokeni se mogu izdati samo jednom.
- Dodatna dodjela: administrator može dodijeliti tokene izvan potvrde sudjelovanja, uz obvezno navođenje razloga.
- Ukupna količina: nije unaprijed ograničena.
- Količina: ugovor odbija izdavanje i prijenos količine nula te primatelja nulte adrese. Prihvaća samo cjelobrojnu količinu najmanjih jedinica tokena. Iznos iznad maksimalno podržane vrijednosti ne mijenja stanje i uzrokuje neuspjeh.
- Prenosivost: prijenos je dopušten samo uz prethodno, zasebno odobrenje administratora za točno određenog pošiljatelja, primatelja i količinu. Odobrenje se može iskoristiti samo jednom.
- Trošenje: svaki prihvaćeni glas troši 1 ZTN (odnosno 1000 najmanjih jedinica tokena). Jedan član može dati samo jedan glas po prijedlogu, neovisno o ukupnom stanju tokena.
- Glasovanje: član za svaki prijedlog bira opciju `ZA` ili `PROTIV`. Glasanje traje 7 dana od objave prijedloga. Nakon isteka roka glasanje se zatvara. Prijedlog je prihvaćen ako ima više glasova `ZA` nego `PROTIV`; u slučaju izjednačenja prijedlog nije prihvaćen.
- Administratori: jedan administratorski novčanik. Pri postavljanju ugovora administrator je adresa navedena u konstruktoru; nulta adresa ne može biti administrator. Samo trenutačni administrator može postaviti novu valjanu administratorsku adresu. Nakon uspješne promjene stari administrator više ne može pozivati funkcije zaštićene administratorskim ovlastima.
- Gubitak ključa: privatni ključ se ne može obnoviti. Ako se izgubi ključ trenutačnog administratora, administratorska se uloga ne može preuzeti bez unaprijed provedene promjene administratorske adrese.

## Odluke o modulu
- Modul obuhvaća predlaganje ekoloških inicijativa i glasanje članova udruge o tome koje će se inicijative provesti.
- Svaki član može predložiti inicijativu bez plaćanja tokena.
- Prijedlog sadrži jedinstveni ID, naslov, opis, adresu predlagatelja, vrijeme početka i završetka glasanja te broj glasova `ZA` i `PROTIV`.
- Prijedlog se može podnijeti samo s nepraznim naslovom i opisom.
- Glasanje traje 7 dana od trenutka podnošenja prijedloga.
- Član može glasati samo dok je glasanje otvoreno i samo jednom po prijedlogu.
- Glasanje košta 1 ZTN. Token se troši samo ako je glas valjan i uspješno zabilježen.
- Član mora imati najmanje 1 ZTN za glasanje.
- Predlagatelj također smije glasati o vlastitom prijedlogu.
- Nakon isteka 7 dana prijedlog se više ne može mijenjati niti se o njemu može glasati. Rezultat se određuje automatski prema broju glasova.
- Prijedlog je prihvaćen ako broj glasova `ZA` premašuje broj glasova `PROTIV`. U suprotnom nije prihvaćen.
- Pametni ugovor pohranjuje samo podatke potrebne za prijedloge i glasanje. Osobni podaci članova ne pohranjuju se na blockchain.

## Funkcije

| Funkcija | Tko je smije pozvati | Ulazni podaci | Što radi | Kada pada i s kojom porukom |
|---|---|---|---|---|
| Odobravanje izdavanja tokena nakon sudjelovanja | Administrator | Član, ID ekološke inicijative i potvrda sudjelovanja | Odobrava izdavanje 10 ZTN članu nakon potvrđenog sudjelovanja. Izdavanje za istu kombinaciju člana i inicijative moguće je samo jednom. | Pozivatelj nije administrator: `Samo administrator moze odobriti izdavanje ZTN-a.`; izdavanje je već provedeno: `ZTN za ovo sudjelovanje vec je dodijeljen.` |
| Dodjela tokena izvan aktivnosti | Administrator | Primatelj, količina tokena i razlog dodjele | Omogućuje administratoru dodatnu dodjelu tokena uz evidentiranje razloga. | Pozivatelj nije administrator: `Samo administrator moze dodijeliti ZTN.` |
| Odobravanje prijenosa | Administrator | Pošiljatelj, primatelj i količina tokena | Zasebno odobrava točno određeni prijenos tokena. | Pozivatelj nije administrator: `Samo administrator moze odobriti prijenos ZTN-a.` |
| Prijenos tokena | Član koji šalje tokene, nakon prethodnog odobrenja administratora | Primatelj i količina | Prenosi tokene samo ako postoji neiskorišteno odobrenje za istog pošiljatelja, primatelja i količinu. Odobrenje se nakon prijenosa troši. | Prijenos nije prethodno odobren: `Prijenos ZTN-a nije odobren.`; pošiljatelj nema dovoljnu količinu: `Nedovoljno ZTN-a za prijenos.` |
| Predlaganje ekološke inicijative | Član udruge | Naslov i opis prijedloga | Stvara novi prijedlog s jedinstvenim ID-jem i otvara glasanje u trajanju od 7 dana. | Naslov ili opis su prazni: `Naslov i opis prijedloga ne smiju biti prazni.` |
| Glasanje o ekološkoj inicijativi | Član udruge | ID prijedloga i glas (`ZA` ili `PROTIV`) | Bilježi jedan glas člana, troši 1 ZTN i povećava odgovarajući broj glasova. | Glasanje je zatvoreno: `Glasanje je zavrseno.`; član je već glasao: `Vec ste glasali o ovom prijedlogu.`; član nema dovoljno tokena: `Nedovoljno ZTN-a za glasanje.`; odabrana opcija nije valjana: `Neispravna opcija glasanja.` |
| Promjena administratora | Administrator | Nova administratorska adresa | Postavlja novu administratorsku adresu. | Pozivatelj nije administrator: `Samo administrator moze promijeniti administratora.`; nova adresa je nulta adresa: `Nova adresa administratora ne smije biti nulta adresa.` |

### Dodatni komentari
- Za ekološku inicijativu s jedinstvenim ID-jem i člana s jedinstvenom adresom, nakon potvrde sudjelovanja administrator može izdati točno 10 ZTN. Drugi pokušaj izdavanja za istu kombinaciju inicijative i člana ne mijenja stanje tokena.
- Izdavanje 10 ZTN odgovara 10000 najmanjih jedinica tokena jer token ima 3 decimale.
- Jedan prihvaćeni glas troši 1 ZTN, odnosno 1000 najmanjih jedinica tokena.
- Glasovi se broje jednako: svaki član ima najviše jedan glas po prijedlogu. Količina tokena koju član posjeduje ne povećava težinu njegova glasa.
- Ako član nema dovoljno tokena ili je već glasao, glas se ne bilježi i tokeni se ne troše.
- Nakon isteka roka od 7 dana nije moguće glasati o prijedlogu.

## Matrica ovlasti

| Radnja | Administrator | Član udruge |
|---|---|---|
| Odobriti izdavanje tokena nakon sudjelovanja | Da | Ne |
| Dodijeliti tokene izvan potvrde sudjelovanja | Da, uz navođenje razloga | Ne |
| Odobriti pojedini prijenos tokena | Da | Ne |
| Izvršiti prijenos tokena | Samo ako je pošiljatelj tokena i prijenos je prethodno odobren | Da, samo uz prethodno odobrenje administratora |
| Predložiti ekološku inicijativu | Da, ako je i član udruge | Da |
| Glasati | Da, ako je i član udruge | Da; jedan glas po prijedlogu, uz potrošnju 1 ZTN |
| Promijeniti administratorski novčanik | Da | Ne |
| Preuzeti administratorsku ulogu u slučaju gubitka ključa | Ne, osim ako je promjena prethodno provedena | Ne |

## Model podataka na lancu
- ERC-20 naziv tokena, oznaka, broj decimala, ukupna količina i stanja tokena po adresama.
- Evidencija potvrđenog sudjelovanja po kombinaciji ID-ja ekološke inicijative i adrese člana, radi sprječavanja višestrukog izdavanja.
- Razlog dodatne dodjele tokena izvan potvrde sudjelovanja.
- Odobrenja za pojedine prijenose tokena: pošiljatelj, primatelj, količina i status iskorištenosti odobrenja.
- Podaci o prijedlozima: jedinstveni ID, naslov, opis, adresa predlagatelja, vrijeme završetka glasanja, broj glasova `ZA` i broj glasova `PROTIV`.
- Evidencija je li određena adresa već glasala o određenom prijedlogu.
- Podaci o glasu (opcija `ZA` ili `PROTIV`) ili ekvivalentna evidencija potrebna za sprječavanje ponovnog glasanja.
- Adresa administratora.
- Ne pohranjuju se privatni ključevi.

## Što se NE sprema na blockchain
- Privatni ključevi.
- Osobni podaci članova koji nisu potrebni za izvršavanje funkcija ugovora.
- Detaljni osobni podaci o volonterima.
- Dokumenti ili fotografije kao dokaz sudjelovanja; administrator potvrđuje sudjelovanje izvan blockchaina, a ugovor bilježi samo potvrdu i dodjelu tokena.

## Kriteriji prihvaćanja

### K1 — Metapodaci tokena
- **Zadano:** Ugovor tokena je postavljen.
- **Kada:** Korisnik provjeri metapodatke tokena.
- **Tada:** Naziv je `Žeton`, oznaka je `ZTN`, a broj decimala je `3`.

### K2 — Izdavanje nakon potvrde sudjelovanja
- **Zadano:** Administrator je potvrdio sudjelovanje člana u ekološkoj inicijativi.
- **Kada:** Administrator odobri izdavanje 10 ZTN tom članu.
- **Tada:** 10 ZTN se izdaje članu, a ukupna količina tokena povećava se za 10 ZTN.

### K3 — Izdavanje tokena ne-administratoru
- **Zadano:** Pozivatelj nije administrator.
- **Kada:** Pokuša odobriti izdavanje tokena nakon sudjelovanja.
- **Tada:** Zahtjev ne uspije s točnom porukom `Samo administrator moze odobriti izdavanje ZTN-a.`

### K4 — Dodjela tokena izvan aktivnosti ne-administratoru
- **Zadano:** Pozivatelj nije administrator.
- **Kada:** Pokuša dodijeliti tokene izvan potvrde sudjelovanja.
- **Tada:** Zahtjev ne uspije s točnom porukom `Samo administrator moze dodijeliti ZTN.`

### K5 — Odobravanje prijenosa ne-administratoru
- **Zadano:** Pozivatelj nije administrator.
- **Kada:** Pokuša odobriti prijenos tokena.
- **Tada:** Zahtjev ne uspije s točnom porukom `Samo administrator moze odobriti prijenos ZTN-a.`

### K6 — Prijenos bez prethodnog odobrenja
- **Zadano:** Administrator nije prethodno odobrio pojedini prijenos.
- **Kada:** Član pokuša izvršiti taj prijenos.
- **Tada:** Zahtjev ne uspije s točnom porukom `Prijenos ZTN-a nije odobren.`

### K7 — Prijenos iznad raspoloživog stanja
- **Zadano:** Administrator je odobrio prijenos, ali pošiljatelj nema dovoljno tokena.
- **Kada:** Pošiljatelj pokuša prenijeti više tokena nego što ima.
- **Tada:** Zahtjev ne uspije s točnom porukom `Nedovoljno ZTN-a za prijenos.`

### K8 — Prijenos nakon prethodnog odobrenja
- **Zadano:** Administrator je prethodno odobrio prijenos za istog pošiljatelja, primatelja i količinu, a pošiljatelj ima dovoljnu količinu tokena.
- **Kada:** Pošiljatelj izvrši odobreni prijenos.
- **Tada:** Tokeni se prenesu primatelju, a odobrenje se označi kao iskorišteno.

### K9 — Dodjela tokena izvan aktivnosti od strane administratora
- **Zadano:** Pozivatelj je administrator, a primatelj, količina i razlog dodjele su valjani.
- **Kada:** Administrator dodijeli tokene izvan potvrde sudjelovanja.
- **Tada:** Tokeni se dodijele primatelju, a ukupna količina tokena poveća se za dodijeljeni iznos.

### K10 — Ukupna količina tokena bez unaprijed zadanog limita
- **Zadano:** Administrator izdaje valjanu količinu tokena.
- **Kada:** Ukupna količina nakon izdavanja premaši bilo koju ranije izdanu količinu.
- **Tada:** Izdavanje uspije jer nije postavljen unaprijed zadani ukupni limit.

### K11 — Potrošnja tokena pri glasanju
- **Zadano:** Član ima najmanje 1 ZTN, glasanje je otvoreno i član još nije glasao o tom prijedlogu.
- **Kada:** Član preda valjan glas `ZA` ili `PROTIV`.
- **Tada:** Glas se zabilježi, odgovarajući brojač glasova poveća se za jedan, a 1 ZTN oduzme se od stanja člana.

### K12 — Predlaganje ekološke inicijative
- **Zadano:** Pozivatelj je član udruge.
- **Kada:** Podnese prijedlog s nepraznim naslovom i opisom.
- **Tada:** Stvara se novi prijedlog s jedinstvenim ID-jem, a glasanje traje 7 dana od trenutka podnošenja.

### K13 — Odbijanje neispravnog prijedloga
- **Zadano:** Član pokušava predložiti ekološku inicijativu.
- **Kada:** Naslov ili opis prijedloga su prazni.
- **Tada:** Zahtjev ne uspije s točnom porukom `Naslov i opis prijedloga ne smiju biti prazni.`

### K14 — Sprječavanje ponovnog glasanja
- **Zadano:** Član je već glasao o određenom prijedlogu.
- **Kada:** Pokuša ponovno glasati o istom prijedlogu.
- **Tada:** Zahtjev ne uspije s točnom porukom `Vec ste glasali o ovom prijedlogu.` i tokeni se ne troše.

### K15 — Glasanje nakon isteka roka
- **Zadano:** Od podnošenja prijedloga prošlo je 7 dana.
- **Kada:** Član pokuša glasati o tom prijedlogu.
- **Tada:** Zahtjev ne uspije s točnom porukom `Glasanje je zavrseno.` i tokeni se ne troše.

### K16 — Nedovoljno tokena za glasanje
- **Zadano:** Član ima manje od 1 ZTN.
- **Kada:** Pokuša glasati o otvorenom prijedlogu.
- **Tada:** Zahtjev ne uspije s točnom porukom `Nedovoljno ZTN-a za glasanje.`

### K17 — Promjena administratorskog novčanika
- **Zadano:** Pozivatelj je trenutačni administrator, a nova adresa nije nulta adresa.
- **Kada:** Administrator postavi novu administratorsku adresu.
- **Tada:** Nova adresa postaje administrator, a stara adresa gubi administratorske ovlasti.

## Izvan opsega
- Pohrana i obnova privatnih ključeva.
- Pohrana osobnih podataka članova na blockchainu.
- Automatska provjera stvarnog sudjelovanja u ekološkim inicijativama; administrator potvrđuje sudjelovanje izvan blockchaina.
- Organizacija i financiranje ekoloških inicijativa.
- Pohrana fotografija, dokumenata i drugih dokaza sudjelovanja na blockchainu.
- Delegirano glasanje ili glasanje u ime drugih članova.
- Višestruki glasovi istog člana o istom prijedlogu.

## Otvorena pitanja
- Koji će se novčanik koristiti za administratorsku ulogu pri postavljanju ugovora?
- Kako će se članovi udruge povezati sa svojim blockchain adresama? Za potrebe ove verzije, ugovor prepoznaje članove prema adresama novčanika, a provjera članstva obavlja se izvan blockchaina.
- Hoće li se u budućnosti omogućiti da prijenose odobravaju i osobe osim administratora? Za ovu verziju prijenose odobrava samo administrator.
- Hoće li se u budućnosti mijenjati količina tokena koja se dodjeljuje za sudjelovanje ili troši pri glasanju? Za ovu verziju dodjeljuje se 10 ZTN po potvrđenom sudjelovanju, a troši 1 ZTN po glasu.
- Hoće li se u budućnosti omogućiti drugi načini glasanja? Za ovu verziju član bira `ZA` ili `PROTIV`, jednom po prijedlogu.
- Kako će se izvan blockchaina evidentirati potvrda sudjelovanja? Za ovu verziju administrator provjerava sudjelovanje i zatim potvrđuje izdavanje tokena u ugovoru.
- Treba li ograničiti broj aktivnih prijedloga po članu? Za ovu verziju takvo ograničenje ne postoji.

## Sljedivost

| Kriterij tokena/modula | Test |
|---|---|
| K1 — Metapodaci tokena | `K1: vraca metapodatke tokena` |
| K2 — Izdavanje nakon potvrde sudjelovanja | `K2: izdaje 10 ZTN nakon potvrde sudjelovanja` |
| K3 — Izdavanje tokena ne-administratoru | `K3: odbija izdavanje nakon sudjelovanja od ne-administratora` |
| K4 — Dodjela tokena izvan aktivnosti ne-administratoru | `K4: odbija dodjelu tokena od ne-administratora` |
| K5 — Odobravanje prijenosa ne-administratoru | `K5: odbija odobravanje prijenosa od ne-administratora` |
| K6 — Prijenos bez prethodnog odobrenja | `K6: odbija prijenos bez prethodnog odobrenja` |
| K7 — Prijenos iznad raspoloživog stanja | `K7: odbija odobreni prijenos iznad raspolozivog stanja` |
| K8 — Prijenos nakon prethodnog odobrenja | `K8: izvrsi prethodno odobreni prijenos i oznacava odobrenje iskoristenim` |
| K9 — Dodjela tokena izvan aktivnosti od strane administratora | `K9: administrator dodjeljuje tokene i povecava ukupnu kolicinu` |
| K10 — Ukupna količina tokena bez unaprijed zadanog limita | `K10: prihvaca izdavanje vece od prethodne ukupne kolicine` |
| K11 — Potrošnja tokena pri glasanju | `K11: trosi 1 ZTN nakon prihvacenog glasa` |
| K12 — Predlaganje ekološke inicijative | `K12: stvara prijedlog i postavlja rok glasanja na 7 dana` |
| K13 — Odbijanje neispravnog prijedloga | `K13: odbija prijedlog s praznim naslovom ili opisom` |
| K14 — Sprječavanje ponovnog glasanja | `K14: odbija drugi glas iste adrese o istom prijedlogu` |
| K15 — Glasanje nakon isteka roka | `K15: odbija glas nakon isteka roka od 7 dana` |
| K16 — Nedovoljno tokena za glasanje | `K16: odbija glasanje ako clan nema 1 ZTN` |
| K17 — Promjena administratorskog novčanika | `K17: omogucuje promjenu administratora samo trenutačnom administratoru` |

- Opis proizvoda i zajednice: udruga za zaštitu okoliša čiji članovi predlažu ekološke inicijative i glasaju o tome koje će se inicijative provesti.
- Token: naziv `Žeton`, oznaka `ZTN`, `3` decimale, izdavanje 10 ZTN za potvrđeno sudjelovanje u inicijativi, bez unaprijed ograničene ukupne količine, prijenosi uz prethodno odobrenje administratora i potrošnja 1 ZTN po glasu.
- Uloge: jedan administrator potvrđuje sudjelovanje i izdaje tokene, može dodjeljivati dodatne tokene uz navođenje razloga te odobrava svaki prijenos. Članovi predlažu inicijative i glasaju.
- Pravila glasanja: svaki član može jednom glasati `ZA` ili `PROTIV` o pojedinom prijedlogu; glasanje traje 7 dana; svaki valjani glas troši 1 ZTN; prijedlog je prihvaćen ako ima više glasova `ZA` nego `PROTIV`.
- Gubitak ključa: privatni ključ se ne može obnoviti. Administratorska uloga može se promijeniti samo ako trenutačni administrator unaprijed postavi novu administratorsku adresu.
