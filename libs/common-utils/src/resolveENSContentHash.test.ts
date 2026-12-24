import { encodeAbiParameters } from 'viem'
import type { Config } from 'wagmi'
import { readContract } from 'wagmi/actions'

import { resolveENSContentHash } from './resolveENSContentHash'

jest.mock('wagmi/actions', () => ({
  readContract: jest.fn(),
}))

const mockedReadContract = jest.mocked(readContract)

const CONFIG = {} as Config
const CONTENT_HASH = '0xe30101701220aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899'
const RESOLVER = '0x1111111111111111111111111111111111111111'

describe('resolveENSContentHash', () => {
  it('reads the contenthash through the ENS Universal Resolver', async () => {
    mockedReadContract.mockResolvedValue([encodeAbiParameters([{ type: 'bytes' }], [CONTENT_HASH]), RESOLVER])

    expect(await resolveENSContentHash('Test.eth', CONFIG)).toBe(CONTENT_HASH)

    expect(mockedReadContract).toHaveBeenCalledTimes(1)
    expect(mockedReadContract).toHaveBeenCalledWith(
      CONFIG,
      expect.objectContaining({
        address: '0xeeeeeeee14d718c2b47d9923deab1335e144eeee',
        functionName: 'resolveWithGateways',
        args: [
          '0x04746573740365746800',
          // contenthash(bytes32) selector + namehash('test.eth')
          '0xbc1c58d1eb4f647bea6caa36333c816d7b46fdcb05f9466ecacc140ea8c66faf15b3d9f1',
          ['x-batch-gateway:true'],
        ],
      }),
    )
  })
})
