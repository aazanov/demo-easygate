import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { WithAdminTheme } from '@/components/admin/.storybook/adminTheme'
import { TestEmailWidget, type TestEmailWidgetProps } from './TestEmailWidget'

const submitSuccess: NonNullable<TestEmailWidgetProps['submit']> = async () => ({ deliveryId: 42 })

const meta = {
  title: 'Admin/TestEmailWidget',
  component: TestEmailWidget,
  tags: ['autodocs'],
  decorators: [WithAdminTheme],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof TestEmailWidget>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { submit: submitSuccess },
  play: async ({ canvasElement }) => {
    const user = userEvent.setup({ document: canvasElement.ownerDocument })
    const canvas = within(canvasElement)
    await user.type(canvas.getByRole('textbox', { name: 'Получатель' }), 'operator@example.invalid')
    await user.click(canvas.getByRole('button', { name: 'Отправить тестовое письмо' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('ID доставки: 42')
  },
}

export const LimitReached: Story = {
  args: {
    submit: (async () => ({ error: 'EMAIL_TEST_LIMIT' })) as NonNullable<TestEmailWidgetProps['submit']>,
  },
  play: async ({ canvasElement }) => {
    const user = userEvent.setup({ document: canvasElement.ownerDocument })
    const canvas = within(canvasElement)
    await user.type(canvas.getByRole('textbox', { name: 'Получатель' }), 'operator@example.invalid')
    await user.click(canvas.getByRole('button', { name: 'Отправить тестовое письмо' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('Лимит тестовых отправок исчерпан')
  },
}
