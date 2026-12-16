import avatarPriya from '../assets/images/avatar-priya.png'
import avatarRohan from '../assets/images/avatar-rohan.png'
import type {
  BookingRules,
  CallPricingConfig,
  CallRequest,
  DayAvailability,
  PastCall,
  UnavailableRange,
  UpcomingCall,
} from '../types/app'

export const INITIAL_CALL_REQUESTS: CallRequest[] = [
  {
    id: 'req-priya',
    requesterName: 'Priya Sharma',
    handle: '@priya.wellness',
    avatarUrl: avatarPriya,
    initials: 'P',
    audience: 'fan',
    fanSince: 'Fan since Aug 2026',
    repeatLabel: 'First-time booking',
    callType: 'Video',
    durationMin: 30,
    priceInr: 1500,
    respondInHours: 22,
    dateLabel: 'Thu, Oct 8',
    timeRange: '4:00 – 4:30 PM',
    fullDateTimeIst: 'Thu, Oct 8 · 4:00 – 4:30 PM IST',
    slotConflictCount: 1,
    message:
      "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
  },
  {
    id: 'req-rohan',
    requesterName: 'Rohan Mehta',
    handle: '@rohan.lifts',
    avatarUrl: avatarRohan,
    initials: 'R',
    audience: 'fan',
    fanSince: 'Fan since May 2026',
    repeatLabel: 'Booked 2 calls before',
    callType: 'Voice',
    durationMin: 15,
    priceInr: 800,
    respondInHours: 40,
    dateLabel: 'Fri, Oct 9',
    timeRange: '11:00 – 11:15 AM',
    fullDateTimeIst: 'Fri, Oct 9 · 11:00 – 11:15 AM IST',
    message: 'Quick fitness Q&A, following up on your last reel.',
  },
  {
    id: 'req-zomato',
    requesterName: 'Zomato Partnerships',
    handle: '@zomato',
    initials: 'Z',
    audience: 'brand',
    repeatLabel: 'AI agent qualified · Budget ₹45,000',
    callType: 'Video',
    durationMin: 30,
    priceInr: 3500,
    respondInHours: 18,
    dateLabel: 'Mon, Oct 12',
    timeRange: '2:00 – 2:30 PM',
    fullDateTimeIst: 'Mon, Oct 12 · 2:00 – 2:30 PM IST',
    brandCompany: 'Zomato',
    aiSummary:
      'Zomato wants a 2-reel festive campaign in late October. Estimated deliverable budget ₹45,000.',
    message:
      'Hi! Spoke with your AI agent about our Diwali creator dining series. Looking to lock dates this week.',
  },
  {
    id: 'req-lenskart',
    requesterName: 'Lenskart Creator Desk',
    handle: '@lenskart',
    initials: 'L',
    audience: 'brand',
    repeatLabel: 'AI agent qualified · Paid + Barter option',
    callType: 'Video',
    durationMin: 30,
    priceInr: 3500,
    respondInHours: 36,
    dateLabel: 'Tue, Oct 13',
    timeRange: '5:00 – 5:30 PM',
    fullDateTimeIst: 'Tue, Oct 13 · 5:00 – 5:30 PM IST',
    brandCompany: 'Lenskart',
    aiSummary:
      'Lenskart wants a winter eyewear lookbook collab with a 3-week usage window.',
    message:
      'We loved your recent studio shoot aesthetic and would love to discuss a winter campaign.',
  },
]

export const INITIAL_UPCOMING_CALLS: UpcomingCall[] = [
  {
    id: 'up-kabir',
    dayBadgeTop: 'TODAY',
    dayBadgeNum: '5',
    participantName: 'Kabir Singh',
    initials: 'K',
    timeRange: '4:00 – 4:30 PM',
    callType: 'Video',
    durationMin: 30,
    priceInr: 1500,
    startsInLabel: 'Starts in 2h 15m',
    dateIso: '2026-10-05',
    isPrimaryNextCall: true,
    audience: 'fan',
  },
  {
    id: 'up-ananya',
    dayBadgeTop: 'WED',
    dayBadgeNum: '7',
    participantName: 'Ananya Rao',
    initials: 'A',
    timeRange: '6:00 – 6:15 PM',
    callType: 'Voice',
    durationMin: 15,
    priceInr: 800,
    startsInLabel: 'Wed, Oct 7 · 6:00 PM · Voice',
    dateIso: '2026-10-21',
    audience: 'fan',
  },
  {
    id: 'up-meera',
    dayBadgeTop: 'SAT',
    dayBadgeNum: '10',
    participantName: 'Meera Iyer',
    initials: 'M',
    timeRange: '12:00 – 12:30 PM',
    callType: 'Video',
    durationMin: 30,
    priceInr: 1500,
    startsInLabel: 'Sat, Oct 10 · 12:00 PM',
    dateIso: '2026-10-10',
    audience: 'fan',
  },
]

