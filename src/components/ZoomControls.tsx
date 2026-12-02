interface ZoomControlsProps {
  zoom: number
  onChange: (zoom: number) => void
  min?: number
  max?: number
}

const STEP = 0.25

/** Yakınlaştır / uzaklaştır / %100'e dön düğmeleri. Yakınlaştırma değerini üst bileşen tutar. */
export function ZoomControls({ zoom, onChange, min = 0.5, max = 3 }: ZoomControlsProps) {
  return (
    <div className="zoom-controls" role="group" aria-label="Yakınlaştırma">
      <button onClick={() => onChange(Math.max(min, zoom - STEP))} disabled={zoom <= min} aria-label="Uzaklaştır">
        −
      </button>
      <button onClick={() => onChange(1)} aria-label="Sığdır">
        %{Math.round(zoom * 100)}
      </button>
      <button onClick={() => onChange(Math.min(max, zoom + STEP))} disabled={zoom >= max} aria-label="Yakınlaştır">
        +
      </button>
    </div>
  )
}
