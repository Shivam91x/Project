import React, { useState, useEffect } from 'react'
import { ref, onValue, update } from 'firebase/database'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import { Switch, Typography } from '@mui/material'
import YouTubeTile from './YouTubeTile'
import WebcamTile from './WebcamTile'

const defaultCameras = [
  { id: 'cam1', name: 'Main Gate', ytId: 'jfKfPfyJRdk', zone: 'Entry', isOnline: true },
  { id: 'cam2', name: 'Library Block', ytId: '5qap5aO4i9A', zone: 'Academic', isOnline: true },
  { id: 'cam3', name: 'Parking Area', ytId: 'DWcJFNfaw9c', zone: 'Parking', isOnline: true },
  { id: 'cam4', name: 'Canteen', ytId: '2MpUj-Aua48', zone: 'Common', isOnline: true },
  { id: 'cam5', name: 'Admin Block', ytId: 'hlWiI4xVXKY', zone: 'Admin', isOnline: true },
  { id: 'cam6', name: 'Boys Hostel', ytId: 'rPjez8z61rI', zone: 'Hostel', isOnline: false },
  { id: 'cam7', name: 'Sports Ground', ytId: '09R8_2nJtjg', zone: 'Sports', isOnline: false },
]

export default function CameraGrid() {
  const [cameras, setCameras] = useState(defaultCameras)
  const { role } = useAuth()

  useEffect(() => {
    const camRef = ref(db, 'cameras')
    const unsub = onValue(camRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val()
        setCameras(prev => prev.map(cam => {
          const fbCam = data[cam.id]
          return fbCam ? { ...cam, isOnline: fbCam.isOnline } : cam
        }))
      }
    })
    return () => unsub()
  }, [])

  const toggleCamera = (camId) => {
    const cam = cameras.find(c => c.id === camId)
    if (!cam) return
    update(ref(db, `cameras/${camId}`), { isOnline: !cam.isOnline })
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cameras.map((cam, i) => (
          <div key={cam.id}>
            <YouTubeTile camera={cam} index={i} />
            {role === 'admin' && (
              <div className="flex items-center justify-between mt-1 px-1">
                <Typography className="text-gray-500 text-xs">{cam.name}</Typography>
                <Switch
                  checked={cam.isOnline}
                  onChange={() => toggleCamera(cam.id)}
                  size="small"
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#22c55e' } }}
                />
              </div>
            )}
          </div>
        ))}
        <div>
          <WebcamTile />
          <Typography className="text-gray-500 text-xs mt-1 px-1">Computer Lab (Webcam)</Typography>
        </div>
      </div>
    </div>
  )
}
