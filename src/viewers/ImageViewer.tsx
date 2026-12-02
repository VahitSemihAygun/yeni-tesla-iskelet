import { useEffect, useState } from 'react'
import { ZoomableSurface } from '../components/ZoomableSurface'
import type { ViewerProps } from './types'

/** JPG, PNG, WebP, GIF gibi tarayıcının kendisinin açabildiği görseller */
export default function ImageViewer({ document }: ViewerProps) {
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    const blob = new Blob([document.data], { type: document.metadata.mimeType })
    const objectUrl = URL.createObjectURL(blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [document])

  return (
    <div className="viewer">
      <ZoomableSurface>
        {url && <img src={url} alt={document.metadata.fileName} className="image-content" />}
      </ZoomableSurface>
    </div>
  )
}