export const INITIAL_PAST_CALLS: PastCall[] = [
  {
    id: 'past-1',
    participantName: 'Vikram Patel',
    initials: 'V',
    dateLabel: 'Fri, Oct 2 · 5:00 – 5:30 PM',
    callType: 'Video',
    durationMin: 30,
    priceInr: 1500,
    status: 'Completed',
  },
  {
    id: 'past-2',
    participantName: 'Sneha Nair',
    initials: 'S',
    dateLabel: 'Wed, Sep 30 · 11:30 – 11:45 AM',
    callType: 'Voice',
    durationMin: 15,
    priceInr: 800,
    status: 'Completed',
  },
  {
    id: 'past-3',
    participantName: 'Mamaearth Brand Team',
    initials: 'M',
    dateLabel: 'Mon, Sep 28 · 3:00 – 3:30 PM',
    callType: 'Video',
    durationMin: 30,
    priceInr: 3500,
    status: 'Completed',
  },
]

export const INITIAL_WEEKLY_AVAILABILITY: DayAvailability[] = [
  {
    day: 'Monday',
    enabled: true,
    slots: [
      { id: 'mon-1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'mon-2', start: '3:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Tuesday',
    enabled: true,
    slots: [
      { id: 'tue-1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'tue-2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Wednesday',
    enabled: true,
    slots: [{ id: 'wed-1', start: '10:00 AM', end: '6:00 PM' }],
  },
  {
    day: 'Thursday',
    enabled: true,
    slots: [
      { id: 'thu-1', start: '11:00 AM', end: '1:00 PM' },
      { id: 'thu-2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Friday',
    enabled: true,
    slots: [{ id: 'fri-1', start: '10:00 AM', end: '4:00 PM' }],
  },
  {
    day: 'Saturday',
    enabled: true,
    slots: [{ id: 'sat-1', start: '11:00 AM', end: '2:00 PM' }],
  },
  {
    day: 'Sunday',
    enabled: false,
    slots: [],
  },
]

export const INITIAL_UNAVAILABLE_RANGES: UnavailableRange[] = [
  {
    id: 'unavail-oct-15-18',
    badgeMonth: 'OCT',
    badgeDays: '15–18',
    title: 'Travelling',
    subtitle: 'Unavailable all day',
    startDay: 15,
    endDay: 18,
    month: 9, // October (0-indexed)
    year: 2026,
  },
]

export const DEFAULT_BOOKING_RULES: BookingRules = {
  breakMinutes: 15,
  noticeHours: 24,
  bookAheadDays: 30,
}

export const DEFAULT_PRICING: CallPricingConfig = {
  video15Price: 900,
  video30Price: 1500,
  voice15Price: 800,
  voice30Price: 1200,
  brandCallPrice: 3500,
  acceptBarter: true,
}

export const BOOKED_OCTOBER_CONFLICTS = [
  {
    day: 21,
    name: 'Ananya Rao',
    detail: 'Wed, Oct 21 · 6:00 PM · Voice',
  },
  {
    day: 22,
    name: 'Mamaearth',
    detail: 'Thu, Oct 22 · 2:00 PM · Video',
  },
]

export const TIME_OPTIONS_30M: string[] = [
  '8:00 AM',
  '8:30 AM',
  '9:00 AM',
  '9:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
  '2:30 PM',
  '3:00 PM',
  '3:30 PM',
  '4:00 PM',
  '4:30 PM',
  '5:00 PM',
  '5:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
]

export function timeLabelToMinutes(label: string): number {
  const match = label.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return 0
  let hours = Number(match[1])
  const minutes = Number(match[2])
  const period = match[3].toUpperCase()
  if (period === 'PM' && hours !== 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0
  return hours * 60 + minutes
}

export function formatSlotRange(start: string, end: string): string {
  const startMatch = start.match(/^(\d{1,2}:\d{2})\s*(AM|PM)$/i)
  const endMatch = end.match(/^(\d{1,2}:\d{2})\s*(AM|PM)$/i)
  if (startMatch && endMatch && startMatch[2] === endMatch[2]) {
    return `${startMatch[1]} – ${end}`
  }
  return `${start} – ${end}`
}
