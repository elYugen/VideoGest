import { useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { resizeImageFile } from '../utils/image'

interface Props {
  value?: string
  onChange: (dataUrl: string | undefined) => void
  maxSize: number
  rounded?: boolean
  className?: string
  label?: string
}

export function ImageDropField({ value, onChange, maxSize, rounded, className, label }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return
    setBusy(true)
    try {
      const dataUrl = await resizeImageFile(file, maxSize)
      onChange(dataUrl)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        handleFile(e.dataTransfer.files?.[0])
      }}
      className={`relative cursor-pointer overflow-hidden border-2 border-dashed transition-colors flex items-center justify-center bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 ${
        dragOver ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/10' : 'border-zinc-200 dark:border-zinc-700'
      } ${rounded ? 'rounded-full' : 'rounded-xl'} ${className}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {value ? (
        <>
          <img src={value} alt="" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onChange(undefined)
            }}
            className="absolute top-1.5 right-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-1 text-zinc-400 dark:text-zinc-500 px-2 text-center">
          <ImagePlus className="w-6 h-6" />
          <span className="text-xs">{busy ? 'Traitement…' : label ?? 'Ajouter une image'}</span>
        </div>
      )}
    </div>
  )
}
