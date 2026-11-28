import { useCallback, useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import { Camera, CameraOff, Upload } from 'lucide-react'

export function QrScannerBox({
  onDecoded,
  hint = 'Point your camera at a Solana Pay or SkulPlug Relay QR code',
}: {
  onDecoded: (payload: string) => void
  hint?: string
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)

  const [scanning, setScanning] = useState(false)
  const [scanError, setScanError] = useState('')

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setScanning(false)
  }, [])

  useEffect(() => stopCamera, [stopCamera])

  const startCamera = async () => {
    setScanError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      setScanning(true)
      const video = videoRef.current
      if (!video) return
      video.srcObject = stream
      await video.play()

      const tick = () => {
        if (!videoRef.current || !canvasRef.current) return
        const v = videoRef.current
        if (v.readyState === v.HAVE_ENOUGH_DATA) {
          const canvas = canvasRef.current
          canvas.width = v.videoWidth
          canvas.height = v.videoHeight
          const ctx = canvas.getContext('2d')
          if (ctx) {
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height)
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
            const code = jsQR(imageData.data, imageData.width, imageData.height)
            if (code?.data) {
              stopCamera()
              onDecoded(code.data)
              return
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    } catch (err) {
      setScanError(
        err instanceof Error ? err.message : 'Camera access denied. Upload a QR image or paste the payload below.',
      )
      stopCamera()
    }
  }

  const handleImageUpload = (file: File | undefined) => {
    if (!file) return
    setScanError('')
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.drawImage(img, 0, 0)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const code = jsQR(imageData.data, imageData.width, imageData.height)
        if (code?.data) {
          onDecoded(code.data)
        } else {
          setScanError('Could not detect a valid QR code in that image.')
        }
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-[#07142e] text-white">
        {scanning ? (
          <div className="relative aspect-[4/3] w-full">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="size-44 rounded-2xl border-2 border-plug-500 shadow-[0_0_0_9999px_rgb(7_20_46/0.45)]" />
            </div>
            <button
              type="button"
              onClick={stopCamera}
              className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink"
            >
              <CameraOff size={13} /> Stop Camera
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 px-4 py-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-plug-on-dark">
              <Camera size={22} />
            </div>
            <p className="max-w-xs text-xs text-white/75">{hint}</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => void startCamera()}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white hover:bg-plug-700"
              >
                <Camera size={14} /> Open Camera
              </button>
              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20">
                <Upload size={14} /> Upload QR Image
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {scanError && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {scanError}
        </p>
      )}
    </div>
  )
}
