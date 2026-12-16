import {
  BarChart2,
  BookOpen,
  Calendar,
  ChevronRight,
  ChevronsUpDown,
  Gem,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Share2,
  Video,
  VideoOff,
  Wallet,
  X,
  Zap,
} from 'lucide-react'
import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { ToastBanner } from '../ui/Primitives'
import { useApp } from '../../context/AppContext'

interface NavItem {
  label: string
  to: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
}

const OVERVIEW_ITEMS: NavItem[] = [
  { label: 'Home', to: '/home', icon: Home },
  { label: 'Bookings', to: '/bookings', icon: Calendar },
  { label: 'Messages', to: '/messages', icon: MessageSquare },
  { label: 'Analytics', to: '/analytics', icon: BarChart2 },
]

const MAIN_ITEMS: NavItem[] = [
  { label: 'Brands & Work', to: '/brands', icon: Gem, badge: 3 },
  { label: 'DM Automation', to: '/dm-automation', icon: Zap },
  { label: 'Scheduling Posts', to: '/scheduling', icon: Share2 },
]

const MORE_ITEMS: NavItem[] = [
  { label: 'Wallet & Earnings', to: '/wallet', icon: Wallet },
  { label: 'Learn & Earn', to: '/learn', icon: BookOpen },
]

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const {
    profile,
    logout,
    toast,
    dismissToast,
    undoLastDecline,
    globalNotification,
    setGlobalNotification,
    upcomingCalls,
    activeLobbyCall,
    setActiveLobbyCall,
    showToast,
  } = useApp()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [micMuted, setMicMuted] = useState(false)
  const [camOff, setCamOff] = useState(false)
  const [joinedLiveRoom, setJoinedLiveRoom] = useState(false)

  const handleSlug = profile.username || 'aanya'
  const initials =
    `${profile.firstName?.[0] ?? 'A'}${profile.lastName?.[0] ?? 'K'}`.toUpperCase() || 'AK'
  const primaryCall = upcomingCalls[0]

  const renderNavSection = (title: string, items: NavItem[]) => (
    <div className="flex flex-col gap-[4px]">
      <div className="px-[10px] pb-[4px] text-[10.5px] font-semibold tracking-[0.06em] text-[#8A8A96] uppercase">
        {title}
      </div>
      {items.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex h-[42px] w-full items-center justify-between rounded-[8px] px-[10px] py-[9px] text-[13.5px] transition-colors ${
                isActive
                  ? 'border border-[#E2E0E6] bg-white font-semibold text-[#18171D]'
                  : 'border border-transparent font-medium text-[#5F5F69] hover:bg-[#ECEEF3] hover:text-[#18171D]'
              }`
            }
          >
            <span className="flex items-center gap-[10px]">
              <Icon className="h-[16px] w-[16px] shrink-0" />
              <span>{item.label}</span>
            </span>
            {item.badge ? (
              <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#E5484D] px-[5px] text-[10.5px] font-bold text-white">
                {item.badge}
              </span>
            ) : null}
          </NavLink>
        )
      })}
    </div>
  )

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-[20px]">
      <div className="flex flex-col gap-[20px]">
        {/* Brand */}
        <div className="flex items-center justify-between px-[4px]">
          <button
            type="button"
            onClick={() => navigate('/bookings')}
            className="flex items-center gap-[10px] text-left"
          >
            <span className="h-[22px] w-[22px] shrink-0 rounded-[5px] bg-[#18171D]" />
            <span className="text-[15.5px] font-bold tracking-[-0.01em] text-[#18171D]">
              Creators.app
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-[#5F5F69] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* YOUR WEBSITE */}
        <div className="flex flex-col gap-[6px]">
          <div className="px-[4px] text-[10.5px] font-semibold tracking-[0.06em] text-[#8A8A96] uppercase">
            YOUR WEBSITE
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false)
              navigate(`/book/${handleSlug}`)
            }}
            className="flex items-center justify-between rounded-[10px] border border-[#E2E0E6] bg-white px-[10px] py-[8px] text-left transition-colors hover:border-[#C9C6D0]"
          >
            <span className="flex min-w-0 items-center gap-[8px]">
              <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-[#18171D] text-[10px] font-bold text-white">
                {initials}
              </span>
              <span className="truncate text-[12.5px] font-medium text-[#353241]">
                creators.app/{handleSlug}
              </span>
            </span>
            <ChevronRight className="h-[14px] w-[14px] shrink-0 text-[#8A8A96]" />
          </button>
        </div>

        {/* Nav Groups */}
        <nav aria-label="Dashboard navigation" className="flex flex-col gap-[16px]">
          {renderNavSection('OVERVIEW', OVERVIEW_ITEMS)}
          {renderNavSection('MAIN', MAIN_ITEMS)}
          {renderNavSection('MORE', MORE_ITEMS)}
        </nav>
      </div>

      {/* Bottom Profile Switcher */}
      <div className="relative">
        {accountMenuOpen ? (
          <div className="absolute right-0 bottom-[58px] left-0 z-20 rounded-[12px] border border-[#E2E0E6] bg-white p-[6px] shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false)
                navigate('/auth')
              }}
              className="flex w-full items-center gap-[8px] rounded-[8px] px-[10px] py-[8px] text-[13px] font-medium text-[#353241] hover:bg-[#F5F6F9]"
            >
              <span>Switch account</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false)
                logout()
                navigate('/')
              }}
              className="flex w-full items-center gap-[8px] rounded-[8px] px-[10px] py-[8px] text-[13px] font-medium text-[#D94848] hover:bg-[#FFF5F5]"
            >
              <LogOut className="h-[14px] w-[14px]" />
              <span>Log out</span>
            </button>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setAccountMenuOpen((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-[12px] border border-[#E2E0E6] bg-white px-[10px] py-[9px] text-left hover:border-[#C9C6D0]"
        >
          <span className="flex min-w-0 items-center gap-[10px]">
            <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#18171D] text-[11px] font-bold text-white">
              KD
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-semibold text-[#18171D]">
                Karina Dang
              </span>
              <span className="block truncate text-[11px] text-[#8A8A96]">
                karinadang.design@gmail.com
              </span>
            </span>
          </span>
          <ChevronsUpDown className="h-[14px] w-[14px] shrink-0 text-[#8A8A96]" />
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen w-full bg-white text-[#18171D] lg:flex">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-[56px] items-center justify-between border-b border-[#F0EEEB] bg-[#F5F6F9] px-[16px] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="flex items-center gap-[8px] text-[#18171D]"
        >
          <Menu className="h-5 w-5" />
          <span className="h-[18px] w-[18px] rounded-[4px] bg-[#18171D]" />
          <span className="text-[15px] font-bold">Creators.app</span>
        </button>
        <button
          type="button"
          onClick={() => navigate(`/book/${handleSlug}`)}
          className="rounded-full border border-[#E2E0E6] bg-white px-[10px] py-[4px] text-[12px] font-medium text-[#353241]"
        >
          creators.app/{handleSlug}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-[266px] overflow-y-auto border-r border-[#F0EEEB] bg-[#F5F6F9] px-[20px] py-[24px]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Desktop Fixed Sidebar (266px) */}
      <aside className="hidden lg:block lg:w-[266px] lg:shrink-0">
        <div className="sticky top-0 h-screen w-[266px] overflow-y-auto border-r border-[#F0EEEB] bg-[#F5F6F9] px-[20px] py-[24px]">
          {sidebarContent}
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 bg-white">{children}</main>

      {/* C51 / C51b Global Any-Page Call Notification (Top-Right 360px) */}
      {globalNotification !== 'none' ? (
        <aside
          role="dialog"
          aria-label={
            globalNotification === 'upcoming'
              ? 'Upcoming call notification'
              : 'Live call started notification'
          }
          className="fixed top-[24px] right-[16px] z-40 w-[calc(100vw-32px)] max-w-[360px] rounded-[16px] border border-[#E2E0E6] bg-white p-[16px] shadow-[0_12px_32px_0_rgba(0,0,0,0.18)] sm:right-[24px]"
        >
          <div className="flex items-start justify-between gap-[10px]">
            <div className="flex items-start gap-[10px]">
              <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#F1F1F4] text-[13px] font-semibold text-[#353241]">
                {primaryCall?.initials || 'K'}
              </div>
              <div className="min-w-0">
                {globalNotification === 'upcoming' ? (
                  <div className="text-[10.5px] font-semibold tracking-[0.04em] text-[#8A8A96] uppercase">
                    STARTS IN 10 MIN
                  </div>
                ) : (
                  <div className="flex items-center gap-[5px] text-[10.5px] font-semibold tracking-[0.04em] text-[#BE2828] uppercase">
                    <span className="h-[6px] w-[6px] rounded-full bg-[#BE2828]" />
                    <span>LIVE NOW</span>
                  </div>
                )}

                <div className="mt-[2px] text-[14px] leading-[19px] font-bold text-[#18171D]">
                  {globalNotification === 'upcoming'
                    ? `Your call with ${(primaryCall?.participantName || 'Kabir Singh').split(' ')[0]} is coming up`
                    : `${(primaryCall?.participantName || 'Kabir Singh').split(' ')[0]} is waiting — your call has started`}
                </div>
                <div className="mt-[2px] text-[12px] text-[#5F5F69]">
                  {primaryCall?.participantName || 'Kabir Singh'} ·{' '}
                  {primaryCall?.callType || 'Video'} · {primaryCall?.durationMin || 30} min
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGlobalNotification('none')}
              aria-label="Close call notification"
              className="rounded p-1 text-[#8A8A96] hover:bg-[#F5F6F9] hover:text-[#18171D]"
            >
              <X className="h-[14px] w-[14px]" />
            </button>
          </div>

          <div className="mt-[12px] flex items-center gap-[8px]">
            {globalNotification === 'upcoming' ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setGlobalNotification('none')
                    showToast('Reminder snoozed · We will remind you in 5 min')
                  }}
                  className="flex h-[34px] flex-1 items-center justify-center rounded-[8px] border border-[#E2E0E6] bg-white px-[10px] text-[12.5px] font-medium text-[#353241] hover:bg-[#FAFAF8]"
                >
                  Remind me in 5 min
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGlobalNotification('none')
                    setJoinedLiveRoom(false)
                    setActiveLobbyCall(primaryCall ?? null)
                  }}
                  className="flex h-[34px] flex-1 items-center justify-center gap-[6px] rounded-[8px] bg-[#18171D] px-[10px] text-[12.5px] font-semibold text-white hover:bg-[#272630]"
                >
                  <Video className="h-[13px] w-[13px]" />
                  <span>Open lobby</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setGlobalNotification('none')}
                  className="flex h-[34px] flex-1 items-center justify-center rounded-[8px] border border-[#E2E0E6] bg-white px-[10px] text-[12.5px] font-medium text-[#353241] hover:bg-[#FAFAF8]"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGlobalNotification('none')
                    setJoinedLiveRoom(true)
                    setActiveLobbyCall(primaryCall ?? null)
                  }}
                  className="flex h-[34px] flex-1 items-center justify-center gap-[6px] rounded-[8px] bg-[#D94848] px-[10px] text-[12.5px] font-semibold text-white hover:bg-[#C53B3B]"
                >
                  <Video className="h-[13px] w-[13px]" />
                  <span>Join now</span>
                </button>
              </>
            )}
          </div>
        </aside>
      ) : null}

      {/* Interactive Call Lobby / Live Session Modal */}
      {activeLobbyCall ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-[16px]">
          <div className="w-full max-w-[520px] rounded-[18px] border border-[#E2E0E6] bg-white p-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-[6px] text-[11px] font-semibold tracking-wider text-[#2E9260] uppercase">
                  <span className="h-[7px] w-[7px] rounded-full bg-[#2E9260]" />
                  <span>{joinedLiveRoom ? 'Live 1:1 Call Session' : 'Pre-Call Lobby'}</span>
                </div>
                <h2 className="mt-[4px] text-[18px] font-bold text-[#18171D]">
                  {activeLobbyCall.participantName} · {activeLobbyCall.callType} ·{' '}
                  {activeLobbyCall.durationMin} min
                </h2>
                <p className="text-[13px] text-[#5F5F69]">
                  {activeLobbyCall.timeRange} · ₹{activeLobbyCall.priceInr.toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveLobbyCall(null)
                  setJoinedLiveRoom(false)
                }}
                aria-label="Close call lobby"
                className="rounded-md p-1 text-[#8A8A96] hover:bg-[#F5F6F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-[16px] flex h-[220px] flex-col items-center justify-center rounded-[14px] bg-[#18171D] text-white">
              <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#2E2D34] text-[20px] font-bold">
                {camOff ? initials : activeLobbyCall.initials}
              </div>
              <div className="mt-[10px] text-[14px] font-medium">
                {joinedLiveRoom
                  ? `Connected with ${activeLobbyCall.participantName}`
                  : 'Check your camera and mic before joining'}
              </div>
              <div className="mt-[4px] text-[12px] text-[#8A8A96]">
                {micMuted ? 'Microphone muted' : 'Microphone ready'} ·{' '}
                {camOff ? 'Camera off' : 'Camera ready'}
              </div>
            </div>

            <div className="mt-[16px] flex items-center justify-between gap-[10px]">
              <div className="flex items-center gap-[8px]">
                <button
                  type="button"
                  onClick={() => setMicMuted((m) => !m)}
                  className="flex h-[40px] items-center gap-[6px] rounded-[10px] border border-[#E2E0E6] bg-white px-[14px] text-[13px] font-medium text-[#353241] hover:bg-[#FAFAF8]"
                >
                  {micMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  <span>{micMuted ? 'Unmute' : 'Mute'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCamOff((c) => !c)}
                  className="flex h-[40px] items-center gap-[6px] rounded-[10px] border border-[#E2E0E6] bg-white px-[14px] text-[13px] font-medium text-[#353241] hover:bg-[#FAFAF8]"
                >
                  {camOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                  <span>{camOff ? 'Camera on' : 'Camera off'}</span>
                </button>
              </div>

              {joinedLiveRoom ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveLobbyCall(null)
                    setJoinedLiveRoom(false)
                    showToast(`Call ended with ${activeLobbyCall.participantName}`)
                  }}
                  className="flex h-[40px] items-center gap-[6px] rounded-[10px] bg-[#D94848] px-[18px] text-[13.5px] font-semibold text-white hover:bg-[#C53B3B]"
                >
                  <PhoneOff className="h-4 w-4" />
                  <span>Leave call</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setJoinedLiveRoom(true)}
                  className="flex h-[40px] items-center gap-[6px] rounded-[10px] bg-[#18171D] px-[18px] text-[13.5px] font-semibold text-white hover:bg-[#272630]"
                >
                  <Video className="h-4 w-4" />
                  <span>Join session</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Global Bottom Toast */}
      {toast ? (
        <ToastBanner
          message={toast.message}
          canUndo={toast.canUndo}
          onUndo={undoLastDecline}
          onDismiss={dismissToast}
        />
      ) : null}
    </div>
  )
}
