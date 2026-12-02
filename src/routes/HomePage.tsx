import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { mockDocuments } from '../mocks/documents'

/**
 * Gerçek kullanımda kullanıcılar doğrudan /documents/:documentId bağlantısıyla gelir.
 * Bu sayfa geliştirme sırasında bir kimlik girip denemek içindir.
 */
export function HomePage() {
  const navigate = useNavigate()
  const [documentId, setDocumentId] = useState('')

  /** Girilen kimlikle belge sayfasına yönlendirir. */
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const id = documentId.trim()
    if (id) navigate(`/documents/${encodeURIComponent(id)}`)
  }

  return (
    <div className="home">
      <h1>Belge Görüntüleyici</h1>
      <p>
        Belgeler <code>/documents/&lt;documentId&gt;</code> adresiyle açılır.
      </p>
      <form onSubmit={handleSubmit} className="home__form">
        <input
          value={documentId}
          onChange={(event) => setDocumentId(event.target.value)}
          placeholder="documentId, örn. 1001"
          aria-label="Belge kimliği"
        />
        <button type="submit">Aç</button>
      </form>
      {import.meta.env.VITE_USE_MOCKS === 'true' && (
        <>
          <p className="home__hint">Sahte backend açık. Örnek bağlantılar:</p>
          <ul className="home__samples">
            {Object.entries(mockDocuments).map(([id, doc]) => (
              <li key={id}>
                <Link to={`/documents/${id}`}>/documents/{id}</Link> — {doc.fileName}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
