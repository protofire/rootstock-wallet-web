import { getAddress } from 'ethers'
import { toEip1191ChecksumAddress } from '@safe-global/utils/utils/rsk-utils'
import { LEGACY_SAFES } from '@/config/legacySafes'
import { isLegacySafe } from '../legacySafes'

const LISTED_ADDRESS = LEGACY_SAFES['30'][0]
const UNLISTED_ADDRESS = '0x0000000000000000000000000000000000000001'

describe('isLegacySafe', () => {
  it('contains the expected number of legacy Safes on Rootstock', () => {
    expect(LEGACY_SAFES['30']).toHaveLength(81)
  })

  it('matches a listed address in its original form', () => {
    expect(isLegacySafe('30', LISTED_ADDRESS)).toBe(true)
  })

  it('matches a listed address in lowercase', () => {
    expect(isLegacySafe('30', LISTED_ADDRESS.toLowerCase())).toBe(true)
  })

  it('matches a listed address in EIP-55 checksum form', () => {
    expect(isLegacySafe('30', getAddress(LISTED_ADDRESS.toLowerCase()))).toBe(true)
  })

  it('matches a listed address in EIP-1191 checksum form for Rootstock', () => {
    expect(isLegacySafe('30', toEip1191ChecksumAddress(LISTED_ADDRESS.toLowerCase(), '30'))).toBe(true)
  })

  it('returns false for an unlisted address', () => {
    expect(isLegacySafe('30', UNLISTED_ADDRESS)).toBe(false)
  })

  it('returns false for a listed address on other chains', () => {
    expect(isLegacySafe('1', LISTED_ADDRESS)).toBe(false)
    expect(isLegacySafe('31', LISTED_ADDRESS)).toBe(false)
  })

  it('returns false for missing inputs', () => {
    expect(isLegacySafe(undefined, LISTED_ADDRESS)).toBe(false)
    expect(isLegacySafe('30', undefined)).toBe(false)
    expect(isLegacySafe('', LISTED_ADDRESS)).toBe(false)
    expect(isLegacySafe('30', '')).toBe(false)
    expect(isLegacySafe(undefined, undefined)).toBe(false)
  })
})
