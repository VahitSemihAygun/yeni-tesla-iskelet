import { http, HttpResponse } from 'msw'
import { mockDocuments } from './documents'

/**
 * docs/api-contract.md'deki uçların sahte karşılıkları.
 * Gerçek backend bu davranışı birebir sağlamalı.
 */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '')

/** public/mock-files/ klasöründen örnek dosyayı okur; dosya yoksa null döner. */
async function loadMockFile(fileName: string): Promise<ArrayBuffer | null> {
  const response = await fetch(`/mock-files/${encodeURIComponent(fileName)}`)
  // Vite, bulunamayan dosyalar için index.html döndürebilir; onu da "yok" say.
  const isHtmlFallback = response.headers.get('content-type')?.includes('text/html')
  if (!response.ok || (isHtmlFallback && !fileName.endsWith('.html'))) return null
  return response.arrayBuffer()
}

/** Sözleşmeye uygun biçimde 404 cevabı üretir. */
function notFound(message: string) {
  return HttpResponse.json({ message }, { status: 404 })
}

export const handlers = [
  // Belge bilgisi: tablodaki kaydı ve dosyanın gerçek boyutunu JSON olarak döner.
  http.get(`${API_BASE_URL}/documents/:documentId`, async ({ params }) => {
    const documentId = String(params.documentId)
    const doc = mockDocuments[documentId]
    if (!doc) return notFound(`"${documentId}" kimlikli belge bulunamadı.`)

    const file = await loadMockFile(doc.fileName)
    if (!file) return notFound(`Örnek dosya eksik: public/mock-files/${doc.fileName}`)

    return HttpResponse.json({
      id: documentId,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      size: file.byteLength,
    })
  }),

  // Belge içeriği: dosyanın kendisini doğru Content-Type başlığıyla döner.
  http.get(`${API_BASE_URL}/documents/:documentId/content`, async ({ params }) => {
    const documentId = String(params.documentId)
    const doc = mockDocuments[documentId]
    if (!doc) return notFound(`"${documentId}" kimlikli belge bulunamadı.`)

    const file = await loadMockFile(doc.fileName)
    if (!file) return notFound(`Örnek dosya eksik: public/mock-files/${doc.fileName}`)

    return HttpResponse.arrayBuffer(file, {
      headers: {
        'Content-Type': doc.mimeType,
        'Content-Disposition': `inline; filename="${doc.fileName}"`,
      },
    })
  }),
]
