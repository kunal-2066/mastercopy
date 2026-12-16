import {
  Calendar,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { useApp } from '../../context/AppContext'
import type { CallRequest, LiveCallPhase, RequestAudience, UpcomingCall } from '../../types/app'

const DECLINE_REASONS = [
  "I'm not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
]

export function BookingsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const {
    profile,
    callRequests,
    upcomingCalls,
    pastCalls,
    liveCallPhase,
    setLiveCallPhase,
    setGlobalNotification,
    acceptCallRequest,
    declineCallRequest,
    cancelUpcomingCall,
    cancelAllUpcomingCalls,
    setActiveLobbyCall,
    showToast,
  } = useApp()

  const queryState = searchParams.get('state')
  const queryView = searchParams.get('view')
  const queryNotify = searchParams.get('notify')

  const [audienceFilter, setAudienceFilter] = useState<RequestAudience>(
    searchParams.get('audience') === 'brand' ? 'brand' : 'fan',
  )
  const [selectedRequest, setSelectedRequest] = useState<CallRequest | null>(null)
  const [decliningRequest, setDecliningRequest] = useState<CallRequest | null>(null)
  const [selectedUpcomingDetail, setSelectedUpcomingDetail] = useState<UpcomingCall | null>(null)
  const [declineReason, setDeclineReason] = useState(DECLINE_REASONS[0])
  const [declineMessage, setDeclineMessage] = useState('')
  const [sendBookingLink, setSendBookingLink] = useState(true)
  const [openMoreMenuId, setOpenMoreMenuId] = useState<string | null>(null)
  const [showCancelAllBar, setShowCancelAllBar] = useState(queryView === 'c49')
  const [confirmCancelAllOpen, setConfirmCancelAllOpen] = useState(false)
  const [showPastCallsModal, setShowPastCallsModal] = useState(false)

  // Support direct state entry via URL for visual parity & deep linking
  useEffect(() => {
    if (queryState === 'join-window') setLiveCallPhase('join-window')
    else if (queryState === 'live') setLiveCallPhase('live')
    else if (queryState === 'scheduled') setLiveCallPhase('scheduled')

    if (queryNotify === 'upcoming') setGlobalNotification('upcoming')
    else if (queryNotify === 'live') setGlobalNotification('live')

    if (searchParams.get('drawer') === 'priya') {
      const priya = callRequests.find((r) => r.id === 'req-priya') ?? callRequests[0]
      if (priya) setSelectedRequest(priya)
    }
    if (searchParams.get('modal') === 'decline-priya') {
      const priya = callRequests.find((r) => r.id === 'req-priya') ?? callRequests[0]
      if (priya) setDecliningRequest(priya)
    }
    if (queryView === 'c49') setShowCancelAllBar(true)
  }, [queryState, queryNotify, queryView, searchParams, callRequests, setLiveCallPhase, setGlobalNotification])

  // If user has never set up bookings and didn't explicitly ask for calls view, route to C0 (alt)
  useEffect(() => {
    if (
      !profile.hasSetupBookings &&
      queryView !== 'calls' &&
      queryView !== 'c32' &&
      queryView !== 'c49' &&
      !queryState &&
      !searchParams.get('drawer') &&
      !searchParams.get('modal')
    ) {
      navigate('/bookings/intro', { replace: true })
    }
  }, [profile.hasSetupBookings, queryView, queryState, searchParams, navigate])

  const filteredRequests = callRequests.filter((r) => r.audience === audienceFilter)
  const primaryNextCall = upcomingCalls[0]
  const showC32RightStats = queryView === 'c32'

  const openDeclineModal = (req: CallRequest) => {
    setSelectedRequest(null)
    setDeclineReason(DECLINE_REASONS[0])
    setDeclineMessage('')
    setSendBookingLink(true)
    setDecliningRequest(req)
  }

  const handleConfirmDecline = () => {
    if (!decliningRequest) return
    declineCallRequest(decliningRequest.id, declineReason, declineMessage, sendBookingLink)
    setDecliningRequest(null)
  }

  const renderPhaseBadgeAndButton = (call: UpcomingCall, isFirst: boolean) => {
    if (!isFirst) {
      return (
        <button
          type="button"
          onClick={() => setSelectedUpcomingDetail(call)}
          className="h-[34px] rounded-[8px] border border-[#E2E0E6] bg-white px-[12px] text-[12.5px] font-medium text-[#353241] hover:bg-[#FAFAF8]"
        >
          Details
        </button>
      )
    }

    if (liveCallPhase === 'join-window') {
      return (
        <div className="flex items-center gap-[8px]">
          <span className="inline-flex items-center gap-[5px] rounded-full bg-[#EAFAF0] px-[10px] py-[4px] text-[12px] font-medium text-[#2E9260]">
            <Clock className="h-[12px] w-[12px]" />
            <span>Starts in 8 min</span>
          </span>
          <button
            type="button"
            onClick={() => setActiveLobbyCall(call)}
            className="inline-flex h-[34px] items-center gap-[6px] rounded-[8px] bg-[#18171D] px-[14px] text-[12.5px] font-semibold text-white hover:bg-[#272630]"
          >
            <Video className="h-[13px] w-[13px]" />
            <span>Join</span>
          </button>
        </div>
      )
    }

    if (liveCallPhase === 'live') {
      return (
        <div className="flex items-center gap-[8px]">
          <span className="inline-flex items-center gap-[5px] rounded-full bg-[#FFEBEB] px-[10px] py-[4px] text-[12px] font-semibold text-[#BE2828]">
            <span className="h-[6px] w-[6px] rounded-full bg-[#BE2828]" />
            <span>Live</span>
          </span>
          <button
            type="button"
            onClick={() => setActiveLobbyCall(call)}
            className="inline-flex h-[34px] items-center gap-[6px] rounded-[8px] bg-[#D94848] px-[14px] text-[12.5px] font-semibold text-white hover:bg-[#C53B3B]"
          >
            <Video className="h-[13px] w-[13px]" />
            <span>Join now</span>
          </button>
        </div>
      )
    }

    return (
      <div className="flex items-center gap-[6px] text-[12.5px] text-[#757575]">
        <Clock className="h-[13px] w-[13px]" />
        <span>{call.startsInLabel}</span>
      </div>
    )
  }

  return (
    <DashboardShell>
      <div className="mx-auto max-w-[1174px] px-[20px] pt-[24px] pb-[48px] md:px-[40px] md:pt-[28px]">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-[14px]">
          <div>
            <h1 className="text-[26px] leading-[1.2] font-bold tracking-[-0.015em] text-[#18171D]">
              Bookings
            </h1>
            <p className="mt-[4px] text-[14px] text-[#5F5F69]">
              Manage 1:1 call requests from fans and brands, and your upcoming calls.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/bookings/availability')}
            className="inline-flex h-[40px] items-center gap-[8px] rounded-[10px] border border-[#E2E0E6] bg-white px-[14px] text-[13px] font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8]"
          >
            <Calendar className="h-[14px] w-[14px] text-[#5F5F69]" />
            <span>Manage availability &amp; Pricing</span>
          </button>
        </div>

        {/* Top 4 KPI Cards (C1 / C48 / C49 / C50 exact spec: h 134px, radius 7px, border #EDEDED) */}
        <section
          aria-label="Booking metrics"
          className="mt-[20px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-4"
        >
          {[
            {
              title: 'Total live streams',
              value: '1,000',
              delta: '+12',
              bg: '#C6EDE5',
              icon: Radio,
            },
            {
              title: 'Total video calls',
              value: '1,000',
              delta: '+12',
              bg: '#E7DEFD',
              icon: Video,
            },
            {
              title: 'Total audio calls',
              value: '1,000',
              delta: '+12',
              bg: '#FFE8CC',
              icon: Phone,
            },
            {
              title: 'Total bookings',
              value: '1,000',
              delta: '+12',
              bg: '#E1D7FD',
              icon: Users,
            },
          ].map((kpi) => {
            const Icon = kpi.icon
            return (
              <div
                key={kpi.title}
                className="flex h-[134px] flex-col justify-between rounded-[7px] border border-[#EDEDED] bg-white px-[10px] pt-[10px] pb-[18px]"
              >
                <div className="rounded-[6px] bg-[#F7F7F8] px-[12px] py-[12px]">
                  <div className="flex items-center gap-[8px]">
                    <span
                      className="flex h-[22px] w-[22px] items-center justify-center rounded-[5px] text-[#18171D]"
                      style={{ backgroundColor: kpi.bg }}
                    >
                      <Icon className="h-[12px] w-[12px]" />
                    </span>
                    <span className="text-[12.5px] font-medium text-[#5F5F69]">{kpi.title}</span>
                  </div>
                  <div className="mt-[8px] text-[18px] leading-[1.4] font-semibold text-[#000000]">
                    {kpi.value}
                  </div>
                </div>

                <div className="flex items-center gap-[5px] px-[8px] text-[12px]">
                  <TrendingUp className="h-[13px] w-[13px] text-[#339933]" />
                  <span className="font-semibold text-[#339933]">{kpi.delta}</span>
                  <span className="text-[#757575]">from last week</span>
                </div>
              </div>
            )
          })}
        </section>

        {/* Main 2-Column Body */}
        <div className="mt-[22px] flex flex-col gap-[24px] lg:flex-row lg:items-start">
          {/* Left Column (736px) */}
          <div className="flex min-w-0 flex-1 flex-col gap-[22px]">
            {/* Top Utility Row: Audience Toggle + Past Calls */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-[9px] border border-[#E2E0E6] bg-[#F5F6F9] p-[3px]">
                {(['brand', 'fan'] as const).map((aud) => {
                  const active = audienceFilter === aud
                  return (
                    <button
                      key={aud}
                      type="button"
                      onClick={() => setAudienceFilter(aud)}
                      className={`rounded-[7px] px-[14px] py-[5px] text-[12.5px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#18171D] text-white'
                          : 'text-[#5F5F69] hover:text-[#18171D]'
                      }`}
                    >
                      {aud === 'brand' ? 'Brands' : 'Fans'}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowPastCallsModal(true)}
                className="inline-flex items-center gap-[3px] text-[12.5px] font-medium text-[#5F5F69] hover:text-[#18171D]"
              >
                <span>Past calls</span>
                <ChevronRight className="h-[13px] w-[13px]" />
              </button>
            </div>

            {/* NEEDS YOUR RESPONSE */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-[8px]">
                  <h2 className="text-[11.5px] font-semibold tracking-[0.06em] text-[#5F5F69] uppercase">
                    NEEDS YOUR RESPONSE
                  </h2>
                  <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#ECECEF] px-[6px] text-[11px] font-semibold text-[#353241]">
                    {filteredRequests.length}
                  </span>
                </div>
                <span className="text-[11.5px] text-[#8A8A96]">
                  Unanswered requests expire after 48h, or 2h before the call
                </span>
              </div>

              <div className="mt-[12px] flex flex-col gap-[12px]">
                {filteredRequests.length === 0 ? (
                  <div className="rounded-[14px] border border-[#E2E0E6] bg-white p-[24px] text-center text-[13.5px] text-[#5F5F69]">
                    No pending {audienceFilter === 'brand' ? 'brand' : 'fan'} call requests right
                    now.
                  </div>
                ) : (
                  filteredRequests.map((req) => (
                    <article
                      key={req.id}
                      className="rounded-[14px] border border-[#E2E0E6] bg-white p-[20px]"
                    >
                      <div className="flex items-start justify-between gap-[12px]">
                        <div className="flex items-start gap-[10px]">
                          {req.avatarUrl ? (
                            <img
                              src={req.avatarUrl}
                              alt={req.requesterName}
                              className="mt-[2px] h-[24px] w-[24px] shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <span className="mt-[2px] flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-[#EFEFF3] text-[11px] font-semibold text-[#353241]">
                              {req.initials}
                            </span>
                          )}

                          <div>
                            <div className="flex flex-wrap items-center gap-[8px]">
                              <span className="text-[14.5px] font-semibold text-[#18171D]">
                                {req.requesterName}
                              </span>
                              <span className="inline-flex items-center gap-[4px] text-[12px] text-[#757575]">
                                {req.callType === 'Video' ? (
                                  <Video className="h-[12px] w-[12px]" />
                                ) : (
                                  <Phone className="h-[12px] w-[12px]" />
                                )}
                                <span>
                                  {req.callType} · {req.durationMin} min
                                </span>
                              </span>
                            </div>
                            <div className="mt-[2px] text-[12px] text-[#757575]">
                              {req.handle} · {req.repeatLabel}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-[4px] text-right">
                          <span className="text-[15px] font-bold text-[#18171D]">
                            ₹{req.priceInr.toLocaleString('en-IN')}
                          </span>
                          <span className="inline-flex items-center gap-[4px] rounded-[6px] bg-[#FFF4E5] px-[8px] py-[2px] text-[11.5px] font-medium text-[#B06810]">
                            <Clock className="h-[11px] w-[11px]" />
                            <span>Respond in {req.respondInHours}h</span>
                          </span>
                        </div>
                      </div>

                      {/* Date */}
                      <div className="mt-[12px] flex items-center gap-[6px] text-[12.5px] text-[#353241]">
                        <Calendar className="h-[13px] w-[13px] text-[#757575]" />
                        <span>
                          {req.dateLabel} · {req.timeRange}
                        </span>
                      </div>

                      {/* Slot Conflict Notice */}
                      {req.slotConflictCount ? (
                        <div className="mt-[10px] inline-flex items-center gap-[6px] rounded-[7px] bg-[#F4F4F6] px-[10px] py-[5px] text-[11.5px] text-[#5F5F69]">
                          <Clock className="h-[12px] w-[12px] text-[#757575]" />
                          <span>
                            {req.slotConflictCount} other request for this time · the first one you
                            accept gets the slot
                          </span>
                        </div>
                      ) : null}

                      {/* Message Excerpt (for requests without conflict notice, or brand AI summary) */}
                      {!req.slotConflictCount || req.aiSummary ? (
                        <p className="mt-[10px] text-[12.5px] text-[#5F5F69]">
                          &ldquo;{req.aiSummary || req.message}&rdquo;
                        </p>
                      ) : null}

                      {/* Footer Actions */}
                      <div className="mt-[16px] flex flex-wrap items-center justify-between gap-[10px]">
                        <button
                          type="button"
                          onClick={() => setSelectedRequest(req)}
                          className="inline-flex items-center gap-[4px] text-[13px] font-semibold text-[#353241] hover:text-[#18171D]"
                        >
                          <span>View details</span>
                          <ChevronRight className="h-[13px] w-[13px]" />
                        </button>

                        <div className="flex items-center gap-[8px]">
                          <button
                            type="button"
                            onClick={() => openDeclineModal(req)}
                            className="h-[36px] rounded-[8px] border border-[#E2E0E6] bg-white px-[16px] text-[13px] font-semibold text-[#18171D] hover:bg-[#FAFAF8]"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => acceptCallRequest(req.id)}
                            className="h-[36px] rounded-[8px] bg-[#18171D] px-[18px] text-[13px] font-semibold text-white hover:bg-[#272630]"
                          >
                            Accept
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>

            {/* UPCOMING */}
            <section>
              <div className="flex items-center gap-[8px]">
                <h2 className="text-[11.5px] font-semibold tracking-[0.06em] text-[#5F5F69] uppercase">
                  UPCOMING
                </h2>
                <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#ECECEF] px-[6px] text-[11px] font-semibold text-[#353241]">
                  {upcomingCalls.length}
                </span>
              </div>

              <div className="mt-[12px] divide-y divide-[#F0EFF3] rounded-[14px] border border-[#E2E0E6] bg-white">
                {upcomingCalls.length === 0 ? (
                  <div className="p-[24px] text-center text-[13.5px] text-[#5F5F69]">
                    No upcoming calls scheduled.
                  </div>
                ) : (
                  upcomingCalls.map((call, idx) => {
                    const isFirst = idx === 0
                    const isToday = call.dayBadgeTop === 'TODAY'
                    const menuOpen = openMoreMenuId === call.id

                    return (
                      <div
                        key={call.id}
                        className="relative flex flex-wrap items-center justify-between gap-[12px] px-[18px] py-[14px]"
                      >
                        <div className="flex items-center gap-[14px]">
                          {/* Date Square */}
                          <div
                            className={`flex h-[44px] w-[44px] shrink-0 flex-col items-center justify-center rounded-[10px] ${
                              isToday
                                ? 'bg-[#18171D] text-white'
                                : 'bg-[#F4F4F6] text-[#353241]'
                            }`}
                          >
                            <span
                              className={`text-[9px] font-semibold tracking-wider uppercase ${
                                isToday ? 'text-[#C8C7D0]' : 'text-[#8A8A96]'
                              }`}
                            >
                              {call.dayBadgeTop}
                            </span>
                            <span className="text-[14px] leading-tight font-bold">
                              {call.dayBadgeNum}
                            </span>
                          </div>

                          {/* Participant & Call Meta */}
                          <div className="flex items-center gap-[10px]">
                            <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#EFEFF3] text-[11.5px] font-semibold text-[#353241]">
                              {call.initials}
                            </span>
                            <div>
                              <div className="text-[14px] font-semibold text-[#18171D]">
                                {call.participantName}
                              </div>
                              <div className="mt-[2px] flex items-center gap-[5px] text-[12px] text-[#757575]">
                                {call.callType === 'Video' ? (
                                  <Video className="h-[11.5px] w-[11.5px]" />
                                ) : (
                                  <Phone className="h-[11.5px] w-[11.5px]" />
                                )}
                                <span>
                                  {call.timeRange} · {call.callType} · {call.durationMin} min · ₹
                                  {call.priceInr.toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Right Action + More Menu */}
                        <div className="flex items-center gap-[10px]">
                          {renderPhaseBadgeAndButton(call, isFirst)}

                          <div className="relative">
                            <button
                              type="button"
                              aria-label={`More options for ${call.participantName}`}
                              onClick={() =>
                                setOpenMoreMenuId((prev) => (prev === call.id ? null : call.id))
                              }
                              className="flex h-[30px] w-[30px] items-center justify-center rounded-[8px] text-[#757575] hover:bg-[#F5F6F9] hover:text-[#18171D]"
                            >
                              <MoreHorizontal className="h-[16px] w-[16px]" />
                            </button>

                            {menuOpen ? (
                              <div className="absolute top-[34px] right-0 z-30 w-[232px] rounded-[12px] border border-[#E2E0E6] bg-white p-[6px] shadow-[0_12px_32px_rgba(0,0,0,0.14)]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMoreMenuId(null)
                                    setSelectedUpcomingDetail(call)
                                  }}
                                  className="flex w-full items-center rounded-[8px] px-[10px] py-[8px] text-left text-[12.5px] font-medium text-[#353241] hover:bg-[#F5F6F9]"
                                >
                                  View call details
                                </button>
                                {(
                                  [
                                    { phase: 'scheduled', label: 'State: Scheduled (2h 15m)' },
                                    { phase: 'join-window', label: 'State: 10 min join window (C48)' },
                                    { phase: 'live', label: 'State: Call is live now (C50)' },
                                  ] as Array<{ phase: LiveCallPhase; label: string }>
                                ).map((opt) => (
                                  <button
                                    key={opt.phase}
                                    type="button"
                                    onClick={() => {
                                      setLiveCallPhase(opt.phase)
                                      setOpenMoreMenuId(null)
                                    }}
                                    className="flex w-full items-center rounded-[8px] px-[10px] py-[8px] text-left text-[12.5px] font-medium text-[#353241] hover:bg-[#F5F6F9]"
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setGlobalNotification('upcoming')
                                    setOpenMoreMenuId(null)
                                  }}
                                  className="flex w-full items-center rounded-[8px] px-[10px] py-[8px] text-left text-[12.5px] font-medium text-[#353241] hover:bg-[#F5F6F9]"
                                >
                                  Trigger 10m toast (C51)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setGlobalNotification('live')
                                    setOpenMoreMenuId(null)
                                  }}
                                  className="flex w-full items-center rounded-[8px] px-[10px] py-[8px] text-left text-[12.5px] font-medium text-[#353241] hover:bg-[#F5F6F9]"
                                >
                                  Trigger live toast (C51b)
                                </button>
                                <div className="my-1 border-t border-[#F0EFF3]" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMoreMenuId(null)
                                    cancelUpcomingCall(call.id)
                                  }}
                                  className="flex w-full items-center rounded-[8px] px-[10px] py-[8px] text-left text-[12.5px] font-semibold text-[#D94848] hover:bg-[#FFF5F5]"
                                >
                                  Cancel this call
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMoreMenuId(null)
                                    setShowCancelAllBar(true)
                                    setConfirmCancelAllOpen(true)
                                  }}
                                  className="flex w-full items-center rounded-[8px] px-[10px] py-[8px] text-left text-[12.5px] font-semibold text-[#D94848] hover:bg-[#FFF5F5]"
                                >
                                  Cancel all upcoming calls
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              {/* C49 Universal Cancel All Upcoming Calls Button */}
              {showCancelAllBar && upcomingCalls.length > 0 ? (
                <div className="mt-[28px] flex justify-center">
                  <button
                    type="button"
                    onClick={() => setConfirmCancelAllOpen(true)}
                    className="h-[42px] rounded-[10px] bg-[#D94848] px-[22px] text-[13.5px] font-semibold text-white shadow-xs hover:bg-[#C43C3C]"
                  >
                    Cancel all upcoming calls
                  </button>
                </div>
              ) : null}
            </section>
          </div>

          {/* Right Column (340px) */}
          <aside className="flex w-full flex-col gap-[14px] lg:w-[340px] lg:shrink-0">
            {/* C32 Stat Cards when ?view=c32 */}
            {showC32RightStats ? (
              <>
                <div className="grid grid-cols-2 gap-[12px]">
                  <div className="rounded-[14px] border border-[#E2E0E6] bg-white p-[16px]">
                    <div className="text-[12px] font-medium text-[#5F5F69]">
                      Needs your response
                    </div>
                    <div className="mt-[8px] text-[26px] font-bold text-[#18171D]">
                      {String(callRequests.length).padStart(2, '0')}
                    </div>
                    <div className="mt-[4px] text-[11px] text-[#8A8A96]">
                      2 from fans · 2 from brands
                    </div>
                  </div>
                  <div className="rounded-[14px] border border-[#E2E0E6] bg-white p-[16px]">
                    <div className="text-[12px] font-medium text-[#5F5F69]">
                      Upcoming this week
                    </div>
                    <div className="mt-[8px] text-[26px] font-bold text-[#18171D]">
                      {String(upcomingCalls.length + 2).padStart(2, '0')}
                    </div>
                    <div className="mt-[4px] text-[11px] text-[#8A8A96]">Next: Today, 4:00 PM</div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#E2E0E6] bg-white p-[20px]">
                  <div className="text-[12.5px] font-medium text-[#5F5F69]">
                    Earned from calls · Oct
                  </div>
                  <div className="mt-[6px] text-[28px] font-bold text-[#18171D]">₹24,300</div>
                  <div className="mt-[4px] text-[12px] text-[#8A8A96]">+18% vs September</div>
                </div>
              </>
            ) : null}

            {/* Dark Next Call Card (#18171D, radius 14px, padding 20px, gap 14px) */}
            {primaryNextCall ? (
              <div className="flex flex-col gap-[14px] rounded-[14px] bg-[#18171D] p-[20px] text-white">
                <div className="flex items-center justify-between gap-2">
                  {liveCallPhase === 'live' ? (
                    <span className="inline-flex items-center gap-[5px] rounded-full bg-[#FFEBEB]/15 px-[9px] py-[3px] text-[11px] font-semibold text-[#FF8A8A]">
                      <span className="h-[6px] w-[6px] rounded-full bg-[#D94848]" />
                      <span>Live now</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[#2E2D34] px-[9px] py-[3px] text-[11px] font-medium text-[#C8C7D0]">
                      Next call
                    </span>
                  )}

                  <span
                    className={`text-[12px] font-medium ${
                      liveCallPhase === 'live' ? 'text-[#FF8A8A]' : 'text-[#C8C7D0]'
                    }`}
                  >
                    {liveCallPhase === 'scheduled'
                      ? 'in 2h 15m'
                      : liveCallPhase === 'join-window'
                        ? 'in 8 min'
                        : 'Started 2 min ago'}
                  </span>
                </div>

                <div className="flex items-center gap-[10px]">
                  <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-[#2E2D34] text-[12px] font-semibold text-white">
                    {primaryNextCall.initials}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[14.5px] font-semibold text-white">
                      {primaryNextCall.participantName}
                    </div>
                    <div className="truncate text-[12px] text-[#9D9CA8]">
                      Today · 4:00 PM · {primaryNextCall.callType} · {primaryNextCall.durationMin}{' '}
                      min
                    </div>
                  </div>
                </div>

                {liveCallPhase === 'scheduled' ? (
                  <>
                    <button
                      type="button"
                      disabled
                      className="h-[40px] w-full cursor-not-allowed rounded-[10px] bg-[#2B2A33] text-[13px] font-semibold text-[#9D9CA8]"
                    >
                      Opens at 3:50 PM
                    </button>
                    <p className="text-center text-[11.5px] text-[#8A8A96]">
                      You can join 10 minutes before the call.
                    </p>
                  </>
                ) : liveCallPhase === 'join-window' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveLobbyCall(primaryNextCall)}
                      className="h-[40px] w-full rounded-[10px] bg-white text-[13.5px] font-semibold text-[#18171D] hover:bg-[#F2F2F5]"
                    >
                      Join call
                    </button>
                    <p className="text-center text-[11.5px] text-[#8A8A96]">
                      Check your camera and mic in the lobby before Kabir joins.
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveLobbyCall(primaryNextCall)}
                      className="h-[40px] w-full rounded-[10px] bg-[#D94848] text-[13.5px] font-semibold text-white hover:bg-[#C43C3C]"
                    >
                      Join now
                    </button>
                    <p className="text-center text-[11.5px] text-[#8A8A96]">
                      Kabir is waiting for you.
                    </p>
                  </>
                )}
              </div>
            ) : null}

            {/* AI Agent Banner Card */}
            <div className="flex items-center justify-between gap-[10px] rounded-[14px] border border-[#E2E0E6] bg-white p-[16px]">
              <div className="flex items-start gap-[10px]">
                <Sparkles className="mt-[2px] h-[16px] w-[16px] shrink-0 text-[#5F5F69]" />
                <p className="text-[12.5px] leading-[17px] text-[#353241]">
                  Your AI agent spoke with 2 brands —{' '}
                  <strong className="font-semibold text-[#18171D]">Zomato</strong> and{' '}
                  <strong className="font-semibold text-[#18171D]">Lenskart</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAudienceFilter('brand')}
                className="inline-flex shrink-0 items-center gap-[2px] text-[12px] font-semibold text-[#18171D] hover:underline"
              >
                <span>View all</span>
                <ChevronRight className="h-[12px] w-[12px]" />
              </button>
            </div>
          </aside>
        </div>

        {/* C23: View Details Slide-Over Side Panel (500px wide, shadow -8px 0 32px rgba(0,0,0,0.16)) */}
        {selectedRequest ? (
          <div className="fixed inset-0 z-40 flex justify-end bg-black/25">
            <div
              className="flex-1"
              onClick={() => setSelectedRequest(null)}
              aria-hidden="true"
            />
            <aside
              role="dialog"
              aria-label={`Request details for ${selectedRequest.requesterName}`}
              className="relative z-10 flex h-full w-full max-w-[500px] flex-col justify-between bg-white p-[28px] shadow-[-8px_0_32px_0_rgba(0,0,0,0.16)] sm:rounded-l-[16px]"
            >
              <div className="flex flex-col gap-[20px] overflow-y-auto">
                {/* Header */}
                <div className="flex items-start justify-between gap-[12px]">
                  <div className="flex items-start gap-[12px]">
                    {selectedRequest.avatarUrl ? (
                      <img
                        src={selectedRequest.avatarUrl}
                        alt={selectedRequest.requesterName}
                        className="h-[38px] w-[38px] shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#EFEFF3] text-[14px] font-semibold text-[#353241]">
                        {selectedRequest.initials}
                      </span>
                    )}
                    <div>
                      <h2 className="text-[17px] font-bold text-[#18171D]">
                        {selectedRequest.requesterName}
                      </h2>
                      <p className="text-[12.5px] text-[#757575]">
                        {selectedRequest.handle} · {selectedRequest.fanSince || 'Verified account'}
                      </p>
                      <div className="mt-[8px] flex flex-wrap items-center gap-[6px]">
                        <span className="rounded-full bg-[#F4F4F6] px-[10px] py-[3px] text-[11.5px] font-medium text-[#353241]">
                          {selectedRequest.repeatLabel}
                        </span>
                        <span className="inline-flex items-center gap-[4px] rounded-full bg-[#FFF4E5] px-[10px] py-[3px] text-[11.5px] font-medium text-[#B06810]">
                          <Clock className="h-[11px] w-[11px]" />
                          <span>Respond in {selectedRequest.respondInHours}h</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRequest(null)}
                    aria-label="Close details panel"
                    className="rounded p-1 text-[#8A8A96] hover:bg-[#F5F6F9] hover:text-[#18171D]"
                  >
                    <X className="h-[16px] w-[16px]" />
                  </button>
                </div>

                {/* Details Breakdown */}
                <div className="flex flex-col gap-[16px] border-t border-[#F0EFF3] pt-[18px]">
                  <div className="flex items-start gap-[12px]">
                    {selectedRequest.callType === 'Video' ? (
                      <Video className="mt-[2px] h-[16px] w-[16px] text-[#757575]" />
                    ) : (
                      <Phone className="mt-[2px] h-[16px] w-[16px] text-[#757575]" />
                    )}
                    <div>
                      <div className="text-[12px] text-[#8A8A96]">Call</div>
                      <div className="text-[14px] font-semibold text-[#18171D]">
                        {selectedRequest.callType} call · {selectedRequest.durationMin} min
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-[12px]">
                    <Calendar className="mt-[2px] h-[16px] w-[16px] text-[#757575]" />
                    <div>
                      <div className="text-[12px] text-[#8A8A96]">When</div>
                      <div className="text-[14px] font-semibold text-[#18171D]">
                        {selectedRequest.fullDateTimeIst}
                      </div>
                      {selectedRequest.slotConflictCount ? (
                        <div className="mt-[2px] text-[12px] text-[#8A8A96]">
                          {selectedRequest.slotConflictCount} other request for this time — the
                          first one you accept gets the slot
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-start gap-[12px]">
                    <Wallet className="mt-[2px] h-[16px] w-[16px] text-[#757575]" />
                    <div>
                      <div className="text-[12px] text-[#8A8A96]">Payment</div>
                      <div className="text-[14px] font-semibold text-[#18171D]">
                        ₹{selectedRequest.priceInr.toLocaleString('en-IN')} paid
                      </div>
                      <div className="mt-[2px] text-[12px] text-[#8A8A96]">
                        Held safely until you accept. Refunded in full if you decline.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Message Card */}
                <div className="rounded-[12px] bg-[#F4F4F6] p-[14px]">
                  <div className="text-[12px] font-medium text-[#757575]">
                    Message from {selectedRequest.requesterName.split(' ')[0]}
                  </div>
                  <p className="mt-[6px] text-[13.5px] leading-[20px] text-[#18171D]">
                    &ldquo;{selectedRequest.message}&rdquo;
                  </p>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="flex items-center justify-end gap-[10px] border-t border-[#F0EFF3] pt-[18px]">
                <button
                  type="button"
                  onClick={() => openDeclineModal(selectedRequest)}
                  className="flex h-[42px] w-[89px] items-center justify-center rounded-[10px] border border-[#D94848] bg-white px-[18px] text-[13.5px] font-semibold text-[#D94848] hover:bg-[#FFF5F5]"
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedRequest.id
                    setSelectedRequest(null)
                    acceptCallRequest(id)
                  }}
                  className="flex h-[42px] items-center justify-center rounded-[10px] bg-[#18171D] px-[24px] text-[13.5px] font-semibold text-white hover:bg-[#272630]"
                >
                  Accept
                </button>
              </div>
            </aside>
          </div>
        ) : null}

        {/* C36: Decline Request Modal (560px, radius 18px, padding 28px) */}
        {decliningRequest ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-[16px]">
            <div
              role="dialog"
              aria-label={`Decline ${decliningRequest.requesterName.split(' ')[0]}'s request?`}
              className="flex w-full max-w-[560px] flex-col gap-[18px] rounded-[18px] bg-white p-[28px] shadow-[0_8px_24px_0_rgba(0,0,0,0.2)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[19px] font-bold text-[#18171D]">
                    Decline {decliningRequest.requesterName.split(' ')[0]}&apos;s request?
                  </h2>
                  <p className="mt-[2px] text-[13px] text-[#757575]">
                    {decliningRequest.dateLabel} · {decliningRequest.timeRange.split('–')[0].trim()}{' '}
                    · {decliningRequest.callType} · {decliningRequest.durationMin} min · ₹
                    {decliningRequest.priceInr.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDecliningRequest(null)}
                  aria-label="Close decline modal"
                  className="rounded p-1 text-[#8A8A96] hover:bg-[#F5F6F9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Reason Pills */}
              <div>
                <div className="text-[13px] font-semibold text-[#18171D]">Reason</div>
                <div className="mt-[10px] flex flex-wrap gap-[8px]">
                  {DECLINE_REASONS.map((reason) => {
                    const active = declineReason === reason
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setDeclineReason(reason)}
                        className={`rounded-full px-[14px] py-[7px] text-[13px] font-medium transition-colors ${
                          active
                            ? 'bg-[#18171D] text-white'
                            : 'border border-[#E2E0E6] bg-white text-[#353241] hover:bg-[#FAFAF8]'
                        }`}
                      >
                        {reason}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Message */}
              <div>
                <div className="text-[13px] font-semibold text-[#18171D]">
                  Message for {decliningRequest.requesterName.split(' ')[0]}{' '}
                  <span className="font-normal text-[#8A8A96]">(optional)</span>
                </div>
                <p className="mt-[2px] text-[12px] text-[#757575]">
                  {decliningRequest.requesterName.split(' ')[0]} will see this. A short note on why
                  helps.
                </p>

                <div className="relative mt-[8px] rounded-[12px] border-[1.5px] border-[#18171D] bg-white p-[12px]">
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={declineMessage}
                    onChange={(e) => setDeclineMessage(e.target.value)}
                    placeholder={`e.g. "So sorry ${decliningRequest.requesterName.split(' ')[0]}, I'm travelling that day — would love to chat another time!"`}
                    className="w-full resize-none bg-transparent text-[13.5px] leading-[20px] text-[#18171D] placeholder:text-[#9B9BA6] focus:outline-none"
                  />
                  <div className="text-right text-[11.5px] text-[#8A8A96]">
                    {declineMessage.length} / 300
                  </div>
                </div>
              </div>

              {/* Send Booking Link Checkbox */}
              <label className="flex items-start gap-[10px]">
                <input
                  type="checkbox"
                  checked={sendBookingLink}
                  onChange={(e) => setSendBookingLink(e.target.checked)}
                  className="mt-[2px] h-[16px] w-[16px] rounded accent-[#18171D]"
                />
                <div>
                  <div className="text-[13px] font-semibold text-[#18171D]">
                    Send my booking link so {decliningRequest.requesterName.split(' ')[0]} can pick
                    another time
                  </div>
                  <div className="text-[12px] text-[#757575]">
                    They&apos;ll see your open times for the next 30 days.
                  </div>
                </div>
              </label>

              {/* Refund Assurance Info */}
              <div className="flex items-center gap-[8px] rounded-[10px] bg-[#F4F4F6] px-[12px] py-[10px] text-[12px] text-[#5F5F69]">
                <Wallet className="h-[14px] w-[14px] shrink-0 text-[#757575]" />
                <span>
                  {decliningRequest.requesterName.split(' ')[0]} gets her ₹
                  {decliningRequest.priceInr.toLocaleString('en-IN')} back automatically. The slot
                  opens up for others.
                </span>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-[10px]">
                <button
                  type="button"
                  onClick={() => setDecliningRequest(null)}
                  className="h-[42px] rounded-[10px] border border-[#E2E0E6] bg-white px-[18px] text-[13.5px] font-semibold text-[#18171D] hover:bg-[#FAFAF8]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDecline}
                  className="h-[42px] rounded-[10px] bg-[#D94848] px-[20px] text-[13.5px] font-semibold text-white hover:bg-[#C43C3C]"
                >
                  Decline request
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Upcoming Call Details Modal */}
        {selectedUpcomingDetail ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-[16px]">
            <div className="w-full max-w-[440px] rounded-[18px] bg-white p-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-[18px] font-bold text-[#18171D]">
                    {selectedUpcomingDetail.participantName}
                  </h2>
                  <p className="text-[13px] text-[#5F5F69]">
                    {selectedUpcomingDetail.dayBadgeTop} {selectedUpcomingDetail.dayBadgeNum} ·{' '}
                    {selectedUpcomingDetail.timeRange}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUpcomingDetail(null)}
                  className="rounded p-1 text-[#8A8A96] hover:bg-[#F5F6F9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-[16px] flex flex-col gap-[8px] rounded-[12px] bg-[#F4F4F6] p-[14px] text-[13px] text-[#353241]">
                <div>
                  <span className="text-[#757575]">Format:</span> {selectedUpcomingDetail.callType}{' '}
                  call ({selectedUpcomingDetail.durationMin} min)
                </div>
                <div>
                  <span className="text-[#757575]">Fee:</span> ₹
                  {selectedUpcomingDetail.priceInr.toLocaleString('en-IN')} paid
                </div>
                <div>
                  <span className="text-[#757575]">Booking link:</span> creator.link/
                  {profile.username || 'aisha'}
                </div>
              </div>

              <div className="mt-[18px] flex justify-end gap-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    cancelUpcomingCall(selectedUpcomingDetail.id)
                    setSelectedUpcomingDetail(null)
                  }}
                  className="h-[38px] rounded-[9px] border border-[#D94848] px-[14px] text-[13px] font-semibold text-[#D94848]"
                >
                  Cancel call
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const call = selectedUpcomingDetail
                    setSelectedUpcomingDetail(null)
                    setActiveLobbyCall(call)
                  }}
                  className="h-[38px] rounded-[9px] bg-[#18171D] px-[16px] text-[13px] font-semibold text-white"
                >
                  Open lobby
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Cancel All Upcoming Calls Confirmation Modal (C49) */}
        {confirmCancelAllOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-[16px]">
            <div className="w-full max-w-[420px] rounded-[18px] bg-white p-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
              <h2 className="text-[18px] font-bold text-[#18171D]">
                Cancel all {upcomingCalls.length} upcoming calls?
              </h2>
              <p className="mt-[6px] text-[13.5px] leading-[20px] text-[#5F5F69]">
                Every scheduled caller will receive an automatic full refund and your booking link
                to reschedule.
              </p>
              <div className="mt-[20px] flex justify-end gap-[10px]">
                <button
                  type="button"
                  onClick={() => setConfirmCancelAllOpen(false)}
                  className="h-[40px] rounded-[10px] border border-[#E2E0E6] bg-white px-[16px] text-[13px] font-semibold text-[#18171D]"
                >
                  Keep calls
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cancelAllUpcomingCalls()
                    setConfirmCancelAllOpen(false)
                    setShowCancelAllBar(false)
                  }}
                  className="h-[40px] rounded-[10px] bg-[#D94848] px-[18px] text-[13px] font-semibold text-white"
                >
                  Cancel all calls
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Past Calls Drawer/Modal */}
        {showPastCallsModal ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-[16px]">
            <div className="w-full max-w-[520px] rounded-[18px] bg-white p-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-[#18171D]">Past calls</h2>
                <button
                  type="button"
                  onClick={() => setShowPastCallsModal(false)}
                  className="rounded p-1 text-[#8A8A96] hover:bg-[#F5F6F9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-[14px] divide-y divide-[#F0EFF3]">
                {pastCalls.map((call) => (
                  <div
                    key={call.id}
                    className="flex items-center justify-between gap-[10px] py-[12px]"
                  >
                    <div className="flex items-center gap-[10px]">
                      <span className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[#F4F4F6] text-[12px] font-semibold text-[#353241]">
                        {call.initials}
                      </span>
                      <div>
                        <div className="text-[13.5px] font-semibold text-[#18171D]">
                          {call.participantName}
                        </div>
                        <div className="text-[12px] text-[#757575]">
                          {call.dateLabel} · {call.callType} · {call.durationMin} min
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[13.5px] font-semibold text-[#18171D]">
                        ₹{call.priceInr.toLocaleString('en-IN')}
                      </div>
                      <span
                        className={`text-[11.5px] font-medium ${
                          call.status === 'Completed' ? 'text-[#2E9260]' : 'text-[#8A8A96]'
                        }`}
                      >
                        {call.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-[14px] flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowPastCallsModal(false)
                    showToast('Exported past calls summary')
                  }}
                  className="h-[36px] rounded-[8px] border border-[#E2E0E6] px-[14px] text-[12.5px] font-semibold text-[#18171D]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardShell>
  )
}
