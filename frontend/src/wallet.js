import { BrowserProvider } from 'ethers'

export const SEPOLIA_CHAIN_ID = 11155111n

export function getProvider() {
  if (!window.ethereum) {
    throw new Error('MetaMask nije pronađen. Instaliraj MetaMask i pokušaj ponovno.')
  }

  return new BrowserProvider(window.ethereum)
}

export function isMetaMaskAvailable() {
  return Boolean(window.ethereum)
}

export async function getWalletState() {
  const provider = getProvider()
  const [accounts, network] = await Promise.all([
    provider.send('eth_accounts', []),
    provider.getNetwork(),
  ])

  return {
    account: accounts[0] || '',
    chainId: network.chainId,
  }
}

export async function connectWallet() {
  const provider = getProvider()
  const accounts = await provider.send('eth_requestAccounts', [])
  const network = await provider.getNetwork()

  return {
    account: accounts[0] || '',
    chainId: network.chainId,
  }
}

export async function switchToSepolia() {
  if (!window.ethereum) {
    throw new Error('MetaMask nije pronađen. Instaliraj MetaMask i pokušaj ponovno.')
  }

  await window.ethereum.request({
    method: 'wallet_switchEthereumChain',
    params: [{ chainId: '0xaa36a7' }],
  })

  return (await getWalletState()).chainId
}

export async function getSigner() {
  return getProvider().getSigner()
}
