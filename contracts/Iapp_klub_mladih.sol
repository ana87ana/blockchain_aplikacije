// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

interface I_app_klub_mladih_Token is IERC20Metadata {
    function administrator() external view returns (address);
    function potvrdiSudjelovanje(address clan, uint256 inicijativaId) external;
    function dodijeliZTN(address primatelj, uint256 kolicina, string calldata razlog) external;
    function odobriPrijenos(address posiljatelj, address primatelj, uint256 kolicina) external;
}

interface I_app_klub_mladih_Modul {
    function predloziInicijativu(string calldata naslov, string calldata opis) external returns (uint256);
    function glasaj(uint256 prijedlogId, uint8 opcija) external;
    function brojPrijedloga() external view returns (uint256);
    function dohvatiPrijedlog(uint256 prijedlogId)
        external
        view
        returns (
            uint256 id,
            string memory naslov,
            string memory opis,
            address predlagatelj,
            uint256 pocetakGlasanja,
            uint256 zavrsetakGlasanja,
            uint256 glasoviZa,
            uint256 glasoviProtiv
        );
    function jeGlasao(uint256 prijedlogId, address clan) external view returns (bool);
    function opcijaGlasa(uint256 prijedlogId, address clan) external view returns (uint8);
    function jePrihvacen(uint256 prijedlogId) external view returns (bool);
    function promijeniAdministratora(address noviAdministrator) external;
}

