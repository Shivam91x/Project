import React, { useState, useEffect } from 'react'
import { Box, Typography } from '@mui/material'

export default function StatsCard({ title, value, icon, color = '#f97316', subtitle }) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const target = typeof value === 'number' ? value : parseInt(value) || 0
    if (target === 0) { setDisplayValue(0); return }
    let current = 0
    const step = Math.max(1, Math.floor(target / 20))
    const timer = setInterval(() => {
      current += step
      if (current >= target) { setDisplayValue(target); clearInterval(timer) }
      else setDisplayValue(current)
    }, 50)
    return () => clearInterval(timer)
  }, [value])

  return (
    <Box className="bg-[#1e1e1e] rounded-lg p-5 border border-[#2a2a2a] hover:border-orange-500/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <Typography className="text-gray-400 text-sm">{title}</Typography>
        <Box sx={{ color }} className="opacity-80">{icon}</Box>
      </div>
      <Typography className="text-3xl font-bold text-white">{displayValue}</Typography>
      {subtitle && <Typography className="text-xs text-gray-500 mt-1">{subtitle}</Typography>}
    </Box>
  )
}
