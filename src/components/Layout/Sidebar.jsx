import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { IconButton, Chip, Tooltip } from '@mui/material'
import {
  LayoutDashboard, Camera, AlertTriangle, FileText, BarChart3,
  Map, Users, Shield, ChevronLeft, ChevronRight, LogOut, Bell, Megaphone
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const adminLinks = [
  { to: '/admin', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/admin/cameras', icon: <Camera size={20} />, label: 'Cameras' },
  { to: '/admin/alerts', icon: <AlertTriangle size={20} />, label: 'Alerts' },
  { to: '/admin/incidents', icon: <FileText size={20} />, label: 'Incidents' },
  { to: '/admin/analytics', icon: <BarChart3 size={20} />, label: 'Analytics' },
  { to: '/admin/map', icon: <Map size={20} />, label: 'Campus Map' },
  { to: '/admin/users', icon: <Users size={20} />, label: 'Users' },
  { to: '/admin/announcements', icon: <Megaphone size={20} />, label: 'Announcements' },
]

const securityLinks = [
  { to: '/security', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/security/alerts', icon: <AlertTriangle size={20} />, label: 'Alerts' },
  { to: '/security/incidents', icon: <FileText size={20} />, label: 'Incidents' },
  { to: '/security/cameras', icon: <Camera size={20} />, label: 'Cameras' },
]

const studentLinks = [
  { to: '/student', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/student/map', icon: <Map size={20} />, label: 'Campus Map' },
  { to: '/student/guidance', icon: <Map size={20} />, label: 'Guidance' },
  { to: '/student/announcements', icon: <Bell size={20} />, label: 'Announcements' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()

  const links = role === 'admin' ? adminLinks : role === 'security' ? securityLinks : studentLinks

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div
      className={`hidden md:flex flex-col bg-[#111111] border-r border-[#2a2a2a] transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="flex items-center justify-between p-4 border-b border-[#2a2a2a]">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Shield className="text-orange-500" size={24} />
            <span className="text-white font-bold text-sm">CDGI Campus</span>
          </div>
        )}
        <IconButton onClick={() => setCollapsed(!collapsed)} size="small" sx={{ color: '#999' }}>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </IconButton>
      </div>

      <nav className="flex-1 py-2 overflow-y-auto">
        {links.map((link) => (
          <Tooltip key={link.to} title={collapsed ? link.label : ''} placement="right">
            <NavLink
              to={link.to}
              end={link.to === '/admin' || link.to === '/security' || link.to === '/student'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 mx-2 my-0.5 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-orange-500/10 text-orange-500 border-l-2 border-orange-500'
                    : 'text-gray-400 hover:bg-[#1a1a1a] hover:text-white'
                }`
              }
            >
              {link.icon}
              {!collapsed && <span className="text-sm">{link.label}</span>}
            </NavLink>
          </Tooltip>
        ))}
      </nav>

      <div className="p-4 border-t border-[#2a2a2a]">
        {!collapsed && (
          <div className="mb-3">
            <p className="text-white text-sm truncate">{user?.email}</p>
            <Chip
              label={role?.toUpperCase()}
              size="small"
              sx={{ bgcolor: '#f97316', color: 'white', mt: 0.5, fontSize: '0.65rem', height: 20 }}
            />
          </div>
        )}
        <Tooltip title="Logout" placement="right">
          <IconButton onClick={handleLogout} sx={{ color: '#ef4444' }} size="small">
            <LogOut size={18} />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  )
}
