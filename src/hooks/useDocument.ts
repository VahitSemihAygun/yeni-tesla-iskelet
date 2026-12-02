import { useEffect, useState } from 'react'
import { getDocumentContent, getDocumentMetadata } from '../api/documents'
import { ApiError, type LoadedDocument } from '../api/types'

export type DocumentState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; document: LoadedDocument }

/** documentId'ye göre belgenin bilgisini ve içeriğini backend'den yükler. */
export function useDocument(documentId: string | undefined): DocumentState {
  const [state, setState] = useState<DocumentState>({ status: 'loading' })

  useEffect(() => {
    if (!documentId) {
      setState({ status: 'error', message: 'Adreste belge kimliği yok.' })
      return
    }

    const controller = new AbortController()
    setState({ status: 'loading' })

    Promise.all([
      getDocumentMetadata(documentId, controller.signal),
      getDocumentContent(documentId, controller.signal),
    ])
      .then(([metadata, data]) => setState({ status: 'ready', document: { metadata, data } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', message: toUserMessage(error) })
      })

    return () => controller.abort()
  }, [documentId])

  return state
}

/** Teknik hatayı kullanıcının anlayacağı Türkçe bir mesaja çevirir. */
function toUserMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) return `Belge bulunamadı. ${error.message}`
    if (error.status === 401 || error.status === 403) return 'Bu belgeyi görüntüleme yetkiniz yok.'
    return `Belge yüklenemedi (${error.status}): ${error.message}`
  }
  return 'Belge yüklenemedi. Ağ bağlantısını kontrol edin.'
}
