import React, { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import { Chip } from '@mui/material'
import { MapPin, AlertTriangle, CheckCircle, Cloud } from 'lucide-react'
import { format } from 'date-fns'
import { useNavigate } from 'react-router-dom'

const quickNav = [
  { label: 'Library', icon: '📚', dest: 'Library Block' },
  { label: 'Canteen', icon: '🍔', dest: 'Canteen' },
  { label: 'Admin', icon: '🏢', dest: 'Admin Block' },
  { label: 'Sports', icon: '⚽', dest: 'Sports Ground' },
  { label: 'Hostel', icon: '🏠', dest: 'Boys Hostel' },
  { label: 'Parking', icon: '🅿️', dest: 'Parking Area' },
]

export default function StudentDashboard() {
  const { user } = useAuth()
  const [highAlert, setHighAlert] = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [weather, setWeather] = useState('Loading...')
  const navigate = useNavigate()

  useEffect(() => {
    const u1 = onValue(ref(db, 'alerts'), s => {
      if (s.exists()) {
        const high = Object.values(s.val()).find(a => a.severity === 'high' && a.status === 'pending')
        setHighAlert(high || null)
      }
    })
    const u2 = onValue(ref(db, 'announcements'), s => {
      if (s.exists()) setAnnouncements(Object.values(s.val()).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3))
    })
    fetch('https://wttr.in/Indore?format=3').then(r => r.text()).then(t => setWeather(t.trim())).catch(() => {})
    return () => { u1(); u2() }
  }, [])

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Emergency Banner */}
      {highAlert ? (
        <div className="bg-red-500/10 border border-red-500 rounded-lg p-4 animate-pulse">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-500" size={24} />
            <div>
              <p className="text-red-400 font-bold">⚠️ Alert at {highAlert.location}</p>
              <p className="text-red-300 text-sm">{highAlert.type}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-green-500/10 border border-green-500 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-500" size={24} />
            <p className="text-green-400 font-semibold">✅ Campus All Clear</p>
          </div>
        </div>
      )}

      {/* Welcome */}
      <div className="bg-[#1e1e1e] rounded-lg p-6 border border-[#2a2a2a]">
        <h2 className="text-white text-xl font-bold">Welcome, {user?.email?.split('@')[0]}!</h2>
        <div className="flex gap-4 mt-2 text-gray-400 text-sm">
          <span>{format(new Date(), 'EEEE, MMMM d, yyyy')}</span>
          <span className="flex items-center gap-1"><Cloud size={14} /> {weather}</span>
        </div>
      </div>

      {/* Quick Navigation */}
      <div>
        <h3 className="text-white font-semibold mb-3">Quick Navigation</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickNav.map(q => (
            <button key={q.label} onClick={() => navigate('/student/map', { state: { destination: q.dest } })}
              className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg p-4 text-center hover:border-orange-500 transition-all">
              <span className="text-2xl">{q.icon}</span>
              <p className="text-white text-sm mt-2">{q.label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Announcements */}
      <div>
        <h3 className="text-white font-semibold mb-3">Announcements</h3>
        <div className="space-y-2">
          {announcements.map(a => (
            <div key={a.id} className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg p-4">
              <div className="flex items-center gap-2">
                <h4 className="text-white font-medium">{a.title}</h4>
                {a.isNew && <Chip label="New" size="small" sx={{ bgcolor: '#f97316', color: 'white', height: 18, fontSize: '0.6rem' }} />}
              </div>
              <p className="text-gray-400 text-sm mt-1">{a.description}</p>
            </div>
          ))}
          {announcements.length === 0 && <p className="text-gray-500">No announcements</p>}
        </div>
      </div>
    </div>
  )
}
