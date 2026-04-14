import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from './LoadingSpinner'

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, role, loading } = useAuth()

  if (loading) return <LoadingSpinner message="Checking authentication..." />
  if (!user) return <Navigate to="/" replace />
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/" replace />

  return children
}
