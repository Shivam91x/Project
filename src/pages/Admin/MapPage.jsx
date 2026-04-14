import React, { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import { ref, onValue } from 'firebase/database'
import { db } from '../../firebase/config'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const cameraPositions = {
  cam1: { lat: 22.7200, lng: 75.8570, name: 'Main Gate' },
  cam2: { lat: 22.7195, lng: 75.8580, name: 'Library Block' },
  cam3: { lat: 22.7190, lng: 75.8565, name: 'Parking Area' },
  cam4: { lat: 22.7198, lng: 75.8585, name: 'Canteen' },
  cam5: { lat: 22.7202, lng: 75.8578, name: 'Admin Block' },
  cam6: { lat: 22.7188, lng: 75.8590, name: 'Boys Hostel' },
  cam7: { lat: 22.7185, lng: 75.8572, name: 'Sports Ground' },
  cam8: { lat: 22.7193, lng: 75.8575, name: 'Computer Lab' },
}

const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
})

const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
})

export default function MapPage() {
  const [cameras, setCameras] = useState({})
  const [highAlerts, setHighAlerts] = useState([])

  useEffect(() => {
    const u1 = onValue(ref(db, 'cameras'), s => { if (s.exists()) setCameras(s.val()) })
    const u2 = onValue(ref(db, 'alerts'), s => {
      if (s.exists()) {
        const recent = Object.values(s.val())
          .filter(a => a.severity === 'high' && a.status === 'pending')
          .filter(a => Date.now() - new Date(a.timestamp).getTime() < 30000)
        setHighAlerts(recent)
      }
    })
    return () => { u1(); u2() }
  }, [])

  return (
    <div className="animate-fadeIn">
      <h2 className="text-white text-xl font-semibold mb-4">Campus Map</h2>
      <div className="rounded-lg overflow-hidden border border-[#2a2a2a]" style={{ height: 'calc(100vh - 200px)' }}>
        <MapContainer center={[22.7196, 75.8577]} zoom={17} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {Object.entries(cameraPositions).map(([id, pos]) => {
            const isOnline = cameras[id]?.isOnline !== false
            return (
              <Marker key={id} position={[pos.lat, pos.lng]} icon={isOnline ? greenIcon : redIcon}>
                <Popup>
                  <div>
                    <strong>{pos.name}</strong>
                    <br />Status: {isOnline ? '🟢 Online' : '🔴 Offline'}
                    <br />ID: {id.toUpperCase()}
                  </div>
                </Popup>
              </Marker>
            )
          })}
          {highAlerts.map((alert, i) => {
            const cam = Object.entries(cameraPositions).find(([_, v]) => v.name === alert.location)
            if (!cam) return null
            return (
              <Circle key={i} center={[cam[1].lat, cam[1].lng]}
                radius={30} pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.3 }} />
            )
          })}
        </MapContainer>
      </div>
    </div>
  )
}
