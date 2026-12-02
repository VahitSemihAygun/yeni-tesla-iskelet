/**
 * Backend'in döndürdüğü belge bilgisi.
 * Sözleşmenin tamamı: docs/api-contract.md
 */
export interface DocumentMetadata {
  id: string
  fileName: string
  /** Örn. "application/pdf", "image/tiff". Boş gelirse dosya uzantısına bakılır. */
  mimeType: string
  /** Bayt cinsinden boyut */
  size: number
}

/** Görüntüleyicilere verilen, içeriği yüklenmiş belge */
export interface LoadedDocument {
  metadata: DocumentMetadata
  data: ArrayBuffer
}

/** Backend'den başarısız cevap geldiğinde fırlatılan hata; HTTP durum kodunu da taşır. */
export class ApiError extends Error {
  readonly status: number

  /** Durum kodu ve mesajla yeni bir API hatası oluşturur. */
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}
