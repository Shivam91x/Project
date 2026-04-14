import React, { useState, useEffect } from 'react'
import { ref, onValue, set, remove } from 'firebase/database'
import { db } from '../../firebase/config'
import {
  Button, TextField, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem
} from '@mui/material'
import { Plus, Trash2, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import SkeletonCard from '../../components/Common/SkeletonCard'

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', role: 'student', department: '' })

  useEffect(() => {
    const usersRef = ref(db, 'users')
    const unsub = onValue(usersRef, (s) => {
      if (s.exists()) setUsers(Object.values(s.val()))
      else setUsers([])
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const handleAdd = () => {
    const id = Date.now().toString()
    set(ref(db, `users/${id}`), {
      ...form, id, status: 'active',
      lastLogin: new Date().toISOString()
    })
    toast.success('User added')
    setOpen(false)
    setForm({ name: '', email: '', role: 'student', department: '' })
  }

  const handleDelete = (id) => {
    remove(ref(db, `users/${id}`))
    toast.success('User deleted')
  }

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const sx = {
    '& .MuiOutlinedInput-root': { color: 'white', '& fieldset': { borderColor: '#333' } },
    '& .MuiInputLabel-root': { color: '#666' },
    '& .MuiSvgIcon-root': { color: '#666' },
  }

  if (loading) return <SkeletonCard count={4} />

  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        <h2 className="text-white text-xl font-semibold">User Management</h2>
        <div className="flex gap-2">
          <TextField size="small" placeholder="Search users..." value={search}
            onChange={e => setSearch(e.target.value)}
            InputProps={{ startAdornment: <Search size={16} className="text-gray-500 mr-2" /> }}
            sx={{ ...sx, width: 200 }} />
          <Button onClick={() => setOpen(true)} startIcon={<Plus size={16} />}
            variant="contained" sx={{ bgcolor: '#f97316', '&:hover': { bgcolor: '#ea580c' } }}>
            Add User
          </Button>
        </div>
      </div>

      <TableContainer className="bg-[#1e1e1e] rounded-lg border border-[#2a2a2a]">
        <Table>
          <TableHead>
            <TableRow>
              {['Name', 'Email', 'Role', 'Department', 'Status', 'Actions'].map(h => (
                <TableCell key={h} sx={{ color: '#999', borderColor: '#2a2a2a' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map(u => (
              <TableRow key={u.id}>
                <TableCell sx={{ color: 'white', borderColor: '#2a2a2a' }}>{u.name}</TableCell>
                <TableCell sx={{ color: '#999', borderColor: '#2a2a2a' }}>{u.email}</TableCell>
                <TableCell sx={{ borderColor: '#2a2a2a' }}>
                  <Chip label={u.role} size="small" sx={{ bgcolor: '#f97316', color: 'white' }} />
                </TableCell>
                <TableCell sx={{ color: '#999', borderColor: '#2a2a2a' }}>{u.department}</TableCell>
                <TableCell sx={{ borderColor: '#2a2a2a' }}>
                  <Chip label={u.status} size="small"
                    sx={{ bgcolor: u.status === 'active' ? '#22c55e20' : '#ef444420', color: u.status === 'active' ? '#22c55e' : '#ef4444' }} />
                </TableCell>
                <TableCell sx={{ borderColor: '#2a2a2a' }}>
                  <IconButton onClick={() => handleDelete(u.id)} sx={{ color: '#ef4444' }} size="small">
                    <Trash2 size={16} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e1e1e', color: 'white' } }}>
        <DialogTitle sx={{ color: 'white' }}>Add User</DialogTitle>
        <DialogContent className="space-y-4 pt-2">
          <TextField fullWidth label="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} sx={sx} />
          <TextField fullWidth label="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} sx={sx} />
          <FormControl fullWidth sx={sx}>
            <InputLabel>Role</InputLabel>
            <Select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} label="Role">
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="security">Security</MenuItem>
              <MenuItem value="student">Student</MenuItem>
            </Select>
          </FormControl>
          <TextField fullWidth label="Department" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} sx={sx} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} sx={{ color: '#999' }}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained" sx={{ bgcolor: '#f97316' }}>Add</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}
