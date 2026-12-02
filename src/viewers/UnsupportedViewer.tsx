import { DownloadButton } from '../components/DownloadButton'
import { StatusMessage } from '../components/StatusMessage'
import type { ViewerProps } from './types'

/** Desteklenmeyen dosyalar için "önizleme yok" mesajı ve indirme düğmesi gösterir. */
export default function UnsupportedViewer({ document }: ViewerProps) {
  const { fileName, mimeType } = document.metadata
  return (
    <StatusMessage>
      <strong>{fileName}</strong> için önizleme yok
      {mimeType ? ` (${mimeType})` : ''}.
      <br />
      <br />
      <DownloadButton document={document} />
    </StatusMessage>
  )
}
