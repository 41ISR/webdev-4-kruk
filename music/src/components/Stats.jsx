import React from 'react'

const Stats = ({ totalTracks, totalDuration }) => {
  return (
    <div className="stats">
      <div className="total-tracks">Всего треков: {totalTracks}</div>
      <div className="total-duration">Общая длительность: {totalDuration}</div>
    </div>
  )
}

export default Stats