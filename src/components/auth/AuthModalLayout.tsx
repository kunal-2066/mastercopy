import React from 'react'

export function LoFiLandingContent({
  onOpenAuth,
  blurred = false,
}: {
  onOpenAuth?: () => void
  blurred?: boolean
}) {
  return (
    <div
      className={`min-h-screen w-full bg-white text-[#18171D] select-none ${
        blurred ? 'pointer-events-none blur-[5px] opacity-60' : ''
      }`}
    >
      {/* Top Navbar */}
      <header className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between border-b border-[#EDEDED] px-[24px] md:px-[48px]">
        <div className="flex items-center gap-3">
          <div className="h-[28px] w-[96px] rounded-[2px] bg-[#D9D9DC]" />
        </div>

        <nav className="hidden items-center gap-[28px] text-[13px] font-medium text-[#5F5F69] md:flex">
          <a href="#features" onClick={(e) => e.preventDefault()} className="hover:text-[#18171D]">
            Nav 1
          </a>
          <a href="#creators" onClick={(e) => e.preventDefault()} className="hover:text-[#18171D]">
            Nav 2
          </a>
          <a href="#pricing" onClick={(e) => e.preventDefault()} className="hover:text-[#18171D]">
            Nav 3
          </a>
          <a href="#faq" onClick={(e) => e.preventDefault()} className="hover:text-[#18171D]">
            Nav 4
          </a>
        </nav>

        <div className="flex items-center gap-[16px]">
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-[13px] font-medium text-[#353241] hover:text-[#18171D]"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-[6px] bg-[#18171D] px-[16px] py-[9px] text-[13px] font-medium text-white hover:bg-[#2a2933]"
          >
            Join as a Creator
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto flex max-w-[1440px] flex-col items-center px-[24px] pt-[72px] pb-[96px] text-center">
        <span className="text-[11px] font-semibold tracking-[0.08em] text-[#757575] uppercase">
          PLACEHOLDER EYEBROW TEXT
        </span>

        <h1 className="mt-[18px] max-w-[660px] text-[36px] leading-[1.16] font-bold tracking-[-0.02em] text-[#18171D] md:text-[52px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>

        <p className="mt-[18px] max-w-[560px] text-[16px] leading-[1.5] text-[#5F5F69]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real
          messaging until content is finalized.
        </p>

        <div className="mt-[28px] flex flex-wrap items-center justify-center gap-[12px]">
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-[6px] bg-[#3B3B42] px-[22px] py-[11px] text-[14px] font-medium text-white hover:bg-[#18171D]"
          >
            Get Started
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-[6px] border border-[#D4D4D8] bg-white px-[22px] py-[11px] text-[14px] font-medium text-[#353241] hover:bg-[#FAFAF8]"
          >
            Learn More
          </button>
        </div>

        <div className="mt-[40px] flex h-[320px] w-full max-w-[780px] items-center justify-center rounded-[4px] border border-[#C7C7CC] bg-[#D8D8DC] text-[13px] font-medium text-[#6C6C75] md:h-[420px]">
          IMAGE PLACEHOLDER
        </div>
      </main>
    </div>
  )
}

export function AuthModalLayout({
  children,
  wide = false,
  cardClassName = '',
}: {
  children: React.ReactNode
  wide?: boolean
  cardClassName?: string
}) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-white">
      {/* Blurred Landing Backdrop */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-white">
        <LoFiLandingContent blurred />
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]" />
      </div>

      {/* Centered Card Container */}
      <div className="relative z-10 flex min-h-screen w-full items-center justify-center px-[16px] py-[40px]">
        <div
          className={`w-full rounded-[24px] border border-[#E2E0E6] bg-white shadow-[0_4px_12px_0_rgba(0,0,0,0.08)] ${
            wide ? 'max-w-[1440px]' : 'max-w-[560px]'
          } ${cardClassName}`}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
