import { Link, useParams } from 'react-router'
import { DownloadButton } from '../components/DownloadButton'
import { StatusMessage } from '../components/StatusMessage'
import { useDocument } from '../hooks/useDocument'
import { formatBytes } from '../utils/format'
import { ViewerHost } from '../viewers/ViewerHost'

/** /documents/:documentId — tek sayfalık görüntüleyici */
export function DocumentPage() {
  const { documentId } = useParams()
  const state = useDocument(documentId)

  return (
    <div className="page">
      <header className="toolbar">
        <Link to="/" className="toolbar__home">
          Belge Görüntüleyici
        </Link>
        {state.status === 'ready' && (
          <>
            <span className="toolbar__title" title={state.document.metadata.fileName}>
              {state.document.metadata.fileName}
            </span>
            <span className="toolbar__meta">{formatBytes(state.document.metadata.size)}</span>
            <DownloadButton document={state.document} />
          </>
        )}
      </header>

      <main className="viewer-area">
        {state.status === 'loading' && <StatusMessage>Belge yükleniyor…</StatusMessage>}
        {state.status === 'error' && <StatusMessage tone="error">{state.message}</StatusMessage>}
        {state.status === 'ready' && <ViewerHost document={state.document} />}
      </main>
    </div>
  )
}
