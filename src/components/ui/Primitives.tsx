import { AlertTriangle, Check, X } from 'lucide-react'
import React from 'react'

export function BrandMark({ size = 72 }: { size?: number }) {
  return (
    <div
      aria-label="Creators.app brand mark"
      className="checkerboard-surface mx-auto shrink-0 rounded-full border border-[#ededed]"
      style={{ width: size, height: size }}
    />
  )
}

interface AuthTextfieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string | null
  rightSlot?: React.ReactNode
}

export const AuthTextfield = React.forwardRef<HTMLInputElement, AuthTextfieldProps>(
  ({ error, rightSlot, className = '', ...rest }, ref) => {
    const hasError = Boolean(error)
    return (
      <div className="w-full">
        <div
          className={`flex h-[56px] w-full items-center rounded-[10px] bg-white px-[16px] ${
            hasError
              ? 'border-[1.5px] border-solid border-[#DB332E]'
              : 'border border-solid border-[#E2E0E6] focus-within:border-[#353241]'
          } ${className}`}
        >
          <input
            ref={ref}
            className="h-full w-full bg-transparent text-[15px] leading-[24px] text-[#353241] placeholder:text-[#8A8A96] focus:outline-none"
            {...rest}
          />
          {rightSlot ? <div className="ml-2 shrink-0">{rightSlot}</div> : null}
        </div>
        {hasError ? (
          <div
            role="alert"
            className="mt-[8px] flex items-center gap-[6px] text-[13px] leading-[18px] text-[#DB332E]"
          >
            <AlertTriangle className="h-[14px] w-[14px] shrink-0" strokeWidth={2} />
            <span>{error}</span>
          </div>
        ) : null}
      </div>
    )
  },
)
AuthTextfield.displayName = 'AuthTextfield'

interface AuthPrimaryButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'dark' | 'purple'
  strongDisabled?: boolean
}

export function AuthPrimaryButton({
  children,
  disabled,
  variant = 'dark',
  strongDisabled = false,
  className = '',
  ...rest
}: AuthPrimaryButtonProps) {
  let colorClasses =
    'bg-[#18171D] text-white hover:bg-[#272630] active:bg-[#100F14]'

  if (disabled) {
    colorClasses = strongDisabled
      ? 'bg-[#9394A0] text-[#E6E6EC] cursor-not-allowed'
      : 'bg-[#E5E5E8] text-[#9898A3] cursor-not-allowed'
  } else if (variant === 'purple') {
    colorClasses = 'bg-[#592EFF] text-white hover:bg-[#4B22E6]'
  }

  return (
    <button
      disabled={disabled}
      className={`flex h-[48px] w-full items-center justify-center rounded-[10px] px-[24px] text-[15px] font-semibold ${colorClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function ToastBanner({
  message,
  canUndo,
  onUndo,
  onDismiss,
}: {
  message: string
  canUndo?: boolean
  onUndo?: () => void
  onDismiss: () => void
}) {
  return (
    <div
      role="status"
      className="fixed bottom-[28px] left-1/2 z-50 flex h-[41px] -translate-x-1/2 items-center gap-[12px] whitespace-nowrap rounded-[12px] bg-[#1A9E58] px-[16px] text-[13.5px] font-medium text-white shadow-[0_8px_24px_0_rgba(0,0,0,0.25)]"
    >
      <Check className="h-[15px] w-[15px] shrink-0" strokeWidth={2.5} />
      <span>{message}</span>
      {canUndo && onUndo ? (
        <button
          type="button"
          onClick={onUndo}
          className="ml-1 font-semibold underline underline-offset-2 hover:opacity-90"
        >
          Undo
        </button>
      ) : null}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 opacity-80 hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
