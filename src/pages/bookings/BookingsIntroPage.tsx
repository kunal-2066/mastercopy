import { ArrowUpRight, Calendar, Check, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { useApp } from '../../context/AppContext'

export function BookingsIntroPage() {
  const navigate = useNavigate()
  const { profile, isAiAgentEnabled, setIsAiAgentEnabled, updateProfile, showToast } = useApp()
  const [aiModalOpen, setAiModalOpen] = useState(false)
  const [aiTone, setAiTone] = useState('Warm, direct & concise')

  const step1Done = profile.hasSetupBookings
  const step2Done = isAiAgentEnabled
  const completedCount = (step1Done ? 1 : 0) + (step2Done ? 1 : 0)

  const goToAvailability = () => {
    navigate('/bookings/availability')
  }

  return (
    <DashboardShell>
      <div className="mx-auto max-w-[1174px] px-[20px] pt-[28px] pb-[48px] md:px-[40px] md:pt-[40px]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] leading-[1.2] font-bold tracking-[-0.015em] text-[#18171D]">
              Bookings
            </h1>
            <p className="mt-[4px] text-[14.5px] text-[#5F5F69]">
              Get booked for 1:1 calls by fans and brands.
            </p>
          </div>
          {step1Done ? (
            <button
              type="button"
              onClick={() => navigate('/bookings?view=calls')}
              className="rounded-[10px] border border-[#E2E0E6] bg-white px-[14px] py-[8px] text-[13px] font-semibold text-[#18171D] hover:bg-[#FAFAF8]"
            >
              Open Bookings Dashboard →
            </button>
          ) : null}
        </div>

        {/* Hero Dark Card (#18171D, radius 24px, padding 52px 56px) */}
        <section className="relative mt-[22px] overflow-hidden rounded-[24px] bg-[#18171D] px-[24px] py-[32px] text-white md:px-[56px] md:py-[52px]">
          <div className="relative z-10 flex flex-col justify-between gap-[32px] lg:flex-row lg:items-center lg:gap-[40px]">
            {/* Left Copy */}
            <div className="max-w-[560px]">
              <div className="text-[11px] font-semibold tracking-[0.08em] text-[#8A8A96] uppercase">
                BOOKINGS · 1:1 CALLS
              </div>

              <h2 className="mt-[14px] text-[30px] leading-[1.15] font-bold tracking-[-0.02em] text-white md:text-[38px]">
                Get paid for your time, and let brands come to you
              </h2>

              <p className="mt-[16px] text-[14.5px] leading-[22px] text-[#C8C7D0]">
                Fans book paid video or voice calls with you. Brands book calls to talk collabs.
                You set the hours and prices — and approve every request.
              </p>

              <div className="mt-[26px]">
                <button
                  type="button"
                  onClick={goToAvailability}
                  className="inline-flex h-[44px] items-center gap-[8px] rounded-[10px] bg-white px-[20px] text-[14px] font-semibold text-[#18171D] transition-colors hover:bg-[#F1F1F4]"
                >
                  <span>Set up bookings</span>
                  <ArrowUpRight className="h-[15px] w-[15px]" />
                </button>
              </div>

              <p className="mt-[14px] text-[12px] text-[#8A8A96]">
                Takes about 3 minutes. Nothing goes live until you share your link.
              </p>
            </div>

            {/* Right Illustration: Concentric Rings + Floating Booking Card */}
            <div className="relative flex min-h-[230px] flex-1 items-center justify-center">
              <div className="pointer-events-none absolute h-[290px] w-[290px] rounded-full border border-white/[0.06]" />
              <div className="pointer-events-none absolute h-[210px] w-[210px] rounded-full border border-white/[0.08]" />

              <div className="relative z-10 flex flex-col items-end gap-[14px]">
                <div className="w-[290px] -rotate-2 rounded-[16px] bg-white p-[16px] text-[#18171D] shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-[10px]">
                      <div className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#EFEFEF] text-[11px] font-semibold text-[#353241]">
                        P
                      </div>
                      <div>
                        <div className="text-[12.5px] font-semibold text-[#18171D]">
                          Priya Sharma
                        </div>
                        <div className="text-[10.5px] text-[#757575]">
                          Video · 30 min · Thu 4:00 PM
                        </div>
                      </div>
                    </div>
                    <span className="text-[12.5px] font-bold text-[#18171D]">₹1,500</span>
                  </div>

                  <div className="mt-[14px] grid grid-cols-2 gap-[8px]">
                    <button
                      type="button"
                      onClick={goToAvailability}
                      className="h-[34px] rounded-[8px] border border-[#E2E0E6] bg-white text-[12px] font-medium text-[#353241]"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={goToAvailability}
                      className="h-[34px] rounded-[8px] bg-[#18171D] text-[12px] font-semibold text-white"
                    >
                      Accept
                    </button>
                  </div>
                </div>

                <div className="mr-[18px] inline-flex items-center gap-[6px] rounded-full bg-white px-[12px] py-[6px] text-[11px] font-semibold text-[#18171D] shadow-md">
                  <span className="h-[6px] w-[6px] rounded-full bg-[#18171D]" />
                  <span>Nike wants a collab call</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Get Started Checklist Card */}
        <section className="mt-[20px] rounded-[20px] border border-[#E2E0E6] bg-white p-[24px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-[#8A8A96] uppercase">
              GET STARTED · 2 STEPS · 2 IS OPTIONAL
            </div>
            <div className="flex items-center gap-[8px] text-[12px] font-medium text-[#757575]">
              <span className="flex items-center gap-[3px]">
                <span
                  className={`h-[4px] w-[14px] rounded-full ${
                    step1Done ? 'bg-[#18171D]' : 'bg-[#D8D8DF]'
                  }`}
                />
                <span
                  className={`h-[4px] w-[14px] rounded-full ${
                    step2Done ? 'bg-[#18171D]' : 'bg-[#D8D8DF]'
                  }`}
                />
              </span>
              <span>{completedCount} of 2 done</span>
            </div>
          </div>

          <div className="mt-[18px] grid grid-cols-1 gap-[20px] border-t border-[#F0EFF3] pt-[18px] md:grid-cols-2 md:divide-x md:divide-[#F0EFF3]">
            {/* Step 1 */}
            <div className="flex flex-col justify-between md:pr-[24px]">
              <div>
                <span
                  className={`inline-flex h-[24px] w-[24px] items-center justify-center rounded-[6px] text-[12px] font-semibold ${
                    step1Done
                      ? 'bg-[#EAFAF0] text-[#2E9260]'
                      : 'border border-[#E2E0E6] bg-[#FAFAFB] text-[#5F5F69]'
                  }`}
                >
                  {step1Done ? <Check className="h-[13px] w-[13px]" /> : '1'}
                </span>
                <h3 className="mt-[12px] text-[15.5px] font-semibold text-[#18171D]">
                  Set your hours &amp; prices
                </h3>
                <p className="mt-[4px] text-[13px] leading-[19px] text-[#5F5F69]">
                  Pick when people can book you and what each call costs — all on one page.
                </p>
              </div>

              <div className="mt-[16px]">
                <button
                  type="button"
                  onClick={goToAvailability}
                  className="inline-flex h-[36px] items-center gap-[7px] rounded-[8px] bg-[#18171D] px-[14px] text-[13px] font-semibold text-white hover:bg-[#272630]"
                >
                  <Calendar className="h-[14px] w-[14px]" />
                  <span>Set hours &amp; prices</span>
                </button>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col justify-between md:pl-[24px]">
              <div>
                <span
                  className={`inline-flex h-[24px] w-[24px] items-center justify-center rounded-[6px] text-[12px] font-semibold ${
                    step2Done
                      ? 'bg-[#EAFAF0] text-[#2E9260]'
                      : 'border border-[#E2E0E6] bg-[#FAFAFB] text-[#5F5F69]'
                  }`}
                >
                  {step2Done ? <Check className="h-[13px] w-[13px]" /> : '2'}
                </span>
                <div className="mt-[12px] flex items-center gap-[8px]">
                  <h3 className="text-[15.5px] font-semibold text-[#18171D]">
                    Let AI take brand calls
                  </h3>
                  <span className="rounded-full bg-[#F2F2F5] px-[8px] py-[2px] text-[11px] font-medium text-[#757575]">
                    Optional
                  </span>
                </div>
                <p className="mt-[4px] text-[13px] leading-[19px] text-[#5F5F69]">
                  Your AI agent talks in your voice, finds out budget and timeline, and sends you
                  a summary.
                </p>
              </div>

              <div className="mt-[16px]">
                <button
                  type="button"
                  onClick={() => setAiModalOpen(true)}
                  className="inline-flex h-[36px] items-center gap-[7px] rounded-[8px] border border-[#E2E0E6] bg-white px-[14px] text-[13px] font-medium text-[#353241] hover:bg-[#FAFAF8]"
                >
                  <Sparkles className="h-[14px] w-[14px]" />
                  <span>{isAiAgentEnabled ? 'AI Agent Active ✓' : 'Configure AI agent'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Step 2 Modal */}
        {aiModalOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-[16px]">
            <div className="w-full max-w-[480px] rounded-[18px] border border-[#E2E0E6] bg-white p-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[18px] font-bold text-[#18171D]">
                    Configure AI Brand Call Agent
                  </h3>
                  <p className="mt-[4px] text-[13px] text-[#5F5F69]">
                    Qualifies brand budgets &amp; timelines automatically. Never accepts barter
                    deals.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAiModalOpen(false)}
                  className="rounded p-1 text-[#8A8A96] hover:bg-[#F5F6F9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-[18px] flex flex-col gap-[12px]">
                <label className="text-[13px] font-semibold text-[#353241]">
                  Agent Tone &amp; Voice
                </label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="h-[44px] rounded-[10px] border border-[#E2E0E6] px-[12px] text-[14px] text-[#353241]"
                >
                  <option>Warm, direct &amp; concise</option>
                  <option>Professional &amp; agency-ready</option>
                  <option>Friendly &amp; conversational</option>
                </select>
              </div>

              <div className="mt-[22px] flex justify-end gap-[10px]">
                <button
                  type="button"
                  onClick={() => setAiModalOpen(false)}
                  className="h-[40px] rounded-[10px] border border-[#E2E0E6] bg-white px-[16px] text-[13.5px] font-medium text-[#353241]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAiAgentEnabled(true)
                    updateProfile({ hasSetupBookings: true })
                    setAiModalOpen(false)
                    showToast('AI brand call agent enabled')
                  }}
                  className="h-[40px] rounded-[10px] bg-[#18171D] px-[18px] text-[13.5px] font-semibold text-white"
                >
                  Enable AI Agent
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardShell>
  )
}
