import type { ReactNode } from 'react'
import { TransformComponent, TransformWrapper, useControls } from 'react-zoom-pan-pinch'

/** Görseller için fare tekerleği / sürükleme / dokunmatik ile yakınlaştırma alanı */
export function ZoomableSurface({ children }: { children: ReactNode }) {
  return (
    <TransformWrapper minScale={0.2} maxScale={10} centerOnInit>
      <div className="viewer__toolbar">
        <span className="viewer__hint">Tekerlekle yakınlaştırın, sürükleyerek kaydırın</span>
        <Controls />
      </div>
      <TransformComponent wrapperClass="zoom-surface" contentClass="zoom-surface__content">
        {children}
      </TransformComponent>
    </TransformWrapper>
  )
}

/** Yakınlaştırma alanının düğmeleri; react-zoom-pan-pinch'in kontrollerini kullanır. */
function Controls() {
  const { zoomIn, zoomOut, resetTransform } = useControls()
  return (
    <div className="zoom-controls" role="group" aria-label="Yakınlaştırma">
      <button onClick={() => zoomOut()} aria-label="Uzaklaştır">
        −
      </button>
      <button onClick={() => resetTransform()}>Sığdır</button>
      <button onClick={() => zoomIn()} aria-label="Yakınlaştır">
        +
      </button>
    </div>
  )
}
