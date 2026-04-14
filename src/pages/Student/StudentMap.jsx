import React, { useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material'
import { useLocation } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const locations = {
  'Main Gate': [22.7200, 75.8570],
  'Library Block': [22.7195, 75.8580],
  'Parking Area': [22.7190, 75.8565],
  'Canteen': [22.7198, 75.8585],
  'Admin Block': [22.7202, 75.8578],
  'Boys Hostel': [22.7188, 75.8590],
  'Sports Ground': [22.7185, 75.8572],
  'Computer Lab': [22.7193, 75.8575],
}

const blueIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
})

const orangeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
})

export default function StudentMap() {
  const loc = useLocation()
  const [destination, setDestination] = useState(loc.state?.destination || '')
  const origin = locations['Main Gate']

  const calcDistance = () => {
    if (!destination || !locations[destination]) return null
    const [lat1, lon1] = origin
    const [lat2, lon2] = locations[destination]
    const R = 6371e3
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2
    return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)))
  }

  const distance = calcDistance()

  return (
    <div className="animate-fadeIn space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <h2 className="text-white text-xl font-semibold">Campus Navigation</h2>
        <FormControl size="small" sx={{
          minWidth: 200,
          '& .MuiOutlinedInput-root': { color: 'white', '& fieldset': { borderColor: '#333' } },
          '& .MuiInputLabel-root': { color: '#666' },
          '& .MuiSvgIcon-root': { color: '#666' },
        }}>
          <InputLabel>Destination</InputLabel>
          <Select value={destination} onChange={e => setDestination(e.target.value)} label="Destination">
            {Object.keys(locations).filter(l => l !== 'Main Gate').map(l => (
              <MenuItem key={l} value={l}>{l}</MenuItem>
            ))}
          </Select>
        </FormControl>
        {distance && (
          <div className="bg-[#1e1e1e] px-4 py-2 rounded-lg border border-[#2a2a2a]">
            <span className="text-orange-500 font-semibold">~{distance} meters</span>
          </div>
        )}
      </div>

      <div className="rounded-lg overflow-hidden border border-[#2a2a2a]" style={{ height: 'calc(100vh - 250px)' }}>
        <MapContainer center={[22.7196, 75.8577]} zoom={17} style={{ height: '100%', width: '100%' }}>
          <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={origin} icon={blueIcon}>
            <Popup>📍 You are Here (Main Gate)</Popup>
          </Marker>
          {destination && locations[destination] && (
            <>
              <Marker position={locations[destination]} icon={orangeIcon}>
                <Popup>{destination}</Popup>
              </Marker>
              <Polyline positions={[origin, locations[destination]]} pathOptions={{ color: '#f97316', weight: 4 }} />
            </>
          )}
        </MapContainer>
      </div>
    </div>
  )
}
