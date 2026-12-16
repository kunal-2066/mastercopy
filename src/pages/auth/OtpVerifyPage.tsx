import { AlertTriangle, ArrowLeft } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AuthModalLayout } from '../../components/auth/AuthModalLayout'
import { AuthPrimaryButton } from '../../components/ui/Primitives'
import { useApp } from '../../context/AppContext'
import { verifyOtpCode } from '../../services/authService'

export function OtpVerifyPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { pendingPhone, completeLogin } = useApp()
  const displayPhone = pendingPhone || '+91 98765 43210'

  const isPresetError = searchParams.get('error') === '1'
  const [digits, setDigits] = useState<string[]>(
    isPresetError ? ['4', '8', '2', '9', '1', '6'] : ['', '', '', '', '', ''],
  )
  const [error, setError] = useState<string | null>(
    isPresetError ? "That code didn't match. Try again." : null,
  )
  const [secondsLeft, setSecondsLeft] = useState(30)
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [secondsLeft])

  const code = digits.join('')
  const isComplete = digits.every((d) => d.length === 1)

  const handleChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '')
    if (!clean) {
      const next = [...digits]
      next[index] = ''
      setDigits(next)
      setError(null)
      return
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('')
      const next = ['', '', '', '', '', '']
      chars.forEach((ch, idx) => {
        next[idx] = ch
      })
      setDigits(next)
      setError(null)
      const focusIdx = Math.min(chars.length, 5)
      inputRefs.current[focusIdx]?.focus()
      return
    }

    const next = [...digits]
    next[index] = clean
    setDigits(next)
    setError(null)
    if (index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isComplete) return
    if (!verifyOtpCode(code)) {
      setError("That code didn't match. Try again.")
      return
    }
    setError(null)
    completeLogin({
      phone: displayPhone,
      firstName: '',
      lastName: '',
      username: '',
      avatarUrl: null,
      hasCompletedProfile: false,
      hasCompletedWebsite: false,
      hasSetupBookings: false,
    })
    navigate('/onboarding/profile')
  }

  const formattedTime = `00:${String(secondsLeft).padStart(2, '0')}`

  return (
    <AuthModalLayout>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-[22px] px-[24px] py-[36px] sm:px-[48px] sm:py-[44px]"
      >
        <div>
          <button
            type="button"
            onClick={() => navigate('/auth?mode=phone&prefill=1')}
            aria-label="Back to phone input"
            className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-md text-[#5F5F69] hover:bg-[#F4F4F6] hover:text-[#18171D]"
          >
            <ArrowLeft className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div>
          <h1 className="text-[20px] leading-[1.3] font-semibold text-[#353241]">
            Enter verification code
          </h1>
          <p className="mt-[4px] text-[14.5px] leading-[22px] text-[#5F5F69]">
            We sent a 6-digit code to {displayPhone}.
          </p>
        </div>

        <div>
          <div className="grid grid-cols-6 gap-[8px] sm:gap-[12px]">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                aria-label={`Verification digit ${index + 1}`}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`h-[56px] w-full rounded-[10px] bg-white text-center text-[18px] font-semibold focus:outline-none ${
                  error
                    ? 'border-[1.5px] border-[#DB332E] text-[#DB332E]'
                    : 'border border-[#E2E0E6] text-[#353241] focus:border-[#353241]'
                }`}
              />
            ))}
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-[10px] flex items-center gap-[6px] text-[13px] leading-[18px] text-[#DB332E]"
            >
              <AlertTriangle className="h-[14px] w-[14px] shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}
        </div>

        <div className="text-center text-[13px] text-[#757575]">
          {secondsLeft > 0 ? (
            <span>Didn&apos;t get a code? Resend in {formattedTime}</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(30)
                setError(null)
              }}
              className="font-semibold text-[#18171D] hover:underline"
            >
              Didn&apos;t get a code? Resend code
            </button>
          )}
        </div>

        <AuthPrimaryButton type="submit" disabled={!isComplete}>
          Verify
        </AuthPrimaryButton>
      </form>
    </AuthModalLayout>
  )
}
