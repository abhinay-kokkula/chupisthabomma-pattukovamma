import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { MovieScene } from '../data/movies'

interface TheaterSceneProps {
  scene: MovieScene
  currentClue: number
  visibleClueCount: number
  onChangeClue: (index: number) => void
}

function TheaterScene({ scene, currentClue, visibleClueCount, onChangeClue }: TheaterSceneProps) {
  const [unavailableSource, setUnavailableSource] = useState<string | null>(null)

  return (
    <>
      <div className="theater-scene">
        <img className="theater-background" src="/images/theater-audience.jpg" alt="" aria-hidden="true" />
        <div className="mobile-audience" aria-hidden="true" />
        <div className="theater-stage">
          <div className="image-wrap">
            <div className="clue-tile">
              {unavailableSource === scene.src ? (
                <div className="clue-fallback" role="status">Clue image unavailable</div>
              ) : (
                <img
                  className="clue-image"
                  src={scene.src}
                  alt={scene.alt.replace(/ from .+\.$/, '')}
                  loading="eager"
                  decoding="async"
                  onError={() => setUnavailableSource(scene.src)}
                />
              )}
            </div>
          </div>
          <nav className="clue-navigation" aria-label="Clue images">
            <button
              className="clue-nav-button"
              type="button"
              aria-label="Previous clue image"
              disabled={currentClue === 0}
              onClick={() => onChangeClue(currentClue - 1)}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <span className="clue-position" aria-live="polite">
              {currentClue + 1} / {visibleClueCount}
            </span>
            <button
              className="clue-nav-button"
              type="button"
              aria-label="Next clue image"
              disabled={currentClue >= visibleClueCount - 1}
              onClick={() => onChangeClue(currentClue + 1)}
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
      <aside className="no-smoking-rail" aria-label="Theater notice">
        <div className="no-smoking-sign" role="img" aria-label="No smoking">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="26" fill="none" stroke="#e54545" strokeWidth="4" />
            <path d="M14 14 50 50" fill="none" stroke="#e54545" strokeLinecap="round" strokeWidth="5" />
            <path d="M18 37h28" fill="none" stroke="#fff5e7" strokeWidth="4" />
            <path d="M39 37h7" fill="none" stroke="#d99d65" strokeWidth="4" />
            <path
              d="M27 27c-4-4 3-5 0-9m8 9c-3-4 4-5 1-9"
              fill="none"
              stroke="#fff5e7"
              strokeLinecap="round"
              strokeWidth="2"
            />
          </svg>
          <span>SMOKING CAUSES CANCER</span>
        </div>
      </aside>
    </>
  )
}

export default TheaterScene
