import React, { useState, useEffect } from 'react'
import { ref, onValue, set } from 'firebase/database'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import { Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Chip } from '@mui/material'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AnnouncementsPage() {
  const { user, role } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', description: '' })

  useEffect(() => {
    const annRef = ref(db, 'announcements')
    const unsub = onValue(annRef, (s) => {
      if (s.exists()) {
        setAnnouncements(Object.values(s.val()).sort((a, b) => new Date(b.date) - new Date(a.date)))
      }
    })
    return () => unsub()
  }, [])

  const handleAdd = () => {
    const id = Date.now().toString()
    set(ref(db, `announcements/${id}`), {
      id, ...form,
      date: new Date().toISOString(),
      addedBy: user?.email,
      isNew: true
    })
    toast.success('Announcement published!')
    setOpen(false)
    setForm({ title: '', description: '' })
  }

  const sx = {
    '& .MuiOutlinedInput-root': { color: 'white', '& fieldset': { borderColor: '#333' } },
    '& .MuiInputLabel-root': { color: '#666' },
  }

  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-white text-xl font-semibold">Announcements</h2>
        {role === 'admin' && (
          <Button onClick={() => setOpen(true)} startIcon={<Plus size={16} />}
            variant="contained" sx={{ bgcolor: '#f97316', '&:hover': { bgcolor: '#ea580c' } }}>
            New Announcement
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {announcements.map(a => (
          <div key={a.id} className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-white font-semibold">{a.title}</h3>
              {a.isNew && <Chip label="New" size="small" sx={{ bgcolor: '#f97316', color: 'white', height: 20, fontSize: '0.6rem' }} />}
            </div>
            <p className="text-gray-400 text-sm">{a.description}</p>
            <p className="text-gray-600 text-xs mt-2">By {a.addedBy} • {new Date(a.date).toLocaleDateString()}</p>
          </div>
        ))}
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e1e1e', color: 'white' } }}>
        <DialogTitle sx={{ color: 'white' }}>New Announcement</DialogTitle>
        <DialogContent className="space-y-4 pt-2">
          <TextField fullWidth label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} sx={sx} />
          <TextField fullWidth label="Description" multiline rows={4} value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} sx={sx} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} sx={{ color: '#999' }}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained" sx={{ bgcolor: '#f97316' }}>Publish</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}
