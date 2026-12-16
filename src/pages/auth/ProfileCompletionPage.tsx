import { AlertTriangle, Image as ImageIcon, Plus, User } from 'lucide-react'
import React, { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import profileAvatarSaved from '../../assets/images/profile-avatar-saved.png'
import profileCropSource from '../../assets/images/profile-crop-source.png'
import { AuthModalLayout } from '../../components/auth/AuthModalLayout'
import { AuthPrimaryButton } from '../../components/ui/Primitives'
import { useApp } from '../../context/AppContext'
import { getUsernameSuggestions, isUsernameTaken } from '../../services/authService'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

export function ProfileCompletionPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { profile, updateProfile } = useApp()

  const presetMode = searchParams.get('mode')
  const presetError = searchParams.get('error')

  const [firstName, setFirstName] = useState(
    presetError || presetMode === 'filled' || presetMode === 'saved'
      ? 'Aanya'
      : profile.firstName && profile.firstName !== 'Aanya'
        ? profile.firstName
        : '',
  )
  const [lastName, setLastName] = useState(
    presetError || presetMode === 'filled' || presetMode === 'saved'
      ? 'Kapoor'
      : profile.lastName && profile.lastName !== 'Kapoor'
        ? profile.lastName
        : '',
  )
  const [username, setUsername] = useState(
    presetError === 'username' || presetMode === 'filled' || presetMode === 'saved'
      ? 'aanya'
      : profile.username && profile.username !== 'aanya'
        ? profile.username
        : '',
  )

  const [savedPhotoUrl, setSavedPhotoUrl] = useState<string | null>(
    presetMode === 'saved' ? profileAvatarSaved : null,
  )
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(
    presetMode === 'crop' ? profileCropSource : null,
  )
  const [viewMode, setViewMode] = useState<'form' | 'crop' | 'upload-failed'>(
    presetMode === 'crop'
      ? 'crop'
      : presetError === 'upload-failed'
        ? 'upload-failed'
        : 'form',
  )

  const [zoom, setZoom] = useState(1.15)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0 })

  const [photoError, setPhotoError] = useState<string | null>(
    presetError === 'missing-photo'
      ? 'A profile photo is required'
      : presetError === 'file-too-large'
        ? 'This file is too large. Please use a PNG or JPG under 5MB.'
        : null,
  )
  const [usernameError, setUsernameError] = useState<string | null>(
    presetError === 'username' ? 'This username is already taken.' : null,
  )

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const cropImgRef = useRef<HTMLImageElement | null>(null)

  const handleFilePicked = (file: File | undefined) => {
    if (!file) return
    setPhotoError(null)

    if (file.name.toLowerCase().includes('fail')) {
      setViewMode('upload-failed')
      return
    }

    const isValidType =
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      /\.(png|jpe?g)$/i.test(file.name)

    if (!isValidType || file.size > MAX_FILE_SIZE_BYTES) {
      setPhotoError('This file is too large. Please use a PNG or JPG under 5MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropSourceUrl(reader.result)
        setZoom(1.15)
        setPan({ x: 0, y: 0 })
        setViewMode('crop')
      } else {
        setViewMode('upload-failed')
      }
    }
    reader.onerror = () => setViewMode('upload-failed')
    reader.readAsDataURL(file)
  }

  const handleSaveCroppedPhoto = () => {
    const img = cropImgRef.current
    if (!img || !cropSourceUrl) {
      setSavedPhotoUrl(cropSourceUrl || profileAvatarSaved)
      setViewMode('form')
      return
    }

    try {
      const size = 256
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (ctx) {
        const minDim = Math.min(img.naturalWidth || 376, img.naturalHeight || 376)
        const cropSize = minDim / zoom
        const centerX = (img.naturalWidth || 376) / 2 - (pan.x * minDim) / 376
        const centerY = (img.naturalHeight || 376) / 2 - (pan.y * minDim) / 376
        const sx = Math.max(0, Math.min((img.naturalWidth || 376) - cropSize, centerX - cropSize / 2))
        const sy = Math.max(0, Math.min((img.naturalHeight || 376) - cropSize, centerY - cropSize / 2))

        ctx.beginPath()
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
        ctx.closePath()
        ctx.clip()
        ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, size, size)
        setSavedPhotoUrl(canvas.toDataURL('image/png'))
      } else {
        setSavedPhotoUrl(cropSourceUrl)
      }
    } catch {
      setSavedPhotoUrl(cropSourceUrl)
    }
    setPhotoError(null)
    setViewMode('form')
  }

  const handleUsernameChange = (val: string) => {
    const clean = val.toLowerCase().replace(/\s+/g, '')
    setUsername(clean)
    if (clean && isUsernameTaken(clean)) {
      setUsernameError('This username is already taken.')
    } else {
      setUsernameError(null)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!firstName.trim() || !lastName.trim() || !username.trim()) return

    if (!savedPhotoUrl) {
      setPhotoError('A profile photo is required')
      return
    }
    if (isUsernameTaken(username)) {
      setUsernameError('This username is already taken.')
      return
    }

    updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim(),
      avatarUrl: savedPhotoUrl,
      hasCompletedProfile: true,
    })
    navigate('/onboarding/website')
  }

  const suggestions = getUsernameSuggestions(firstName, lastName, username)
  const fieldsFilled =
    firstName.trim().length > 0 && lastName.trim().length > 0 && username.trim().length > 0
  const isButtonDisabled = !fieldsFilled || Boolean(photoError) || Boolean(usernameError)

  if (viewMode === 'crop') {
    return (
      <AuthModalLayout>
        <div className="flex flex-col items-center gap-[20px] px-[24px] py-[36px] sm:px-[48px] sm:py-[44px]">
          <div className="text-center">
            <h1 className="text-[22px] leading-[1.3] font-bold text-[#18171D]">
              Crop your photo
            </h1>
            <p className="mt-[6px] text-[14px] leading-[20px] text-[#5F5F69]">
              For best results, use a PNG or JPG image at least 300 × 300px.
            </p>
          </div>

          {/* 376x376 Crop Preview */}
          <div
            className="relative aspect-square w-full max-w-[376px] overflow-hidden rounded-[12px] bg-[#18171D] select-none"
            onPointerDown={(e) => {
              setIsDragging(true)
              dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }
            }}
            onPointerMove={(e) => {
              if (!isDragging) return
              setPan({
                x: Math.max(-90, Math.min(90, e.clientX - dragStartRef.current.x)),
                y: Math.max(-90, Math.min(90, e.clientY - dragStartRef.current.y)),
              })
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerLeave={() => setIsDragging(false)}
          >
            <img
              ref={cropImgRef}
              src={cropSourceUrl || profileCropSource}
              alt="Crop preview"
              draggable={false}
              className="h-full w-full cursor-grab object-cover active:cursor-grabbing"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
            />
            {/* Circular Crop Ring + Outer Dim */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-[74%] w-[74%] rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="flex w-full max-w-[376px] items-center gap-[12px]">
            <ImageIcon className="h-[15px] w-[15px] shrink-0 text-[#8A8A96]" />
            <input
              type="range"
              aria-label="Zoom photo"
              min={1}
              max={2.4}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-[4px] w-full accent-[#18171D]"
            />
            <ImageIcon className="h-[20px] w-[20px] shrink-0 text-[#5F5F69]" />
          </div>

          {/* Footer Buttons */}
          <div className="flex w-full max-w-[376px] items-center gap-[12px]">
            <button
              type="button"
              onClick={() => setViewMode('form')}
              className="flex h-[48px] flex-1 items-center justify-center rounded-[10px] border border-[#E2E0E6] bg-white text-[15px] font-medium text-[#18171D] hover:bg-[#FAFAF8]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveCroppedPhoto}
              className="flex h-[48px] flex-1 items-center justify-center rounded-[10px] bg-[#18171D] text-[15px] font-semibold text-white hover:bg-[#272630]"
            >
              Save Photo
            </button>
          </div>
        </div>
      </AuthModalLayout>
    )
  }

  if (viewMode === 'upload-failed') {
    return (
      <AuthModalLayout>
        <div className="flex flex-col items-center gap-[20px] px-[24px] py-[36px] sm:px-[48px] sm:py-[44px]">
          <div className="text-center">
            <h1 className="text-[22px] leading-[1.3] font-bold text-[#18171D]">
              Upload failed
            </h1>
            <p className="mt-[6px] text-[14px] leading-[20px] text-[#5F5F69]">
              Check your connection and try again.
            </p>
          </div>

          <div className="flex aspect-square w-full max-w-[376px] flex-col items-center justify-center gap-[12px] rounded-[12px] border border-[#E2E0E6] bg-[#EDEDEA]">
            <div className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-white shadow-xs">
              <AlertTriangle className="h-[22px] w-[22px] text-[#353241]" />
            </div>
            <span className="text-[14px] font-medium text-[#353241]">Upload failed</span>
          </div>

          <div className="flex w-full max-w-[376px] items-center gap-[12px]">
            <button
              type="button"
              onClick={() => setViewMode('form')}
              className="flex h-[48px] flex-1 items-center justify-center rounded-[10px] border border-[#E2E0E6] bg-white text-[15px] font-medium text-[#18171D] hover:bg-[#FAFAF8]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-[48px] flex-1 items-center justify-center rounded-[10px] bg-[#18171D] text-[15px] font-semibold text-white hover:bg-[#272630]"
            >
              Try Again
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={(e) => {
              handleFilePicked(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>
      </AuthModalLayout>
    )
  }

  return (
    <AuthModalLayout>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-[22px] px-[24px] py-[36px] sm:px-[48px] sm:py-[44px]"
      >
        <div className="text-center">
          <h1 className="text-[24px] leading-[1.25] font-bold tracking-[-0.01em] text-[#18171D]">
            Complete your profile
          </h1>
          <p className="mt-[6px] text-[14.5px] leading-[20px] text-[#5F5F69]">
            This is how fans will see you.
          </p>
        </div>

        {/* Avatar Upload */}
        <div className="flex flex-col items-center gap-[8px]">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg"
            aria-label="Upload profile photo"
            className="hidden"
            onChange={(e) => {
              handleFilePicked(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          {savedPhotoUrl ? (
            <>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="relative h-[90px] w-[90px] overflow-hidden rounded-full border border-[#E2E0E6]"
              >
                <img
                  src={savedPhotoUrl}
                  alt="Saved profile avatar"
                  className="h-full w-full object-cover"
                />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[13px] font-medium text-[#353241] hover:underline"
              >
                Replace Photo
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Add profile photo"
              className={`relative flex h-[90px] w-[90px] items-center justify-center rounded-full bg-[#DFDFE3] hover:bg-[#D5D5DA] ${
                photoError
                  ? 'border-[2px] border-solid border-[#DB332E]'
                  : 'border border-solid border-transparent'
              }`}
            >
              <User className="h-[38px] w-[38px] text-[#787882]" strokeWidth={1.75} />
              <span className="absolute right-[2px] bottom-[2px] flex h-[24px] w-[24px] items-center justify-center rounded-full bg-[#18171D] text-white shadow-xs">
                <Plus className="h-[14px] w-[14px]" strokeWidth={2.5} />
              </span>
            </button>
          )}

          {photoError ? (
            <div
              role="alert"
              className="mt-[4px] flex items-center justify-center gap-[6px] text-center text-[13px] text-[#DB332E]"
            >
              <AlertTriangle className="h-[14px] w-[14px] shrink-0" />
              <span>{photoError}</span>
            </div>
          ) : null}
        </div>

        {/* Name Fields */}
        <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
          <div className="flex flex-col gap-[6px]">
            <label htmlFor="first-name" className="text-[13.5px] font-medium text-[#5F5F69]">
              First Name
            </label>
            <input
              id="first-name"
              type="text"
              placeholder="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="h-[52px] w-full rounded-[10px] border border-[#E2E0E6] bg-white px-[14px] text-[15px] text-[#353241] placeholder:text-[#8A8A96] focus:border-[#353241] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-[6px]">
            <label htmlFor="last-name" className="text-[13.5px] font-medium text-[#5F5F69]">
              Last Name
            </label>
            <input
              id="last-name"
              type="text"
              placeholder="Last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="h-[52px] w-full rounded-[10px] border border-[#E2E0E6] bg-white px-[14px] text-[15px] text-[#353241] placeholder:text-[#8A8A96] focus:border-[#353241] focus:outline-none"
            />
          </div>
        </div>

        {/* Username Field */}
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="username-input" className="text-[13.5px] font-medium text-[#5F5F69]">
            Username
          </label>
          <input
            id="username-input"
            type="text"
            placeholder="Choose a username"
            value={username}
            onChange={(e) => handleUsernameChange(e.target.value)}
            className={`h-[52px] w-full rounded-[10px] bg-white px-[14px] text-[15px] text-[#353241] placeholder:text-[#8A8A96] focus:outline-none ${
              usernameError
                ? 'border-[1.5px] border-solid border-[#DB332E]'
                : 'border border-solid border-[#E2E0E6] focus:border-[#353241]'
            }`}
          />

          {usernameError ? (
            <div className="mt-[4px] flex flex-col gap-[8px]">
              <div
                role="alert"
                className="flex items-center gap-[6px] text-[13px] text-[#DB332E]"
              >
                <AlertTriangle className="h-[14px] w-[14px] shrink-0" />
                <span>{usernameError}</span>
              </div>
              <div className="flex flex-wrap items-center gap-[8px] text-[12.5px] text-[#5F5F69]">
                <span>Try:</span>
                {suggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => handleUsernameChange(sug)}
                    className="rounded-full border border-[#E2E0E6] bg-[#FAFAF8] px-[10px] py-[3px] font-medium text-[#353241] hover:border-[#353241] hover:bg-white"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* URL Preview */}
        <div className="text-center text-[13px] text-[#8A8A96]">
          creators.app/{username || 'username'}
        </div>

        {/* Continue CTA — switches to Brand Purple (#592EFF) in PRO-002 after photo saved */}
        <AuthPrimaryButton
          type="submit"
          disabled={isButtonDisabled}
          variant={savedPhotoUrl ? 'purple' : 'dark'}
          strongDisabled={Boolean(photoError)}
        >
          Continue
        </AuthPrimaryButton>
      </form>
    </AuthModalLayout>
  )
}
