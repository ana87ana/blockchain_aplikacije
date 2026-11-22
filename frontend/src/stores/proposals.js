import { defineStore } from 'pinia'

export const useProposalStore = defineStore('proposals', {
  state: () => ({
    proposals: [],
  }),
  getters: {
    activeCount: (state) =>
      state.proposals.filter((proposal) => proposal.status === 'active').length,
    totalVotes: (state) =>
      state.proposals.reduce(
        (total, proposal) => total + proposal.votesFor + proposal.votesAgainst,
        0,
      ),
  },
  actions: {
    async load(contract, account = '', currentTimestamp = Math.floor(Date.now() / 1000)) {
      const count = Number(await contract.brojPrijedloga())
      const now = currentTimestamp
      const proposals = await Promise.all(
        Array.from({ length: count }, async (_, index) => {
          const id = BigInt(index + 1)
          const [data, hasVoted] = await Promise.all([
            contract.dohvatiPrijedlog(id),
            account ? contract.jeGlasao(id, account) : false,
          ])
          const votesFor = Number(data.glasoviZa)
          const votesAgainst = Number(data.glasoviProtiv)
          const endsAt = Number(data.zavrsetakGlasanja)
          const isActive = now < endsAt

          return {
            id: id.toString(),
            title: data.naslov,
            description: data.opis,
            author: data.predlagatelj,
            startedAt: Number(data.pocetakGlasanja),
            endsAt,
            status: isActive ? 'active' : 'ended',
            votesFor,
            votesAgainst,
            daysLeft: Math.ceil(Math.max(0, endsAt - now) / 86400),
            accepted: !isActive && votesFor > votesAgainst,
            hasVoted,
          }
        }),
      )

      this.proposals = proposals.reverse()
    },
  },
})
