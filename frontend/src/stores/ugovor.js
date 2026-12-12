import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { Contract, isAddress } from 'ethers'
import { formatZTNAmount, parseZTNAmount } from '../contracts'
import {
  DEPLOYMENT_ABI,
  DEPLOYMENT_ADDRESS,
  EXPECTED_CHAIN_ID,
  getProvider,
  getReadOnlyContract,
  isMetaMaskAvailable,
} from '../blockchain'
import { useNovcanikStore } from './novcanik'
import { useProposalStore } from './proposals'

function getErrorMessage(error) {
  if (error?.code === 4001 || error?.code === 'ACTION_REJECTED') {
    return 'Zahtjev je odbijen u MetaMasku.'
  }
  if (error?.code === -32002) {
    return 'MetaMask već obrađuje zahtjev. Otvori MetaMask i dovrši ga.'
  }
  if (error?.code === 4902) {
    return 'Sepolia mreža nije dodana u MetaMask. Dodaj je pa pokušaj ponovno.'
  }

  return error?.reason || error?.shortMessage || error?.message ||
    'Došlo je do pogreške pri komunikaciji s MetaMaskom.'
}

export const useUgovorStore = defineStore('ugovor', () => {
  const novcanikStore = useNovcanikStore()
  const proposalStore = useProposalStore()
  const tokenBalance = computed(() =>
    novcanikStore.adresa && novcanikStore.chainId === EXPECTED_CHAIN_ID
      ? formatZTNAmount(novcanikStore.saldo)
      : '—',
  )
  const totalSupply = ref('0')
  const contractError = ref('')
  const actionError = ref('')
  const successMessage = ref('')
  const isSubmitting = ref(false)

  async function osvjeziPodatke() {
    contractError.value = ''

    if (!isMetaMaskAvailable()) return
    if (novcanikStore.chainId !== EXPECTED_CHAIN_ID) {
      totalSupply.value = '—'
      proposalStore.proposals = []
      return
    }

    try {
      const provider = getProvider()
      const contract = getReadOnlyContract()
      const [supply, currentBlock] = await Promise.all([
        contract.totalSupply(),
        provider.getBlock('latest'),
      ])
      if (!currentBlock) {
        throw new Error('Nije moguce procitati najnoviji blok mreze Sepolia.')
      }

      totalSupply.value = formatZTNAmount(supply)
      await proposalStore.load(
        contract,
        novcanikStore.adresa,
        currentBlock.timestamp,
      )
    } catch (error) {
      contractError.value = getErrorMessage(error)
    }
  }

  async function submitTransaction(method, args, message) {
    actionError.value = ''
    successMessage.value = ''

    if (!novcanikStore.adresa) {
      actionError.value = 'Prvo poveži svoj MetaMask novčanik.'
      return false
    }
    if (novcanikStore.chainId !== EXPECTED_CHAIN_ID) {
      actionError.value = 'Za slanje transakcije prebaci MetaMask na Sepolia mrežu.'
      return false
    }

    isSubmitting.value = true
    try {
      const signer = await getProvider().getSigner()
      const contract = new Contract(DEPLOYMENT_ADDRESS, DEPLOYMENT_ABI, signer)
      const transaction = await contract[method](...args)
      await transaction.wait()
      await novcanikStore.osvjezi()
      await osvjeziPodatke()
      successMessage.value = message
      return true
    } catch (error) {
      actionError.value = getErrorMessage(error)
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  function showValidationError(error) {
    actionError.value = getErrorMessage(error)
    successMessage.value = ''
    return false
  }

  async function createProposal(title, description) {
    return submitTransaction(
      'predloziInicijativu',
      [title, description],
      'Ekološka inicijativa uspješno je predložena.',
    )
  }

  async function vote(proposalId, option) {
    return submitTransaction(
      'glasaj',
      [proposalId, option],
      'Glas je zabilježen, a 1 ZTN potrošen.',
    )
  }

  async function confirmParticipation(address, initiativeId) {
    const memberAddress = address.trim()
    if (!isAddress(memberAddress)) {
      return showValidationError(new Error('Unesi valjanu adresu člana.'))
    }

    let id
    try {
      id = BigInt(initiativeId)
      if (id < 0n) throw new Error('Unesi valjani nenegativni ID inicijative.')
    } catch {
      return showValidationError(new Error('Unesi valjani nenegativni ID inicijative.'))
    }

    return submitTransaction(
      'potvrdiSudjelovanje',
      [memberAddress, id],
      'Sudjelovanje je potvrđeno i članu je dodijeljeno 10 ZTN.',
    )
  }

  async function grantTokens(address, amountInput, reason) {
    const recipient = address.trim()
    if (!isAddress(recipient)) {
      return showValidationError(new Error('Unesi valjanu adresu primatelja.'))
    }

    let amount
    try {
      amount = parseZTNAmount(amountInput)
    } catch (error) {
      return showValidationError(error)
    }

    return submitTransaction(
      'dodijeliZTN',
      [recipient, amount, reason],
      'Dodatni ZTN uspješno je dodijeljen.',
    )
  }

  async function approveTransfer(senderInput, recipientInput, amountInput) {
    const sender = senderInput.trim()
    const recipient = recipientInput.trim()
    if (!isAddress(sender) || !isAddress(recipient)) {
      return showValidationError(
        new Error('Unesi valjane adrese pošiljatelja i primatelja.'),
      )
    }

    let amount
    try {
      amount = parseZTNAmount(amountInput)
    } catch (error) {
      return showValidationError(error)
    }

    return submitTransaction(
      'odobriPrijenos',
      [sender, recipient, amount],
      'Prijenos ZTN-a odobren je za jednokratnu upotrebu.',
    )
  }

  async function transferTokens(recipientInput, amountInput) {
    const recipient = recipientInput.trim()
    if (!isAddress(recipient)) {
      return showValidationError(new Error('Unesi valjanu adresu primatelja.'))
    }

    let amount
    try {
      amount = parseZTNAmount(amountInput)
    } catch (error) {
      return showValidationError(error)
    }

    return submitTransaction(
      'transfer',
      [recipient, amount],
      'Odobreni prijenos ZTN-a uspješno je izvršen.',
    )
  }

  async function changeAdministrator(addressInput) {
    const administrator = addressInput.trim()
    if (!isAddress(administrator)) {
      return showValidationError(new Error('Unesi valjanu adresu novog administratora.'))
    }

    return submitTransaction(
      'promijeniAdministratora',
      [administrator],
      'Administratorska adresa uspješno je promijenjena.',
    )
  }

  return {
    tokenBalance,
    totalSupply,
    contractError,
    actionError,
    successMessage,
    isSubmitting,
    osvjeziPodatke,
    createProposal,
    vote,
    confirmParticipation,
    grantTokens,
    approveTransfer,
    transferTokens,
    changeAdministrator,
  }
})
