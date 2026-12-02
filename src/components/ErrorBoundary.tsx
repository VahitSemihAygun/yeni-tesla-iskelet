import { Component, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  fallback: (error: Error) => ReactNode
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

/** Bir görüntüleyici bozuk dosya yüzünden çökerse sayfanın tamamı çökmesin. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  /** Alt bileşenlerden biri hata fırlattığında React tarafından çağrılır; hatayı state'e yazar. */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  /** Hata varsa yedek içeriği, yoksa normal içeriği çizer. */
  render() {
    if (this.state.error) return this.props.fallback(this.state.error)
    return this.props.children
  }
}
