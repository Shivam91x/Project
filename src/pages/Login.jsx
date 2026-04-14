import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TextField, Button, Box, Typography, CircularProgress } from '@mui/material'
import { Shield } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const role = await login(email, password)
      toast.success(`Welcome! Logged in as ${role}`)
      if (role === 'admin') navigate('/admin')
      else if (role === 'security') navigate('/security')
      else navigate('/student')
    } catch (err) {
      toast.error('Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="animate-fadeIn w-full max-w-md">
        <Box className="bg-[#111111] border border-[#2a2a2a] rounded-2xl p-8 shadow-2xl">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-8 h-8 text-orange-500" />
            </div>
            <Typography variant="h5" className="text-white font-bold">CDGI Smart Campus</Typography>
            <Typography className="text-gray-500 text-sm mt-1">Surveillance & Guidance System</Typography>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'white',
                  '& fieldset': { borderColor: '#333' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316' },
                },
                '& .MuiInputLabel-root': { color: '#666' },
                '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'white',
                  '& fieldset': { borderColor: '#333' },
                  '&:hover fieldset': { borderColor: '#f97316' },
                  '&.Mui-focused fieldset': { borderColor: '#f97316' },
                },
                '& .MuiInputLabel-root': { color: '#666' },
                '& .MuiInputLabel-root.Mui-focused': { color: '#f97316' },
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                bgcolor: '#f97316',
                '&:hover': { bgcolor: '#ea580c' },
                py: 1.5,
                fontWeight: 'bold',
                fontSize: '1rem',
              }}
            >
              {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Login'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Typography className="text-gray-600 text-xs">
              Demo: admin@cdgi.edu / admin123
            </Typography>
          </div>
        </Box>
        <Typography className="text-center text-gray-600 text-xs mt-4">
          Smart Campus Surveillance & Guidance System
        </Typography>
      </div>
    </div>
  )
}
