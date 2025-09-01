import { useState, useRef } from 'react'
import { removeBackground } from '@imgly/background-removal'
import { motion } from 'framer-motion'

export default function BackgroundRemover() {
  const [ originalImage, setOriginalImage ] = useState(null)
  const [ processedImage, setProcessedImage ] = useState(null)
  const [ isProcessing, setIsProcessing ] = useState(false)
  const [ error, setError ] = useState(null)
  const [ bgColor, setBgColor ] = useState("transparent")
  const [ zoom, setZoom ] = useState(1)
  const fileInputRef = useRef(null)

  const handleFileSelect = async (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please select a valid image file.")
      return
    }
    setError(null)
    setProcessedImage(null)

    const reader = new FileReader()
    reader.onload = (e) => {
      if (e.target && typeof e.target.result === 'string') {
        setOriginalImage(e.target.result)
      }
    }
    reader.readAsDataURL(file)

    try {
      setIsProcessing(true)
      const blob = await removeBackground(file)
      const url = URL.createObjectURL(blob)
      setProcessedImage(url)
    } catch (error) {
      setError("❌ Failed to process image. Try another one.")
      console.log("Background removal error", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDragOver = (e) => e.preventDefault()
  const handleDropOver = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    handleFileSelect(file)
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0]
    handleFileSelect(file)
  }

  const downloadImage = () => {
    if (!processedImage) return
    const link = document.createElement('a')
    link.href = processedImage
    link.download = 'background-removed.png'
    link.click()
    URL.revokeObjectURL(processedImage)
  }

  const resetApp = () => {
    setOriginalImage(null)
    setProcessedImage(null)
    setIsProcessing(false)
    setError(null)
    setZoom(1)
    setBgColor("transparent")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0a0a0f] to-black flex flex-col items-center justify-center p-6 gap-12 text-white">

      {/* Header */}
      <motion.h1
  initial={{ opacity: 0, y: -50 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 1 }}
  className="flex flex-col items-center text-center leading-tight"
>
  <span className="text-7xl sm:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-cyan-300 to-emerald-400 drop-shadow-xl">
    BG
  </span>
  <span className="text-2xl sm:text-3xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-400 drop-shadow-md tracking-wide">
    Terminator Pro
  </span>
</motion.h1>

      <p className="text-xl text-gray-300 text-center max-w-2xl">
        Instantly remove the background from your images with our AI-powered tool. Upload a photo and get a transparent background in seconds!
      </p>

      <div className="w-full max-w-3xl backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-[0_0_50px_rgba(0,255,200,0.2)]">

        {/* Upload Section */}
        {!originalImage && (
          <div
            className="flex flex-col items-center justify-center h-96 p-6 rounded-2xl border-2 border-dashed border-cyan-400/40 hover:border-cyan-300 bg-black/30 text-center cursor-pointer transition-all duration-300"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDrop={handleDropOver}
          >
            <div className="text-6xl mb-3">📷</div>
            <div className="text-lg sm:text-xl text-cyan-300 font-medium mb-2">
              Drag & drop or click to upload
            </div>
            <div className="text-xs sm:text-sm text-fuchsia-400">
              JPG , PNG , WEBP supported
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              accept="image/*" 
              onChange={handleFileInputChange} 
              className="hidden" 
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center text-red-400 mt-4 font-semibold">
            {error}
          </div>
        )}

        {/* Image Preview */}
        {originalImage && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            {/* Original Image */}
            <div className="flex flex-col items-center">
              <div className="text-cyan-300 text-lg mb-2 font-medium">Original</div>
              <div className="aspect-square w-full max-w-md border border-cyan-500/40 rounded-xl overflow-hidden flex items-center justify-center bg-black">
                <img src={originalImage} alt="Original" className="object-contain w-full h-full" />
              </div>
            </div>

            {/* Processed Image with controls */}
            <div className="flex flex-col items-center">
              <div className="text-cyan-300 text-lg mb-2 font-medium">Result Preview</div>
              <div className="aspect-square w-full max-w-md border border-cyan-500/40 rounded-xl overflow-hidden flex items-center justify-center bg-[${bgColor}] relative">
                {processedImage ? (
                  <img
                    src={processedImage}
                    alt="Processed"
                    style={{ transform: `scale(${zoom})` }}
                    className="object-contain transition-transform duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400">
                    {isProcessing ? (
                      <div className="flex items-center gap-3">
                        <div className="animate-spin w-6 h-6 border-2 border-cyan-400/40 border-t-cyan-200 rounded-full"></div>
                        Processing...
                      </div>
                    ) : (
                      <span>Processed image will appear here</span>
                    )}
                  </div>
                )}
              </div>

              {/* Controls */}
              {processedImage && (
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-6">
                  <button onClick={() => setZoom(z => Math.min(z + 0.2, 3))} className="px-4 py-2 bg-cyan-600 rounded-lg shadow-md">🔍 Zoom In</button>
                  <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))} className="px-4 py-2 bg-cyan-600 rounded-lg shadow-md">🔎 Zoom Out</button>
                  <button onClick={() => setBgColor(bgColor === "transparent" ? "#1a1a1a" : "transparent")} className="px-4 py-2 bg-fuchsia-600 rounded-lg shadow-md">🎨 Toggle BG</button>
                </div>
              )}

              {/* Action Buttons */}
              {originalImage && (
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-6">
                  <button
                    onClick={downloadImage}
                    disabled={!processedImage}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:opacity-90 text-white font-semibold rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processedImage ? "🔽 Download Result" : "Processing..."}
                  </button>
                  <button
                    onClick={resetApp}
                    className="px-6 py-3 bg-gradient-to-r from-fuchsia-400 to-fuchsia-500 hover:opacity-90 text-black font-semibold rounded-xl shadow-lg"
                  >
                    Process Another
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
