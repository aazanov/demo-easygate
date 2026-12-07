'use client'

import { Button, TextInput } from '@payloadcms/ui'
import { useRef, useState, type ChangeEvent } from 'react'
import styles from './TestEmailWidget.module.scss'

export type TestEmailSubmitResult = { deliveryId: number } | { error: string }

export interface TestEmailWidgetProps {
  /** Injected for stories and tests. Defaults to the CMS endpoint. */
  submit?: (input: { eventKey: string; recipient: string }) => Promise<TestEmailSubmitResult>
}

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'success'; deliveryId: number }
  | { kind: 'error'; message: string }

const ERROR_MESSAGES: Record<string, string> = {
  EMAIL_TEST_FORBIDDEN: 'Отправка доступна только администраторам.',
  EMAIL_TEST_INVALID_REQUEST: 'Некорректный запрос. Проверьте адрес и попробуйте снова.',
  EMAIL_TEST_LIMIT: 'Лимит тестовых отправок исчерпан. Попробуйте позже.',
  EMAIL_TEST_DUPLICATE: 'Такой запрос уже поставлен в очередь.',
  INVALID_RECIPIENT: 'Укажите корректный адрес получателя.',
}

async function postTestEmail(input: { eventKey: string; recipient: string }): Promise<TestEmailSubmitResult> {
  try {
    const response = await fetch('/__redacted_cms_endpoint__', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const data: unknown = await response.json()
    const code =
      typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'string'
        ? data.error
        : 'EMAIL_TEST_FAILED'
    if (!response.ok) return { error: code }
    if (
      typeof data !== 'object' ||
      data === null ||
      !('deliveryId' in data) ||
      typeof data.deliveryId !== 'number' ||
      !Number.isSafeInteger(data.deliveryId)
    ) {
      return { error: 'EMAIL_TEST_FAILED' }
    }
    return { deliveryId: data.deliveryId }
  } catch {
    return { error: 'EMAIL_TEST_NETWORK' }
  }
}

/** Administrator-only dashboard check. The fixed template is chosen on the server. */
export function TestEmailWidget({ submit }: TestEmailWidgetProps) {
  const [recipient, setRecipient] = useState('')
  const [eventKey, setEventKey] = useState(() => crypto.randomUUID())
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const inFlight = useRef(false)

  const changeRecipient = (event: ChangeEvent<HTMLInputElement>) => {
    setRecipient(event.target.value)
    setEventKey(crypto.randomUUID())
    setStatus({ kind: 'idle' })
  }

  const send = async () => {
    if (inFlight.current || recipient.trim().length === 0) return
    inFlight.current = true
    setStatus({ kind: 'sending' })
    try {
      const result = await (submit ?? postTestEmail)({ eventKey, recipient })
      if ('deliveryId' in result) {
        setStatus({ kind: 'success', deliveryId: result.deliveryId })
        setRecipient('')
        setEventKey(crypto.randomUUID())
      } else {
        setStatus({
          kind: 'error',
          message: ERROR_MESSAGES[result.error] ?? 'Не удалось поставить письмо в очередь.',
        })
      }
    } finally {
      inFlight.current = false
    }
  }

  return (
    <section className={styles.group}>
      <div className={styles.widget} aria-labelledby="test-email-widget-title">
        <h2 id="test-email-widget-title" className={styles.title}>Проверка очереди писем</h2>
        <p className={styles.description}>
          Отправляет заранее подготовленное тестовое письмо одному получателю. Текст письма задан на сервере.
        </p>
        <div className={styles.form}>
          <TextInput
            path="testEmailRecipient"
            label="Получатель"
            value={recipient}
            onChange={changeRecipient}
            placeholder="name@example.invalid"
          />
          <Button
            type="button"
            buttonStyle="primary"
            margin={false}
            size="large"
            disabled={status.kind === 'sending' || recipient.trim().length === 0}
            onClick={() => void send()}
          >
            {status.kind === 'sending' ? 'Отправка…' : 'Отправить тестовое письмо'}
          </Button>
        </div>
        <p className={styles.status} role="status" aria-live="polite">
          {status.kind === 'success' && `Письмо в очереди. ID доставки: ${status.deliveryId}`}
          {status.kind === 'error' && status.message}
        </p>
      </div>
    </section>
  )
}
