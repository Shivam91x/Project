import React from 'react'
import { Skeleton, Box } from '@mui/material'

export default function SkeletonCard({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <Box key={i} className="bg-[#1e1e1e] rounded-lg p-4">
          <Skeleton variant="text" sx={{ bgcolor: '#333', fontSize: '1rem' }} />
          <Skeleton variant="text" sx={{ bgcolor: '#333', fontSize: '2rem', width: '60%' }} />
          <Skeleton variant="text" sx={{ bgcolor: '#333', width: '40%' }} />
        </Box>
      ))}
    </div>
  )
}
