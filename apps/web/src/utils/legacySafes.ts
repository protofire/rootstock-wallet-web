import { LEGACY_SAFES } from '@/config/legacySafes'
import { sameAddress } from '@safe-global/utils/utils/addresses'

export const isLegacySafe = (chainId: string | undefined, address: string | undefined): boolean => {
  if (!chainId || !address) return false
  return (LEGACY_SAFES[chainId] ?? []).some((legacyAddress) => sameAddress(legacyAddress, address))
}
