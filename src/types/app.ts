export type WebsiteColorKey = 'purple' | 'charcoal' | 'orange' | 'red'
export type WebsiteFontKey = 'Geist' | 'Figtree' | 'DM Sans' | 'Urbanist'

export interface CreatorProfile {
  email: string
  phone: string
  firstName: string
  lastName: string
  username: string
  avatarUrl: string | null
  hasCompletedProfile: boolean
  hasCompletedWebsite: boolean
  hasSetupBookings: boolean
  websiteColor: WebsiteColorKey
  websiteFont: WebsiteFontKey
}

export type AuthMethod = 'email' | 'phone'

export type CallType = 'Video' | 'Voice'
export type RequestAudience = 'fan' | 'brand'

export interface CallRequest {
  id: string
  requesterName: string
  handle: string
  avatarUrl?: string
  initials: string
  audience: RequestAudience
  fanSince?: string
  repeatLabel: string
  callType: CallType
  durationMin: number
  priceInr: number
  respondInHours: number
  dateLabel: string
  timeRange: string
  fullDateTimeIst: string
  slotConflictCount?: number
  message: string
  brandCompany?: string
  aiSummary?: string
}

export type LiveCallPhase = 'scheduled' | 'join-window' | 'live'

export interface UpcomingCall {
  id: string
  dayBadgeTop: string
  dayBadgeNum: string
  participantName: string
  initials: string
  avatarBg?: string
  timeRange: string
  callType: CallType
  durationMin: number
  priceInr: number
  startsInLabel: string
  dateIso: string
  isPrimaryNextCall?: boolean
  audience: RequestAudience
}

export interface PastCall {
  id: string
  participantName: string
  initials: string
  dateLabel: string
  callType: CallType
  durationMin: number
  priceInr: number
  status: 'Completed' | 'Declined' | 'Cancelled'
}

export type WeekdayKey =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday'

export interface TimeSlot {
  id: string
  start: string
  end: string
}

export interface DayAvailability {
  day: WeekdayKey
  enabled: boolean
  slots: TimeSlot[]
}

export interface UnavailableRange {
  id: string
  badgeMonth: string
  badgeDays: string
  title: string
  subtitle: string
  startDay: number
  endDay: number
  month: number
  year: number
}

export interface BookingRules {
  breakMinutes: number
  noticeHours: number
  bookAheadDays: number
}

export interface CallPricingConfig {
  video15Price: number
  video30Price: number
  voice15Price: number
  voice30Price: number
  brandCallPrice: number
  acceptBarter: boolean
}

export type GlobalCallNotificationMode = 'none' | 'upcoming' | 'live'
