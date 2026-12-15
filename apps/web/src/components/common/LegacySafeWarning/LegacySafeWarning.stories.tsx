import type { Meta, StoryObj } from '@storybook/react'
import { withMockProvider } from '@/storybook/preview'
import { LEGACY_SAFES } from '@/config/legacySafes'
import LegacySafeWarning from './index'

const LEGACY_SAFE_ADDRESS = LEGACY_SAFES['30'][0]

const meta = {
  title: 'Components/Common/LegacySafeWarning',
  component: LegacySafeWarning,
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        segments: [['safe', `rsk:${LEGACY_SAFE_ADDRESS}`]],
      },
    },
  },
  decorators: [
    withMockProvider({
      initialState: {
        safeInfo: {
          data: {
            address: { value: LEGACY_SAFE_ADDRESS },
            chainId: '30',
            deployed: true,
          },
          loading: false,
          loaded: true,
        },
      },
    }),
  ],
  tags: ['autodocs'],
} satisfies Meta<typeof LegacySafeWarning>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Dismissable: Story = {
  args: {
    dismissable: true,
  },
}
