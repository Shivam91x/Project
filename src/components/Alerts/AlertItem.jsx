import React from 'react'
import { Chip } from '@mui/material'
import { AlertTriangle, Info, AlertCircle } from 'lucide-react'
import { timeAgo, getSeverityColor } from '../../utils/helpers'

export default function AlertItem({ alert, onResolve }) {
  const severityIcon = {
    high: <AlertTriangle size={16} className="text-red-500" />,
    medium: <AlertCircle size={16} className="text-yellow-500" />,
    low: <Info size={16} className="text-blue-500" />,
  }

  const isResolved = alert.status === 'resolved'

  return (
    <div
      className={`flex items-center justify-between p-3 rounded-lg border-l-4 transition-all ${
        isResolved ? 'bg-[#1a1a1a]/50 opacity-60' : 'bg-[#1e1e1e]'
      }`}
      style={{ borderLeftColor: getSeverityColor(alert.severity) }}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {severityIcon[alert.severity] || severityIcon.low}
        <div className="min-w-0">
          <p className="text-white text-sm truncate">{alert.type}</p>
          <div className="flex items-center gap-2 mt-1">
            <Chip label={alert.location} size="small"
              sx={{ bgcolor: '#2a2a2a', color: '#999', height: 20, fontSize: '0.6rem' }} />
            <Chip label={alert.cameraId} size="small"
              sx={{ bgcolor: '#2a2a2a', color: '#666', height: 20, fontSize: '0.6rem' }} />
            <span className="text-gray-500 text-[10px]">{timeAgo(alert.timestamp)}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 ml-2">
        <Chip
          label={isResolved ? 'Resolved' : 'Pending'}
          size="small"
          sx={{
            bgcolor: isResolved ? '#22c55e20' : '#f9731620',
            color: isResolved ? '#22c55e' : '#f97316',
            height: 22, fontSize: '0.65rem'
          }}
        />
        {!isResolved && onResolve && (
          <button
            onClick={() => onResolve(alert.id)}
            className="text-xs text-orange-500 hover:text-orange-400 whitespace-nowrap"
          >
            Resolve
          </button>
        )}
      </div>
    </div>
  )
}
