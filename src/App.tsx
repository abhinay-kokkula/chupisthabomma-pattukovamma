
import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  ArrowRight,
  CircleX,
  Lightbulb,
  Search,
  Info,
  X,
} from 'lucide-react'
import TheaterScene from './components/TheaterScene'

const API_URL = "https://chupisthabomma-pattukovamma.onrender.com";
const MAX_CHANCES = 5
const MAX_CLUES = 5

interface MovieScene {
  src: string
  alt: string
}

interface MovieImageResponse {
  id: number
  imageUrl: string
  difficulty: string
}

interface Movie {
  id: number
  title: string
  answer: string
  scenes: MovieScene[]
}

type GameStatus = 'playing' | 'won' | 'lost'

interface GameState {
  movies: Movie[]
  movieIndex: number
  usedChances: number
  hintsUsed: number
  currentClue: number
  status: GameStatus
  lastAnswerCorrect: boolean | null
}

type GameAction =
  | { type: 'answer'; correct: boolean }
  | { type: 'hint' }
  | { type: 'navigate'; index: number }
  | { type: 'next-movie' }
  | { type: 'load-movies'; movies: Movie[] }
  | { type: 'load-images'; movieId: number; scenes: MovieScene[] }

function createInitialGameState(): GameState {
  return {
    movies: [],
    movieIndex: 0,
    usedChances: 0,
    hintsUsed: 0,
    currentClue: 0,
    status: 'playing',
    lastAnswerCorrect: null,
  }
}

function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'load-movies') {
    return {
      ...state,
      movies: action.movies,
      movieIndex: Math.floor(Math.random() * action.movies.length),
    }
  }

  if (action.type === 'load-images') {
    return {
      ...state,
      movies: state.movies.map((movie) =>
        movie.id === action.movieId
          ? { ...movie, scenes: action.scenes }
          : movie
      ),
    }
  }

  if (action.type === 'next-movie') {
    if (state.movies.length === 0) return state

    return {
      ...state,
      movieIndex: (state.movieIndex + 1) % state.movies.length,
      usedChances: 0,
      hintsUsed: 0,
      currentClue: 0,
      status: 'playing',
      lastAnswerCorrect: null,
    }
  }

  if (state.status !== 'playing') return state

  const movie = state.movies[state.movieIndex]

  if (!movie || movie.scenes.length === 0) return state

  if (action.type === 'navigate') {
    const lastVisibleClue = Math.min(
      state.hintsUsed,
      movie.scenes.length - 1,
      MAX_CLUES - 1
    );

    return {
      ...state,
      currentClue: Math.max(
        0,
        Math.min(action.index, lastVisibleClue)
      ),
    };
  }

  const usedChances = state.usedChances + 1

  if (action.type === 'answer') {
    return {
      ...state,
      usedChances,
      status: action.correct
        ? 'won'
        : usedChances >= MAX_CHANCES
          ? 'lost'
          : 'playing',
      lastAnswerCorrect: action.correct,
    }
  }

  const hintsUsed = Math.min(
    state.hintsUsed + 1,
    movie.scenes.length - 1,
    MAX_CLUES - 1
  )

  return {
    ...state,
    usedChances,
    hintsUsed,
    currentClue: hintsUsed,
    status: usedChances >= MAX_CHANCES ? 'lost' : 'playing',
    lastAnswerCorrect: null,
  }
}

