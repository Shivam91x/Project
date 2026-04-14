import React, { useRef, useEffect, useState } from 'react'
import { ref, push, set } from 'firebase/database'
import { db } from '../../firebase/config'
import { Button, Chip } from '@mui/material'
import toast from 'react-hot-toast'

export default function WebcamTile() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [active, setActive] = useState(false)
  const [faceCount, setFaceCount] = useState(0)
  const [time, setTime] = useState(new Date())
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const faceApiRef = useRef(null)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const loadModels = async () => {
    try {
      const faceapi = await import('face-api.js')
      faceApiRef.current = faceapi
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model'
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
      await faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL)
      setModelsLoaded(true)
    } catch (err) {
      console.error('Failed to load face-api models:', err)
    }
  }

  const startWebcam = async () => {
    try {
      if (!modelsLoaded) await loadModels()
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setActive(true)
      }
    } catch (err) {
      toast.error('Camera access denied')
    }
  }

  const stopWebcam = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop())
      videoRef.current.srcObject = null
    }
    setActive(false)
    setFaceCount(0)
  }

  useEffect(() => {
    if (!active || !modelsLoaded || !faceApiRef.current) return
    const faceapi = faceApiRef.current
    let animId

    const detect = async () => {
      if (!videoRef.current || !canvasRef.current) return
      const video = videoRef.current
      const canvas = canvasRef.current

      if (video.readyState === 4) {
        const displaySize = { width: video.videoWidth, height: video.videoHeight }
        faceapi.matchDimensions(canvas, displaySize)
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions()).withAgeAndGender()
        const resized = faceapi.resizeResults(detections, displaySize)
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        resized.forEach(d => {
          const box = d.detection.box
          ctx.strokeStyle = '#22c55e'
          ctx.lineWidth = 2
          ctx.strokeRect(box.x, box.y, box.width, box.height)
          ctx.fillStyle = '#22c55e'
          ctx.font = '12px monospace'
          ctx.fillText(`${Math.round(d.age)}y ${d.gender}`, box.x, box.y - 5)
        })

        setFaceCount(resized.length)

        if (resized.length > 2) {
          const alertData = {
            id: Date.now().toString(),
            type: 'Multiple Faces Detected',
            location: 'Computer Lab',
            severity: 'high',
            timestamp: new Date().toISOString(),
            status: 'pending',
            cameraId: 'CAM-08',
            generatedBy: 'face-detection'
          }
          const alertRef = ref(db, 'alerts/' + alertData.id)
          set(alertRef, alertData)
          toast.error('🚨 HIGH ALERT: Multiple faces detected in Computer Lab!')
        }
      }
      animId = requestAnimationFrame(detect)
    }
    detect()
    return () => cancelAnimationFrame(animId)
  }, [active, modelsLoaded])

  const formatTime = (d) => {
    const pad = (n) => String(n).padStart(2, '0')
    return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  }

  return (
    <div className="relative bg-black rounded-lg overflow-hidden aspect-video group hover:ring-2 hover:ring-orange-500/50 transition-all">
      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />

      {/* Scanline */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)'
      }} />

      {/* Overlay */}
      <div className="absolute inset-0 pointer-events-none p-2 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <span className="text-white text-xs bg-black/60 px-2 py-0.5 rounded">Computer Lab</span>
          <div className="flex items-center gap-2">
            {faceCount > 0 && (
              <Chip label={`${faceCount} Face${faceCount > 1 ? 's' : ''}`} size="small"
                sx={{ bgcolor: faceCount > 2 ? '#ef4444' : '#22c55e', color: 'white', height: 20, fontSize: '0.65rem' }} />
            )}
            {active && (
              <span className="flex items-center gap-1 text-xs bg-black/60 px-2 py-0.5 rounded">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-red-400">REC</span>
              </span>
            )}
          </div>
        </div>
        <div className="flex justify-between items-end">
          <span className="text-green-400 text-[10px] font-mono bg-black/60 px-2 py-0.5 rounded">
            {formatTime(time)}
          </span>
          <span className="text-gray-400 text-[10px] font-mono bg-black/60 px-2 py-0.5 rounded">CAM-08</span>
        </div>
      </div>

      {/* Toggle button */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 pointer-events-auto z-10">
        <Button
          onClick={active ? stopWebcam : startWebcam}
          size="small"
          variant="contained"
          sx={{ bgcolor: active ? '#ef4444' : '#22c55e', fontSize: '0.7rem', minWidth: 0, px: 2 }}
        >
          {active ? 'Stop' : 'Start'} Webcam
        </Button>
      </div>
    </div>
  )
}
