
import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  ArrowRight,
  CircleCheck,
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

  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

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

  const resultMessage = !movie
    ? ''
    : game.status === 'won'
      ? `Correct! The movie was ${movie.title}`
      : game.status === 'lost'
        ? `Movie name was ${movie.title}`
        : game.lastAnswerCorrect === false
          ? 'Not quite! Try another guess.'
          : ''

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
                  onClick={() => dispatch({ type: 'hint' })}
                >
                  <Lightbulb size={15} aria-hidden="true" />
                  Need a hint?
                </button>
              </div>

              {game.status !== 'playing' && (
                <button
                  className="replay-btn"
                  type="button"
                  onClick={startNextMovie}
                >
                  FIND ANOTHER BOMMA
                </button>
              )}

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

        {resultMessage && (
          <div
            className={`feedback visible ${game.status === 'won' ? 'won' : 'lost'
              }`}
            role="status"
            aria-live="polite"
          >
            {game.status === 'won' ? (
              <CircleCheck size={15} aria-hidden="true" />
            ) : (
              <CircleX size={15} aria-hidden="true" />
            )}

            <span>{resultMessage}</span>
          </div>
        )}

        <footer>Made for the love of Telugu cinema</footer>
      </div>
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
