<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useProposalStore } from './stores/proposals'
import { useNovcanikStore } from './stores/novcanik'
import { useUgovorStore } from './stores/ugovor'

const proposalStore = useProposalStore()
const novcanikStore = useNovcanikStore()
const ugovorStore = useUgovorStore()
const {
  adresa: account,
  chainId,
  saldo: tokenBalanceUnits,
  jeAdmin,
  greska: walletError,
  povijestDodjela,
  expectedChainId,
  status: transactionStatus,
  hash: transactionHash,
  poruka: transactionMessage,
} = storeToRefs(novcanikStore)
const {
  tokenBalance,
  totalSupply,
  contractError,
  actionError,
  successMessage,
  isSubmitting,
} = storeToRefs(ugovorStore)
const selectedFilter = ref('all')
const searchQuery = ref('')
const isConnecting = ref(false)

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

const isOnSepolia = computed(() => chainId.value === expectedChainId.value)
const isAdministrator = computed(() => Boolean(account.value && jeAdmin.value))
const isTransactionPending = computed(() =>
  transactionStatus.value === 'potpis' || transactionStatus.value === 'cekanje',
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

async function refreshWallet() {
  await novcanikStore.osvjezi()
  await ugovorStore.osvjeziPodatke()
}

async function connectWallet() {
  walletError.value = ''
  isConnecting.value = true
  try {
    await novcanikStore.spoji()
    await ugovorStore.osvjeziPodatke()
  } finally {
    isConnecting.value = false
  }
}

async function switchToSepolia() {
  await novcanikStore.prebaciNaSepoliju()
  await ugovorStore.osvjeziPodatke()
}

async function createProposal() {
  if (await ugovorStore.createProposal(proposalTitle.value, proposalDescription.value)) {
    proposalTitle.value = ''
    proposalDescription.value = ''
  }
}

async function vote(proposal, option) {
  await ugovorStore.vote(proposal.id, option)
}

async function confirmParticipation() {
  if (await ugovorStore.confirmParticipation(participationAddress.value, initiativeId.value)) {
    participationAddress.value = ''
    initiativeId.value = ''
  }
}

async function grantTokens() {
  if (await novcanikStore.slanjeTransakcije('dodijeliZTN')(
    grantAddress.value,
    grantAmount.value,
    grantReason.value,
  )) {
    grantAddress.value = ''
    grantAmount.value = ''
    grantReason.value = ''
  }
}

async function approveTransfer() {
  if (await ugovorStore.approveTransfer(
    approvalSender.value,
    approvalRecipient.value,
    approvalAmount.value,
  )) {
    approvalSender.value = ''
    approvalRecipient.value = ''
    approvalAmount.value = ''
  }
}

async function transferTokens() {
  if (await ugovorStore.transferTokens(transferRecipient.value, transferAmount.value)) {
    transferRecipient.value = ''
    transferAmount.value = ''
  }
}

async function changeAdministrator() {
  if (await ugovorStore.changeAdministrator(newAdministrator.value)) {
    newAdministrator.value = ''
  }
}

onMounted(() => {
  void refreshWallet()
})

watch([account, chainId], () => {
  void ugovorStore.osvjeziPodatke()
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
            {{ account ? `Adresa: ${account} · ` : '' }}
            {{ account ? `Uloga: ${isOnSepolia ? (isAdministrator ? 'administrator' : 'član') : 'nije dostupna'} · ` : '' }}
            {{ isOnSepolia ? `Sepolia (chainId ${expectedChainId})` : 'Novčanik nije spojen na Sepolia mrežu' }}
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

      <section class="grant-history-section" aria-labelledby="grant-history-title">
        <div class="section-heading">
          <div>
            <div class="eyebrow section-eyebrow">TRANSPARENTNOST</div>
            <h2 id="grant-history-title">Povijest dodatnih dodjela ZTN-a</h2>
            <p>Dodjele su učitane iz događaja pametnog ugovora, najnovije prvo.</p>
          </div>
        </div>
        <div v-if="account && isOnSepolia && povijestDodjela.length" class="history-table-wrapper">
          <table class="history-table">
            <thead>
              <tr>
                <th scope="col">Primatelj</th>
                <th scope="col">Iznos</th>
                <th scope="col">Razlog</th>
                <th scope="col">Blok</th>
                <th scope="col">Transakcija</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(dodjela, index) in povijestDodjela" :key="`${dodjela.hashTransakcije}-${index}`">
                <td>{{ dodjela.clan }}</td>
                <td>{{ dodjela.iznos }} ZTN</td>
                <td>{{ dodjela.razlog }}</td>
                <td>{{ dodjela.brojBloka }}</td>
                <td>
                  <a
                    :href="`https://sepolia.etherscan.io/tx/${dodjela.hashTransakcije}`"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ dodjela.hashTransakcije }}
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else-if="!account" class="history-empty">
          Poveži MetaMask na Sepolia mreži za prikaz povijesti dodjela.
        </p>
        <p v-else-if="!isOnSepolia" class="history-empty">
          Povijest dodjela dostupna je kada je MetaMask spojen na Sepolia mrežu.
        </p>
        <p v-else-if="walletError" class="history-empty transfer-error" role="alert">
          Povijest dodjela nije učitana: {{ walletError }}
        </p>
        <p v-else class="history-empty">Još nema zabilježenih dodatnih dodjela.</p>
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
            <label class="form-field"><span>Iznos (cijeli broj najmanjih jedinica ZTN-a)</span><input v-model="grantAmount" required inputmode="numeric" pattern="[1-9][0-9]*" title="Unesi pozitivan cijeli broj." /></label>
            <label class="form-field"><span>Razlog</span><input v-model="grantReason" required maxlength="200" /></label>
            <button class="primary-button" type="submit" :disabled="isTransactionPending || !isOnSepolia">
              {{ transactionStatus === 'potpis' ? 'Potpiši u MetaMasku' : transactionStatus === 'cekanje' ? 'Čeka se potvrda' : 'Dodijeli tokene' }}
            </button>
            <p v-if="transactionStatus" class="action-feedback" role="status">
              Status: {{ transactionStatus }}
            </p>
            <p
              v-if="transactionMessage"
              class="action-feedback"
              :class="{ 'transfer-error': transactionStatus === 'greska' }"
              :role="transactionStatus === 'greska' ? 'alert' : 'status'"
            >
              {{ transactionMessage }}
            </p>
            <p v-if="transactionHash" class="action-feedback transaction-hash">
              Hash:
              <a
                :href="'https://sepolia.etherscan.io/tx/' + transactionHash"
                target="_blank"
                rel="noopener noreferrer"
              >{{ transactionHash }}</a>
            </p>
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
