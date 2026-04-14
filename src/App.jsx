import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/Common/ProtectedRoute'
import Layout from './components/Layout/Layout'
import Login from './pages/Login'
import AdminDashboard from './pages/Admin/AdminDashboard'
import CamerasPage from './pages/Admin/CamerasPage'
import AlertsPage from './pages/Admin/AlertsPage'
import IncidentsPage from './pages/Admin/IncidentsPage'
import AnalyticsPage from './pages/Admin/AnalyticsPage'
import MapPage from './pages/Admin/MapPage'
import UsersPage from './pages/Admin/UsersPage'
import AnnouncementsPage from './pages/Admin/AnnouncementsPage'
import SecurityDashboard from './pages/Security/SecurityDashboard'
import SecurityAlerts from './pages/Security/SecurityAlerts'
import SecurityIncidents from './pages/Security/SecurityIncidents'
import SecurityCameras from './pages/Security/SecurityCameras'
import StudentDashboard from './pages/Student/StudentDashboard'
import StudentMap from './pages/Student/StudentMap'
import LocationGuidance from './pages/Student/LocationGuidance'
import StudentAnnouncements from './pages/Student/Announcements'
import useAlertGenerator from './hooks/useAlertGenerator'

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#f97316' },
    background: { default: '#0a0a0a', paper: '#1e1e1e' },
  },
  typography: { fontFamily: '"Inter", "Roboto", sans-serif' },
})

function AlertGeneratorWrapper() {
  const { user } = useAuth()
  if (user) useAlertGenerator()
  return null
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']}><Layout title="Admin Dashboard" /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/cameras" element={<CamerasPage />} />
        <Route path="/admin/alerts" element={<AlertsPage />} />
        <Route path="/admin/incidents" element={<IncidentsPage />} />
        <Route path="/admin/analytics" element={<AnalyticsPage />} />
        <Route path="/admin/map" element={<MapPage />} />
        <Route path="/admin/users" element={<UsersPage />} />
        <Route path="/admin/announcements" element={<AnnouncementsPage />} />
      </Route>

      {/* Security Routes */}
      <Route element={<ProtectedRoute allowedRoles={['security']}><Layout title="Security Dashboard" /></ProtectedRoute>}>
        <Route path="/security" element={<SecurityDashboard />} />
        <Route path="/security/alerts" element={<SecurityAlerts />} />
        <Route path="/security/incidents" element={<SecurityIncidents />} />
        <Route path="/security/cameras" element={<SecurityCameras />} />
      </Route>

      {/* Student Routes */}
      <Route element={<ProtectedRoute allowedRoles={['student']}><Layout title="Student Portal" /></ProtectedRoute>}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/map" element={<StudentMap />} />
        <Route path="/student/guidance" element={<LocationGuidance />} />
        <Route path="/student/announcements" element={<StudentAnnouncements />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <AlertGeneratorWrapper />
          <AppRoutes />
        </BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1e1e1e', color: '#fff', border: '1px solid #333' },
        }} />
      </AuthProvider>
    </ThemeProvider>
  )
}
