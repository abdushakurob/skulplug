import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export function QrCodeImage({
  value,
  size = 200,
  alt = 'Solana QR code',
  className = '',
}: {
  value: string
  size?: number
  alt?: string
  className?: string
}) {
  const [generated, setGenerated] = useState<{ value: string; url: string }>({
    value: '',
    url: '',
  })

  useEffect(() => {
    let active = true
    if (!value) return
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#071b4a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setGenerated({ value, url })
      })
      .catch(() => {
        if (active) setGenerated({ value, url: '' })
      })
    return () => {
      active = false
    }
  }, [value, size])

  const dataUrl = value && generated.value === value ? generated.url : ''

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded-xl border border-border bg-surface text-xs text-muted ${className}`}
      >
        Generating QR…
      </div>
    )
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={alt}
      className={`rounded-xl border border-border bg-white p-1.5 shadow-2xs ${className}`}
    />
  )
}