contract ZTN is ERC20, I_app_klub_mladih_Token, I_app_klub_mladih_Modul {
    uint256 public constant TRAJANJE_GLASANJA = 7 days;
    uint256 public constant NAGRADA_ZA_SUDJELOVANJE = 10_000;
    uint256 public constant CIJENA_GLASA = 1_000;

    struct Prijedlog {
        uint256 id;
        string naslov;
        string opis;
        address predlagatelj;
        uint256 pocetakGlasanja;
        uint256 zavrsetakGlasanja;
        uint256 glasoviZa;
        uint256 glasoviProtiv;
    }

    struct DodatnaDodjela {
        address primatelj;
        uint256 kolicina;
        string razlog;
    }

    address public override administrator;
    uint256 private _brojPrijedloga;
    uint256 private _brojDodatnihDodjela;

    mapping(uint256 inicijativaId => mapping(address clan => bool potvrdeno)) public sudjelovanjeNagradeno;
    mapping(address posiljatelj => mapping(address primatelj => mapping(uint256 kolicina => bool odobreno)))
        private _odobreniPrijenosi;
    mapping(uint256 id => DodatnaDodjela) public dodatneDodjele;
    mapping(uint256 id => Prijedlog prijedlog) private _prijedlozi;
    mapping(uint256 id => mapping(address clan => bool)) private _glasao;
    mapping(uint256 id => mapping(address clan => uint8)) private _opcijaGlasa;

    event SudjelovanjePotvrdeno(address indexed clan, uint256 indexed inicijativaId, uint256 kolicina);
    event DodatniZTNdodijeljen(
        uint256 indexed dodjelaId, address indexed primatelj, uint256 kolicina, string razlog
    );
    event PrijenosOdobren(address indexed posiljatelj, address indexed primatelj, uint256 kolicina);
    event PrijenosIzvrsen(address indexed posiljatelj, address indexed primatelj, uint256 kolicina);
    event InicijativaPredlozena(
        uint256 indexed prijedlogId, address indexed predlagatelj, string naslov, uint256 zavrsetakGlasanja
    );
    event GlasZabiljezen(uint256 indexed prijedlogId, address indexed clan, uint8 opcija);
    event AdministratorPromijenjen(address indexed stariAdministrator, address indexed noviAdministrator);

    constructor(address pocetniAdministrator) ERC20(unicode"Žeton", "ZTN") {
        require(pocetniAdministrator != address(0), "Administrator ne smije biti nulta adresa.");
        administrator = pocetniAdministrator;
    }

    function name() public view override(ERC20, IERC20Metadata) returns (string memory) {
        return super.name();
    }

    function symbol() public view override(ERC20, IERC20Metadata) returns (string memory) {
        return super.symbol();
    }

    function decimals() public pure override(ERC20, IERC20Metadata) returns (uint8) {
        return 3;
    }

    function totalSupply() public view override(ERC20, IERC20) returns (uint256) {
        return super.totalSupply();
    }

    function balanceOf(address account) public view override(ERC20, IERC20) returns (uint256) {
        return super.balanceOf(account);
    }

    function allowance(address account, address spender) public view override(ERC20, IERC20) returns (uint256) {
        return super.allowance(account, spender);
    }

    function transfer(address to, uint256 value) public override(ERC20, IERC20) returns (bool) {
        return super.transfer(to, value);
    }

    function approve(address spender, uint256 value) public override(ERC20, IERC20) returns (bool) {
        return super.approve(spender, value);
    }

    function transferFrom(address from, address to, uint256 value) public override(ERC20, IERC20) returns (bool) {
        require(msg.sender == from, "Samo posiljatelj moze izvrsiti prijenos.");
        return super.transfer(to, value);
    }

    function potvrdiSudjelovanje(address clan, uint256 inicijativaId) external override {
        require(msg.sender == administrator, "Samo administrator moze odobriti izdavanje ZTN-a.");
        require(!sudjelovanjeNagradeno[inicijativaId][clan], "ZTN za ovo sudjelovanje vec je dodijeljen.");
        require(clan != address(0), "Primatelj ne smije biti nulta adresa.");

        sudjelovanjeNagradeno[inicijativaId][clan] = true;
        _mint(clan, NAGRADA_ZA_SUDJELOVANJE);
        emit SudjelovanjePotvrdeno(clan, inicijativaId, NAGRADA_ZA_SUDJELOVANJE);
    }

    function dodijeliZTN(address primatelj, uint256 kolicina, string calldata razlog) external override {
        require(msg.sender == administrator, "Samo administrator moze dodijeliti ZTN.");
        require(primatelj != address(0), "Primatelj ne smije biti nulta adresa.");
        require(kolicina > 0, "Kolicina mora biti veca od nule.");
        require(!_jePrazno(razlog), "Razlog dodjele ne smije biti prazan.");

        uint256 dodjelaId = ++_brojDodatnihDodjela;
        dodatneDodjele[dodjelaId] = DodatnaDodjela(primatelj, kolicina, razlog);
        _mint(primatelj, kolicina);
        emit DodatniZTNdodijeljen(dodjelaId, primatelj, kolicina, razlog);
    }

    function odobriPrijenos(address posiljatelj, address primatelj, uint256 kolicina) external override {
        require(msg.sender == administrator, "Samo administrator moze odobriti prijenos ZTN-a.");
        require(posiljatelj != address(0) && primatelj != address(0), "Adresa ne smije biti nulta adresa.");
        require(kolicina > 0, "Kolicina mora biti veca od nule.");

        _odobreniPrijenosi[posiljatelj][primatelj][kolicina] = true;
        emit PrijenosOdobren(posiljatelj, primatelj, kolicina);
    }

    function prijenosOdobren(address posiljatelj, address primatelj, uint256 kolicina)
        external
        view
        returns (bool)
    {
        return _odobreniPrijenosi[posiljatelj][primatelj][kolicina];
    }

    function predloziInicijativu(string calldata naslov, string calldata opis)
        external
        override
        returns (uint256 prijedlogId)
    {
        require(!_jePrazno(naslov) && !_jePrazno(opis), "Naslov i opis prijedloga ne smiju biti prazni.");

        prijedlogId = ++_brojPrijedloga;
        uint256 pocetak = block.timestamp;
        uint256 zavrsetak = pocetak + TRAJANJE_GLASANJA;
        _prijedlozi[prijedlogId] = Prijedlog({
            id: prijedlogId,
            naslov: naslov,
            opis: opis,
            predlagatelj: msg.sender,
            pocetakGlasanja: pocetak,
            zavrsetakGlasanja: zavrsetak,
            glasoviZa: 0,
            glasoviProtiv: 0
        });

        emit InicijativaPredlozena(prijedlogId, msg.sender, naslov, zavrsetak);
    }

    function glasaj(uint256 prijedlogId, uint8 opcija) external override {
        Prijedlog storage prijedlog = _prijedlozi[prijedlogId];
        require(prijedlog.id != 0, "Prijedlog ne postoji.");
        require(block.timestamp < prijedlog.zavrsetakGlasanja, "Glasanje je zavrseno.");
        require(!_glasao[prijedlogId][msg.sender], "Vec ste glasali o ovom prijedlogu.");
        require(opcija <= 1, "Neispravna opcija glasanja.");
        require(balanceOf(msg.sender) >= CIJENA_GLASA, "Nedovoljno ZTN-a za glasanje.");

        _glasao[prijedlogId][msg.sender] = true;
        _opcijaGlasa[prijedlogId][msg.sender] = opcija;
        if (opcija == 0) {
            ++prijedlog.glasoviZa;
        } else {
            ++prijedlog.glasoviProtiv;
        }

        _burn(msg.sender, CIJENA_GLASA);
        emit GlasZabiljezen(prijedlogId, msg.sender, opcija);
    }

    function brojPrijedloga() external view override returns (uint256) {
        return _brojPrijedloga;
    }

    function dohvatiPrijedlog(uint256 prijedlogId)
        external
        view
        override
        returns (
            uint256 id,
            string memory naslov,
            string memory opis,
            address predlagatelj,
            uint256 pocetakGlasanja,
            uint256 zavrsetakGlasanja,
            uint256 glasoviZa,
            uint256 glasoviProtiv
        )
    {
        Prijedlog storage prijedlog = _prijedlozi[prijedlogId];
        require(prijedlog.id != 0, "Prijedlog ne postoji.");
        return (
            prijedlog.id,
            prijedlog.naslov,
            prijedlog.opis,
            prijedlog.predlagatelj,
            prijedlog.pocetakGlasanja,
            prijedlog.zavrsetakGlasanja,
            prijedlog.glasoviZa,
            prijedlog.glasoviProtiv
        );
    }

    function jeGlasao(uint256 prijedlogId, address clan) external view override returns (bool) {
        return _glasao[prijedlogId][clan];
    }

    function opcijaGlasa(uint256 prijedlogId, address clan) external view override returns (uint8) {
        require(_glasao[prijedlogId][clan], "Glas nije pronaden.");
        return _opcijaGlasa[prijedlogId][clan];
    }

    function jePrihvacen(uint256 prijedlogId) external view override returns (bool) {
        Prijedlog storage prijedlog = _prijedlozi[prijedlogId];
        require(prijedlog.id != 0, "Prijedlog ne postoji.");
        return prijedlog.glasoviZa > prijedlog.glasoviProtiv;
    }

    function promijeniAdministratora(address noviAdministrator) external override {
        require(msg.sender == administrator, "Samo administrator moze promijeniti administratora.");
        require(noviAdministrator != address(0), "Nova adresa administratora ne smije biti nulta adresa.");

        address stariAdministrator = administrator;
        administrator = noviAdministrator;
        emit AdministratorPromijenjen(stariAdministrator, noviAdministrator);
    }

    function _update(address from, address to, uint256 value) internal override {
        if (from != address(0) && to != address(0)) {
            require(value > 0, "Kolicina mora biti veca od nule.");
            require(_odobreniPrijenosi[from][to][value], "Prijenos ZTN-a nije odobren.");
            require(balanceOf(from) >= value, "Nedovoljno ZTN-a za prijenos.");
            delete _odobreniPrijenosi[from][to][value];
            emit PrijenosIzvrsen(from, to, value);
        }

        super._update(from, to, value);
    }

    function _jePrazno(string calldata tekst) private pure returns (bool) {
        bytes calldata podaci = bytes(tekst);
        if (podaci.length == 0) return true;

        for (uint256 i = 0; i < podaci.length; ++i) {
            if (podaci[i] > 0x20) return false;
        }
        return true;
    }
}
