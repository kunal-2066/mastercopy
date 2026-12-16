import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AuthModalLayout } from '../../components/auth/AuthModalLayout'
import { AuthPrimaryButton } from '../../components/ui/Primitives'
import { useApp } from '../../context/AppContext'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { pendingEmail } = useApp()
  const displayEmail = pendingEmail || 'aanya@example.com'

  const [step, setStep] = useState<'request' | 'sent'>(
    searchParams.get('step') === 'sent' ? 'sent' : 'request',
  )

  return (
    <AuthModalLayout>
      <div className="flex flex-col gap-[22px] px-[24px] py-[36px] sm:px-[48px] sm:py-[44px]">
        <div>
          <button
            type="button"
            onClick={() => navigate('/auth/password')}
            aria-label="Back to password login"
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

        {step === 'request' ? (
          <>
            <div>
              <h1 className="text-[20px] leading-[1.3] font-semibold text-[#353241]">
                Reset your password
              </h1>
              <p className="mt-[4px] text-[14.5px] leading-[22px] text-[#5F5F69]">
                We&apos;ll send a reset link to the email above.
              </p>
            </div>

            <AuthPrimaryButton type="button" onClick={() => setStep('sent')}>
              Send Reset Link
            </AuthPrimaryButton>
          </>
        ) : (
          <>
            <div>
              <h1 className="text-[20px] leading-[1.3] font-semibold text-[#353241]">
                Check your inbox
              </h1>
              <p className="mt-[4px] text-[14.5px] leading-[22px] text-[#5F5F69]">
                We&apos;ve sent a password reset link to {displayEmail}.
              </p>
            </div>

            <AuthPrimaryButton type="button" onClick={() => navigate('/auth/password')}>
              Back to Log In
            </AuthPrimaryButton>

            <div className="text-left">
              <button
                type="button"
                onClick={() => setStep('request')}
                className="text-[13.5px] text-[#757575] hover:text-[#353241] hover:underline"
              >
                Didn&apos;t get it? Resend link
              </button>
            </div>
          </>
        )}
      </div>
    </AuthModalLayout>
  )
}
