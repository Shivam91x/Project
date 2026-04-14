import React, { useState, useEffect } from 'react'
import { ref, onValue, update } from 'firebase/database'
import { db } from '../../firebase/config'
import AlertItem from './AlertItem'
import SkeletonCard from '../Common/SkeletonCard'

export default function AlertFeed({ limit = 10, showResolve = true }) {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const alertRef = ref(db, 'alerts')
    const unsub = onValue(alertRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = Object.values(snapshot.val())
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .slice(0, limit)
        setAlerts(data)
      }
      setLoading(false)
    })
    return () => unsub()
  }, [limit])

  const handleResolve = (alertId) => {
    update(ref(db, `alerts/${alertId}`), { status: 'resolved' })
  }

  if (loading) return <SkeletonCard count={3} />

  return (
    <div className="space-y-2">
      {alerts.map(alert => (
        <AlertItem key={alert.id} alert={alert} onResolve={showResolve ? handleResolve : null} />
      ))}
      {alerts.length === 0 && (
        <p className="text-gray-500 text-center py-4">No alerts</p>
      )}
    </div>
  )
}
