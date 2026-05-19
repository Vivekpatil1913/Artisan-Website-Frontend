import { useCallback, useEffect, useMemo, useState } from 'react'
import { UploadCloud } from 'lucide-react'
import { motion } from 'framer-motion'

export function SecureUploadCard({
  title,
  accept = 'image/*',
  helperText,
  fileValue,
  onFileChange,
  maxSizeMB = 5,
  initialPreviewSrc = null,
}) {
  const [preview, setPreview] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const maxBytes = maxSizeMB * 1024 * 1024
  const inputId = useMemo(() => {
    return `upload-${String(title)
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-_]/g, '')}`
  }, [title])

  const canPreview = useMemo(() => accept.startsWith('image/'), [accept])

  useEffect(() => {
    if (initialPreviewSrc) setPreview(initialPreviewSrc)
  }, [initialPreviewSrc])

  const handleFiles = useCallback(
    (file) => {
      if (!file) return
      if (file.size > maxBytes) {
        alert(`File too large. Max ${maxSizeMB}MB.`)
        return
      }

      onFileChange?.(file)

      if (canPreview) {
        const reader = new FileReader()
        reader.onload = () => setPreview(String(reader.result))
        reader.readAsDataURL(file)
      } else {
        setPreview(null)
      }
    },
    [canPreview, maxBytes, maxSizeMB, onFileChange],
  )

  return (
    <motion.div
      whileHover={{ scale: 1.005 }}
      className="rounded-2xl border border-border-gray bg-white p-4 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-navy">{title}</div>
          {helperText ? (
            <div className="mt-1 text-xs text-text-secondary">{helperText}</div>
          ) : null}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-light-gray/60">
          <UploadCloud className="text-gold" size={18} />
        </div>
      </div>

      <div
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
          dragOver ? 'border-gold bg-gold/5' : 'border-border-gray'
        }`}
        role="button"
        tabIndex={0}
        aria-label={`${title} upload`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            const input = document.getElementById(inputId)
            input?.click?.()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          const file = e.dataTransfer.files?.[0]
          handleFiles(file)
        }}
        onClick={() => {
          const input = document.getElementById(inputId)
          input?.click?.()
        }}
      >
        <input
          id={inputId}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files?.[0])}
        />
        {preview ? (
          <img
            src={preview}
            alt={`${title} preview`}
            className="max-h-40 rounded-lg object-contain"
          />
        ) : (
          <div className="text-xs text-text-secondary">
            Drag & drop or click to upload
          </div>
        )}
        {fileValue ? (
          <div className="mt-2 text-xs font-semibold text-text-dark">
            {fileValue.name || 'Selected file'}
          </div>
        ) : null}
      </div>
    </motion.div>
  )
}

