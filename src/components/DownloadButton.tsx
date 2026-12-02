import { useEffect, useState } from 'react'
import type { LoadedDocument } from '../api/types'

/** Zaten yüklenmiş içeriği tekrar indirmeden kullanıcıya dosya olarak verir. */
export function DownloadButton({ document }: { document: LoadedDocument }) {
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    const blob = new Blob([document.data], {
      type: document.metadata.mimeType || 'application/octet-stream',
    })
    const objectUrl = URL.createObjectURL(blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [document])

  return (
    <a className="button" href={url} download={document.metadata.fileName}>
      İndir
    </a>
  )
}
