import { ApiError, type DocumentMetadata } from './types'

/**
 * Backend'e giden TEK kapı. Uygulamanın geri kalanı fetch'i doğrudan çağırmaz.
 *
 * Gerçek backend geldiğinde:
 *  - VITE_API_BASE_URL backend adresine ayarlanır,
 *  - VITE_USE_MOCKS=false yapılır,
 *  - kimlik doğrulama gerekirse sadece `request` fonksiyonuna eklenir.
 */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '')

/** Backend'e istek atar; cevap başarısızsa ApiError fırlatır. Tüm istekler buradan geçer. */
async function request(path: string, signal?: AbortSignal): Promise<Response> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    signal,
    // Kimlik doğrulama gerektiğinde buraya eklenecek, örn:
    // headers: { Authorization: `Bearer ${token}` },
    // credentials: 'include',
  })

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response))
  }
  return response
}

/** Hata cevabındaki `message` alanını okur; yoksa HTTP durum metnini döner. */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string }
    if (body.message) return body.message
  } catch {
    // Gövde JSON değil; durum metnine düş.
  }
  return response.statusText || `HTTP ${response.status}`
}

/** Belge içeriğinin doğrudan adresini üretir (ör. yeni sekmede açmak için). */
export function documentContentUrl(documentId: string): string {
  return `${API_BASE_URL}/documents/${encodeURIComponent(documentId)}/content`
}

/** Belgenin adını, türünü ve boyutunu getirir: GET /documents/{id} */
export async function getDocumentMetadata(
  documentId: string,
  signal?: AbortSignal,
): Promise<DocumentMetadata> {
  const response = await request(`/documents/${encodeURIComponent(documentId)}`, signal)
  return (await response.json()) as DocumentMetadata
}

/** Belgenin kendisini ham veri olarak getirir: GET /documents/{id}/content */
export async function getDocumentContent(
  documentId: string,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const response = await request(`/documents/${encodeURIComponent(documentId)}/content`, signal)
  return response.arrayBuffer()
}
