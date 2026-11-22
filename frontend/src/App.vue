<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { isAddress } from 'ethers'
import { useProposalStore } from './stores/proposals'
import {
  formatZTNAmount,
  getZTNContract,
  parseZTNAmount,
  ZTN_ADDRESS,
} from './contracts'
import {
  connectWallet as connectMetaMask,
  getProvider,
  getSigner,
  getWalletState,
  isMetaMaskAvailable,
  SEPOLIA_CHAIN_ID,
  switchToSepolia as switchMetaMaskToSepolia,
} from './wallet'

const proposalStore = useProposalStore()
const selectedFilter = ref('all')
const searchQuery = ref('')
const account = ref('')
const chainId = ref(0n)
const administrator = ref('')
const tokenBalanceUnits = ref(0n)
const tokenBalance = ref('0')
const totalSupply = ref('0')
const walletError = ref('')
const contractError = ref('')
const actionError = ref('')
const successMessage = ref('')
const isConnecting = ref(false)
const isSubmitting = ref(false)

const proposalTitle = ref('')
const proposalDescription = ref('')
const participationAddress = ref('')
const initiativeId = ref('')
const grantAddress = ref('')
const grantAmount = ref('')
const grantReason = ref('')
const approvalSender = ref('')
const approvalRecipient = ref('')
const approvalAmount = ref('')
const transferRecipient = ref('')
const transferAmount = ref('')
const newAdministrator = ref('')

const isOnSepolia = computed(() => chainId.value === SEPOLIA_CHAIN_ID)
const isAdministrator = computed(
  () => Boolean(account.value && administrator.value) &&
    account.value.toLowerCase() === administrator.value.toLowerCase(),
)
const shortAccount = computed(() =>
  account.value ? `${account.value.slice(0, 6)}...${account.value.slice(-4)}` : '',
)
const filters = [
  { id: 'all', label: 'Svi prijedlozi' },
  { id: 'active', label: 'Otvoreno glasanje' },
  { id: 'ended', label: 'Završeno' },
]

const visibleProposals = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase('hr')

  return proposalStore.proposals.filter((proposal) => {
    const matchesFilter =
      selectedFilter.value === 'all' || proposal.status === selectedFilter.value
    const matchesSearch =
      !query ||
      `${proposal.title} ${proposal.description} ${proposal.author}`
        .toLocaleLowerCase('hr')
        .includes(query)

    return matchesFilter && matchesSearch
  })
})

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

async function refreshContractData() {
  contractError.value = ''
  if (!ZTN_ADDRESS) {
    contractError.value = 'Adresa ugovora nije postavljena. Postavi VITE_ZTN_CONTRACT_ADDRESS u frontend/.env.'
    return
  }
  if (!isMetaMaskAvailable()) {
    contractError.value = 'Za pregled podataka ugovora instaliraj MetaMask.'
    return
  }
  if (!isOnSepolia.value) {
    contractError.value = 'Poveži MetaMask i prebaci se na Sepolia mrežu za pristup ugovoru.'
    return
  }

  try {
    const provider = getProvider()
    const contract = getZTNContract(provider)
    const [admin, supply, balance] = await Promise.all([
      contract.administrator(),
      contract.totalSupply(),
      account.value ? contract.balanceOf(account.value) : 0n,
    ])
    const currentBlock = await provider.getBlock('latest')
    administrator.value = admin
    totalSupply.value = formatZTNAmount(supply)
    tokenBalanceUnits.value = balance
    tokenBalance.value = formatZTNAmount(balance)
    await proposalStore.load(contract, account.value, currentBlock.timestamp)
  } catch (error) {
    contractError.value = getErrorMessage(error)
  }
}

async function refreshWallet() {
  if (!isMetaMaskAvailable()) {
    contractError.value = 'Za povezivanje s Ethereum Sepolia mrežom instaliraj MetaMask.'
    return
  }

  try {
    const wallet = await getWalletState()
    account.value = wallet.account
    chainId.value = wallet.chainId
    await refreshContractData()
  } catch (error) {
    walletError.value = getErrorMessage(error)
  }
}

async function connectWallet() {
  walletError.value = ''
  isConnecting.value = true
  try {
    const wallet = await connectMetaMask()
    account.value = wallet.account
    chainId.value = wallet.chainId
    if (!wallet.account) {
      walletError.value = 'MetaMask nije vratio odabrani račun. Pokušaj ponovno.'
      return
    }
    await refreshContractData()
  } catch (error) {
    walletError.value = getErrorMessage(error)
  } finally {
    isConnecting.value = false
  }
}

