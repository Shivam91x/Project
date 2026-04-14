import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Camera, AlertTriangle, Map, FileText } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navItems = {
  admin: [
    { to: '/admin', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/admin/cameras', icon: <Camera size={20} />, label: 'Cameras' },
    { to: '/admin/alerts', icon: <AlertTriangle size={20} />, label: 'Alerts' },
    { to: '/admin/incidents', icon: <FileText size={20} />, label: 'Incidents' },
    { to: '/admin/map', icon: <Map size={20} />, label: 'Map' },
  ],
  security: [
    { to: '/security', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/security/alerts', icon: <AlertTriangle size={20} />, label: 'Alerts' },
    { to: '/security/incidents', icon: <FileText size={20} />, label: 'Incidents' },
    { to: '/security/cameras', icon: <Camera size={20} />, label: 'Cameras' },
  ],
  student: [
    { to: '/student', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/student/map', icon: <Map size={20} />, label: 'Map' },
    { to: '/student/announcements', icon: <AlertTriangle size={20} />, label: 'News' },
  ],
}

export default function MobileNav() {
  const { role } = useAuth()
  const items = navItems[role] || navItems.student

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#111111] border-t border-[#2a2a2a] z-50">
      <div className="flex justify-around py-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin' || item.to === '/security' || item.to === '/student'}
            className={({ isActive }) =>
              `flex flex-col items-center p-2 text-xs ${isActive ? 'text-orange-500' : 'text-gray-500'}`
            }
          >
            {item.icon}
            <span className="mt-1">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  )
}
