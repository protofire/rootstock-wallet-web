import { renderHook } from '@/tests/test-utils'
import { extendedSafeInfoBuilder } from '@/tests/builders/safe'
import * as useChainIdModule from '@/hooks/useChainId'
import * as useSafeAddressFromUrlModule from '@/hooks/useSafeAddressFromUrl'
import { LEGACY_SAFES } from '@/config/legacySafes'
import useIsLegacySafe from '../useIsLegacySafe'

const LISTED_ADDRESS = LEGACY_SAFES['30'][0]
const UNLISTED_ADDRESS = '0x0000000000000000000000000000000000000001'

const renderWithSafe = ({
  chainId,
  address,
  loaded = true,
  urlAddress = address,
}: {
  chainId: string
  address: string
  loaded?: boolean
  urlAddress?: string
}) => {
  jest.spyOn(useSafeAddressFromUrlModule, 'useSafeAddressFromUrl').mockReturnValue(urlAddress)
  return renderHook(() => useIsLegacySafe(), {
    initialReduxState: {
      safeInfo: {
        loading: false,
        loaded,
        error: undefined,
        data: extendedSafeInfoBuilder()
          .with({ chainId, address: { value: address } })
          .build(),
      },
    },
  })
}

describe('useIsLegacySafe', () => {
  beforeEach(() => {
    jest.spyOn(useChainIdModule, 'default').mockReturnValue('30')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('returns true for a listed Safe on Rootstock', () => {
    const { result } = renderWithSafe({ chainId: '30', address: LISTED_ADDRESS })
    expect(result.current).toBe(true)
  })

  it('returns false when the Safe is not loaded', () => {
    const { result } = renderWithSafe({ chainId: '30', address: LISTED_ADDRESS, loaded: false })
    expect(result.current).toBe(false)
  })

  it('returns false when the current chain does not match the Safe chain', () => {
    jest.spyOn(useChainIdModule, 'default').mockReturnValue('31')
    const { result } = renderWithSafe({ chainId: '30', address: LISTED_ADDRESS })
    expect(result.current).toBe(false)
  })

  it('returns false when the stored Safe is not the Safe in the URL', () => {
    const { result } = renderWithSafe({ chainId: '30', address: LISTED_ADDRESS, urlAddress: UNLISTED_ADDRESS })
    expect(result.current).toBe(false)
  })

  it('matches the URL address case-insensitively', () => {
    const { result } = renderWithSafe({
      chainId: '30',
      address: LISTED_ADDRESS,
      urlAddress: LISTED_ADDRESS.toLowerCase(),
    })
    expect(result.current).toBe(true)
  })

  it('returns false for an unlisted Safe', () => {
    const { result } = renderWithSafe({ chainId: '30', address: UNLISTED_ADDRESS })
    expect(result.current).toBe(false)
  })

  it('returns false for a listed address on another chain', () => {
    jest.spyOn(useChainIdModule, 'default').mockReturnValue('31')
    const { result } = renderWithSafe({ chainId: '31', address: LISTED_ADDRESS })
    expect(result.current).toBe(false)
  })
})