function normalizeAnswer(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function App() {
  const [game, dispatch] = useReducer(
    gameReducer,
    undefined,
    createInitialGameState
  )

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [showInstructions, setShowInstructions] = useState(false)
  const [guess, setGuess] = useState('')
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [activeSuggestion, setActiveSuggestion] = useState(-1)
  const [isMuted, setIsMuted] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const correctAudioRef = useRef<HTMLAudioElement | null>(null)
  const wrongAudioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const correctAudio = new Audio('/sounds/correctanswer.mp3')
    const wrongAudio = new Audio('/sounds/wronganswer.mp3')

    correctAudio.preload = 'auto'
    wrongAudio.preload = 'auto'

    correctAudioRef.current = correctAudio
    wrongAudioRef.current = wrongAudio

    return () => {
      correctAudio.pause()
      wrongAudio.pause()
      correctAudioRef.current = null
      wrongAudioRef.current = null
    }
  }, [])

  const playSound = (sound: 'correct' | 'wrong') => {
    if (isMuted) return

    const audio = sound === 'correct'
      ? correctAudioRef.current
      : wrongAudioRef.current

    if (!audio) return

    audio.pause()
    audio.currentTime = 0
    void audio.play().catch(() => {
      // Sound playback may be blocked by the browser; the game still works.
    })
  }

  const movie = game.movies[game.movieIndex]

  // Fetch movie details only once
  useEffect(() => {
    let cancelled = false

    async function fetchMovies() {
      try {
        setLoading(true)
        setLoadError('')

        const response = await fetch(`${API_URL}/api/movies`)

        if (!response.ok) {
          throw new Error('Failed to retrieve movies from backend.')
        }

        const data = await response.json()

        if (!Array.isArray(data) || data.length === 0) {
          throw new Error('No movies are available.')
        }

        const movies: Movie[] = data.map((item: {
          id: number
          title: string
          answer: string
        }) => ({
          id: item.id,
          title: item.title,
          answer: item.answer,
          scenes: [],
        }))

        if (!cancelled) {
          dispatch({ type: 'load-movies', movies })
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : 'Something went wrong.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchMovies()

    return () => {
      cancelled = true
    }
  }, [])

  // Fetch images only for the currently selected movie
  useEffect(() => {
    if (!movie || movie.scenes.length > 0) return

    let cancelled = false

    async function fetchMovieImages() {
      try {
        setLoadError('')

        const response = await fetch(
          `${API_URL}/api/movies/${movie!.id}/images`
        )

        if (!response.ok) {
          throw new Error('Failed to load movie images.')
        }

        const images: MovieImageResponse[] = await response.json()

        const difficultyOrder = [
          'HARDER',
          'HARD',
          'MEDIUM',
          'EASY',
          'EASIEST',
        ]

        images.sort(
          (a, b) =>
            difficultyOrder.indexOf(a.difficulty) -
            difficultyOrder.indexOf(b.difficulty)
        )

        if (images.length !== 5) {
          throw new Error('This movie must have exactly five images.')
        }

        const scenes: MovieScene[] = images.map((image, index) => ({
          src: image.imageUrl,
          alt: `${movie!.title} clue ${index + 1}`,
        }))

        if (!cancelled) {
          dispatch({
            type: 'load-images',
            movieId: movie!.id,
            scenes,
          })
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : 'Failed to load images.'
          )
        }
      }
    }

    fetchMovieImages()

    return () => {
      cancelled = true
    }
  }, [movie?.id, movie?.scenes.length])

  const visibleClueCount = movie
    ? Math.min(game.hintsUsed, movie.scenes.length - 1, MAX_CLUES - 1) + 1
    : 1

  const suggestions = useMemo(() => {
    const query = guess.trim().toLowerCase()

    return query
      ? game.movies
        .map((item) => item.title)
        .filter((title) => title.toLowerCase().includes(query))
        .slice(0, 7)
      : []
  }, [guess, game.movies])

  useEffect(() => {
    const closeSuggestionsOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !searchRef.current?.contains(event.target)
      ) {
        setSuggestionsOpen(false)
        setActiveSuggestion(-1)
      }
    }

    document.addEventListener('pointerdown', closeSuggestionsOnOutsideClick)

    return () =>
      document.removeEventListener(
        'pointerdown',
        closeSuggestionsOnOutsideClick
      )
  }, [])

  const closeSuggestions = () => {
    setSuggestionsOpen(false)
    setActiveSuggestion(-1)
  }

  const selectSuggestion = (title: string) => {
    setGuess(title)
    closeSuggestions()
    inputRef.current?.focus()
  }

  const checkAnswer = () => {
    if (game.status !== 'playing' || !movie) return

    const answer = guess.trim()

    closeSuggestions()

    if (!answer) {
      inputRef.current?.focus()
      return
    }

    const correct = [movie.title, movie.answer].some(
      (title) => normalizeAnswer(title) === normalizeAnswer(answer)
    )

    playSound(correct ? 'correct' : 'wrong')
    dispatch({ type: 'answer', correct })
    setGuess('')
  }

  const handleInputKeyDown = (
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === 'Escape') {
      closeSuggestions()
      return
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (suggestions.length === 0) return

      event.preventDefault()
      setSuggestionsOpen(true)

      const direction = event.key === 'ArrowDown' ? 1 : -1

      setActiveSuggestion((current) => {
        if (current < 0) return direction > 0 ? 0 : suggestions.length - 1

        return (
          (current + direction + suggestions.length) % suggestions.length
        )
      })

      return
    }

    if (event.key === 'Enter' && suggestionsOpen && activeSuggestion >= 0) {
      event.preventDefault()
      selectSuggestion(suggestions[activeSuggestion])
    }
  }

  const startNextMovie = () => {
    dispatch({ type: 'next-movie' })
    setGuess('')
    closeSuggestions()

    requestAnimationFrame(() => inputRef.current?.focus())
  }

  // Initial loading screen
  if (loading) {
    return <div className="page-shell">Loading movies...</div>
  }

  // Error screen
  if (loadError && !movie) {
    return <div className="page-shell">{loadError}</div>
  }

  if (!movie) {
    return <div className="page-shell">No movies available.</div>
  }

  // Wait for the selected movie's images
  if (movie.scenes.length === 0) {
    return (
      <div className="page-shell">
        {loadError || 'Loading movie images...'}
        {loadError && (
          <button
            type="button"
            onClick={() => {
              setLoadError('')
              dispatch({ type: 'load-images', movieId: movie.id, scenes: [] })
            }}
          >
            Retry
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      <style>{`
        .sound-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 40px;
          min-height: 40px;
          padding: 6px;
          border: 0;
          border-radius: 50%;
          background: transparent;
          color: inherit;
          font-size: 20px;
          cursor: pointer;
        }

        .sound-toggle:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: 3px;
        }

        .feedback-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .feedback-content .replay-btn {
          margin-top: 2px;
        }

        .gameover-title {
          color: #dc2626;
          font-size: clamp(1.25rem, 3vw, 1.65rem);
          font-weight: 900;
          letter-spacing: 0.12em;
          line-height: 1.2;
          text-align: center;
          text-shadow: 0 2px 12px rgba(220, 38, 38, 0.16);
        }

        .gameover-answer {
          color: inherit;
          font-size: 1rem;
          font-weight: 600;
          line-height: 1.5;
          text-align: center;
        }

        .gameover-answer strong {
          color: #dc2626;
          font-weight: 800;
        }

        .gameover-overlay {
          position: fixed;
          inset: 0;
          z-index: 2000;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(8, 12, 20, 0.76);
          backdrop-filter: blur(7px);
          -webkit-backdrop-filter: blur(7px);
          animation: gameover-fade-in 220ms ease-out both;
        }

        .gameover-modal {
          width: min(100%, 430px);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          padding: 34px 28px 30px;
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 22px;
          background: #fff;
          color: #171717;
          text-align: center;
          box-shadow: 0 24px 80px rgba(0, 0, 0, 0.4);
          animation: gameover-pop-in 260ms cubic-bezier(.2,.8,.2,1) both;
        }

        .gameover-icon-wrap {
          display: grid;
          place-items: center;
          width: 66px;
          height: 66px;
          border-radius: 50%;
          background: #fee2e2;
        }

        .gameover-modal .gameover-title {
          font-size: clamp(1.7rem, 6vw, 2.15rem);
          color: #dc2626;
        }

        .gameover-modal .gameover-answer {
          color: #525252;
          font-size: 1rem;
        }

        .gameover-modal .replay-btn {
          width: 100%;
          min-height: 48px;
          margin-top: 5px;
          border: 0;
          border-radius: 12px;
          background: #f0ad24;
          color: #211500;
          font-size: 0.9rem;
          font-weight: 850;
          letter-spacing: 0.045em;
          cursor: pointer;
          transition: transform 160ms ease, background 160ms ease;
        }

        .gameover-modal .replay-btn:hover {
          background: #ffc247;
          transform: translateY(-2px);
        }

        .gameover-modal .replay-btn:focus-visible {
          outline: 3px solid #92400e;
          outline-offset: 3px;
        }

        @keyframes gameover-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes gameover-pop-in {
          from { opacity: 0; transform: translateY(12px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (prefers-reduced-motion: reduce) {
          .gameover-overlay,
          .gameover-modal {
            animation: none;
          }
        }

        @media (max-width: 480px) {
          .gameover-modal {
            padding: 28px 20px 24px;
            border-radius: 18px;
          }
        }

        .cbpv-win-celebration {
          position: fixed;
          inset: 0;
          z-index: 1000;
          pointer-events: none;
          overflow: hidden;
        }

        .cbpv-win-banner {
          position: fixed;
          top: 12%;
          left: 50%;
          transform: translateX(-50%);
          z-index: 1001;
          width: min(92vw, 480px);
          box-sizing: border-box;
          padding: 16px 26px;
          border: 1px solid rgba(255, 215, 90, 0.75);
          border-radius: 18px;
          background: linear-gradient(135deg, #fff7cc, #ffe08a);
          color: #542d00;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.24);
          text-align: center;
          animation: cbpv-win-pop 650ms cubic-bezier(.2, .9, .25, 1.25) both;
        }

        .cbpv-win-banner strong {
          display: block;
          font-size: clamp(1.1rem, 3vw, 1.65rem);
          letter-spacing: 0.08em;
        }

        .cbpv-win-banner span {
          display: block;
          margin-top: 5px;
          font-size: 0.95rem;
          font-weight: 600;
        }

        .cbpv-win-banner .win-replay-prompt {
          margin-top: 12px;
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 0.01em;
          opacity: 0.82;
        }

        .cbpv-win-banner .replay-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          margin-top: 10px;
          padding: 11px 20px;
          border: 1px solid #8a5700;
          border-radius: 10px;
          background: linear-gradient(135deg, #9a5b00, #704000);
          color: #fffaf0;
          font-size: 0.88rem;
          font-weight: 800;
          letter-spacing: 0.045em;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(84, 45, 0, 0.2);
          transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;
        }

        .cbpv-win-banner .replay-btn:hover {
          transform: translateY(-1px);
          background: linear-gradient(135deg, #784600, #583300);
          box-shadow: 0 7px 16px rgba(84, 45, 0, 0.25);
        }

        .cbpv-win-banner .replay-btn:focus-visible {
          outline: 3px solid #542d00;
          outline-offset: 3px;
        }

        .cbpv-confetti-piece {
          position: absolute;
          top: -24px;
          border-radius: 3px;
          animation: cbpv-confetti-fall 2.8s ease-in forwards;
        }

        @keyframes cbpv-win-pop {
          0% { opacity: 0; transform: translate(-50%, -24px) scale(.65); }
          70% { opacity: 1; transform: translate(-50%, 5px) scale(1.06); }
          100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }

        @keyframes cbpv-confetti-fall {
          0% { opacity: 0; transform: translate3d(0, -10px, 0) rotate(0deg); }
          10% { opacity: 1; }
          100% { opacity: 0; transform: translate3d(0, 105vh, 0) rotate(760deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .cbpv-win-banner,
          .cbpv-confetti-piece {
            animation: none;
          }
          .cbpv-confetti-piece {
            display: none;
          }
        }
      `}</style>

      {game.status === 'won' && (
        <>
          <div className="cbpv-win-celebration" aria-hidden="true">
            {Array.from({ length: 36 }, (_, index) => (
              <span
                key={index}
                className="cbpv-confetti-piece"
                style={{
                  left: `${(index * 37) % 100}%`,
                  width: `${6 + (index % 4) * 2}px`,
                  height: `${10 + (index % 5) * 2}px`,
                  backgroundColor: ['#f5b700', '#ef476f', '#06d6a0', '#118ab2', '#9b5de5'][index % 5],
                  animationDelay: `${(index % 9) * 0.11}s`,
                  animationDuration: `${2.2 + (index % 5) * 0.22}s`,
                }}
              />
            ))}
          </div>
          <div className="cbpv-win-banner" role="status" aria-live="polite">
            <strong>🎉 SUPER! CORRECT ANSWER! 🎬</strong>
            <span>You guessed {movie.title}!</span>
            <div className="win-replay-prompt">Ready for another challenge?</div>
            <button
              className="replay-btn"
              type="button"
              onClick={startNextMovie}
            >
              FIND ANOTHER BOMMA →
            </button>
          </div>
        </>
      )}

      <TheaterScene
        scene={movie.scenes[game.currentClue]}
        currentClue={game.currentClue}
        visibleClueCount={visibleClueCount}
        onChangeClue={(index) =>
          dispatch({ type: 'navigate', index })
        }
      />

      <div className="page-shell">
        <main>
          <header className="intro">
            <div className="intro-heading">
              <h1>CHUPISTHABOMMA PATTUKOVAMMA</h1>
              <button
                type="button"
                className="how-to-play-button"
                onClick={() => setShowInstructions(true)}
                aria-label="How to play"
                title="How to play"
              >
                <Info size={20} />
              </button>
              <button
                type="button"
                className="sound-toggle"
                onClick={() => setIsMuted((muted) => !muted)}
                aria-label={isMuted ? 'Unmute sounds' : 'Mute sounds'}
                title={isMuted ? 'Unmute sounds' : 'Mute sounds'}
                aria-pressed={isMuted}
              >
                {isMuted ? '🔇' : '🔊'}
              </button>
            </div>

            <p>TFI LOVERS CAN FOUND IN ONE BOMMA!</p>
          </header>

          <section className="game-panel" aria-label="Movie guessing game">
            <form
              className="answer-section"
              onSubmit={(event) => {
                event.preventDefault()
                checkAnswer()
              }}
            >
              <label className="answer-label" htmlFor="movie-search">
                Your answer
              </label>

              <div className="answer-row">
                <div className="search-wrap" ref={searchRef}>
                  <Search
                    className="search-icon"
                    size={18}
                    aria-hidden="true"
                  />

                  <input
                    ref={inputRef}
                    id="movie-search"
                    className="answer-input"
                    type="text"
                    placeholder="Guess the movie name..."
                    autoComplete="off"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={
                      suggestionsOpen && suggestions.length > 0
                    }
                    aria-controls={
                      suggestions.length > 0
                        ? 'movie-suggestions'
                        : undefined
                    }
                    aria-activedescendant={
                      activeSuggestion >= 0
                        ? `suggestion-${activeSuggestion}`
                        : undefined
                    }
                    value={guess}
                    disabled={game.status !== 'playing'}
                    onChange={(event) => {
                      setGuess(event.target.value)
                      setSuggestionsOpen(true)
                      setActiveSuggestion(-1)
                    }}
                    onFocus={() =>
                      suggestions.length > 0 && setSuggestionsOpen(true)
                    }
                    onKeyDown={handleInputKeyDown}
                  />

                  {suggestionsOpen && suggestions.length > 0 && (
                    <div
                      id="movie-suggestions"
                      className="suggestions"
                      role="listbox"
                      aria-label="Movie suggestions"
                    >
                      {suggestions.map((title, index) => (
                        <button
                          key={title}
                          id={`suggestion-${index}`}
                          className={
                            index === activeSuggestion
                              ? 'suggestion active'
                              : 'suggestion'
                          }
                          type="button"
                          role="option"
                          aria-selected={index === activeSuggestion}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => selectSuggestion(title)}
                        >
                          {title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  className="submit-btn"
                  type="submit"
                  disabled={game.status !== 'playing'}
                >
                  Check answer <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="game-meta">
                <span>
                  Chances left:{' '}
                  <strong>{MAX_CHANCES - game.usedChances}</strong>
                </span>

                <button
                  className="hint-btn"
                  type="button"
                  disabled={game.status !== 'playing'}
                  onClick={() => {
                    playSound('wrong')
                    dispatch({ type: 'hint' })
                  }}
                >
                  <Lightbulb size={15} aria-hidden="true" />
                  Need a hint?
                </button>
              </div>

              <div
                className="chance-marks"
                aria-label={`${game.usedChances} of ${MAX_CHANCES} chances used`}
              >
                {Array.from(
                  { length: game.usedChances },
                  (_, index) => {
                    const isCorrect =
                      game.status === 'won' &&
                      index === game.usedChances - 1

                    return (
                      <span
                        key={index}
                        className={
                          isCorrect
                            ? 'chance-mark correct'
                            : 'chance-mark'
                        }
                        aria-label={
                          isCorrect ? 'Correct answer' : 'Chance used'
                        }
                      >
                        {isCorrect ? '✓' : '×'}
                      </span>
                    )
                  }
                )}
              </div>
            </form>
          </section>
        </main>

        <footer>Made for the love of Telugu cinema</footer>
      </div>
      {game.status === 'lost' && (
        <div className="gameover-overlay" role="presentation">
          <section
            className="gameover-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="gameover-heading"
            aria-describedby="gameover-answer-text"
          >
            <div className="gameover-icon-wrap">
              <CircleX size={38} color="#dc2626" strokeWidth={2.2} aria-hidden="true" />
            </div>
            <strong id="gameover-heading" className="gameover-title">
              GAME OVER!
            </strong>
            <span id="gameover-answer-text" className="gameover-answer">
              The correct answer is <strong>{movie.title}</strong>
            </span>
            <button
              className="replay-btn"
              type="button"
              onClick={startNextMovie}
            >
              FIND ANOTHER BOMMA
            </button>
          </section>
        </div>
      )}
      {showInstructions && (
        <div className="instructions-overlay">
          <div
            className="instructions-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="instructions-title"
          >
            <button
              type="button"
              className="instructions-close"
              onClick={() => setShowInstructions(false)}
              aria-label="Close instructions"
            >
              <X size={16} />
            </button>

            <h2 id="instructions-title">HOW TO PLAY</h2>

            <p>Think you know Tollywood? Put your movie knowledge to the test!</p>

            <ol>
              <li>Identify the movie by observing the scene images.</li>
              <li>Click <strong>Need a hint?</strong> to reveal another clue. Each hint uses one chance.</li>
              <li>Type your movie name in the answer box.</li>
              <li>Click <strong>Check answer</strong> to submit your guess. You have 5 chances.</li>
              <li>Guess correctly to win, or use all 5 chances to reveal the answer.</li>
              <li>Click <strong>FIND ANOTHER BOMMA</strong> to play again.</li>
            </ol>

            <p className="instructions-footer">
              Chupisthabomma... Pattukovamma! 🎬
            </p>
          </div>
        </div>
      )}
    </>

  )
}

export default App
