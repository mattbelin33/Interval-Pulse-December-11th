import { useState, useEffect, useRef } from 'react'
import './index.css'
import { soundService } from './services/sound'

function App() {
  // Load settings from localStorage or default
  const [workDuration, setWorkDuration] = useState(() => {
    return Number(localStorage.getItem('interval-pulse-work')) || 30
  })
  const [restDuration, setRestDuration] = useState(() => {
    return Number(localStorage.getItem('interval-pulse-rest')) || 10
  })

  const [mode, setMode] = useState('idle') // 'idle', 'work', 'rest'
  const [timeLeft, setTimeLeft] = useState(0)
  const [isActive, setIsActive] = useState(false)

  const timerRef = useRef(null)

  // Persist settings whenever they change
  useEffect(() => {
    localStorage.setItem('interval-pulse-work', workDuration)
    localStorage.setItem('interval-pulse-rest', restDuration)
  }, [workDuration, restDuration])

  // Timer Logic
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newValue = prev - 1

          // Audio Cues for countdown (3, 2, 1)
          if (newValue <= 3 && newValue > 0) {
            soundService.playCountdown()
          }
          return newValue
        })
      }, 1000)
    } else if (timeLeft === 0 && isActive) {
      // Switch modes
      if (mode === 'work') {
        setMode('rest')
        setTimeLeft(restDuration)
        soundService.playRest()
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]) // Double vibe
      } else if (mode === 'rest') {
        setMode('work')
        setTimeLeft(workDuration)
        soundService.playStart()
        if (navigator.vibrate) navigator.vibrate(500) // Long vibe
      }
    }

    return () => clearInterval(timerRef.current)
  }, [isActive, timeLeft, mode, workDuration, restDuration])

  const startTimer = () => {
    // Initialize audio context on user interaction
    soundService.init()

    if (mode === 'idle') {
      setMode('work')
      setTimeLeft(workDuration)
      soundService.playStart()
    }
    setIsActive(true)
  }

  const pauseTimer = () => {
    setIsActive(false)
  }

  const resetTimer = () => {
    setIsActive(false)
    setMode('idle')
    setTimeLeft(0)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className={`app-container mode-${mode}`}>

      {/* Settings (only visible when idle or paused) */}
      <div className="settings" style={{ opacity: isActive ? 0.3 : 1, pointerEvents: isActive ? 'none' : 'auto' }}>
        <div className="input-group">
          <label>Work (s)</label>
          <input
            type="number"
            value={workDuration}
            onChange={(e) => setWorkDuration(Number(e.target.value))}
          />
        </div>
        <div className="input-group">
          <label>Rest (s)</label>
          <input
            type="number"
            value={restDuration}
            onChange={(e) => setRestDuration(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="status-label">
        {mode === 'idle' ? 'Ready' : mode}
      </div>

      <div className="timer-display">
        {mode === 'idle' ? formatTime(workDuration) : formatTime(timeLeft)}
      </div>

      <div className="controls">
        {!isActive ? (
          <button onClick={startTimer}>{mode === 'idle' ? 'Start' : 'Resume'}</button>
        ) : (
          <button onClick={pauseTimer}>Pause</button>
        )}
        <button onClick={resetTimer}>Reset</button>
      </div>
    </div>
  )
}

export default App
