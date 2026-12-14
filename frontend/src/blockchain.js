import { BrowserProvider, Contract } from 'ethers'
import deploymentJson from './ugovori/ZTN.json'

let provider

export const DEPLOYMENT_ADDRESS = deploymentJson.adresa
export const EXPECTED_CHAIN_ID = BigInt(deploymentJson.chainId)
export const DEPLOYMENT_BLOCK = BigInt(deploymentJson.blokObjave)
export const DEPLOYMENT_ABI = deploymentJson.abi

export function isMetaMaskAvailable() {
  return typeof window !== 'undefined' && Boolean(window.ethereum)
}

export function resetProvider() {
  provider = undefined
}

export function getProvider() {
  if (!isMetaMaskAvailable()) {
    throw new Error('MetaMask nije instaliran. Instaliraj MetaMask i pokušaj ponovno.')
  }

  if (!provider) {
    provider = new BrowserProvider(window.ethereum)
  }

  return provider
}

export function getReadOnlyContract() {
  return new Contract(DEPLOYMENT_ADDRESS, DEPLOYMENT_ABI, getProvider())
}

export async function tokenZaPisanje() {
  const signer = await getProvider().getSigner()
  return new Contract(DEPLOYMENT_ADDRESS, DEPLOYMENT_ABI, signer)
}
