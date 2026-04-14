import React, { useState, useEffect } from 'react'
import { Badge, IconButton, Chip, Avatar } from '@mui/material'
import { Bell, Cloud } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ref, onValue } from 'firebase/database'
import { db } from '../../firebase/config'
import { format } from 'date-fns'

export default function Topbar({ title }) {
  const { user, role } = useAuth()
  const [time, setTime] = useState(new Date())
  const [weather, setWeather] = useState('Loading...')
  const [alertCount, setAlertCount] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    fetch('https://wttr.in/Indore?format=3')
      .then(r => r.text())
      .then(t => setWeather(t.trim()))
      .catch(() => setWeather('Weather unavailable'))
  }, [])

  useEffect(() => {
    const alertRef = ref(db, 'alerts')
    const unsub = onValue(alertRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val()
        const pending = Object.values(data).filter(a => a.status === 'pending')
        setAlertCount(pending.length)
      }
    })
    return () => unsub()
  }, [])

  return (
    <div className="h-16 bg-[#111111] border-b border-[#2a2a2a] flex items-center justify-between px-6">
      <h1 className="text-white font-semibold text-lg">{title}</h1>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 text-gray-400 text-sm">
          <Cloud size={16} />
          <span>{weather}</span>
        </div>

        <span className="text-gray-400 text-sm font-mono hidden md:block">
          {format(time, 'dd/MM/yyyy HH:mm:ss')}
        </span>

        <IconButton sx={{ color: '#f97316' }}>
          <Badge badgeContent={alertCount} color="error">
            <Bell size={20} />
          </Badge>
        </IconButton>

        <div className="hidden md:flex items-center gap-2">
          <Avatar sx={{ width: 32, height: 32, bgcolor: '#f97316', fontSize: '0.8rem' }}>
            {user?.email?.[0]?.toUpperCase()}
          </Avatar>
          <Chip
            label={role?.toUpperCase()}
            size="small"
            sx={{ bgcolor: '#f97316', color: 'white', fontSize: '0.65rem', height: 20 }}
          />
        </div>
      </div>
    </div>
  )
}
