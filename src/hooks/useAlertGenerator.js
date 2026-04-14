import { useEffect, useRef } from 'react'
import { ref, push, set, onValue, remove, query, limitToFirst } from 'firebase/database'
import { db } from '../firebase/config'
import toast from 'react-hot-toast'

const timeConfig = {
  7:  { locations: ['Main Gate', 'Parking Area'], types: ['Crowd Detected', 'Vehicle Entry Detected'] },
  8:  { locations: ['Main Gate', 'Parking Area'], types: ['Crowd Detected', 'Vehicle Entry Detected'] },
  9:  { locations: ['Main Gate', 'Parking Area'], types: ['Crowd Detected', 'Vehicle Entry Detected'] },
  10: { locations: ['Library Block', 'Admin Block', 'Computer Lab'], types: ['Unauthorized Access', 'Motion Detected'] },
  11: { locations: ['Library Block', 'Admin Block', 'Computer Lab'], types: ['Unauthorized Access', 'Motion Detected'] },
  12: { locations: ['Library Block', 'Admin Block', 'Computer Lab'], types: ['Unauthorized Access', 'Motion Detected'] },
  13: { locations: ['Canteen', 'Parking Area'], types: ['Crowd Detected', 'Crowd Density High'] },
  14: { locations: ['Canteen', 'Parking Area'], types: ['Crowd Detected', 'Crowd Density High'] },
  15: { locations: ['Computer Lab', 'Library Block', 'Sports Ground'], types: ['Motion Detected', 'Unknown Person Detected'] },
  16: { locations: ['Computer Lab', 'Library Block', 'Sports Ground'], types: ['Motion Detected', 'Unknown Person Detected'] },
  17: { locations: ['Computer Lab', 'Library Block', 'Sports Ground'], types: ['Motion Detected', 'Unknown Person Detected'] },
  18: { locations: ['Parking Area', 'Main Gate', 'Sports Ground'], types: ['Vehicle Exit', 'Crowd Detected'] },
  19: { locations: ['Parking Area', 'Main Gate', 'Sports Ground'], types: ['Vehicle Exit', 'Crowd Detected'] },
  20: { locations: ['Parking Area', 'Main Gate', 'Sports Ground'], types: ['Vehicle Exit', 'Crowd Detected'] },
  21: { locations: ['Boys Hostel', 'Main Gate'], types: ['Unauthorized Access', 'Restricted Area Breach'] },
  22: { locations: ['Boys Hostel', 'Main Gate'], types: ['Unauthorized Access', 'Restricted Area Breach'] },
  23: { locations: ['Boys Hostel', 'Main Gate'], types: ['Unauthorized Access', 'Restricted Area Breach'] },
}

const defaultConfig = {
  locations: ['Main Gate', 'Library Block', 'Canteen', 'Admin Block'],
  types: ['Motion Detected', 'Activity Detected']
}

const cameraMap = {
  'Main Gate': 'CAM-01', 'Library Block': 'CAM-02', 'Parking Area': 'CAM-03',
  'Canteen': 'CAM-04', 'Admin Block': 'CAM-05', 'Boys Hostel': 'CAM-06',
  'Sports Ground': 'CAM-07', 'Computer Lab': 'CAM-08'
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

export default function useAlertGenerator() {
  const countRef = useRef(0)

  useEffect(() => {
    // Track count
    const alertRef = ref(db, 'alerts')
    const unsub = onValue(alertRef, (snap) => {
      countRef.current = snap.exists() ? Object.keys(snap.val()).length : 0
    })

    const interval = setInterval(() => {
      const hour = new Date().getHours()
      const config = timeConfig[hour] || defaultConfig
      const location = pick(config.locations)
      const type = pick(config.types)
      const isNight = hour >= 21 || hour < 6
      const severities = isNight ? ['high'] : ['low', 'medium', 'high']
      const severity = pick(severities)

      const alertData = {
        id: Date.now().toString(),
        type, location, severity,
        timestamp: new Date().toISOString(),
        status: 'pending',
        cameraId: cameraMap[location] || 'CAM-01',
        generatedBy: 'system'
      }

      const newRef = ref(db, `alerts/${alertData.id}`)
      set(newRef, alertData)

      if (severity === 'high') toast.error(`🚨 HIGH ALERT: ${type} at ${location}!`)
      else if (severity === 'medium') toast(`⚠️ ${type} at ${location}`, { icon: '⚠️' })

      // Cleanup old alerts if > 100
      if (countRef.current > 100) {
        const oldQuery = query(ref(db, 'alerts'), limitToFirst(10))
        onValue(oldQuery, (snap) => {
          if (snap.exists()) {
            Object.keys(snap.val()).forEach(key => remove(ref(db, `alerts/${key}`)))
          }
        }, { onlyOnce: true })
      }
    }, 8000 + Math.random() * 4000)

    return () => { clearInterval(interval); unsub() }
  }, [])
}