async function switchToSepolia() {
  walletError.value = ''
  try {
    chainId.value = await switchMetaMaskToSepolia()
    await refreshContractData()
  } catch (error) {
    walletError.value = getErrorMessage(error)
  }
}

async function submitTransaction(method, args, message) {
  actionError.value = ''
  successMessage.value = ''
  if (!account.value) {
    actionError.value = 'Prvo poveži svoj MetaMask novčanik.'
    return false
  }
  if (!isOnSepolia.value) {
    actionError.value = 'Za slanje transakcije prebaci MetaMask na Sepolia mrežu.'
    return false
  }
  if (!ZTN_ADDRESS) {
    actionError.value = 'Adresa ZTN ugovora nije postavljena.'
    return false
  }

  isSubmitting.value = true
  try {
    const contract = getZTNContract(await getSigner())
    const transaction = await contract[method](...args)
    await transaction.wait()
    successMessage.value = message
    await refreshContractData()
    return true
  } catch (error) {
    actionError.value = getErrorMessage(error)
    return false
  } finally {
    isSubmitting.value = false
  }
}

async function createProposal() {
  if (await submitTransaction(
    'predloziInicijativu',
    [proposalTitle.value, proposalDescription.value],
    'Ekološka inicijativa uspješno je predložena.',
  )) {
    proposalTitle.value = ''
    proposalDescription.value = ''
  }
}

async function vote(proposal, option) {
  await submitTransaction(
    'glasaj',
    [proposal.id, option],
    'Glas je zabilježen, a 1 ZTN potrošen.',
  )
}

async function confirmParticipation() {
  if (!isAddress(participationAddress.value.trim())) {
    actionError.value = 'Unesi valjanu adresu člana.'
    return
  }
  let id
  try {
    id = BigInt(initiativeId.value)
    if (id < 0n) throw new Error('invalid')
  } catch {
    actionError.value = 'Unesi valjani nenegativni ID inicijative.'
    return
  }
  if (await submitTransaction(
    'potvrdiSudjelovanje',
    [participationAddress.value.trim(), id],
    'Sudjelovanje je potvrđeno i članu je dodijeljeno 10 ZTN.',
  )) {
    participationAddress.value = ''
    initiativeId.value = ''
  }
}

async function grantTokens() {
  if (!isAddress(grantAddress.value.trim())) {
    actionError.value = 'Unesi valjanu adresu primatelja.'
    return
  }
  try {
    const amount = parseZTNAmount(grantAmount.value)
    if (await submitTransaction(
      'dodijeliZTN',
      [grantAddress.value.trim(), amount, grantReason.value],
      'Dodatni ZTN uspješno je dodijeljen.',
    )) {
      grantAddress.value = ''
      grantAmount.value = ''
      grantReason.value = ''
    }
  } catch (error) {
    actionError.value = getErrorMessage(error)
  }
}

async function approveTransfer() {
  if (!isAddress(approvalSender.value.trim()) || !isAddress(approvalRecipient.value.trim())) {
    actionError.value = 'Unesi valjane adrese pošiljatelja i primatelja.'
    return
  }
  try {
    const amount = parseZTNAmount(approvalAmount.value)
    if (await submitTransaction(
      'odobriPrijenos',
      [approvalSender.value.trim(), approvalRecipient.value.trim(), amount],
      'Prijenos ZTN-a odobren je za jednokratnu upotrebu.',
    )) {
      approvalSender.value = ''
      approvalRecipient.value = ''
      approvalAmount.value = ''
    }
  } catch (error) {
    actionError.value = getErrorMessage(error)
  }
}

async function transferTokens() {
  if (!isAddress(transferRecipient.value.trim())) {
    actionError.value = 'Unesi valjanu adresu primatelja.'
    return
  }
  try {
    const amount = parseZTNAmount(transferAmount.value)
    if (await submitTransaction(
      'transfer',
      [transferRecipient.value.trim(), amount],
      'Odobreni prijenos ZTN-a uspješno je izvršen.',
    )) {
      transferRecipient.value = ''
      transferAmount.value = ''
    }
  } catch (error) {
    actionError.value = getErrorMessage(error)
  }
}

async function changeAdministrator() {
  if (!isAddress(newAdministrator.value.trim())) {
    actionError.value = 'Unesi valjanu adresu novog administratora.'
    return
  }
  if (await submitTransaction(
    'promijeniAdministratora',
    [newAdministrator.value.trim()],
    'Administratorska adresa uspješno je promijenjena.',
  )) {
    newAdministrator.value = ''
  }
}

