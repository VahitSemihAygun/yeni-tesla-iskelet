import type { ReactNode } from 'react'

interface StatusMessageProps {
  tone?: 'info' | 'error'
  children: ReactNode
}

/** Yükleniyor, hata gibi durum mesajlarını ortalanmış bir kutu içinde gösterir. */
export function StatusMessage({ tone = 'info', children }: StatusMessageProps) {
  return (
    <div className={`status status--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
