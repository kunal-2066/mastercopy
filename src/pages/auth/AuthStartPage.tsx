import { Mail, Smartphone } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import appleIcon from '../../assets/icons/apple.svg'
import googleIcon from '../../assets/icons/google.svg'
import { AuthModalLayout } from '../../components/auth/AuthModalLayout'
import { AuthPrimaryButton, AuthTextfield, BrandMark } from '../../components/ui/Primitives'
import { useApp } from '../../context/AppContext'
import {
  checkAccountExists,
  isValidEmail,
  isValidIndianOrIntlPhone,
} from '../../services/authService'

export function AuthStartPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const {
    authMethod,
    setAuthMethod,
    pendingEmail,
    setPendingEmail,
    pendingPhone,
    setPendingPhone,
    completeLogin,
  } = useApp()

  const initialMode = searchParams.get('mode') === 'phone' ? 'phone' : authMethod
  const [mode, setMode] = useState<'email' | 'phone'>(initialMode)
  const [emailInput, setEmailInput] = useState(
    searchParams.get('prefill') === '1'
      ? pendingEmail
      : searchParams.get('error') === 'invalid'
        ? 'aanya.kapoor'
        : '',
  )
  const [phoneInput, setPhoneInput] = useState(
    searchParams.get('prefill') === '1' ? pendingPhone : '',
  )
  const [error, setError] = useState<string | null>(
    searchParams.get('error') === 'invalid'
      ? 'Please enter a valid email address.'
      : null,
  )

  useEffect(() => {
    setAuthMethod(mode)
  }, [mode, setAuthMethod])

  const toggleMode = () => {
    setError(null)
    setMode((prev) => (prev === 'email' ? 'phone' : 'email'))
  }

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = emailInput.trim()
    if (!isValidEmail(trimmed)) {
      setError('Please enter a valid email address.')
      return
    }
    setError(null)
    setPendingEmail(trimmed)
    const existing = checkAccountExists(trimmed)
    if (existing) {
      navigate('/auth/password')
    } else {
      navigate('/auth/create-password')
    }
  }

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = phoneInput.trim()
    if (!isValidIndianOrIntlPhone(trimmed)) {
      setError('Please enter a valid mobile number.')
      return
    }
    setError(null)
    setPendingPhone(trimmed)
    navigate('/auth/otp')
  }

  const handleOAuth = (provider: 'google' | 'apple') => {
    if (provider === 'google') {
      completeLogin({
        email: 'aanya@example.com',
        firstName: 'Aanya',
        lastName: 'Kapoor',
        username: 'aanya',
        hasSetupBookings: true,
      })
      navigate('/bookings')
    } else {
      setPendingEmail('creator.apple@example.com')
      completeLogin({
        email: 'creator.apple@example.com',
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
  }

  const isEmailMode = mode === 'email'
  const currentValue = isEmailMode ? emailInput : phoneInput
  const canSubmit = currentValue.trim().length > 0

  return (
    <AuthModalLayout>
      <form
        onSubmit={isEmailMode ? handleEmailSubmit : handlePhoneSubmit}
        noValidate
        className="w-full"
      >
        {/* Section A */}
        <div className="flex flex-col gap-[24px] px-[24px] pt-[36px] pb-[28px] sm:px-[48px] sm:pt-[48px] sm:pb-[32px]">
          <BrandMark size={72} />

          <div className="text-center">
            <h1 className="text-[22px] leading-[1.3] font-semibold tracking-[-0.01em] text-[#353241]">
              Welcome to Creators.app
            </h1>
            <p className="mt-[6px] text-[15px] leading-[22px] text-[#5F5F69]">
              Please sign in or sign up below.
            </p>
          </div>

          <div className="flex flex-col gap-[10px]">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="auth-identifier"
                className="text-[14.5px] font-semibold text-[#353241]"
              >
                {isEmailMode ? 'Email' : 'Mobile number'}
              </label>
              <button
                type="button"
                onClick={toggleMode}
                className="inline-flex items-center gap-[6px] text-[13.5px] font-medium text-[#353241] hover:text-[#18171D]"
              >
                {isEmailMode ? (
                  <>
                    <Smartphone className="h-[14px] w-[14px] text-[#5F5F69]" />
                    <span>Use Mobile Number</span>
                  </>
                ) : (
                  <>
                    <Mail className="h-[14px] w-[14px] text-[#5F5F69]" />
                    <span>Use Email</span>
                  </>
                )}
              </button>
            </div>

            {isEmailMode ? (
              <AuthTextfield
                id="auth-identifier"
                type="email"
                autoComplete="email"
                placeholder="you@email.com"
                value={emailInput}
                error={error}
                onChange={(e) => {
                  setEmailInput(e.target.value)
                  if (error) setError(null)
                }}
              />
            ) : (
              <AuthTextfield
                id="auth-identifier"
                type="tel"
                autoComplete="tel"
                placeholder="+91 00000 00000"
                value={phoneInput}
                error={error}
                onChange={(e) => {
                  setPhoneInput(e.target.value)
                  if (error) setError(null)
                }}
              />
            )}
          </div>

          <AuthPrimaryButton type="submit" disabled={!canSubmit}>
            {isEmailMode ? 'Continue with Email' : 'Send Code'}
          </AuthPrimaryButton>
        </div>

        {/* Section B — OAuth options (Email view only, matching Figma 3a vs 3a-Phone) */}
        {isEmailMode ? (
          <div className="flex flex-col gap-[12px] border-t border-[#EDEDED] px-[24px] pt-[28px] pb-[36px] sm:px-[48px] sm:pt-[32px] sm:pb-[48px]">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              className="flex h-[42px] w-full items-center justify-center gap-[10px] rounded-[12px] border border-[#E2E0E6] bg-[#FAFAF8] px-[24px] py-[8px] text-[14.5px] font-medium text-[#353241] transition-colors hover:bg-[#F3F2EE]"
            >
              <img src={googleIcon} alt="" className="h-[20px] w-[20px]" />
              <span>Sign in with Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth('apple')}
              className="flex h-[42px] w-full items-center justify-center gap-[10px] rounded-[12px] border border-[#E2E0E6] bg-[#FAFAF8] px-[24px] py-[8px] text-[14.5px] font-medium text-[#353241] transition-colors hover:bg-[#F3F2EE]"
            >
              <img src={appleIcon} alt="" className="h-[20px] w-[20px]" />
              <span>Sign in with Apple</span>
            </button>
          </div>
        ) : null}
      </form>
    </AuthModalLayout>
  )
}
