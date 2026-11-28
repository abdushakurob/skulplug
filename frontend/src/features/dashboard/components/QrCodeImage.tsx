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
  const [dataUrl, setDataUrl] = useState('')

  useEffect(() => {
    let active = true
    if (!value) {
      setDataUrl('')
      return
    }
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#071b4a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setDataUrl(url)
      })
      .catch(() => {
        if (active) setDataUrl('')
      })
    return () => {
      active = false
    }
  }, [value, size])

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
