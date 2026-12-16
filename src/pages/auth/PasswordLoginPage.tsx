import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AuthModalLayout } from '../../components/auth/AuthModalLayout'
import { AuthPrimaryButton, AuthTextfield } from '../../components/ui/Primitives'
import { useApp } from '../../context/AppContext'
import { authenticateExistingAccount } from '../../services/authService'

export function PasswordLoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { pendingEmail, completeLogin } = useApp()
  const displayEmail = pendingEmail || 'aanya@example.com'

  const [password, setPassword] = useState(
    searchParams.get('error') === 'wrong' ? 'wrongpass' : '',
  )
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(
    searchParams.get('error') === 'wrong'
      ? 'Incorrect password. Try again or reset it.'
      : null,
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!password) return

    const result = authenticateExistingAccount(displayEmail, password)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError(null)
    completeLogin({
      email: result.account.email,
      firstName: result.account.firstName || 'Aanya',
      lastName: result.account.lastName || 'Kapoor',
      username: result.account.username || 'aanya',
      avatarUrl: result.account.avatarUrl,
      hasCompletedProfile: Boolean(result.account.username),
      hasCompletedWebsite: Boolean(result.account.username),
      hasSetupBookings: result.account.hasSetupBookings,
    })

    if (!result.account.username) {
      navigate('/onboarding/profile')
    } else if (!result.account.hasSetupBookings) {
      navigate('/bookings/intro')
    } else {
      navigate('/bookings')
    }
  }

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
            onClick={() => navigate('/auth')}
            aria-label="Back to email"
            className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-md text-[#5F5F69] hover:bg-[#F4F4F6] hover:text-[#18171D]"
          >
            <ArrowLeft className="h-[18px] w-[18px]" />
          </button>
        </div>

        {/* Email Pill */}
        <div className="flex h-[52px] w-full items-center justify-between rounded-[10px] bg-[#F4F4F6] px-[16px]">
          <span className="truncate text-[15px] text-[#353241]">{displayEmail}</span>
          <button
            type="button"
            onClick={() => navigate('/auth?prefill=1')}
            className="ml-3 shrink-0 text-[14px] font-semibold text-[#18171D] hover:underline"
          >
            Edit
          </button>
        </div>

        <div>
          <h1 className="text-[20px] leading-[1.3] font-semibold text-[#353241]">
            Enter your password
          </h1>
          <p className="mt-[4px] text-[14.5px] leading-[22px] text-[#5F5F69]">
            Welcome back! Enter your password to continue.
          </p>
        </div>

        <div className="flex flex-col gap-[10px]">
          <AuthTextfield
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            error={error}
            onChange={(e) => {
              setPassword(e.target.value)
              if (error) setError(null)
            }}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="flex items-center justify-center text-[#5F5F69] hover:text-[#18171D]"
              >
                {showPassword ? (
                  <EyeOff className="h-[18px] w-[18px]" />
                ) : (
                  <Eye className="h-[18px] w-[18px]" />
                )}
              </button>
            }
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate('/auth/reset-password')}
              className="text-[13.5px] font-semibold text-[#18171D] hover:underline"
            >
              Forgot password?
            </button>
          </div>
        </div>

        <AuthPrimaryButton type="submit" disabled={password.length === 0}>
          Log In
        </AuthPrimaryButton>
      </form>
    </AuthModalLayout>
  )
}
