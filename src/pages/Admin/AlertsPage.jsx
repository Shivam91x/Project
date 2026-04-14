import React, { useState, useEffect } from 'react'
import { ref, onValue, update } from 'firebase/database'
import { db } from '../../firebase/config'
import { MenuItem, Select, FormControl, InputLabel } from '@mui/material'
import AlertItem from '../../components/Alerts/AlertItem'
import SkeletonCard from '../../components/Common/SkeletonCard'
import { getCameraLocations, filterToday, filterThisWeek } from '../../utils/helpers'

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [severity, setSeverity] = useState('all')
  const [location, setLocation] = useState('all')
  const [timeFilter, setTimeFilter] = useState('all')

  useEffect(() => {
    const alertRef = ref(db, 'alerts')
    const unsub = onValue(alertRef, (s) => {
      if (s.exists()) {
        setAlerts(Object.values(s.val()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))
      }
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const handleResolve = (id) => update(ref(db, `alerts/${id}`), { status: 'resolved' })

  let filtered = [...alerts]
  if (severity !== 'all') filtered = filtered.filter(a => a.severity === severity)
  if (location !== 'all') filtered = filtered.filter(a => a.location === location)
  if (timeFilter === 'today') filtered = filterToday(filtered)
  if (timeFilter === 'week') filtered = filterThisWeek(filtered)

  const sx = {
    '& .MuiOutlinedInput-root': { color: 'white', '& fieldset': { borderColor: '#333' } },
    '& .MuiInputLabel-root': { color: '#666' },
    '& .MuiSvgIcon-root': { color: '#666' },
    minWidth: 130,
  }

  if (loading) return <SkeletonCard count={6} />

  return (
    <div className="animate-fadeIn space-y-4">
      <div className="flex flex-wrap gap-3">
        <FormControl size="small" sx={sx}>
          <InputLabel>Severity</InputLabel>
          <Select value={severity} onChange={e => setSeverity(e.target.value)} label="Severity">
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="low">Low</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={sx}>
          <InputLabel>Location</InputLabel>
          <Select value={location} onChange={e => setLocation(e.target.value)} label="Location">
            <MenuItem value="all">All</MenuItem>
            {getCameraLocations().map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={sx}>
          <InputLabel>Time</InputLabel>
          <Select value={timeFilter} onChange={e => setTimeFilter(e.target.value)} label="Time">
            <MenuItem value="all">All Time</MenuItem>
            <MenuItem value="today">Today</MenuItem>
            <MenuItem value="week">This Week</MenuItem>
          </Select>
        </FormControl>
      </div>

      <div className="space-y-2">
        {filtered.map(a => <AlertItem key={a.id} alert={a} onResolve={handleResolve} />)}
        {filtered.length === 0 && <p className="text-gray-500 text-center py-8">No alerts match filters</p>}
      </div>
    </div>
  )
}
