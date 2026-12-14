import { defineStore } from 'pinia'
import { onScopeDispose, ref } from 'vue'
import { isAddress } from 'ethers'
import { formatZTNAmount } from '../contracts'
import {
  DEPLOYMENT_BLOCK,
  EXPECTED_CHAIN_ID,
  getProvider,
  getReadOnlyContract,
  isMetaMaskAvailable,
  resetProvider,
  tokenZaPisanje,
} from '../blockchain'

const EVENT_QUERY_BLOCK_RANGE = 2_000n

function getErrorMessage(error) {
  if (error?.code === 4001 || error?.code === 'ACTION_REJECTED') {
    return 'Zahtjev je odbijen u MetaMasku.'
  }

  return error?.info?.error?.message || error?.error?.message ||
    error?.shortMessage || error?.message ||
    'Došlo je do pogreške pri komunikaciji s MetaMaskom.'
}

function getTransactionErrorMessage(error) {
  if (error?.code === 'ACTION_REJECTED') {
    return 'Zahtjev je odbijen u MetaMasku.'
  }
  if (error?.reason) return error.reason
  if (error?.code === 'INSUFFICIENT_FUNDS') {
    return 'Nema dovoljno ETH-a za slanje transakcije.'
  }

  return error?.shortMessage || error?.message ||
    'Došlo je do pogreške pri slanju transakcije.'
}

async function getGrantEvents(contract, provider) {
  const latestBlock = BigInt(await provider.getBlockNumber())
  const filter = contract.filters.DodatniZTNdodijeljen()
  const events = []

  for (let fromBlock = DEPLOYMENT_BLOCK; fromBlock <= latestBlock; fromBlock += EVENT_QUERY_BLOCK_RANGE) {
    const lastBlockInRange = fromBlock + EVENT_QUERY_BLOCK_RANGE - 1n
    const toBlock = lastBlockInRange < latestBlock ? lastBlockInRange : latestBlock
    const rangeEvents = await contract.queryFilter(filter, fromBlock, toBlock)
    events.push(...rangeEvents)
  }

  return events.sort((left, right) =>
    right.blockNumber - left.blockNumber || right.index - left.index,
  )
}

