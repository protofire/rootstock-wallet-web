import { useCallback, type ReactElement } from 'react'
import { Alert, AlertTitle } from '@mui/material'
import ExternalLink from '@/components/common/ExternalLink'
import useIsLegacySafe from '@/hooks/useIsLegacySafe'
import useSafeInfo from '@/hooks/useSafeInfo'
import useLocalStorage from '@/services/local-storage/useLocalStorage'
import local from '@/services/local-storage/local'
import { LEGACY_SAFE_SUPPORT_FORM_LINK } from '@/config/constants.extra'

const DISMISSED_STORAGE_KEY = 'dismissedLegacySafeWarning'

const LegacySafeWarning = ({ dismissable = false }: { dismissable?: boolean }): ReactElement | null => {
  const isLegacySafe = useIsLegacySafe()
  const { safe } = useSafeInfo()
  const [dismissed, setDismissed] = useLocalStorage<Record<string, boolean>>(DISMISSED_STORAGE_KEY)

  const safeKey = `${safe.chainId}:${safe.address.value.toLowerCase()}`

  const handleDismiss = useCallback(() => {
    setDismissed((prev) => ({ ...prev, [safeKey]: true }))
  }, [setDismissed, safeKey])

  if (!isLegacySafe) return null
  if (dismissable && (dismissed ?? local.getItem<Record<string, boolean>>(DISMISSED_STORAGE_KEY))?.[safeKey]) {
    return null
  }

  return (
    <Alert
      severity="warning"
      onClose={dismissable ? handleDismiss : undefined}
      data-testid="legacy-safe-warning"
      sx={{ mb: 3 }}
    >
      <AlertTitle>Transaction history may be incomplete</AlertTitle>
      This Safe was created with a legacy contract version. Part of its transaction history may not be displayed. If you
      need help, contact us via the <ExternalLink href={LEGACY_SAFE_SUPPORT_FORM_LINK}>support form</ExternalLink>.
    </Alert>
  )
}

export default LegacySafeWarning
