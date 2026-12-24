import { decodeFunctionResult, encodeFunctionData, toHex } from 'viem'
import type { Config } from 'wagmi'
import { readContract } from 'wagmi/actions'

import { mainnet } from 'viem/chains'
import { namehash, normalize, packetToBytes } from 'viem/ens'

const UNIVERSAL_RESOLVER_ABI = [
  {
    inputs: [
      {
        name: 'name',
        type: 'bytes',
      },
      {
        name: 'data',
        type: 'bytes',
      },
      {
        name: 'gateways',
        type: 'string[]',
      },
    ],
    name: 'resolveWithGateways',
    outputs: [
      {
        name: 'result',
        type: 'bytes',
      },
      {
        name: 'resolver',
        type: 'address',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const
const UNIVERSAL_RESOLVER_ADDRESS = mainnet.contracts.ensUniversalResolver.address

// ENSIP-21 special-purpose URL: viem sends the CCIP-Read requests itself instead of using a batch gateway service.
const LOCAL_BATCH_GATEWAY_URL = 'x-batch-gateway:true'

const RESOLVER_ABI = [
  {
    constant: true,
    inputs: [
      {
        internalType: 'bytes32',
        name: 'node',
        type: 'bytes32',
      },
    ],
    name: 'contenthash',
    outputs: [
      {
        internalType: 'bytes',
        name: '',
        type: 'bytes',
      },
    ],
    payable: false,
    stateMutability: 'view',
    type: 'function',
  },
] as const

/**
 * Fetches the ENS contenthash record of a name on mainnet, through the ENS Universal Resolver
 * @param ensName to resolve
 * @param config wagmi config to use to fetch the data
 */
export async function resolveENSContentHash(ensName: string, config: Config): Promise<string> {
  const name = normalize(ensName)
  const [result] = await readContract(config, {
    abi: UNIVERSAL_RESOLVER_ABI,
    address: UNIVERSAL_RESOLVER_ADDRESS,
    functionName: 'resolveWithGateways',
    args: [
      toHex(packetToBytes(name)),
      encodeFunctionData({ abi: RESOLVER_ABI, functionName: 'contenthash', args: [namehash(name)] }),
      [LOCAL_BATCH_GATEWAY_URL],
    ],
  })

  return decodeFunctionResult({ abi: RESOLVER_ABI, functionName: 'contenthash', data: result })
}
