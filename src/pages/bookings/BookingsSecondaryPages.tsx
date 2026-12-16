import { ArrowLeft, Calendar, Check, Clock, Phone, Video } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import websiteCreatorAvatar from '../../assets/images/website-creator-avatar.png'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { useApp } from '../../context/AppContext'

export function HomeSkeletonPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { profile, setGlobalNotification } = useApp()

  useEffect(() => {
    const notify = searchParams.get('notify')
    if (notify === 'upcoming') setGlobalNotification('upcoming')
    else if (notify === 'live') setGlobalNotification('live')
  }, [searchParams, setGlobalNotification])

  const firstName = profile.firstName || 'Aanya'

  return (
    <DashboardShell>
      <div className="mx-auto max-w-[1174px] px-[20px] pt-[28px] pb-[48px] md:px-[40px] md:pt-[34px]">
        <h1 className="text-[24px] font-bold text-[#18171D]">Good afternoon, {firstName}</h1>
        <p className="mt-[4px] text-[14px] text-[#5F5F69]">
          Here&apos;s what&apos;s happening with your page today.
        </p>

        {/* Skeleton Cards matching C51 / C51b */}
        <div className="mt-[22px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex h-[96px] flex-col justify-center gap-[10px] rounded-[12px] border border-[#EDEDED] bg-white p-[18px]"
            >
              <div className="h-[8px] w-[72px] rounded-full bg-[#DFDFE3]" />
              <div className="h-[18px] w-[42px] rounded-[6px] bg-[#E8E8EC]" />
            </div>
          ))}
        </div>

        <div className="mt-[20px] grid grid-cols-1 gap-[18px] lg:grid-cols-2">
          {[1, 2].map((panel) => (
            <div
              key={panel}
              className="flex h-[280px] flex-col gap-[14px] rounded-[14px] border border-[#EDEDED] bg-white p-[24px]"
            >
              <div className="h-[8px] w-[220px] rounded-full bg-[#D8D8DC]" />
              <div className="h-[8px] w-[85%] rounded-full bg-[#E6E6EA]" />
              <div className="h-[8px] w-[70%] rounded-full bg-[#E6E6EA]" />
              <div className="h-[8px] w-[80%] rounded-full bg-[#E6E6EA]" />
              <div className="h-[8px] w-[55%] rounded-full bg-[#E6E6EA]" />
            </div>
          ))}
        </div>

        <div className="mt-[20px] flex flex-wrap gap-[10px]">
          <button
            type="button"
            onClick={() => navigate('/bookings')}
            className="h-[38px] rounded-[9px] bg-[#18171D] px-[16px] text-[13px] font-semibold text-white"
          >
            Go to Bookings
          </button>
          <button
            type="button"
            onClick={() => setGlobalNotification('upcoming')}
            className="h-[38px] rounded-[9px] border border-[#E2E0E6] bg-white px-[14px] text-[13px] font-medium text-[#353241]"
          >
            Simulate 10m call notification
          </button>
          <button
            type="button"
            onClick={() => setGlobalNotification('live')}
            className="h-[38px] rounded-[9px] border border-[#E2E0E6] bg-white px-[14px] text-[13px] font-medium text-[#353241]"
          >
            Simulate live call notification
          </button>
        </div>
      </div>
    </DashboardShell>
  )
}

export function DashboardSectionPage({
  title,
  description,
}: {
  title: string
  description: string
}) {
  const navigate = useNavigate()
  return (
    <DashboardShell>
      <div className="mx-auto max-w-[1174px] px-[20px] pt-[32px] pb-[48px] md:px-[40px]">
        <h1 className="text-[26px] font-bold text-[#18171D]">{title}</h1>
        <p className="mt-[4px] text-[14px] text-[#5F5F69]">{description}</p>
        <div className="mt-[24px] rounded-[16px] border border-[#E2E0E6] bg-white p-[28px]">
          <p className="text-[14px] text-[#5F5F69]">
            This section connects cleanly within the Creators.app workspace. Manage your 1:1 calls
            and availability from Bookings.
          </p>
          <button
            type="button"
            onClick={() => navigate('/bookings')}
            className="mt-[16px] h-[40px] rounded-[10px] bg-[#18171D] px-[18px] text-[13.5px] font-semibold text-white"
          >
            Return to Bookings
          </button>
        </div>
      </div>
    </DashboardShell>
  )
}

