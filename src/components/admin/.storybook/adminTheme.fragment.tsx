import type { Decorator } from '@storybook/nextjs-vite'
import { useInsertionEffect } from 'react'
import payloadCss from '@payloadcms/next/css?inline'
import adminCss from '@/styles/payloadAdmin.scss?inline'

/**
 * Load the CMS theme only for admin stories. Public stories render without the
 * Payload stylesheet or the project's admin button overrides.
 */
export const WithAdminTheme: Decorator = (Story) => {
  useInsertionEffect(() => {
    const style = document.createElement('style')
    // Omitted: project-specific data attribute.
    style.textContent = payloadCss + adminCss
    document.head.append(style)
    return () => style.remove()
  }, [])

  return <div data-theme="light"><Story /></div>
}
