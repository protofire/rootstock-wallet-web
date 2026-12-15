import useSafeInfo from '@/hooks/useSafeInfo'
import useChainId from '@/hooks/useChainId'
import { useSafeAddressFromUrl } from '@/hooks/useSafeAddressFromUrl'
import { sameAddress } from '@safe-global/utils/utils/addresses'
import { isLegacySafe } from '@/utils/legacySafes'

const useIsLegacySafe = (): boolean => {
  const { safe, safeLoaded } = useSafeInfo()
  const chainId = useChainId()
  const urlSafeAddress = useSafeAddressFromUrl()

  return (
    safeLoaded &&
    safe.chainId === chainId &&
    sameAddress(safe.address.value, urlSafeAddress) &&
    isLegacySafe(safe.chainId, safe.address.value)
  )
}

export default useIsLegacySafe
