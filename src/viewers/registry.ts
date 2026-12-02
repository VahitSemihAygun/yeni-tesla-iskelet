import { lazy } from 'react'
import type { DocumentMetadata } from '../api/types'
import { fileExtension } from '../utils/format'
import type { ViewerDefinition } from './types'

/**
 * Dosya türü → görüntüleyici eşlemesi.
 *
 * Yeni bir format eklemek için: bileşeni bu klasöre yazın ve listeye bir kayıt ekleyin.
 * Bileşenler `lazy` ile yüklenir; örn. pdf.js sadece PDF açıldığında indirilir.
 */
export const viewers: ViewerDefinition[] = [
  {
    name: 'PDF',
    mimeTypes: ['application/pdf'],
    extensions: ['pdf'],
    component: lazy(() => import('./PdfViewer')),
  },
  {
    name: 'Word (DOCX)',
    mimeTypes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    extensions: ['docx'],
    component: lazy(() => import('./DocxViewer')),
  },
  {
    // Tarayıcılar TIFF'i kendisi gösteremez; bu yüzden ImageViewer'dan ayrı.
    name: 'TIFF',
    mimeTypes: ['image/tiff', 'image/tif'],
    extensions: ['tif', 'tiff'],
    component: lazy(() => import('./TiffViewer')),
  },
  {
    name: 'Görsel',
    mimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/svg+xml'],
    extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'],
    component: lazy(() => import('./ImageViewer')),
  },
  {
    name: 'Outlook e-postası (MSG)',
    mimeTypes: ['application/vnd.ms-outlook', 'application/x-msg'],
    extensions: ['msg'],
    component: lazy(() => import('./MsgViewer')),
  },
  {
    name: 'Metin',
    mimeTypes: ['text/plain', 'text/csv', 'application/json', 'application/xml', 'text/xml'],
    extensions: ['txt', 'csv', 'log', 'json', 'xml', 'md'],
    component: lazy(() => import('./TextViewer')),
  },
]

export const unsupportedViewer = lazy(() => import('./UnsupportedViewer'))

const GENERIC_MIME_TYPES = new Set(['', 'application/octet-stream', 'binary/octet-stream'])

/**
 * Belge için uygun görüntüleyiciyi seçer: önce MIME türüne, o belirsizse uzantıya bakar.
 * Hiçbiri uymazsa undefined döner (o zaman UnsupportedViewer kullanılır).
 */
export function resolveViewer(metadata: Pick<DocumentMetadata, 'fileName' | 'mimeType'>) {
  const mimeType = metadata.mimeType.split(';')[0].trim().toLowerCase()

  if (!GENERIC_MIME_TYPES.has(mimeType)) {
    const byMime = viewers.find((viewer) => viewer.mimeTypes.includes(mimeType))
    if (byMime) return byMime
  }

  const extension = fileExtension(metadata.fileName)
  return viewers.find((viewer) => viewer.extensions.includes(extension))
}
