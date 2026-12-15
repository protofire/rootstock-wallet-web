import { act, fireEvent, render, screen } from '@/tests/test-utils'
import { extendedSafeInfoBuilder } from '@/tests/builders/safe'
import { faker } from '@faker-js/faker'
import local from '@/services/local-storage/local'
import useIsLegacySafe from '@/hooks/useIsLegacySafe'
import { LEGACY_SAFE_SUPPORT_FORM_LINK } from '@/config/constants.extra'
import LegacySafeWarning from '..'

jest.mock('@/hooks/useIsLegacySafe')

const mockUseIsLegacySafe = useIsLegacySafe as jest.MockedFunction<typeof useIsLegacySafe>

const STORAGE_KEY = 'dismissedLegacySafeWarning'
const CHAIN_ID = '30'

const getSafeKey = (address: string) => `${CHAIN_ID}:${address.toLowerCase()}`

const renderWarning = (address: string, dismissable = false) =>
  render(<LegacySafeWarning dismissable={dismissable} />, {
    initialReduxState: {
      safeInfo: {
        loading: false,
        loaded: true,
        error: undefined,
        data: extendedSafeInfoBuilder()
          .with({ chainId: CHAIN_ID, address: { value: address } })
          .build(),
      },
    },
  })

// useLocalStorage keeps a module-level cache, so sync it with localStorage via a storage event
const presetDismissed = (address: string) => {
  local.setItem<Record<string, boolean>>(STORAGE_KEY, {
    ...local.getItem<Record<string, boolean>>(STORAGE_KEY),
    [getSafeKey(address)]: true,
  })
}

const syncStorage = () => {
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: local.getPrefixedKey(STORAGE_KEY) }))
  })
}

describe('LegacySafeWarning', () => {
  beforeEach(() => {
    mockUseIsLegacySafe.mockReturnValue(true)
  })

  it('renders nothing for a non-legacy Safe', () => {
    mockUseIsLegacySafe.mockReturnValue(false)
    renderWarning(faker.finance.ethereumAddress())

    expect(screen.queryByTestId('legacy-safe-warning')).not.toBeInTheDocument()
  })

  it('renders the title and body', () => {
    renderWarning(faker.finance.ethereumAddress())

    expect(screen.getByText('Transaction history may be incomplete')).toBeInTheDocument()
    expect(screen.getByText(/This Safe was created with a legacy contract version/)).toBeInTheDocument()
  })

  it('links to the support form in a new tab', () => {
    renderWarning(faker.finance.ethereumAddress())

    const link = screen.getByRole('link', { name: /support form/ })
    expect(link).toHaveAttribute('href', LEGACY_SAFE_SUPPORT_FORM_LINK)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
    expect(link.getAttribute('rel')).toContain('noreferrer')
  })

  it('has no close button and ignores the dismissed flag when not dismissable', () => {
    const address = faker.finance.ethereumAddress()
    presetDismissed(address)
    renderWarning(address)
    syncStorage()

    expect(screen.getByTestId('legacy-safe-warning')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('hides the warning and persists the dismissal when closed', () => {
    const address = faker.finance.ethereumAddress()
    renderWarning(address, true)

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByTestId('legacy-safe-warning')).not.toBeInTheDocument()
    expect(local.getItem<Record<string, boolean>>(STORAGE_KEY)).toEqual(
      expect.objectContaining({ [getSafeKey(address)]: true }),
    )
  })

  it('stays hidden when the Safe was dismissed before', () => {
    const address = faker.finance.ethereumAddress()
    presetDismissed(address)
    renderWarning(address, true)
    syncStorage()

    expect(screen.queryByTestId('legacy-safe-warning')).not.toBeInTheDocument()
  })

  it('keeps the Safe dismissed regardless of address casing', () => {
    const address = faker.finance.ethereumAddress().toLowerCase()

    const { unmount } = renderWarning(address, true)
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    unmount()

    renderWarning(`0x${address.slice(2).toUpperCase()}`, true)

    expect(screen.queryByTestId('legacy-safe-warning')).not.toBeInTheDocument()
  })

  it('does not hide the warning for other Safes after dismissing one', () => {
    const dismissedAddress = faker.finance.ethereumAddress()
    const otherAddress = faker.finance.ethereumAddress()

    const { unmount } = renderWarning(dismissedAddress, true)
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    unmount()

    renderWarning(otherAddress, true)

    expect(screen.getByTestId('legacy-safe-warning')).toBeInTheDocument()
  })
})
