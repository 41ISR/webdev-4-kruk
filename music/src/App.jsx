import { useState, useEffect } from 'react'
import TrackList from './components/TrackList'
import Stats from './components/Stats'
import './App.css'

function App() {
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [useFallback, setUseFallback] = useState(false)

  // Локальные данные для fallback
  const fallbackTracks = [
    {
      id: 1,
      name: "плохохорошо",
      artists: ["iskrit", "ioneweb"],
      album: "плохохорошо",
      albumArt: "https://i.scdn.co/image/ab67616d000048516f51139efce47d2e01da8052",
      duration: "2:59",
      popularity: 30
    },
    {
      id: 2,
      name: "мимо",
      artists: ["iskrit"],
      album: "мимо",
      albumArt: "https://i.scdn.co/image/ab67616d000048513dd1ad945d21551ad89db365",
      duration: "2:20",
      popularity: 33
    },
    {
      id: 3,
      name: "закрой глаза",
      artists: ["iskrit", "1ubok"],
      album: "закрой глаза",
      albumArt: "https://i.scdn.co/image/ab67616d000048514018b563eae5d5342d6469ec",
      duration: "2:18",
      popularity: 31
    },
    {
      id: 4,
      name: "Good 4 U",
      artists: ["Olivia Rodrigo"],
      album: "SOUR",
      albumArt: "https://i.scdn.co/image/ab67616d0000b273a91c10fe9472b4c5b6c2a7d3",
      duration: "2:58",
      popularity: 89
    },
    {
      id: 5,
      name: "Heat Waves",
      artists: ["Glass Animals"],
      album: "Dreamland",
      albumArt: "https://i.scdn.co/image/ab67616d0000b2734c1bc5d8c9c6c6b5c5c5c5c5",
      duration: "3:58",
      popularity: 93
    }
  ]

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('Попытка загрузки данных с API...')
        
        // Пробуем несколько вариантов получения данных
        const urls = [
          '/api/songs.json', // Через прокси Vite
          'https://kitek.ktkv.dev/songs.json', // Прямой запрос
          'https://corsproxy.io/?https://kitek.ktkv.dev/songs.json' // CORS прокси
        ]
        
        let success = false
        
        for (let i = 0; i < urls.length; i++) {
          try {
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 5000)
            
            console.log(`Попытка ${i + 1}: ${urls[i]}`)
            
            const response = await fetch(urls[i], {
              signal: controller.signal,
              mode: i === 0 ? 'cors' : 'no-cors',
              headers: {
                'Accept': 'application/json',
              }
            })
            
            clearTimeout(timeoutId)
            
            if (response.ok) {
              const data = await response.json()
              console.log(`Успешно! Получено ${data.length} треков`)
              setTracks(data)
              setUseFallback(false)
              success = true
              break
            }
          } catch (fetchError) {
            console.log(`Попытка ${i + 1} не удалась:`, fetchError.message)
            continue
          }
        }
        
        if (!success) {
          throw new Error('Не удалось подключиться к API')
        }
        
      } catch (err) {
        console.warn('Используются локальные данные:', err.message)
        setError(`Не удалось загрузить данные с сервера. Показываем демо-данные.`)
        setTracks(fallbackTracks)
        setUseFallback(true)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const calculateTotalDuration = () => {
    const tracksToCalculate = tracks.length > 0 ? tracks : fallbackTracks
    return tracksToCalculate.reduce((total, track) => {
      try {
        if (track.duration && typeof track.duration === 'string') {
          const [minutes, seconds] = track.duration.split(':').map(Number)
          if (!isNaN(minutes) && !isNaN(seconds)) {
            return total + minutes * 60 + seconds
          }
        }
        return total
      } catch {
        return total
      }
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

  const handleRetry = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Пробуем самый надежный способ
      const response = await fetch('https://corsproxy.io/?https://kitek.ktkv.dev/songs.json')
      if (response.ok) {
        const data = await response.json()
        setTracks(data)
        setUseFallback(false)
      } else {
        throw new Error('API недоступен')
      }
    } catch (err) {
      setError('Сервер временно недоступен. Используем локальные данные.')
      setTracks(fallbackTracks)
      setUseFallback(true)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container">
        <h1>🎵 Музыкальная коллекция</h1>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Загрузка треков...</p>
        </div>
      </div>
    )
  }

  const displayTracks = tracks.length > 0 ? tracks : fallbackTracks

  return (
    <div className="container">
      <h1>🎵 Музыкальная коллекция</h1>
      
      {error && (
        <div className="error-notice">
          <p>⚠️ {error}</p>
          <button onClick={handleRetry} className="retry-btn">
            Попробовать снова
          </button>
        </div>
      )}
      
      {useFallback && (
        <div className="demo-notice">
          🎵 Используются демонстрационные данные
        </div>
      )}
      
      <Stats 
        totalTracks={displayTracks.length} 
        totalDuration={formatDuration(calculateTotalDuration())}
      />
      
      <TrackList tracks={displayTracks} />
      
      <div className="data-source">
        Источник данных: {useFallback ? 'локальный' : 'API (kitek.ktkv.dev)'}
      </div>
    </div>
  )
}

export default App