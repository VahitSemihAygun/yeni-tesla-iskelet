import type { ComponentType, LazyExoticComponent } from 'react'
import type { LoadedDocument } from '../api/types'

export interface ViewerProps {
  document: LoadedDocument
}

export interface ViewerDefinition {
  /** Hata mesajlarında ve geliştirme araçlarında görünen ad */
  name: string
  mimeTypes: string[]
  /** MIME türü boş ya da genel geldiğinde (application/octet-stream) uzantıya bakılır */
  extensions: string[]
  component: LazyExoticComponent<ComponentType<ViewerProps>>
}
