import React, { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../../firebase/config'
import { Chip } from '@mui/material'

export default function StudentAnnouncements() {
  const [announcements, setAnnouncements] = useState([])

  useEffect(() => {
    const unsub = onValue(ref(db, 'announcements'), s => {
      if (s.exists()) setAnnouncements(Object.values(s.val()).sort((a, b) => new Date(b.date) - new Date(a.date)))
    })
    return () => unsub()
  }, [])

  return (
    <div className="animate-fadeIn">
      <h2 className="text-white text-xl font-semibold mb-4">Announcements</h2>
      <div className="space-y-3">
        {announcements.map(a => (
          <div key={a.id} className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg p-5">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-white text-lg font-semibold">{a.title}</h3>
              {a.isNew && <Chip label="New" size="small" sx={{ bgcolor: '#f97316', color: 'white', height: 20 }} />}
            </div>
            <p className="text-gray-400">{a.description}</p>
            <p className="text-gray-600 text-xs mt-3">By {a.addedBy} • {new Date(a.date).toLocaleDateString()}</p>
          </div>
        ))}
        {announcements.length === 0 && <p className="text-gray-500 text-center py-8">No announcements yet</p>}
      </div>
    </div>
  )
}
