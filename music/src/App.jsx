import { useState, useEffect } from 'react'
import TrackList from './components/TrackList'
import Stats from './components/Stats'
import './App.css'

function App() {
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('https://kitek.ktkv.dev/songs.json')
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setTracks(data)
      } catch (err) {
        setError(err.message)
        console.error('Error fetching data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const calculateTotalDuration = () => {
    return tracks.reduce((total, track) => {
      // Преобразуем строку формата "mm:ss" в секунды
      const [minutes, seconds] = track.duration.split(':').map(Number)
      return total + minutes * 60 + seconds
    }, 0)
  }

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Загрузка треков...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">Ошибка: {error}</div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Моя музыкальная коллекция</h1>
      
      <Stats 
        totalTracks={tracks.length} 
        totalDuration={formatDuration(calculateTotalDuration())}
      />
      
      <TrackList tracks={tracks} />
    </div>
  )
}

export default App