import React from 'react'
import { CircularProgress, Box, Typography } from '@mui/material'

export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <Box className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a]">
      <CircularProgress sx={{ color: '#f97316' }} size={48} />
      <Typography className="mt-4 text-gray-400">{message}</Typography>
    </Box>
  )
}
