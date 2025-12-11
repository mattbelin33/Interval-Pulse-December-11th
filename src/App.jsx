import { useState, useEffect, useRef } from 'react'
import './index.css'

function App() {
  const [mode, setMode] = useState('idle') // 'idle', 'work', 'rest'
  const [timeLeft, setTimeLeft] = useState(0)
  const [isActive, setIsActive] = useState(false)

  // Settings (in seconds)
  const [workDuration, setWorkDuration] = useState(30)
  const [restDuration, setRestDuration] = useState(10)

  const timerRef = useRef(null)

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else if (timeLeft === 0 && isActive) {
      // Switch modes
      if (mode === 'work') {
        setMode('rest')
        setTimeLeft(restDuration)
      } else if (mode === 'rest') {
        setMode('work')
        setTimeLeft(workDuration)
      }
    }

    return () => clearInterval(timerRef.current)
  }, [isActive, timeLeft, mode, workDuration, restDuration])

  const startTimer = () => {
    if (mode === 'idle') {
      setMode('work')
      setTimeLeft(workDuration)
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
