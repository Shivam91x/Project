import React, { useState, useEffect } from 'react'
import { ref, onValue, update, set } from 'firebase/database'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import { Button, TextField, Chip, FormControl, InputLabel, Select, MenuItem } from '@mui/material'
import AlertFeed from '../../components/Alerts/AlertFeed'
import { getCameraLocations, getIncidentTypes } from '../../utils/helpers'
import toast from 'react-hot-toast'

export default function SecurityDashboard() {
  const { user, role } = useAuth()
  const [cameras, setCameras] = useState({})
  const [form, setForm] = useState({ location: '', type: '', description: '' })

  useEffect(() => {
    const unsub = onValue(ref(db, 'cameras'), s => { if (s.exists()) setCameras(s.val()) })
    return () => unsub()
  }, [])

  const camValues = Object.values(cameras)
  const live = camValues.filter(c => c.isOnline).length || 6
  const offline = camValues.length > 0 ? camValues.length - live : 2

  const handleIncident = () => {
    if (!form.location || !form.type) return toast.error('Fill required fields')
    const id = Date.now().toString()
    set(ref(db, `incidents/${id}`), {
      id, title: form.type, ...form,
      severity: 'medium',
      timestamp: new Date().toISOString(),
      status: 'open',
      addedBy: user?.email,
      addedByRole: role
    })
    toast.success('Incident reported — Admin notified!')
    setForm({ location: '', type: '', description: '' })
  }

  const sx = {
    '& .MuiOutlinedInput-root': { color: 'white', '& fieldset': { borderColor: '#333' } },
    '& .MuiInputLabel-root': { color: '#666' },
    '& .MuiSvgIcon-root': { color: '#666' },
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
          <h3 className="text-white font-semibold mb-3">Live Alert Feed</h3>
          <AlertFeed limit={15} showResolve={true} />
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
            <h3 className="text-white font-semibold mb-3">Camera Status</h3>
            <div className="flex gap-4">
              <Chip label={`${live} Live`} sx={{ bgcolor: '#22c55e20', color: '#22c55e' }} />
              <Chip label={`${offline} Offline`} sx={{ bgcolor: '#ef444420', color: '#ef4444' }} />
            </div>
          </div>

          <div className="bg-[#1e1e1e] rounded-lg p-4 border border-[#2a2a2a]">
            <h3 className="text-white font-semibold mb-3">Quick Incident Report</h3>
            <div className="space-y-3">
              <FormControl fullWidth size="small" sx={sx}>
                <InputLabel>Location</InputLabel>
                <Select value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} label="Location">
                  {getCameraLocations().map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl fullWidth size="small" sx={sx}>
                <InputLabel>Type</InputLabel>
                <Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} label="Type">
                  {getIncidentTypes().map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
              <TextField fullWidth size="small" label="Description" multiline rows={2}
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} sx={sx} />
              <Button fullWidth variant="contained" onClick={handleIncident}
                sx={{ bgcolor: '#f97316', '&:hover': { bgcolor: '#ea580c' } }}>
                Submit Incident
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
