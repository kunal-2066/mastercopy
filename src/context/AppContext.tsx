import React, { createContext, useContext, useMemo, useState } from 'react'
import avatarSaved from '../assets/images/profile-avatar-saved.png'
import {
  BOOKED_OCTOBER_CONFLICTS,
  DEFAULT_BOOKING_RULES,
  DEFAULT_PRICING,
  INITIAL_CALL_REQUESTS,
  INITIAL_PAST_CALLS,
  INITIAL_UNAVAILABLE_RANGES,
  INITIAL_UPCOMING_CALLS,
  INITIAL_WEEKLY_AVAILABILITY,
} from '../data/mockBookings'
import { updateStoredAccountProfile } from '../services/authService'
import type {
  AuthMethod,
  BookingRules,
  CallPricingConfig,
  CallRequest,
  CreatorProfile,
  DayAvailability,
  GlobalCallNotificationMode,
  LiveCallPhase,
  PastCall,
  UnavailableRange,
  UpcomingCall,
  WebsiteColorKey,
  WebsiteFontKey,
} from '../types/app'

interface DeclinedUndoRecord {
  request: CallRequest
  reason: string
  note: string
}

interface ToastState {
  id: number
  message: string
  canUndo?: boolean
}

interface AppContextValue {
  // Auth & Onboarding
  isAuthenticated: boolean
  authMethod: AuthMethod
  setAuthMethod: (method: AuthMethod) => void
  pendingEmail: string
  setPendingEmail: (email: string) => void
  pendingPhone: string
  setPendingPhone: (phone: string) => void
  profile: CreatorProfile
  updateProfile: (patch: Partial<CreatorProfile>) => void
  completeLogin: (emailOrPhone: {
    email?: string
    phone?: string
    firstName?: string
    lastName?: string
    username?: string
    avatarUrl?: string | null
    hasCompletedProfile?: boolean
    hasCompletedWebsite?: boolean
    hasSetupBookings?: boolean
  }) => void
  logout: () => void

  // Bookings & Requests
  callRequests: CallRequest[]
  upcomingCalls: UpcomingCall[]
  pastCalls: PastCall[]
  liveCallPhase: LiveCallPhase
  setLiveCallPhase: (phase: LiveCallPhase) => void
  globalNotification: GlobalCallNotificationMode
  setGlobalNotification: (mode: GlobalCallNotificationMode) => void
  isAiAgentEnabled: boolean
  setIsAiAgentEnabled: (enabled: boolean) => void

  acceptCallRequest: (requestId: string) => void
  declineCallRequest: (requestId: string, reason: string, note: string, sendBookingLink: boolean) => void
  undoLastDecline: () => void
  cancelUpcomingCall: (callId: string) => void
  cancelAllUpcomingCalls: () => void

  // Availability & Pricing
  timezone: string
  setTimezone: (tz: string) => void
  weeklyAvailability: DayAvailability[]
  setWeeklyAvailability: React.Dispatch<React.SetStateAction<DayAvailability[]>>
  savedAvailability: DayAvailability[]
  unavailableRanges: UnavailableRange[]
  addUnavailableRange: (range: UnavailableRange) => void
  removeUnavailableRange: (id: string) => void
  bookingRules: BookingRules
  setBookingRules: React.Dispatch<React.SetStateAction<BookingRules>>
  savedBookingRules: BookingRules
  savedUnavailableRanges: UnavailableRange[]
  pricing: CallPricingConfig
  setPricing: React.Dispatch<React.SetStateAction<CallPricingConfig>>
  isAvailabilityDirty: boolean
  isSavingAvailability: boolean
  saveAvailability: () => Promise<void>
  discardAvailabilityChanges: () => void
  resetBookingRulesToRecommended: () => void
  getConflictsForDayRange: (startDay: number, endDay: number) => typeof BOOKED_OCTOBER_CONFLICTS

