import React, { useState, useEffect } from 'react'

export default function YouTubeTile({ camera, index }) {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const isOnline = camera.isOnline !== false

  const formatTime = (d) => {
    const pad = (n) => String(n).padStart(2, '0')
    return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  }

  return (
    <div className="relative bg-black rounded-lg overflow-hidden aspect-video group hover:ring-2 hover:ring-orange-500/50 transition-all">
      {isOnline ? (
        <iframe
          src={`https://www.youtube.com/embed/${camera.ytId}?autoplay=1&mute=1&loop=1&playlist=${camera.ytId}&controls=0&modestbranding=1&playsinline=1&rel=0`}
          className="w-full h-full"
          allow="autoplay; encrypted-media"
          allowFullScreen
          title={camera.name}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#111]">
          <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
          <span className="text-gray-600 text-sm mt-2">OFFLINE</span>
        </div>
      )}

      {/* Scanline overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
        }}
      />

      {/* CCTV Overlay */}
      <div className="absolute inset-0 pointer-events-none p-2 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <span className="text-white text-xs bg-black/60 px-2 py-0.5 rounded">{camera.name}</span>
          {isOnline && (
            <span className="flex items-center gap-1 text-xs bg-black/60 px-2 py-0.5 rounded">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-red-400">REC</span>
            </span>
          )}
        </div>
        <div className="flex justify-between items-end">
          <span className="text-green-400 text-[10px] font-mono bg-black/60 px-2 py-0.5 rounded">
            {formatTime(time)}
          </span>
          <span className="text-gray-400 text-[10px] font-mono bg-black/60 px-2 py-0.5 rounded">
            CAM-{String(index + 1).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  )
}
