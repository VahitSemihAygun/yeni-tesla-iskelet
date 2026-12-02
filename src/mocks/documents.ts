/**
 * SAHTE BACKEND VERİSİ — sadece geliştirme içindir.
 *
 * documentId → public/mock-files/ altındaki örnek dosya eşlemesi.
 * Yeni örnek eklemek için dosyayı public/mock-files/ içine koyup buraya bir satır ekleyin.
 */
export interface MockDocument {
  fileName: string
  mimeType: string
}

export const mockDocuments: Record<string, MockDocument> = {
  '1001': { fileName: 'ornek.pdf', mimeType: 'application/pdf' },
  '1002': {
    fileName: 'ornek.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  '1003': { fileName: 'ornek.jpg', mimeType: 'image/jpeg' },
  '1004': { fileName: 'ornek.png', mimeType: 'image/png' },
  '1005': { fileName: 'ornek.tiff', mimeType: 'image/tiff' },
  '1006': { fileName: 'ornek.msg', mimeType: 'application/vnd.ms-outlook' },
  '1007': { fileName: 'ornek.txt', mimeType: 'text/plain' },
}