  // Toast
  toast: ToastState | null
  showToast: (message: string, canUndo?: boolean) => void
  dismissToast: () => void

  // Active call lobby modal
  activeLobbyCall: UpcomingCall | null
  setActiveLobbyCall: (call: UpcomingCall | null) => void
}

const DEFAULT_PROFILE: CreatorProfile = {
  email: 'aanya@example.com',
  phone: '+91 98765 43210',
  firstName: 'Aanya',
  lastName: 'Kapoor',
  username: 'aanya',
  avatarUrl: avatarSaved,
  hasCompletedProfile: true,
  hasCompletedWebsite: true,
  hasSetupBookings: true,
  websiteColor: 'purple',
  websiteFont: 'Geist',
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authMethod, setAuthMethod] = useState<AuthMethod>('email')
  const [pendingEmail, setPendingEmail] = useState('aanya@example.com')
  const [pendingPhone, setPendingPhone] = useState('+91 98765 43210')
  const [profile, setProfile] = useState<CreatorProfile>(DEFAULT_PROFILE)

  const [callRequests, setCallRequests] = useState<CallRequest[]>(INITIAL_CALL_REQUESTS)
  const [upcomingCalls, setUpcomingCalls] = useState<UpcomingCall[]>(INITIAL_UPCOMING_CALLS)
  const [pastCalls, setPastCalls] = useState<PastCall[]>(INITIAL_PAST_CALLS)
  const [liveCallPhase, setLiveCallPhase] = useState<LiveCallPhase>('scheduled')
  const [globalNotification, setGlobalNotification] =
    useState<GlobalCallNotificationMode>('none')
  const [isAiAgentEnabled, setIsAiAgentEnabled] = useState(false)
  const [lastDecline, setLastDecline] = useState<DeclinedUndoRecord | null>(null)

  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)')
  const [weeklyAvailability, setWeeklyAvailability] = useState<DayAvailability[]>(
    INITIAL_WEEKLY_AVAILABILITY,
  )
  const [savedAvailability, setSavedAvailability] = useState<DayAvailability[]>(
    INITIAL_WEEKLY_AVAILABILITY,
  )
  const [unavailableRanges, setUnavailableRanges] = useState<UnavailableRange[]>(
    INITIAL_UNAVAILABLE_RANGES,
  )
  const [savedUnavailableRanges, setSavedUnavailableRanges] = useState<UnavailableRange[]>(
    INITIAL_UNAVAILABLE_RANGES,
  )
  const [bookingRules, setBookingRules] = useState<BookingRules>(DEFAULT_BOOKING_RULES)
  const [savedBookingRules, setSavedBookingRules] =
    useState<BookingRules>(DEFAULT_BOOKING_RULES)
  const [pricing, setPricing] = useState<CallPricingConfig>(DEFAULT_PRICING)
  const [isSavingAvailability, setIsSavingAvailability] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const [activeLobbyCall, setActiveLobbyCall] = useState<UpcomingCall | null>(null)

  const isAvailabilityDirty = useMemo(() => {
    return (
      JSON.stringify(weeklyAvailability) !== JSON.stringify(savedAvailability) ||
      JSON.stringify(unavailableRanges) !== JSON.stringify(savedUnavailableRanges) ||
      JSON.stringify(bookingRules) !== JSON.stringify(savedBookingRules)
    )
  }, [
    weeklyAvailability,
    savedAvailability,
    unavailableRanges,
    savedUnavailableRanges,
    bookingRules,
    savedBookingRules,
  ])

  const showToast = (message: string, canUndo = false) => {
    setToast({ id: Date.now(), message, canUndo })
  }

  const dismissToast = () => setToast(null)

  const updateProfile = (patch: Partial<CreatorProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch }
      if (next.email) {
        updateStoredAccountProfile(next.email, {
          firstName: next.firstName,
          lastName: next.lastName,
          username: next.username,
          avatarUrl: next.avatarUrl,
          hasSetupBookings: next.hasSetupBookings,
        })
      }
      return next
    })
  }

  const completeLogin = (data: {
    email?: string
    phone?: string
    firstName?: string
    lastName?: string
    username?: string
    avatarUrl?: string | null
    hasCompletedProfile?: boolean
    hasCompletedWebsite?: boolean
    hasSetupBookings?: boolean
  }) => {
    setIsAuthenticated(true)
    setProfile((prev) => ({
      ...prev,
      email: data.email ?? prev.email,
      phone: data.phone ?? prev.phone,
      firstName: data.firstName ?? prev.firstName,
      lastName: data.lastName ?? prev.lastName,
      username: data.username ?? prev.username,
      avatarUrl: data.avatarUrl !== undefined ? data.avatarUrl : prev.avatarUrl,
      hasCompletedProfile: data.hasCompletedProfile ?? true,
      hasCompletedWebsite: data.hasCompletedWebsite ?? true,
      hasSetupBookings: data.hasSetupBookings ?? prev.hasSetupBookings,
    }))
  }

  const logout = () => {
    setIsAuthenticated(false)
    setGlobalNotification('none')
  }

  const acceptCallRequest = (requestId: string) => {
    const req = callRequests.find((r) => r.id === requestId)
    if (!req) return

    setCallRequests((prev) => prev.filter((r) => r.id !== requestId))
    const newUpcoming: UpcomingCall = {
      id: `up-${req.id}`,
      dayBadgeTop: req.dateLabel.split(',')[0].toUpperCase(),
      dayBadgeNum: req.dateLabel.match(/\d+/)?.[0] ?? '8',
      participantName: req.requesterName,
      initials: req.initials,
      timeRange: req.timeRange,
      callType: req.callType,
      durationMin: req.durationMin,
      priceInr: req.priceInr,
      startsInLabel: `${req.dateLabel} · ${req.timeRange}`,
      dateIso: '2026-10-08',
      audience: req.audience,
    }
    setUpcomingCalls((prev) => [...prev, newUpcoming])
    showToast(`Request accepted · ${req.requesterName} added to Upcoming`)
  }

  const declineCallRequest = (
    requestId: string,
    reason: string,
    note: string,
    _sendBookingLink: boolean,
  ) => {
    const req = callRequests.find((r) => r.id === requestId)
    if (!req) return
    setLastDecline({ request: req, reason, note })
    setCallRequests((prev) => prev.filter((r) => r.id !== requestId))
    const firstName = req.requesterName.split(' ')[0]
    showToast(
      `Request declined · ${firstName} is refunded ₹${req.priceInr.toLocaleString('en-IN')}`,
      true,
    )
  }

  const undoLastDecline = () => {
    if (!lastDecline) return
    setCallRequests((prev) => [lastDecline.request, ...prev])
    setLastDecline(null)
    dismissToast()
  }

  const cancelUpcomingCall = (callId: string) => {
    const target = upcomingCalls.find((c) => c.id === callId)
    if (!target) return
    setUpcomingCalls((prev) => prev.filter((c) => c.id !== callId))
    setPastCalls((prev) => [
      {
        id: `past-${target.id}`,
        participantName: target.participantName,
        initials: target.initials,
        dateLabel: `${target.dayBadgeTop} ${target.dayBadgeNum} · ${target.timeRange}`,
        callType: target.callType,
        durationMin: target.durationMin,
        priceInr: target.priceInr,
        status: 'Cancelled',
      },
      ...prev,
    ])
    showToast(
      `Call cancelled · ${target.participantName} refunded ₹${target.priceInr.toLocaleString('en-IN')}`,
    )
  }

  const cancelAllUpcomingCalls = () => {
    if (upcomingCalls.length === 0) return
    const cancelledAsPast: PastCall[] = upcomingCalls.map((c) => ({
      id: `past-${c.id}-${Date.now()}`,
      participantName: c.participantName,
      initials: c.initials,
      dateLabel: `${c.dayBadgeTop} ${c.dayBadgeNum} · ${c.timeRange}`,
      callType: c.callType,
      durationMin: c.durationMin,
      priceInr: c.priceInr,
      status: 'Cancelled',
    }))
    setPastCalls((prev) => [...cancelledAsPast, ...prev])
    setUpcomingCalls([])
    showToast('All upcoming calls cancelled · Full refunds issued')
  }

  const addUnavailableRange = (range: UnavailableRange) => {
    setUnavailableRanges((prev) => [...prev, range])
  }

  const removeUnavailableRange = (id: string) => {
    setUnavailableRanges((prev) => prev.filter((r) => r.id !== id))
  }

  const saveAvailability = async () => {
    setIsSavingAvailability(true)
    await new Promise((resolve) => setTimeout(resolve, 650))
    setSavedAvailability(structuredClone(weeklyAvailability))
    setSavedUnavailableRanges(structuredClone(unavailableRanges))
    setSavedBookingRules({ ...bookingRules })
    updateProfile({ hasSetupBookings: true })
    setIsSavingAvailability(false)
    showToast('Availability saved · Your booked calls stay as they are')
  }

  const discardAvailabilityChanges = () => {
    setWeeklyAvailability(structuredClone(savedAvailability))
    setUnavailableRanges(structuredClone(savedUnavailableRanges))
    setBookingRules({ ...savedBookingRules })
  }

  const resetBookingRulesToRecommended = () => {
    setBookingRules({ ...DEFAULT_BOOKING_RULES })
  }

  const getConflictsForDayRange = (startDay: number, endDay: number) => {
    const low = Math.min(startDay, endDay)
    const high = Math.max(startDay, endDay)
    return BOOKED_OCTOBER_CONFLICTS.filter((c) => c.day >= low && c.day <= high)
  }

  const value: AppContextValue = {
    isAuthenticated,
    authMethod,
    setAuthMethod,
    pendingEmail,
    setPendingEmail,
    pendingPhone,
    setPendingPhone,
    profile,
    updateProfile,
    completeLogin,
    logout,

    callRequests,
    upcomingCalls,
    pastCalls,
    liveCallPhase,
    setLiveCallPhase,
    globalNotification,
    setGlobalNotification,
    isAiAgentEnabled,
    setIsAiAgentEnabled,
    acceptCallRequest,
    declineCallRequest,
    undoLastDecline,
    cancelUpcomingCall,
    cancelAllUpcomingCalls,

    timezone,
    setTimezone,
    weeklyAvailability,
    setWeeklyAvailability,
    savedAvailability,
    unavailableRanges,
    addUnavailableRange,
    removeUnavailableRange,
    bookingRules,
    setBookingRules,
    savedBookingRules,
    savedUnavailableRanges,
    pricing,
    setPricing,
    isAvailabilityDirty,
    isSavingAvailability,
    saveAvailability,
    discardAvailabilityChanges,
    resetBookingRulesToRecommended,
    getConflictsForDayRange,

    toast,
    showToast,
    dismissToast,
    activeLobbyCall,
    setActiveLobbyCall,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider')
  }
  return ctx
}

export const WEBSITE_COLOR_HEX: Record<WebsiteColorKey, { label: string; hex: string }> = {
  purple: { label: 'Purple', hex: '#592EFF' },
  charcoal: { label: 'Charcoal', hex: '#000100' },
  orange: { label: 'Orange', hex: '#FF4D00' },
  red: { label: 'Red', hex: '#E9281F' },
}

export const WEBSITE_FONT_STACK: Record<WebsiteFontKey, string> = {
  Geist: "'Geist', sans-serif",
  Figtree: "'Figtree', sans-serif",
  'DM Sans': "'DM Sans', sans-serif",
  Urbanist: "'Urbanist', sans-serif",
}
