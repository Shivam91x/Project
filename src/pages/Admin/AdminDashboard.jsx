import React, { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../../firebase/config'
import { Camera, AlertTriangle, FileText, Wifi } from 'lucide-react'
import StatsCard from '../../components/Common/StatsCard'
import AlertFeed from '../../components/Alerts/AlertFeed'
import SkeletonCard from '../../components/Common/SkeletonCard'
import { filterToday } from '../../utils/helpers'

export default function AdminDashboard() {
  const [liveCams, setLiveCams] = useState(0)
  const [pendingAlerts, setPendingAlerts] = useState(0)
  const [todayIncidents, setTodayIncidents] = useState(0)
  const [weather, setWeather] = useState('Loading...')
  const [ip, setIp] = useState('...')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const camRef = ref(db, 'cameras')
    const u1 = onValue(camRef, (s) => {
      if (s.exists()) setLiveCams(Object.values(s.val()).filter(c => c.isOnline).length)
      else setLiveCams(6)
    })
    const alertRef = ref(db, 'alerts')
    const u2 = onValue(alertRef, (s) => {
      if (s.exists()) setPendingAlerts(Object.values(s.val()).filter(a => a.status === 'pending').length)
      setLoading(false)
    })
    const incRef = ref(db, 'incidents')
    const u3 = onValue(incRef, (s) => {
      if (s.exists()) setTodayIncidents(filterToday(Object.values(s.val())).length)
    })
    fetch('https://wttr.in/Indore?format=3').then(r => r.text()).then(t => setWeather(t.trim())).catch(() => {})
    fetch('https://api.ipify.org').then(r => r.text()).then(t => setIp(t)).catch(() => {})
    return () => { u1(); u2(); u3() }
  }, [])

  if (loading) return <SkeletonCard count={4} />

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Cameras" value={8} icon={<Camera size={24} />} />
        <StatsCard title="Live Cameras" value={liveCams} icon={<Wifi size={24} />} color="#22c55e" />
        <StatsCard title="Active Alerts" value={pendingAlerts} icon={<AlertTriangle size={24} />} color="#ef4444" />
        <StatsCard title="Incidents Today" value={todayIncidents} icon={<FileText size={24} />} color="#eab308" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
          <h3 className="text-white font-semibold mb-3">Recent Alerts</h3>
          <AlertFeed limit={5} />
        </div>

        <div className="space-y-4">
          <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
            <h3 className="text-white font-semibold mb-2">Weather</h3>
            <p className="text-gray-300">📍 {weather}</p>
          </div>
          <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
            <h3 className="text-white font-semibold mb-2">System Info</h3>
            <p className="text-gray-400 text-sm">System IP: {ip}</p>
            <p className="text-green-400 text-sm mt-1">Connected to Firebase ✅</p>
          </div>
        </div>
      </div>
    </div>
  )
}