export function PublicBookingPage() {
  const { username } = useParams()
  const navigate = useNavigate()
  const { profile, pricing, weeklyAvailability, timezone, showToast } = useApp()

  const [callType, setCallType] = useState<'Video' | 'Voice'>('Video')
  const [selectedDay, setSelectedDay] = useState('Thu, Oct 8')
  const [selectedTime, setSelectedTime] = useState('4:00 PM')
  const [fanName, setFanName] = useState('')
  const [fanNote, setFanNote] = useState('')
  const [booked, setBooked] = useState(false)

  const creatorName =
    profile.firstName && profile.lastName
      ? `${profile.firstName} ${profile.lastName}`
      : 'Aanya Kapoor'
  const price = callType === 'Video' ? pricing.video30Price : pricing.voice15Price
  const duration = callType === 'Video' ? 30 : 15

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fanName.trim()) return
    setBooked(true)
    showToast(`Booking request sent to ${creatorName}`)
  }

  return (
    <div className="min-h-screen bg-[#FAFAFB] px-[16px] py-[32px]">
      <div className="mx-auto max-w-[780px]">
        <button
          type="button"
          onClick={() => navigate('/bookings/availability')}
          className="inline-flex items-center gap-[6px] text-[13px] font-medium text-[#5F5F69] hover:text-[#18171D]"
        >
          <ArrowLeft className="h-[14px] w-[14px]" />
          <span>Back to Availability</span>
        </button>

        <div className="mt-[16px] rounded-[20px] border border-[#E2E0E6] bg-white p-[28px] shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
          <div className="flex flex-wrap items-center gap-[14px]">
            <img
              src={profile.avatarUrl || websiteCreatorAvatar}
              alt={creatorName}
              className="h-[56px] w-[56px] rounded-full border border-[#E2E0E6] object-cover"
            />
            <div>
              <h1 className="text-[20px] font-bold text-[#18171D]">Book a 1:1 call with {creatorName}</h1>
              <p className="text-[13px] text-[#5F5F69]">
                creator.link/{username || profile.username || 'aisha'} · {timezone}
              </p>
            </div>
          </div>

          {booked ? (
            <div className="mt-[24px] rounded-[14px] bg-[#EAFAF0] p-[20px] text-[#18171D]">
              <div className="flex items-center gap-[8px] text-[16px] font-bold text-[#2E9260]">
                <Check className="h-5 w-5" />
                <span>Request submitted!</span>
              </div>
              <p className="mt-[6px] text-[13.5px] text-[#353241]">
                {creatorName} approves every booking request. Your ₹{price.toLocaleString('en-IN')}{' '}
                payment is held safely until accepted.
              </p>
              <button
                type="button"
                onClick={() => setBooked(false)}
                className="mt-[14px] h-[38px] rounded-[9px] bg-[#18171D] px-[16px] text-[13px] font-semibold text-white"
              >
                Book another slot
              </button>
            </div>
          ) : (
            <form onSubmit={handleBook} className="mt-[22px] flex flex-col gap-[18px]">
              <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
                {(['Video', 'Voice'] as const).map((type) => {
                  const active = callType === type
                  const p = type === 'Video' ? pricing.video30Price : pricing.voice15Price
                  const d = type === 'Video' ? 30 : 15
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setCallType(type)}
                      className={`flex items-center justify-between rounded-[12px] border p-[14px] text-left ${
                        active
                          ? 'border-[#18171D] bg-[#F8F8FA]'
                          : 'border-[#E2E0E6] bg-white hover:bg-[#FAFAFB]'
                      }`}
                    >
                      <span className="flex items-center gap-[8px]">
                        {type === 'Video' ? (
                          <Video className="h-4 w-4 text-[#18171D]" />
                        ) : (
                          <Phone className="h-4 w-4 text-[#18171D]" />
                        )}
                        <span className="text-[14px] font-semibold text-[#18171D]">
                          {type} call · {d} min
                        </span>
                      </span>
                      <span className="text-[14px] font-bold text-[#18171D]">
                        ₹{p.toLocaleString('en-IN')}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div>
                <div className="flex items-center gap-[6px] text-[13px] font-semibold text-[#353241]">
                  <Calendar className="h-4 w-4 text-[#757575]" />
                  <span>Open days (based on your weekly hours)</span>
                </div>
                <div className="mt-[8px] flex flex-wrap gap-[8px]">
                  {weeklyAvailability
                    .filter((d) => d.enabled)
                    .slice(0, 4)
                    .map((d, i) => {
                      const label = `${d.day.slice(0, 3)}, Oct ${5 + i}`
                      return (
                        <button
                          key={d.day}
                          type="button"
                          onClick={() => setSelectedDay(label)}
                          className={`rounded-[9px] border px-[12px] py-[8px] text-[12.5px] font-medium ${
                            selectedDay === label
                              ? 'border-[#18171D] bg-[#18171D] text-white'
                              : 'border-[#E2E0E6] bg-white text-[#353241]'
                          }`}
                        >
                          {label}
                        </button>
                      )
                    })}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-[6px] text-[13px] font-semibold text-[#353241]">
                  <Clock className="h-4 w-4 text-[#757575]" />
                  <span>Select time</span>
                </div>
                <div className="mt-[8px] flex flex-wrap gap-[8px]">
                  {['11:00 AM', '2:00 PM', '4:00 PM', '5:30 PM'].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`rounded-[9px] border px-[12px] py-[7px] text-[12.5px] font-medium ${
                        selectedTime === slot
                          ? 'border-[#18171D] bg-[#18171D] text-white'
                          : 'border-[#E2E0E6] bg-white text-[#353241]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  value={fanName}
                  onChange={(e) => setFanName(e.target.value)}
                  className="h-[44px] rounded-[10px] border border-[#E2E0E6] px-[12px] text-[13.5px]"
                />
                <input
                  type="text"
                  placeholder="Topic for your call (optional)"
                  value={fanNote}
                  onChange={(e) => setFanNote(e.target.value)}
                  className="h-[44px] rounded-[10px] border border-[#E2E0E6] px-[12px] text-[13.5px]"
                />
              </div>

              <button
                type="submit"
                className="h-[46px] w-full rounded-[10px] bg-[#18171D] text-[14px] font-semibold text-white hover:bg-[#272630]"
              >
                Request {callType} call ({duration} min) · ₹{price.toLocaleString('en-IN')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
