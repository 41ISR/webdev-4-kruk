import React, { useState } from 'react'
import './TrackItem.css'

const TrackItem = ({ track, number }) => {
  const [isPlaying, setIsPlaying] = useState(false)

  const handlePlayClick = () => {
    setIsPlaying(!isPlaying)
    // Здесь можно добавить логику для реального воспроизведения трека
    console.log(`${isPlaying ? 'Pausing' : 'Playing'}: ${track.name}`)
  }

  return (
    <li className="track-item">
      <div className="track-number">{number}</div>
      <div className="track-main">
        <img
          src={track.albumArt || 'https://via.placeholder.com/60'}
          alt={track.album || track.name}
          className="album-art"
          loading="lazy"
        />
        <div className="track-info">
          <div className="track-name">{track.name}</div>
          <div className="track-artists">{track.artists?.join(', ') || 'Неизвестный исполнитель'}</div>
          <div className="track-album">{track.album || 'Без альбома'}</div>
        </div>
      </div>
      <div className="track-meta">
        <div className="duration">{track.duration || '0:00'}</div>
        <div className="popularity">♪ {track.popularity || 0}</div>
      </div>
      <button 
        className="play-button"
        onClick={handlePlayClick}
        aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
      >
        {isPlaying ? '⏸' : '▶'}
      </button>
    </li>
  )
}

export default TrackItem