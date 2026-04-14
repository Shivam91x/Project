import React, { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../../firebase/config'
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { AlertTriangle, FileText, Camera, Clock } from 'lucide-react'
import StatsCard from '../../components/Common/StatsCard'
import { filterToday, filterThisWeek } from '../../utils/helpers'
import { format, subDays, isToday } from 'date-fns'

export default function AnalyticsPage() {
  const [alerts, setAlerts] = useState([])
  const [incidents, setIncidents] = useState([])
  const [cameras, setCameras] = useState({})

  useEffect(() => {
    const u1 = onValue(ref(db, 'alerts'), s => { if (s.exists()) setAlerts(Object.values(s.val())) })
    const u2 = onValue(ref(db, 'incidents'), s => { if (s.exists()) setIncidents(Object.values(s.val())) })
    const u3 = onValue(ref(db, 'cameras'), s => { if (s.exists()) setCameras(s.val()) })
    return () => { u1(); u2(); u3() }
  }, [])

  const alertsToday = filterToday(alerts).length
  const incidentsWeek = filterThisWeek(incidents).length
  const camValues = Object.values(cameras)
  const liveCams = camValues.filter(c => c.isOnline).length
  const offlineCams = camValues.length > 0 ? camValues.length - liveCams : 2

  // Alerts by location
  const locationCounts = {}
  alerts.forEach(a => { locationCounts[a.location] = (locationCounts[a.location] || 0) + 1 })
  const locationData = Object.entries(locationCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6)

  // Last 7 days incidents
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i)
    const dayStr = format(d, 'yyyy-MM-dd')
    const count = incidents.filter(inc => format(new Date(inc.timestamp), 'yyyy-MM-dd') === dayStr).length
    return { name: format(d, 'EEE'), count, isToday: isToday(d) }
  })

  // Hourly alerts today
  const hourly = Array.from({ length: 24 }, (_, h) => {
    const count = filterToday(alerts).filter(a => new Date(a.timestamp).getHours() === h).length
    return { hour: `${h}:00`, count }
  })

  // Peak hour
  const peakHour = hourly.reduce((a, b) => a.count > b.count ? a : b, { hour: '-', count: 0 })

  // Most active camera
  const camCounts = {}
  alerts.forEach(a => { camCounts[a.location] = (camCounts[a.location] || 0) + 1 })
  const mostActive = Object.entries(camCounts).sort((a, b) => b[1] - a[1])[0]

  const pieData = [
    { name: 'Live', value: liveCams || 6 },
    { name: 'Offline', value: offlineCams || 2 },
  ]

  return (
    <div className="animate-fadeIn space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Alerts Today" value={alertsToday} icon={<AlertTriangle size={24} />} color="#ef4444" />
        <StatsCard title="Incidents This Week" value={incidentsWeek} icon={<FileText size={24} />} color="#eab308" />
        <StatsCard title="Most Active Camera" value={mostActive ? 1 : 0} icon={<Camera size={24} />}
          subtitle={mostActive?.[0] || 'N/A'} />
        <StatsCard title="Peak Hour" value={peakHour.count} icon={<Clock size={24} />}
          subtitle={peakHour.hour} color="#3b82f6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
          <h3 className="text-white font-semibold mb-4">Incidents - Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={last7}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333', color: '#fff' }} />
              <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
          <h3 className="text-white font-semibold mb-4">Camera Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label>
                <Cell fill="#22c55e" />
                <Cell fill="#ef4444" />
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333', color: '#fff' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
          <h3 className="text-white font-semibold mb-4">Today's Alerts by Hour</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={hourly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="hour" stroke="#666" interval={3} />
              <YAxis stroke="#666" />
              <Tooltip contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333', color: '#fff' }} />
              <Line type="monotone" dataKey="count" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
          <h3 className="text-white font-semibold mb-4">Alerts by Location</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={locationData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis type="number" stroke="#666" />
              <YAxis type="category" dataKey="name" stroke="#666" width={100} />
              <Tooltip contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333', color: '#fff' }} />
              <Bar dataKey="count" fill="#f97316" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
