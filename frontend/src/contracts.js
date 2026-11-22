import { Contract, formatUnits, isAddress, parseUnits } from 'ethers'

export const ZTN_ADDRESS = (import.meta.env.VITE_ZTN_CONTRACT_ADDRESS || '').trim()
export const ZTN_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
  'function administrator() view returns (address)',
  'function potvrdiSudjelovanje(address clan, uint256 inicijativaId)',
  'function dodijeliZTN(address primatelj, uint256 kolicina, string razlog)',
  'function odobriPrijenos(address posiljatelj, address primatelj, uint256 kolicina)',
  'function prijenosOdobren(address posiljatelj, address primatelj, uint256 kolicina) view returns (bool)',
  'function transfer(address to, uint256 value) returns (bool)',
  'function predloziInicijativu(string naslov, string opis) returns (uint256)',
  'function glasaj(uint256 prijedlogId, uint8 opcija)',
  'function brojPrijedloga() view returns (uint256)',
  'function dohvatiPrijedlog(uint256 prijedlogId) view returns (uint256 id, string naslov, string opis, address predlagatelj, uint256 pocetakGlasanja, uint256 zavrsetakGlasanja, uint256 glasoviZa, uint256 glasoviProtiv)',
  'function jeGlasao(uint256 prijedlogId, address clan) view returns (bool)',
  'function jePrihvacen(uint256 prijedlogId) view returns (bool)',
  'function promijeniAdministratora(address noviAdministrator)',
]

export function getZTNContract(runner) {
  if (!isAddress(ZTN_ADDRESS)) {
    throw new Error('Adresa ZTN ugovora nije postavljena. Postavi VITE_ZTN_CONTRACT_ADDRESS.')
  }

  return new Contract(ZTN_ADDRESS, ZTN_ABI, runner)
}

export function parseZTNAmount(amount) {
  let value
  try {
    value = parseUnits(amount.trim(), 3)
  } catch {
    throw new Error('Unesi valjan iznos ZTN-a s najvise 3 decimalna mjesta.')
  }
  if (value <= 0n) {
    throw new Error('Iznos mora biti veci od nule.')
  }

  return value
}

export function formatZTNAmount(amount) {
  return formatUnits(amount, 3)
}

