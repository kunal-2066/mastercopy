import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AuthModalLayout } from '../../components/auth/AuthModalLayout'
import { AuthPrimaryButton, AuthTextfield } from '../../components/ui/Primitives'
import { useApp } from '../../context/AppContext'
import { isStrongPassword, registerNewAccount } from '../../services/authService'

export function CreatePasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { pendingEmail, completeLogin } = useApp()
  const displayEmail = pendingEmail || 'new.creator@example.com'

  const isWeakPreset = searchParams.get('error') === 'weak'
  const [password, setPassword] = useState(isWeakPreset ? 'weak123' : '')
  const [showPassword, setShowPassword] = useState(isWeakPreset)
  const [error, setError] = useState<string | null>(
    isWeakPreset
      ? 'Password must be 8+ characters and include a letter, a number, and a symbol.'
      : null,
  )

  const handlePasswordChange = (next: string) => {
    setPassword(next)
    if (next.length > 0 && !isStrongPassword(next) && error) {
      setError('Password must be 8+ characters and include a letter, a number, and a symbol.')
    } else if (isStrongPassword(next)) {
      setError(null)
    } else if (next.length === 0) {
      setError(null)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isStrongPassword(password)) {
      setError('Password must be 8+ characters and include a letter, a number, and a symbol.')
      return
    }
    setError(null)
    registerNewAccount(displayEmail, password)
    completeLogin({
      email: displayEmail,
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

  const isButtonDisabled = password.length === 0 || Boolean(error)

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
            Create a password
          </h1>
          <p className="mt-[4px] text-[14.5px] leading-[22px] text-[#5F5F69]">
            You&apos;re creating a new Creators.app account.
          </p>
        </div>

        <div className="flex flex-col gap-[8px]">
          <AuthTextfield
            id="create-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            error={error}
            onBlur={() => {
              if (password.length > 0 && !isStrongPassword(password)) {
                setError(
                  'Password must be 8+ characters and include a letter, a number, and a symbol.',
                )
              }
            }}
            onChange={(e) => handlePasswordChange(e.target.value)}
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

          {!error ? (
            <p className="text-[12.5px] leading-[18px] text-[#757575]">
              Use 8+ characters with a mix of letters, numbers &amp; symbols.
            </p>
          ) : null}
        </div>

        <AuthPrimaryButton type="submit" disabled={isButtonDisabled}>
          Create Account
        </AuthPrimaryButton>
      </form>
    </AuthModalLayout>
  )
}
