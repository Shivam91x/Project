import React, { useState, useEffect } from 'react'
import { ref, onValue, push, set, remove } from 'firebase/database'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import {
  Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, IconButton
} from '@mui/material'
import { Plus, Trash2, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { getCameraLocations, getIncidentTypes, getSeverityColor, timeAgo } from '../../utils/helpers'
import SkeletonCard from '../../components/Common/SkeletonCard'

export default function IncidentsPage() {
  const { user, role } = useAuth()
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [viewIncident, setViewIncident] = useState(null)
  const [form, setForm] = useState({ title: '', location: '', type: '', description: '', severity: 'medium' })

  useEffect(() => {
    const incRef = ref(db, 'incidents')
    const unsub = onValue(incRef, (s) => {
      if (s.exists()) {
        setIncidents(Object.values(s.val()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))
      } else setIncidents([])
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const handleSubmit = () => {
    const id = Date.now().toString()
    const data = {
      ...form, id,
      timestamp: new Date().toISOString(),
      status: 'open',
      addedBy: user?.email || 'unknown',
      addedByRole: role
    }
    set(ref(db, `incidents/${id}`), data)
    toast.success('Incident Logged!')
    setOpen(false)
    setForm({ title: '', location: '', type: '', description: '', severity: 'medium' })
  }

  const handleDelete = (id) => {
    if (role !== 'admin') return toast.error('Admin only')
    remove(ref(db, `incidents/${id}`))
    toast.success('Incident deleted')
  }

  const sx = {
    '& .MuiOutlinedInput-root': { color: 'white', '& fieldset': { borderColor: '#333' } },
    '& .MuiInputLabel-root': { color: '#666' },
    '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
    '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: '#f97316' },
    '& .MuiSvgIcon-root': { color: '#666' },
  }

  if (loading) return <SkeletonCard count={4} />

  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-white text-xl font-semibold">Incident Log</h2>
        <Button onClick={() => setOpen(true)} startIcon={<Plus size={16} />}
          variant="contained" sx={{ bgcolor: '#f97316', '&:hover': { bgcolor: '#ea580c' } }}>
          Add Incident
        </Button>
      </div>

      <TableContainer className="bg-[#1e1e1e] rounded-lg border border-[#2a2a2a]">
        <Table>
          <TableHead>
            <TableRow>
              {['Title', 'Location', 'Type', 'Severity', 'Added By', 'Time', 'Actions'].map(h => (
                <TableCell key={h} sx={{ color: '#999', borderColor: '#2a2a2a' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {incidents.map(inc => (
              <TableRow key={inc.id} sx={{ '&:hover': { bgcolor: '#1a1a1a' } }}>
                <TableCell sx={{ color: 'white', borderColor: '#2a2a2a' }}>{inc.title}</TableCell>
                <TableCell sx={{ borderColor: '#2a2a2a' }}>
                  <Chip label={inc.location} size="small" sx={{ bgcolor: '#2a2a2a', color: '#999' }} />
                </TableCell>
                <TableCell sx={{ color: '#999', borderColor: '#2a2a2a' }}>{inc.type}</TableCell>
                <TableCell sx={{ borderColor: '#2a2a2a' }}>
                  <Chip label={inc.severity} size="small"
                    sx={{ bgcolor: getSeverityColor(inc.severity) + '20', color: getSeverityColor(inc.severity) }} />
                </TableCell>
                <TableCell sx={{ color: '#999', borderColor: '#2a2a2a', fontSize: '0.75rem' }}>{inc.addedBy}</TableCell>
                <TableCell sx={{ color: '#666', borderColor: '#2a2a2a', fontSize: '0.75rem' }}>{timeAgo(inc.timestamp)}</TableCell>
                <TableCell sx={{ borderColor: '#2a2a2a' }}>
                  <IconButton size="small" onClick={() => setViewIncident(inc)} sx={{ color: '#f97316' }}><Eye size={16} /></IconButton>
                  {role === 'admin' && (
                    <IconButton size="small" onClick={() => handleDelete(inc.id)} sx={{ color: '#ef4444' }}><Trash2 size={16} /></IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e1e1e', color: 'white' } }}>
        <DialogTitle sx={{ color: 'white' }}>Log New Incident</DialogTitle>
        <DialogContent className="space-y-4 pt-2">
          <TextField fullWidth label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} sx={sx} />
          <FormControl fullWidth sx={sx}>
            <InputLabel>Location</InputLabel>
            <Select value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} label="Location">
              {getCameraLocations().map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={sx}>
            <InputLabel>Type</InputLabel>
            <Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} label="Type">
              {getIncidentTypes().map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField fullWidth label="Description" multiline rows={3} value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} sx={sx} />
          <FormControl fullWidth sx={sx}>
            <InputLabel>Severity</InputLabel>
            <Select value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })} label="Severity">
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} sx={{ color: '#999' }}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" sx={{ bgcolor: '#f97316' }}>Submit</Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={!!viewIncident} onClose={() => setViewIncident(null)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e1e1e', color: 'white' } }}>
        <DialogTitle sx={{ color: 'white' }}>{viewIncident?.title}</DialogTitle>
        <DialogContent>
          <div className="space-y-2 text-gray-300">
            <p><span className="text-gray-500">Location:</span> {viewIncident?.location}</p>
            <p><span className="text-gray-500">Type:</span> {viewIncident?.type}</p>
            <p><span className="text-gray-500">Severity:</span> {viewIncident?.severity}</p>
            <p><span className="text-gray-500">Description:</span> {viewIncident?.description}</p>
            <p><span className="text-gray-500">Added by:</span> {viewIncident?.addedBy} ({viewIncident?.addedByRole})</p>
            <p><span className="text-gray-500">Time:</span> {viewIncident?.timestamp}</p>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewIncident(null)} sx={{ color: '#f97316' }}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}
