import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowRight, CircleCheck, CircleX, Lightbulb, Search } from 'lucide-react'
import TheaterScene from './components/TheaterScene'
import { movieDataset } from './data/movies'

const MAX_CHANCES = 5
const MAX_CLUES = 5

type GameStatus = 'playing' | 'won' | 'lost'

interface GameState {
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

function createInitialGameState(): GameState {
  return {
    movieIndex: Math.floor(Math.random() * movieDataset.length),
    usedChances: 0,
    hintsUsed: 0,
    currentClue: 0,
    status: 'playing',
    lastAnswerCorrect: null,
  }
}

function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'next-movie') {
    return {
      movieIndex: (state.movieIndex + 1) % movieDataset.length,
      usedChances: 0,
      hintsUsed: 0,
      currentClue: 0,
      status: 'playing',
      lastAnswerCorrect: null,
    }
  }

  if (state.status !== 'playing') return state

  if (action.type === 'navigate') {
    const movie = movieDataset[state.movieIndex]
    const lastVisibleClue = Math.min(state.hintsUsed, movie.scenes.length - 1, MAX_CLUES - 1)

    return {
      ...state,
      currentClue: Math.max(0, Math.min(action.index, lastVisibleClue)),
    }
  }

  const usedChances = state.usedChances + 1

  if (action.type === 'answer') {
    return {
      ...state,
      usedChances,
      status: action.correct ? 'won' : usedChances >= MAX_CHANCES ? 'lost' : 'playing',
      lastAnswerCorrect: action.correct,
    }
  }

  const movie = movieDataset[state.movieIndex]
  const hintsUsed = Math.min(state.hintsUsed + 1, movie.scenes.length - 1, MAX_CLUES - 1)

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
  const [game, dispatch] = useReducer(gameReducer, undefined, createInitialGameState)
  const [guess, setGuess] = useState('')
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [activeSuggestion, setActiveSuggestion] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  const movie = movieDataset[game.movieIndex]
  const visibleClueCount = Math.min(game.hintsUsed, movie.scenes.length - 1, MAX_CLUES - 1) + 1
  const suggestions = useMemo(() => {
    const query = guess.trim().toLowerCase()
    return query
      ? movieDataset
          .map((item) => item.title)
          .filter((title) => title.toLowerCase().includes(query))
          .slice(0, 7)
      : []
  }, [guess])
  const resultMessage = game.status === 'won'
    ? `Correct! The movie was ${movie.title}`
    : game.status === 'lost'
      ? `Movie name was ${movie.title}`
      : game.lastAnswerCorrect === false
        ? 'Not quite! Try another guess.'
      : ''

  useEffect(() => {
    const closeSuggestionsOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !searchRef.current?.contains(event.target)) {
        setSuggestionsOpen(false)
        setActiveSuggestion(-1)
      }
    }

    document.addEventListener('pointerdown', closeSuggestionsOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeSuggestionsOnOutsideClick)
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
    if (game.status !== 'playing') return

    const answer = guess.trim()
    closeSuggestions()
    if (!answer) {
      inputRef.current?.focus()
      return
    }

    const correct = [movie.title, ...movie.aliases]
      .some((title) => normalizeAnswer(title) === normalizeAnswer(answer))

    dispatch({ type: 'answer', correct })
    setGuess('')
  }

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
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
        return (current + direction + suggestions.length) % suggestions.length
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

  return (
    <>
      <TheaterScene
        scene={movie.scenes[game.currentClue]}
        currentClue={game.currentClue}
        visibleClueCount={visibleClueCount}
        onChangeClue={(index) => dispatch({ type: 'navigate', index })}
      />
      <div className="page-shell">
        <main>
          <header className="intro">
            <h1>CHUPISTHABOMMA PATTUKOVAMMA</h1>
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
              <label className="answer-label" htmlFor="movie-search">Your answer</label>
              <div className="answer-row">
                <div className="search-wrap" ref={searchRef}>
                  <Search className="search-icon" size={18} aria-hidden="true" />
                  <input
                    ref={inputRef}
                    id="movie-search"
                    className="answer-input"
                    type="text"
                    placeholder="Guess the movie name..."
                    autoComplete="off"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={suggestionsOpen && suggestions.length > 0}
                    aria-controls={suggestions.length > 0 ? 'movie-suggestions' : undefined}
                    aria-activedescendant={activeSuggestion >= 0 ? `suggestion-${activeSuggestion}` : undefined}
                    value={guess}
                    disabled={game.status !== 'playing'}
                    onChange={(event) => {
                      setGuess(event.target.value)
                      setSuggestionsOpen(true)
                      setActiveSuggestion(-1)
                    }}
                    onFocus={() => suggestions.length > 0 && setSuggestionsOpen(true)}
                    onKeyDown={handleInputKeyDown}
                  />
                  {suggestionsOpen && suggestions.length > 0 && (
                    <div id="movie-suggestions" className="suggestions" role="listbox" aria-label="Movie suggestions">
                      {suggestions.map((title, index) => (
                        <button
                          key={title}
                          id={`suggestion-${index}`}
                          className={index === activeSuggestion ? 'suggestion active' : 'suggestion'}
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
                <button className="submit-btn" type="submit" disabled={game.status !== 'playing'}>
                  Check answer <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="game-meta">
                <span>Chances left: <strong>{MAX_CHANCES - game.usedChances}</strong></span>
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
                <button className="replay-btn" type="button" onClick={startNextMovie}>
                  FIND ANOTHER BOMMA
                </button>
              )}

              <div className="chance-marks" aria-label={`${game.usedChances} of ${MAX_CHANCES} chances used`}>
                {Array.from({ length: game.usedChances }, (_, index) => {
                  const isCorrect = game.status === 'won' && index === game.usedChances - 1
                  return (
                    <span
                      key={index}
                      className={isCorrect ? 'chance-mark correct' : 'chance-mark'}
                      aria-label={isCorrect ? 'Correct answer' : 'Chance used'}
                    >
                      {isCorrect ? '✓' : '×'}
                    </span>
                  )
                })}
              </div>
            </form>
          </section>
        </main>

        {resultMessage && (
          <div
            className={`feedback visible ${game.status === 'won' ? 'won' : 'lost'}`}
            role="status"
            aria-live="polite"
          >
            {game.status === 'won' ? <CircleCheck size={15} aria-hidden="true" /> : <CircleX size={15} aria-hidden="true" />}
            <span>{resultMessage}</span>
          </div>
        )}
        <footer>Made for the love of Telugu cinema</footer>
      </div>
    </>
  )
}

export default App
