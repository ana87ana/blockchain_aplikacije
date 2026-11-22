import { network } from "hardhat";
const { ethers } = await network.connect();
import { expect } from "chai";

const TOKEN = 10n ** 3n;
const PARTICIPATION_REWARD = 10n * TOKEN;
const VOTING_PERIOD = 7 * 24 * 60 * 60;

describe("ZTN i inicijative udruge za zastitu okolisa", function () {
  let token;
  let administrator;
  let member;
  let recipient;
  let nonAdministrator;

  beforeEach(async function () {
    [administrator, member, recipient, nonAdministrator] = await ethers.getSigners();
    token = await ethers.deployContract("ZTN", [administrator.address]);
    await token.waitForDeployment();
  });

  async function createProposal(author, title, description) {
    const proposalId = (await token.brojPrijedloga()) + 1n;
    await token.connect(author).predloziInicijativu(title, description);
    return proposalId;
  }

  it("K1: vraca metapodatke tokena", async function () {
    expect(await token.name()).to.equal("Žeton");
    expect(await token.symbol()).to.equal("ZTN");
    expect(await token.decimals()).to.equal(3);
    expect(await token.administrator()).to.equal(administrator.address);
  });

  it("K2: izdaje 10 ZTN nakon potvrde sudjelovanja", async function () {
    await expect(token.potvrdiSudjelovanje(member.address, 42n))
      .to.emit(token, "SudjelovanjePotvrdeno")
      .withArgs(member.address, 42n, PARTICIPATION_REWARD);

    expect(await token.balanceOf(member.address)).to.equal(PARTICIPATION_REWARD);
    expect(await token.totalSupply()).to.equal(PARTICIPATION_REWARD);
    expect(await token.sudjelovanjeNagradeno(42n, member.address)).to.equal(true);
  });

  it("odbija ponovnu nagradu za istu inicijativu i clana", async function () {
    await token.potvrdiSudjelovanje(member.address, 42n);

    await expect(token.potvrdiSudjelovanje(member.address, 42n))
      .to.be.revertedWith("ZTN za ovo sudjelovanje vec je dodijeljen.");
    expect(await token.balanceOf(member.address)).to.equal(PARTICIPATION_REWARD);
  });

  it("K3: odbija izdavanje nakon sudjelovanja od ne-administratora", async function () {
    await expect(token.connect(nonAdministrator).potvrdiSudjelovanje(member.address, 42n))
      .to.be.revertedWith("Samo administrator moze odobriti izdavanje ZTN-a.");
  });

  it("K4: odbija dodjelu tokena od ne-administratora", async function () {
    await expect(token.connect(nonAdministrator).dodijeliZTN(recipient.address, 1000n, "Razlog"))
      .to.be.revertedWith("Samo administrator moze dodijeliti ZTN.");
  });

  it("odbija dodatnu dodjelu bez razloga ili s nevaljanom kolicinom", async function () {
    await expect(token.dodijeliZTN(recipient.address, 1000n, "  "))
      .to.be.revertedWith("Razlog dodjele ne smije biti prazan.");
    await expect(token.dodijeliZTN(recipient.address, 0n, "Razlog"))
      .to.be.revertedWith("Kolicina mora biti veca od nule.");
    await expect(token.dodijeliZTN(ethers.ZeroAddress, 1000n, "Razlog"))
      .to.be.revertedWith("Primatelj ne smije biti nulta adresa.");
  });

  it("K5: odbija odobravanje prijenosa od ne-administratora", async function () {
    await expect(
      token.connect(nonAdministrator).odobriPrijenos(member.address, recipient.address, 1000n),
    ).to.be.revertedWith("Samo administrator moze odobriti prijenos ZTN-a.");
  });

  it("odbija odobrenje prijenosa s nultom adresom ili kolicinom", async function () {
    await expect(token.odobriPrijenos(ethers.ZeroAddress, recipient.address, 1000n))
      .to.be.revertedWith("Adresa ne smije biti nulta adresa.");
    await expect(token.odobriPrijenos(member.address, recipient.address, 0n))
      .to.be.revertedWith("Kolicina mora biti veca od nule.");
  });

  it("K6: odbija prijenos bez prethodnog odobrenja", async function () {
    await token.dodijeliZTN(member.address, 1000n, "Nagrada za volontiranje");

    await expect(token.connect(member).transfer(recipient.address, 1000n))
      .to.be.revertedWith("Prijenos ZTN-a nije odobren.");
    expect(await token.balanceOf(member.address)).to.equal(1000n);
  });

  it("K7: odbija odobreni prijenos iznad raspolozivog stanja", async function () {
    await token.dodijeliZTN(member.address, 5000n, "Nagrada za volontiranje");
    await token.odobriPrijenos(member.address, recipient.address, 6000n);

    await expect(token.connect(member).transfer(recipient.address, 6000n))
      .to.be.revertedWith("Nedovoljno ZTN-a za prijenos.");
    expect(await token.prijenosOdobren(member.address, recipient.address, 6000n)).to.equal(true);
  });

  it("K8: izvrsi prethodno odobreni prijenos i trosi odobrenje", async function () {
    await token.dodijeliZTN(member.address, 5000n, "Nagrada za volontiranje");
    await token.odobriPrijenos(member.address, recipient.address, 3000n);

    await expect(token.connect(member).transfer(recipient.address, 3000n))
      .to.emit(token, "Transfer")
      .withArgs(member.address, recipient.address, 3000n);

    expect(await token.balanceOf(member.address)).to.equal(2000n);
    expect(await token.balanceOf(recipient.address)).to.equal(3000n);
    expect(await token.prijenosOdobren(member.address, recipient.address, 3000n)).to.equal(false);
    await expect(token.connect(member).transfer(recipient.address, 3000n))
      .to.be.revertedWith("Prijenos ZTN-a nije odobren.");
  });

  it("K9: administrator dodjeljuje tokene i biljezi razlog", async function () {
    await expect(token.dodijeliZTN(recipient.address, 7000n, "Nabava pribora za ciscenje"))
      .to.emit(token, "DodatniZTNdodijeljen")
      .withArgs(1n, recipient.address, 7000n, "Nabava pribora za ciscenje");

    const grant = await token.dodatneDodjele(1n);
    expect(grant.primatelj).to.equal(recipient.address);
    expect(grant.kolicina).to.equal(7000n);
    expect(grant.razlog).to.equal("Nabava pribora za ciscenje");
    expect(await token.balanceOf(recipient.address)).to.equal(7000n);
    expect(await token.totalSupply()).to.equal(7000n);
  });

  it("K10: prihvaca izdavanje vece od prethodne ukupne kolicine", async function () {
    const largeAmount = 2n ** 200n;

    await token.dodijeliZTN(recipient.address, largeAmount, "Velika dodjela");
    expect(await token.totalSupply()).to.equal(largeAmount);
    expect(await token.balanceOf(recipient.address)).to.equal(largeAmount);
  });

  it("K11: trosi 1 ZTN nakon prihvacenog glasa", async function () {
    await token.dodijeliZTN(member.address, TOKEN, "Nagrada za volontiranje");
    const proposalId = await createProposal(member, "Ciscenje plaze", "Uklanjanje otpada");

    await expect(token.connect(member).glasaj(proposalId, 0))
      .to.emit(token, "GlasZabiljezen")
      .withArgs(proposalId, member.address, 0);

    const proposal = await token.dohvatiPrijedlog(proposalId);
    expect(proposal.glasoviZa).to.equal(1n);
    expect(await token.balanceOf(member.address)).to.equal(0n);
    expect(await token.jeGlasao(proposalId, member.address)).to.equal(true);
    expect(await token.opcijaGlasa(proposalId, member.address)).to.equal(0n);
    expect(await token.jePrihvacen(proposalId)).to.equal(true);
  });

  it("K12: stvara prijedlog i postavlja rok glasanja na 7 dana", async function () {
    const proposalId = (await token.brojPrijedloga()) + 1n;
    await expect(token.connect(member).predloziInicijativu("Sadnja stabala", "Sadnja autohtonih sadnica u parku."))
      .to.emit(token, "InicijativaPredlozena");

    const proposal = await token.dohvatiPrijedlog(proposalId);
    expect(proposal.id).to.equal(proposalId);
    expect(proposal.naslov).to.equal("Sadnja stabala");
    expect(proposal.opis).to.equal("Sadnja autohtonih sadnica u parku.");
    expect(proposal.predlagatelj).to.equal(member.address);
    expect(proposal.zavrsetakGlasanja - proposal.pocetakGlasanja).to.equal(BigInt(VOTING_PERIOD));
    expect(await token.brojPrijedloga()).to.equal(1n);
  });

  it("K13: odbija prijedlog s praznim naslovom ili opisom", async function () {
    await expect(token.predloziInicijativu("", "Opis"))
      .to.be.revertedWith("Naslov i opis prijedloga ne smiju biti prazni.");
    await expect(token.predloziInicijativu("Naslov", "   "))
      .to.be.revertedWith("Naslov i opis prijedloga ne smiju biti prazni.");
  });

  it("odbija nepostojeci prijedlog i neispravnu opciju glasanja", async function () {
    await expect(token.dohvatiPrijedlog(1n)).to.be.revertedWith("Prijedlog ne postoji.");
    await expect(token.jePrihvacen(1n)).to.be.revertedWith("Prijedlog ne postoji.");
    await expect(token.opcijaGlasa(1n, member.address)).to.be.revertedWith("Glas nije pronaden.");
    await token.dodijeliZTN(member.address, TOKEN, "Nagrada za volontiranje");
    const proposalId = await createProposal(administrator, "Recikliranje", "Postavljanje spremnika.");
    await expect(token.connect(member).glasaj(proposalId, 2))
      .to.be.revertedWith("Neispravna opcija glasanja.");
    expect(await token.balanceOf(member.address)).to.equal(TOKEN);
  });

  it("K14: odbija drugi glas iste adrese o istom prijedlogu", async function () {
    await token.dodijeliZTN(member.address, 2000n, "Nagrada za volontiranje");
    const proposalId = await createProposal(administrator, "Uredenje parka", "Sadnja cvijeca.");
    await token.connect(member).glasaj(proposalId, 1);

    await expect(token.connect(member).glasaj(proposalId, 0))
      .to.be.revertedWith("Vec ste glasali o ovom prijedlogu.");
    expect(await token.balanceOf(member.address)).to.equal(TOKEN);
    const proposal = await token.dohvatiPrijedlog(proposalId);
    expect(proposal.glasoviProtiv).to.equal(1n);
    expect(proposal.glasoviZa).to.equal(0n);
    expect(await token.jePrihvacen(proposalId)).to.equal(false);
  });

  it("ne prihvaca prijedlog ako je broj glasova izjednacen", async function () {
    await token.dodijeliZTN(member.address, TOKEN, "Nagrada za volontiranje");
    await token.dodijeliZTN(recipient.address, TOKEN, "Nagrada za volontiranje");
    const proposalId = await createProposal(administrator, "Ciscenje potoka", "Uklanjanje otpada.");
    await token.connect(member).glasaj(proposalId, 0);
    await token.connect(recipient).glasaj(proposalId, 1);

    expect(await token.jePrihvacen(proposalId)).to.equal(false);
  });

  it("K15: odbija glas nakon isteka roka od 7 dana", async function () {
    await token.dodijeliZTN(member.address, TOKEN, "Nagrada za volontiranje");
    const proposalId = await createProposal(administrator, "Akcija recikliranja", "Prikupljanje plastike.");
    await ethers.provider.send("evm_increaseTime", [VOTING_PERIOD]);
    await ethers.provider.send("evm_mine", []);

    await expect(token.connect(member).glasaj(proposalId, 0))
      .to.be.revertedWith("Glasanje je zavrseno.");
    expect(await token.balanceOf(member.address)).to.equal(TOKEN);
  });

  it("K16: odbija glasanje ako clan nema 1 ZTN", async function () {
    const proposalId = await createProposal(administrator, "Ciscenje rijeke", "Uklanjanje otpada iz rijeke.");

    await expect(token.connect(member).glasaj(proposalId, 0))
      .to.be.revertedWith("Nedovoljno ZTN-a za glasanje.");
    expect(await token.jeGlasao(proposalId, member.address)).to.equal(false);
  });

  it("K17: omogucuje promjenu administratora samo trenutačnom administratoru", async function () {
    await expect(token.promijeniAdministratora(recipient.address))
      .to.emit(token, "AdministratorPromijenjen")
      .withArgs(administrator.address, recipient.address);

    expect(await token.administrator()).to.equal(recipient.address);
    await expect(token.promijeniAdministratora(member.address))
      .to.be.revertedWith("Samo administrator moze promijeniti administratora.");
    await expect(token.connect(recipient).promijeniAdministratora(ethers.ZeroAddress))
      .to.be.revertedWith("Nova adresa administratora ne smije biti nulta adresa.");
    await token.connect(recipient).promijeniAdministratora(member.address);
    expect(await token.administrator()).to.equal(member.address);
  });

  it("odbija postavljanje nultog administratora", async function () {
    await expect(ethers.deployContract("ZTN", [ethers.ZeroAddress]))
      .to.be.revertedWith("Administrator ne smije biti nulta adresa.");
  });
});
