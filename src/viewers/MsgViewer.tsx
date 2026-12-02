import MsgReaderImport, { type FieldsData } from '@kenjiuno/msgreader'
import DOMPurify from 'dompurify'
import { useMemo, useState } from 'react'
import type { LoadedDocument } from '../api/types'
import { formatBytes } from '../utils/format'
import type { ViewerProps } from './types'
import { ViewerHost } from './ViewerHost'

// Kütüphane CommonJS; Vite'ta varsayılan dışa aktarım bir kat daha sarılı gelebiliyor.
type MsgReader = MsgReaderImport
const MsgReader =
  (MsgReaderImport as unknown as { default?: typeof MsgReaderImport }).default ?? MsgReaderImport

/**
 * Outlook .msg görüntüleyici: @kenjiuno/msgreader.
 * Başlık bilgileri, gövde (HTML ise DOMPurify ile temizlenip izole iframe'de) ve ekler gösterilir.
 * Eke tıklanınca aynı görüntüleyici altyapısıyla açılır (ek bir .msg ise o da açılır).
 */
export default function MsgViewer({ document }: ViewerProps) {
  const { reader, fields } = useMemo(() => {
    const reader = new MsgReader(document.data)
    return { reader, fields: reader.getFileData() }
  }, [document.data])

  const [openAttachment, setOpenAttachment] = useState<LoadedDocument | null>(null)

  if (fields.error) throw new Error(fields.error)

  const attachments = (fields.attachments ?? []).filter((a) => !a.attachmentHidden)
  const inlineImages = buildInlineImageMap(reader, fields.attachments ?? [])
  const bodyHtml = getBodyHtml(fields, inlineImages)

  /** Seçilen eki msg dosyasından çıkarıp alttaki görüntüleme alanında açar. */
  function openAttachmentAt(attachment: FieldsData, index: number) {
    const { fileName, content } = reader.getAttachment(attachment)
    setOpenAttachment({
      metadata: {
        id: `${document.metadata.id}#ek-${index}`,
        fileName: attachment.innerMsgContent ? `${fileName || 'ileti'}.msg` : fileName,
        mimeType: attachment.innerMsgContent ? 'application/vnd.ms-outlook' : (attachment.attachMimeTag ?? ''),
        size: content.byteLength,
      },
      data: content.slice().buffer,
    })
  }

  return (
    <div className="viewer">
      <div className="viewer__scroll">
        <article className="msg">
          <header className="msg__header">
            <h2>{fields.subject || '(Konu yok)'}</h2>
            <dl>
              <dt>Kimden</dt>
              <dd>{formatPerson(fields.senderName, fields.senderEmail)}</dd>
              {(['to', 'cc'] as const).map((type) => {
                const people = (fields.recipients ?? []).filter((r) => r.recipType === type)
                if (people.length === 0) return null
                return [
                  <dt key={`${type}-dt`}>{type === 'to' ? 'Kime' : 'Bilgi'}</dt>,
                  <dd key={`${type}-dd`}>
                    {people.map((p) => formatPerson(p.name, p.email)).join('; ')}
                  </dd>,
                ]
              })}
              {(fields.messageDeliveryTime || fields.clientSubmitTime) && (
                <>
                  <dt>Tarih</dt>
                  <dd>{formatDate(fields.messageDeliveryTime || fields.clientSubmitTime)}</dd>
                </>
              )}
            </dl>
          </header>

          {attachments.length > 0 && (
            <ul className="msg__attachments">
              {attachments.map((attachment, index) => (
                <li key={index}>
                  <button onClick={() => openAttachmentAt(attachment, index)}>
                    📎 {attachment.fileName || attachment.name || `Ek ${index + 1}`}
                    {attachment.contentLength ? ` (${formatBytes(attachment.contentLength)})` : ''}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {bodyHtml !== null ? (
            <iframe
              className="msg__body"
              title="E-posta içeriği"
              // Betik çalıştırmaya izin yok; bağlantılar yeni sekmede açılır.
              sandbox="allow-popups allow-popups-to-escape-sandbox"
              srcDoc={bodyHtml}
            />
          ) : (
            <pre className="text-content msg__text">{fields.body ?? ''}</pre>
          )}
        </article>

        {openAttachment && (
          <section className="msg__attachment-view">
            <div className="viewer__toolbar">
              <strong>{openAttachment.metadata.fileName}</strong>
              <button onClick={() => setOpenAttachment(null)}>Kapat</button>
            </div>
            <ViewerHost document={openAttachment} />
          </section>
        )}
      </div>
    </div>
  )
}

/** E-postanın HTML gövdesini bulur, gömülü görselleri yerleştirir ve DOMPurify ile temizler. HTML yoksa null döner. */
function getBodyHtml(fields: FieldsData, inlineImages: Map<string, string>): string | null {
  let html = fields.bodyHtml
  if (!html && fields.html) {
    // TODO: internetCodepage alanına göre doğru karakter kodlamasını seç.
    html = new TextDecoder('utf-8').decode(fields.html)
  }
  if (!html) return null

  // Gövdeye gömülü görseller (cid:...) eklerden gelir.
  html = html.replace(/cid:([^"'\s)>]+)/gi, (match, id: string) => inlineImages.get(id) ?? match)

  const clean = DOMPurify.sanitize(html, { WHOLE_DOCUMENT: true, ADD_DATA_URI_TAGS: ['img'] })
  return clean.replace(/<head>/i, '<head><base target="_blank">')
}

/** Gövdeye gömülü görsel eklerini Content-ID → data URL eşlemesine çevirir. */
function buildInlineImageMap(reader: MsgReader, attachments: FieldsData[]) {
  const map = new Map<string, string>()
  for (const attachment of attachments) {
    if (!attachment.pidContentId || !attachment.attachMimeTag?.startsWith('image/')) continue
    const { content } = reader.getAttachment(attachment)
    map.set(attachment.pidContentId, `data:${attachment.attachMimeTag};base64,${toBase64(content)}`)
  }
  return map
}

/** Bayt dizisini base64 metne çevirir; büyük dosyalarda yığın taşmasın diye parça parça işler. */
function toBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}

/** Kişiyi "Ad <e-posta>" biçiminde yazar; biri eksikse olanı gösterir. */
function formatPerson(name?: string, email?: string): string {
  if (name && email && name !== email) return `${name} <${email}>`
  return name || email || '—'
}

/** Tarihi Türkçe biçimde yazar; çözülemezse olduğu gibi bırakır. */
function formatDate(value?: string): string {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('tr-TR')
}
