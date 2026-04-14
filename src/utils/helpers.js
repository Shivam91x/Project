import { format, formatDistanceToNow, isToday, isThisWeek, startOfDay, subDays } from 'date-fns'

export function formatTimestamp(date) {
  return format(new Date(date), 'dd/MM/yyyy HH:mm:ss')
}

export function timeAgo(date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function filterToday(items, dateField = 'timestamp') {
  return items.filter(item => isToday(new Date(item[dateField])))
}

export function filterThisWeek(items, dateField = 'timestamp') {
  return items.filter(item => isThisWeek(new Date(item[dateField])))
}

export function getSeverityColor(severity) {
  switch (severity?.toLowerCase()) {
    case 'high': return '#ef4444'
    case 'medium': return '#eab308'
    case 'low': return '#3b82f6'
    default: return '#6b7280'
  }
}

export function getCameraLocations() {
  return [
    'Main Gate', 'Library Block', 'Parking Area', 'Canteen',
    'Admin Block', 'Boys Hostel', 'Sports Ground', 'Computer Lab'
  ]
}

export function getIncidentTypes() {
  return [
    'Unauthorized Access', 'Suspicious Activity', 'Medical Emergency',
    'Fire or Hazard', 'Theft', 'Other'
  ]
}