function handleAccountsChanged(accounts) {
  account.value = accounts[0] || ''
  refreshContractData()
}

function handleChainChanged(newChainId) {
  chainId.value = BigInt(newChainId)
  refreshContractData()
}

onMounted(() => {
  if (!isMetaMaskAvailable()) {
    refreshContractData()
    return
  }
  window.ethereum.on('accountsChanged', handleAccountsChanged)
  window.ethereum.on('chainChanged', handleChainChanged)
  refreshWallet()
})

onUnmounted(() => {
  if (!isMetaMaskAvailable()) return
  window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
  window.ethereum.removeListener('chainChanged', handleChainChanged)
})
</script>

<template>
  <div class="site-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Inicijative za okoliš - početna stranica">
        <span class="brand-name">Zeleni glas</span>
      </a>
      <nav class="main-nav" aria-label="Glavna navigacija">
        <a class="nav-link nav-link-current" href="#prijedlozi">Inicijative</a>
        <a class="nav-link" href="#predlozi">Predloži</a>
        <a class="nav-link" href="#kako-radi">Kako funkcionira</a>
      </nav>
      <button class="wallet-button" type="button" :disabled="isConnecting" @click="connectWallet">
        {{ isConnecting ? 'Povezivanje...' : shortAccount || 'Poveži novčanik' }}
      </button>
    </header>

    <p v-if="walletError" class="wallet-feedback" role="alert">{{ walletError }}</p>

    <main>
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <div class="eyebrow">ZAŠTITIMO OKOLIŠ ZAJEDNO</div>
          <h1 id="hero-title">Dobre ideje.<br />Zajednički <span>učinak.</span></h1>
          <p class="hero-description">
            Predloži ekološku inicijativu i glasaj o akcijama koje će naša udruga provesti —
            od čišćenja plaža do sadnje stabala i recikliranja.
          </p>
          <div class="hero-actions">
            <a class="primary-button" href="#prijedlozi">Pregledaj inicijative</a>
            <a class="text-button" href="#predlozi">Predloži inicijativu</a>
          </div>
          <div class="network-note">Glasanje transparentno na Ethereum Sepolia mreži</div>
        </div>
      </section>

      <section class="contract-status" aria-live="polite">
        <div class="wallet-state">
          <span class="wallet-indicator" :class="{ 'wallet-indicator-connected': isOnSepolia }"></span>
          <span>
            {{ account ? `${shortAccount} · ` : '' }}
            {{ isOnSepolia ? 'Sepolia' : 'Novčanik nije spojen na Sepolia mrežu' }}
          </span>
          <button v-if="account && !isOnSepolia" class="outline-button" type="button" @click="switchToSepolia">
            Prebaci na Sepolia
          </button>
        </div>
        <p v-if="contractError" class="transfer-message transfer-error" role="alert">{{ contractError }}</p>
      </section>

      <section class="stats" aria-label="Stanje na lancu">
        <div class="stat-item">
          <span class="stat-copy"><strong>{{ totalSupply }} ZTN</strong><small>ukupno izdano</small></span>
        </div>
        <div class="stat-item">
          <span class="stat-copy"><strong>{{ proposalStore.proposals.length }}</strong><small>ekoloških inicijativa</small></span>
        </div>
        <div class="stat-item">
          <span class="stat-copy"><strong>{{ proposalStore.totalVotes }}</strong><small>zabilježenih glasova</small></span>
        </div>
        <div class="stat-item stat-item-status">
          <span class="stat-copy"><strong>{{ tokenBalance }} ZTN</strong><small>stanje tvog novčanika</small></span>
        </div>
      </section>

      <section id="predlozi" class="proposal-form-section" aria-labelledby="create-title">
        <div class="section-heading">
          <div>
            <div class="eyebrow section-eyebrow">SVAKA PROMJENA POČINJE IDEJOM</div>
            <h2 id="create-title">Predloži ekološku inicijativu</h2>
            <p>Prijedlozi su besplatni, a glasanje traje sedam dana.</p>
          </div>
        </div>
        <form class="action-form proposal-create-form" @submit.prevent="createProposal">
          <label class="form-field">
            <span>Naslov</span>
            <input v-model="proposalTitle" maxlength="120" required placeholder="npr. Čišćenje gradske plaže" />
          </label>
          <label class="form-field">
            <span>Opis</span>
            <textarea v-model="proposalDescription" maxlength="2000" rows="3" required placeholder="Opiši predloženu aktivnost"></textarea>
          </label>
          <button class="primary-button" type="submit" :disabled="isSubmitting || !account || !isOnSepolia">
            Predloži inicijativu
          </button>
        </form>
      </section>

      <section id="prijedlozi" class="proposals-section" aria-labelledby="proposals-title">
        <div class="section-heading">
          <div>
            <div class="eyebrow section-eyebrow">IDEJE ZAJEDNICE</div>
            <h2 id="proposals-title">O čemu ćemo odlučiti?</h2>
            <p>Svaki glas troši 1 ZTN. O svakom prijedlogu možeš glasati samo jednom.</p>
          </div>
        </div>

        <div class="proposal-toolbar">
          <div class="filter-list" role="tablist" aria-label="Filtriraj inicijative">
            <button
              v-for="filter in filters"
              :key="filter.id"
              class="filter-button"
              :class="{ 'filter-button-active': selectedFilter === filter.id }"
              type="button"
              role="tab"
              :aria-selected="selectedFilter === filter.id"
              @click="selectedFilter = filter.id"
            >
              {{ filter.label }}
            </button>
          </div>
          <label class="search-box">
            <input v-model="searchQuery" type="search" placeholder="Pretraži inicijative" aria-label="Pretraži inicijative" />
          </label>
        </div>

        <div v-if="visibleProposals.length" class="proposal-grid">
          <article v-for="proposal in visibleProposals" :key="proposal.id" class="proposal-card">
            <div class="card-meta">
              <span class="category-tag">Inicijativa #{{ proposal.id }}</span>
              <span v-if="proposal.status === 'active'" class="status-tag">Glasanje otvoreno</span>
              <span v-else class="status-tag status-tag-ended">
                {{ proposal.accepted ? 'Prihvaćeno' : 'Nije prihvaćeno' }}
              </span>
            </div>
            <h3>{{ proposal.title }}</h3>
            <p class="proposal-description">{{ proposal.description }}</p>
            <div class="vote-summary">
              <div class="vote-labels">
                <span>Za <strong>{{ proposal.votesFor }}</strong></span>
                <span>Protiv <strong>{{ proposal.votesAgainst }}</strong></span>
              </div>
              <div class="vote-progress" role="img" :aria-label="`${proposal.votesFor} glasova za, ${proposal.votesAgainst} protiv`">
                <span :style="{ width: `${proposal.votesFor + proposal.votesAgainst ? proposal.votesFor / (proposal.votesFor + proposal.votesAgainst) * 100 : 0}%` }"></span>
              </div>
            </div>
            <div class="card-footer">
              <span class="proposal-author">Predlagatelj {{ proposal.author.slice(0, 6) }}...{{ proposal.author.slice(-4) }}</span>
              <span v-if="proposal.status === 'active'" class="time-left">Preostalo {{ proposal.daysLeft }} d.</span>
              <span v-else class="time-left">Glasanje zaključeno</span>
            </div>
            <div v-if="proposal.status === 'active'" class="proposal-actions">
              <button
                class="primary-button"
                type="button"
                :disabled="isSubmitting || !account || !isOnSepolia || proposal.hasVoted || tokenBalanceUnits < 1000n"
                @click="vote(proposal, 0)"
              >
                {{ proposal.hasVoted ? 'Već si glasao/la' : 'Glasaj ZA' }}
              </button>
              <button
                class="outline-button"
                type="button"
                :disabled="isSubmitting || !account || !isOnSepolia || proposal.hasVoted || tokenBalanceUnits < 1000n"
                @click="vote(proposal, 1)"
              >
                Glasaj PROTIV
              </button>
            </div>
            <p v-if="account && proposal.status === 'active' && tokenBalanceUnits < 1000n" class="form-hint">
              Za glasanje je potrebno 1 ZTN.
            </p>
          </article>
        </div>
        <div v-else class="empty-state">
          <strong>{{ contractError ? 'Prijedlozi nisu dostupni' : 'Još nema inicijativa' }}</strong>
          <p>{{ contractError || 'Poveži se na Sepolia mrežu i predloži prvu ekološku inicijativu.' }}</p>
        </div>
      </section>

      <section v-if="account" class="token-section" aria-labelledby="token-title">
        <div class="section-heading">
          <div>
            <div class="eyebrow section-eyebrow">ŽETONI ZTN</div>
            <h2 id="token-title">Prijenos uz odobrenje</h2>
            <p>Za svaki prijenos administrator mora unaprijed odobriti pošiljatelja, primatelja i iznos.</p>
          </div>
        </div>
        <form class="action-form inline-action-form" @submit.prevent="transferTokens">
          <label class="form-field">
            <span>Adresa primatelja</span>
            <input v-model="transferRecipient" required placeholder="0x..." />
          </label>
          <label class="form-field">
            <span>Iznos ZTN</span>
            <input v-model="transferAmount" required inputmode="decimal" placeholder="npr. 2.5" />
          </label>
          <button class="primary-button" type="submit" :disabled="isSubmitting || !isOnSepolia">
            Pošalji ZTN
          </button>
        </form>
      </section>

      <section v-if="isAdministrator" class="admin-section" aria-labelledby="admin-title">
        <div class="section-heading">
          <div>
            <div class="eyebrow section-eyebrow">ADMINISTRACIJA</div>
            <h2 id="admin-title">Upravljanje ZTN-om</h2>
            <p>Administratorske radnje bilježe se na Sepolia blockchainu.</p>
          </div>
        </div>
        <div class="admin-grid">
          <form class="action-form" @submit.prevent="confirmParticipation">
            <h3>Potvrdi sudjelovanje</h3>
            <label class="form-field"><span>Adresa člana</span><input v-model="participationAddress" required placeholder="0x..." /></label>
            <label class="form-field"><span>ID inicijative</span><input v-model="initiativeId" required inputmode="numeric" /></label>
            <button class="primary-button" type="submit" :disabled="isSubmitting || !isOnSepolia">Dodijeli 10 ZTN</button>
          </form>
          <form class="action-form" @submit.prevent="grantTokens">
            <h3>Dodatna dodjela</h3>
            <label class="form-field"><span>Adresa primatelja</span><input v-model="grantAddress" required placeholder="0x..." /></label>
            <label class="form-field"><span>Iznos ZTN</span><input v-model="grantAmount" required inputmode="decimal" /></label>
            <label class="form-field"><span>Razlog</span><input v-model="grantReason" required maxlength="200" /></label>
            <button class="primary-button" type="submit" :disabled="isSubmitting || !isOnSepolia">Dodijeli tokene</button>
          </form>
          <form class="action-form" @submit.prevent="approveTransfer">
            <h3>Odobri prijenos</h3>
            <label class="form-field"><span>Pošiljatelj</span><input v-model="approvalSender" required placeholder="0x..." /></label>
            <label class="form-field"><span>Primatelj</span><input v-model="approvalRecipient" required placeholder="0x..." /></label>
            <label class="form-field"><span>Iznos ZTN</span><input v-model="approvalAmount" required inputmode="decimal" /></label>
            <button class="primary-button" type="submit" :disabled="isSubmitting || !isOnSepolia">Odobri prijenos</button>
          </form>
          <form class="action-form" @submit.prevent="changeAdministrator">
            <h3>Promijeni administratora</h3>
            <label class="form-field"><span>Nova administratorska adresa</span><input v-model="newAdministrator" required placeholder="0x..." /></label>
            <button class="primary-button" type="submit" :disabled="isSubmitting || !isOnSepolia">Promijeni adresu</button>
          </form>
        </div>
      </section>

      <p v-if="actionError" class="action-feedback transfer-error" role="alert">{{ actionError }}</p>
      <p v-if="successMessage" class="action-feedback" role="status">{{ successMessage }}</p>

      <section id="kako-radi" class="how-it-works">
        <div class="how-copy">
          <div class="eyebrow section-eyebrow">JEDNOSTAVNO I TRANSPARENTNO</div>
          <h2>Od ideje do<br />zajedničke akcije.</h2>
          <p>Članstvo i potvrda sudjelovanja provjeravaju se izvan lanca; glasovi i žetoni evidentiraju se na Sepoliji.</p>
        </div>
        <div class="steps">
          <div class="step"><span class="step-number">01</span><div><strong>Predloži</strong><p>Svaki član može besplatno predložiti ekološku inicijativu.</p></div></div>
          <div class="step"><span class="step-number">02</span><div><strong>Prikupi ZTN</strong><p>Administrator dodjeljuje 10 ZTN nakon potvrđenog sudjelovanja.</p></div></div>
          <div class="step"><span class="step-number">03</span><div><strong>Glasaj</strong><p>Glasanje traje sedam dana; jedan glas košta 1 ZTN.</p></div></div>
        </div>
      </section>
    </main>

    <footer class="footer">
      <a class="brand footer-brand" href="#" aria-label="Zeleni glas početna stranica"><span class="brand-name">Zeleni glas</span></a>
      <p>Ekološke odluke, donesene zajedno.</p>
      <span class="footer-network">Ethereum Sepolia</span>
    </footer>
  </div>
</template>