export const useNovcanikStore = defineStore('novcanik', () => {
  const adresa = ref('')
  const chainId = ref(0n)
  const saldo = ref(0n)
  const jeAdmin = ref(false)
  const greska = ref('')
  const povijestDodjela = ref([])
  const expectedChainId = ref(EXPECTED_CHAIN_ID)
  const status = ref('')
  const hash = ref('')
  const poruka = ref('')

  function ocistiTransakciju() {
    status.value = ''
    hash.value = ''
    poruka.value = ''
  }

  async function osvjezi(accounts) {
    saldo.value = 0n
    jeAdmin.value = false
    greska.value = ''
    povijestDodjela.value = []

    if (!isMetaMaskAvailable()) {
      adresa.value = ''
      chainId.value = 0n
      greska.value = 'MetaMask nije instaliran. Instaliraj MetaMask i pokušaj ponovno.'
      return
    }

    try {
      const provider = getProvider()
      chainId.value = BigInt(await provider.send('eth_chainId', []))
      const connectedAccounts = accounts ?? await provider.send('eth_accounts', [])
      adresa.value = connectedAccounts[0] || ''

      if (chainId.value !== EXPECTED_CHAIN_ID) {
        greska.value =
          `Pogrešna mreža (chainId ${chainId.value}). Očekuje se Sepolia (chainId ${EXPECTED_CHAIN_ID}).`
        return
      }

      if (!adresa.value) return

      const contract = getReadOnlyContract()
      const [balance, administrator] = await Promise.all([
        contract.balanceOf(adresa.value),
        contract.administrator(),
      ])

      saldo.value = balance
      jeAdmin.value = administrator.toLowerCase() === adresa.value.toLowerCase()
      try {
        const events = await getGrantEvents(contract, provider)
        povijestDodjela.value = events.map((event) => ({
          clan: event.args.primatelj,
          iznos: formatZTNAmount(event.args.kolicina),
          razlog: event.args.razlog,
          brojBloka: event.blockNumber,
          hashTransakcije: event.transactionHash,
        }))
      } catch (error) {
        povijestDodjela.value = []
        greska.value = getErrorMessage(error)
      }
    } catch (error) {
      saldo.value = 0n
      jeAdmin.value = false
      greska.value = getErrorMessage(error)
    }
  }

  async function spoji() {
    greska.value = ''

    if (!isMetaMaskAvailable()) {
      greska.value = 'MetaMask nije instaliran. Instaliraj MetaMask i pokušaj ponovno.'
      return
    }

    try {
      const accounts = await getProvider().send('eth_requestAccounts', [])
      await osvjezi(accounts)
      if (!accounts.length && !greska.value) {
        greska.value = 'MetaMask nije vratio odabrani račun. Pokušaj ponovno.'
      }
    } catch (error) {
      greska.value = getErrorMessage(error)
    }
  }

  if (isMetaMaskAvailable()) {
    const handleAccountsChanged = (accounts) => {
      ocistiTransakciju()
      void osvjezi(accounts)
    }
    const handleChainChanged = () => {
      resetProvider()
      void osvjezi()
    }

    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)

    onScopeDispose(() => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    })
  } else {
    greska.value = 'MetaMask nije instaliran. Instaliraj MetaMask i pokušaj ponovno.'
  }

  async function prebaciNaSepoliju() {
    greska.value = ''

    if (!isMetaMaskAvailable()) {
      greska.value = 'MetaMask nije instaliran. Instaliraj MetaMask i pokušaj ponovno.'
      return
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }],
      })
      await osvjezi()
    } catch (error) {
      greska.value = getErrorMessage(error)
    }
  }

  function slanjeTransakcije(funkcija) {
    return async (adresa, iznos, razlog) => {
      // Pocetak: ukloni status, hash i poruku prethodne transakcije.
      ocistiTransakciju()

      try {
        // Provjeri adresu i cijeli broj prije poziva ugovora.
        const primatelj = typeof adresa === 'string' ? adresa.trim() : ''
        if (!isAddress(primatelj)) {
          throw new Error('Unesi valjanu adresu.')
        }

        let kolicina
        try {
          kolicina = BigInt(iznos)
        } catch {
          throw new Error('Iznos mora biti cijeli broj.')
        }

        // Dohvati svjezi signer i ugovor neposredno prije slanja.
        status.value = 'potpis'
        const contract = await tokenZaPisanje()
        if (typeof funkcija !== 'string' || typeof contract[funkcija] !== 'function') {
          throw new Error('Nepoznata funkcija ugovora.')
        }

        // Poziv funkcije otvara MetaMask za potpisivanje.
        const tx = await contract[funkcija](primatelj, kolicina, razlog)

        // Hash je dostupan korisniku dok se ceka potvrda.
        hash.value = tx.hash
        status.value = 'cekanje'

        // Sacekaj potvrdu pa osvjezi saldo i povijest prije uspjeha.
        const receipt = await tx.wait()
        if (!receipt) {
          throw new Error('Transakcija nije potvrđena.')
        }

        await osvjezi()
        status.value = 'uspjeh'
        poruka.value = `Transakcija je potvrđena u bloku ${receipt.blockNumber}.`
        return true
      } catch (error) {
        // Razlikuj odbijanje, revert, nedostatak ETH-a i ostale greske.
        status.value = 'greska'
        poruka.value = getTransactionErrorMessage(error)
        return false
      }
    }
  }

  return {
    adresa,
    chainId,
    saldo,
    jeAdmin,
    greska,
    povijestDodjela,
    expectedChainId,
    status,
    hash,
    poruka,
    spoji,
    osvjezi,
    prebaciNaSepoliju,
    slanjeTransakcije,
  }
})
