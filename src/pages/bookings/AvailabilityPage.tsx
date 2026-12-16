import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Plus,
  Shield,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { DashboardShell } from '../../components/layout/DashboardShell'
import { useApp } from '../../context/AppContext'
import {
  formatSlotRange,
  TIME_OPTIONS_30M,
  timeLabelToMinutes,
} from '../../data/mockBookings'
import type { DayAvailability, TimeSlot, WeekdayKey } from '../../types/app'

const OCTOBER_2026_DAYS = Array.from({ length: 31 }, (_, i) => i + 1)
// Oct 1, 2026 is a Thursday (Mon=0, Tue=1, Wed=2, Thu=3 -> 3 leading empty cells)
const OCTOBER_LEADING_BLANKS = 3

export function AvailabilityPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const {
    profile,
    timezone,
    setTimezone,
    weeklyAvailability,
    setWeeklyAvailability,
    unavailableRanges,
    addUnavailableRange,
    removeUnavailableRange,
    bookingRules,
    setBookingRules,
    pricing,
    setPricing,
    isAvailabilityDirty,
    isSavingAvailability,
    saveAvailability,
    discardAvailabilityChanges,
    resetBookingRulesToRecommended,
    getConflictsForDayRange,
    showToast,
  } = useApp()

  const initialTab = searchParams.get('tab') === 'pricing' ? 'pricing' : 'availability'
  const [activeTab, setActiveTab] = useState<'availability' | 'pricing'>(initialTab)

  // C25: Inline add-hours state
  const [addingDay, setAddingDay] = useState<WeekdayKey | null>(
    searchParams.get('modal') === 'add-hours' ? 'Monday' : null,
  )
  const [draftStart, setDraftStart] = useState('7:00 PM')
  const [draftEnd, setDraftEnd] = useState('9:00 PM')
  const [openTimeDropdown, setOpenTimeDropdown] = useState<'start' | 'end' | null>(
    searchParams.get('modal') === 'add-hours' ? 'start' : null,
  )

  // C26 / C26b: Copy hours popover
  const [copySourceDay, setCopySourceDay] = useState<WeekdayKey | null>(null)
  const [copySelectedDays, setCopySelectedDays] = useState<Set<WeekdayKey>>(new Set())

  // C27: Unavailable days modal
  const [unavailableModalOpen, setUnavailableModalOpen] = useState(
    searchParams.get('modal') === 'unavailable',
  )
  const [calStartDay, setCalStartDay] = useState<number>(20)
  const [calEndDay, setCalEndDay] = useState<number>(22)
  const [unavailNote, setUnavailNote] = useState('Goa shoot')

  // C41 / C42: Unsaved changes modals
  const [unsavedPrompt, setUnsavedPrompt] = useState<'leave' | 'switch-tab' | null>(
    searchParams.get('modal') === 'unsaved-leave'
      ? 'leave'
      : searchParams.get('modal') === 'unsaved-tab'
        ? 'switch-tab'
        : null,
  )

  const handleToggleDay = (day: WeekdayKey) => {
    setWeeklyAvailability((prev) =>
      prev.map((row) => {
        if (row.day !== day) return row
        const nextEnabled = !row.enabled
        const nextSlots =
          nextEnabled && row.slots.length === 0
            ? [{ id: `${day.toLowerCase()}-${Date.now()}`, start: '10:00 AM', end: '5:00 PM' }]
            : row.slots
        return { ...row, enabled: nextEnabled, slots: nextSlots }
      }),
    )
  }

  const handleRemoveSlot = (day: WeekdayKey, slotId: string) => {
    setWeeklyAvailability((prev) =>
      prev.map((row) => {
        if (row.day !== day) return row
        const filtered = row.slots.filter((s) => s.id !== slotId)
        return {
          ...row,
          enabled: filtered.length > 0 ? row.enabled : false,
          slots: filtered,
        }
      }),
    )
  }

  const isMinuteInUse = (day: WeekdayKey, candidateLabel: string): boolean => {
    const dayRow = weeklyAvailability.find((d) => d.day === day)
    if (!dayRow) return false
    const mins = timeLabelToMinutes(candidateLabel)
    return dayRow.slots.some((slot) => {
      const s = timeLabelToMinutes(slot.start)
      const e = timeLabelToMinutes(slot.end)
      return mins >= s && mins <= e
    })
  }

  const handleOpenAddSlot = (day: WeekdayKey) => {
    setCopySourceDay(null)
    setAddingDay(day)
    setDraftStart('7:00 PM')
    setDraftEnd('9:00 PM')
    setOpenTimeDropdown('start')
  }

  const handleConfirmAddSlot = () => {
    if (!addingDay) return
    if (timeLabelToMinutes(draftEnd) <= timeLabelToMinutes(draftStart)) {
      showToast('End time must be after start time')
      return
    }
    const newSlot: TimeSlot = {
      id: `${addingDay.toLowerCase()}-${Date.now()}`,
      start: draftStart,
      end: draftEnd,
    }
    setWeeklyAvailability((prev) =>
      prev.map((row) =>
        row.day === addingDay
          ? { ...row, enabled: true, slots: [...row.slots, newSlot] }
          : row,
      ),
    )
    setAddingDay(null)
    setOpenTimeDropdown(null)
  }

  const slotsSignature = (slots: TimeSlot[]) =>
    slots.map((s) => `${s.start}-${s.end}`).join('|')

  const handleOpenCopyPopover = (sourceDay: WeekdayKey) => {
    setAddingDay(null)
    setOpenTimeDropdown(null)
    const sourceRow = weeklyAvailability.find((d) => d.day === sourceDay)
    const srcSig = slotsSignature(sourceRow?.slots ?? [])

    const prechecked = new Set<WeekdayKey>()
    weeklyAvailability.forEach((row) => {
      if (row.day === sourceDay) return
      const matches = row.enabled && slotsSignature(row.slots) === srcSig
      if (!matches && row.enabled) {
        if (sourceDay === 'Monday' && ['Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(row.day)) {
          prechecked.add(row.day)
        } else if (sourceDay !== 'Monday' && row.day === 'Saturday') {
          prechecked.add(row.day)
        }
      }
    })
    setCopySelectedDays(prechecked)
    setCopySourceDay(sourceDay)
  }

  const copySourceRow: DayAvailability | undefined = useMemo(
    () => weeklyAvailability.find((d) => d.day === copySourceDay),
    [weeklyAvailability, copySourceDay],
  )

  const matchingDaysInCopy = useMemo(() => {
    if (!copySourceRow) return []
    const srcSig = slotsSignature(copySourceRow.slots)
    return weeklyAvailability.filter(
      (row) => row.day !== copySourceRow.day && row.enabled && slotsSignature(row.slots) === srcSig,
    )
  }, [weeklyAvailability, copySourceRow])

  const handleApplyCopyHours = () => {
    if (!copySourceRow || copySelectedDays.size === 0) return
    setWeeklyAvailability((prev) =>
      prev.map((row) => {
        if (!copySelectedDays.has(row.day)) return row
        return {
          ...row,
          enabled: true,
          slots: copySourceRow.slots.map((s, idx) => ({
            ...s,
            id: `${row.day.toLowerCase()}-copy-${Date.now()}-${idx}`,
          })),
        }
      }),
    )
    setCopySourceDay(null)
  }

  const handleCalendarDayClick = (dayNum: number) => {
    if (dayNum >= 15 && dayNum <= 18) return
    if (calStartDay !== calEndDay) {
      setCalStartDay(dayNum)
      setCalEndDay(dayNum)
    } else if (dayNum < calStartDay) {
      setCalEndDay(calStartDay)
      setCalStartDay(dayNum)
    } else {
      setCalEndDay(dayNum)
    }
  }

  const selectedConflicts = useMemo(
    () => getConflictsForDayRange(calStartDay, calEndDay),
    [calStartDay, calEndDay, getConflictsForDayRange],
  )

  const handleAddUnavailableRange = () => {
    const low = Math.min(calStartDay, calEndDay)
    const high = Math.max(calStartDay, calEndDay)
    const badgeDays = low === high ? `${low}` : `${low}–${high}`
    addUnavailableRange({
      id: `unavail-${Date.now()}`,
      badgeMonth: 'OCT',
      badgeDays,
      title: unavailNote.trim() || 'Unavailable',
      subtitle: 'Unavailable all day',
      startDay: low,
      endDay: high,
      month: 9,
      year: 2026,
    })
    setUnavailableModalOpen(false)
  }

  const handleNavigateBack = () => {
    if (isAvailabilityDirty) {
      setUnsavedPrompt('leave')
      return
    }
    navigate('/bookings?view=calls')
  }

  const handleSwitchTab = (target: 'availability' | 'pricing') => {
    if (target === activeTab) return
    if (activeTab === 'availability' && target === 'pricing' && isAvailabilityDirty) {
      setUnsavedPrompt('switch-tab')
      return
    }
    setActiveTab(target)
  }

  const handleCopyBookingLink = () => {
    const link = `https://creator.link/${profile.username || 'aisha'}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link).catch(() => {})
    }
    showToast('Booking link copied · creator.link/' + (profile.username || 'aisha'))
  }

  const selectedDayCount = Math.abs(calEndDay - calStartDay) + 1
  const formatShortOctDay = (d: number) => {
    const weekdays = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed']
    const idx = (d - 1) % 7
    return `${weekdays[idx]}, Oct ${d}`
  }

  const copyCtaLabel = (() => {
    const count = copySelectedDays.size
    if (count === 0) return 'Select days'
    if (count === 1) {
      const onlyDay = Array.from(copySelectedDays)[0]
      return `Copy to ${onlyDay}`
    }
    return `Copy to ${count} days`
  })()

  return (
    <DashboardShell>
      <div className="relative mx-auto max-w-[1180px] px-[20px] pt-[24px] pb-[112px] md:px-[40px] md:pt-[28px]">
        {/* Back button */}
        <button
          type="button"
          onClick={handleNavigateBack}
          className="inline-flex items-center gap-[6px] text-[13px] font-medium text-[#5F5F69] hover:text-[#18171D]"
        >
          <ArrowLeft className="h-[14px] w-[14px]" />
          <span>Bookings</span>
        </button>

        {/* Page Header Row */}
        <div className="mt-[12px] flex flex-col justify-between gap-[16px] md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-[12px]">
              <h1 className="text-[26px] leading-[1.2] font-bold tracking-[-0.015em] text-[#18171D]">
                {activeTab === 'availability' ? 'Availability' : 'Pricing'}
              </h1>

              {/* Clean Availability / Pricing Switcher */}
              <div className="inline-flex rounded-[9px] border border-[#E2E0E6] bg-[#F5F6F9] p-[3px]">
                <button
                  type="button"
                  onClick={() => handleSwitchTab('availability')}
                  className={`rounded-[7px] px-[12px] py-[4px] text-[12.5px] font-medium transition-colors ${
                    activeTab === 'availability'
                      ? 'bg-white text-[#18171D] shadow-xs'
                      : 'text-[#5F5F69] hover:text-[#18171D]'
                  }`}
                >
                  Availability
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchTab('pricing')}
                  className={`rounded-[7px] px-[12px] py-[4px] text-[12.5px] font-medium transition-colors ${
                    activeTab === 'pricing'
                      ? 'bg-white text-[#18171D] shadow-xs'
                      : 'text-[#5F5F69] hover:text-[#18171D]'
                  }`}
                >
                  Pricing
                </button>
              </div>
            </div>
            <p className="mt-[4px] text-[14px] text-[#5F5F69]">
              Set when people can book you, and what your calls cost.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[10px]">
            {/* Timezone Selector */}
            <div className="relative">
              <select
                aria-label="Timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="h-[40px] appearance-none rounded-[10px] border border-[#E2E0E6] bg-white pr-[32px] pl-[14px] text-[13px] font-medium text-[#353241] focus:border-[#353241] focus:outline-none"
              >
                <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                <option value="America/New_York (EST)">America/New_York (EST)</option>
                <option value="Europe/London (GMT)">Europe/London (GMT)</option>
                <option value="Asia/Singapore (SGT)">Asia/Singapore (SGT)</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-[10px] h-[14px] w-[14px] -translate-y-1/2 text-[#5F5F69]" />
            </div>

            {activeTab === 'availability' ? (
              <button
                type="button"
                disabled={!isAvailabilityDirty || isSavingAvailability}
                onClick={() => saveAvailability()}
                className={`flex h-[40px] items-center justify-center rounded-[10px] px-[18px] text-[13.5px] font-semibold transition-colors ${
                  isSavingAvailability
                    ? 'bg-[#18171D] text-white opacity-90'
                    : isAvailabilityDirty
                      ? 'bg-[#18171D] text-white hover:bg-[#272630]'
                      : 'cursor-not-allowed bg-[#ECEAE7] text-[#9E9B95]'
                }`}
              >
                {isSavingAvailability ? 'Saving...' : 'Save availability'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => showToast('Call pricing saved · Applies to new requests')}
                className="flex h-[40px] items-center justify-center rounded-[10px] bg-[#18171D] px-[18px] text-[13.5px] font-semibold text-white hover:bg-[#272630]"
              >
                Save pricing
              </button>
            )}
          </div>
        </div>

        {/* Main Content */}
        {activeTab === 'availability' ? (
          <div className="mt-[24px] flex flex-col gap-[24px] lg:flex-row lg:items-start">
            {/* Left Column: Weekly Hours (716px) */}
            <section className="relative flex-1 rounded-[14px] border border-[#E2E0E6] bg-white p-[24px]">
              <h2 className="text-[16px] font-semibold text-[#18171D]">Weekly hours</h2>
              <p className="mt-[4px] text-[13px] leading-[19px] text-[#5F5F69]">
                Set when you&apos;re free. Fans and brands book from these hours — you approve
                every request. Brand calls follow your AI agent&apos;s hours while it&apos;s on.
              </p>

              <div className="mt-[18px] divide-y divide-[#F0EFF3]">
                {weeklyAvailability.map((row) => {
                  const isAddingHere = addingDay === row.day
                  const isCopyingThis = copySourceDay === row.day

                  return (
                    <div
                      key={row.day}
                      className="relative flex flex-col gap-[10px] py-[14px] first:pt-[4px] last:pb-[4px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-[10px]">
                        <div className="flex flex-1 flex-wrap items-center gap-[12px]">
                          {/* Checkbox + Day Name */}
                          <label className="flex w-[124px] shrink-0 items-center gap-[10px]">
                            <input
                              type="checkbox"
                              checked={row.enabled}
                              onChange={() => handleToggleDay(row.day)}
                              className="sr-only"
                            />
                            <span
                              className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors ${
                                row.enabled
                                  ? 'border-[#18171D] bg-[#18171D] text-white'
                                  : 'border-[#D8D5CF] bg-white'
                              }`}
                            >
                              {row.enabled ? <Check className="h-[12px] w-[12px]" strokeWidth={3} /> : null}
                            </span>
                            <span
                              className={`text-[14px] font-medium ${
                                row.enabled ? 'text-[#18171D]' : 'text-[#8A8A96]'
                              }`}
                            >
                              {row.day}
                            </span>
                          </label>

                          {/* Time Slots */}
                          {row.enabled ? (
                            <div className="flex flex-wrap items-center gap-[8px]">
                              {row.slots.map((slot) => (
                                <div
                                  key={slot.id}
                                  className="group inline-flex h-[33px] items-center gap-[8px] rounded-[8px] border border-[#D8D5CF] bg-white px-[12px] text-[13px] font-medium text-[#353241]"
                                >
                                  <span>{formatSlotRange(slot.start, slot.end)}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSlot(row.day, slot.id)}
                                    aria-label={`Remove ${slot.start} to ${slot.end} on ${row.day}`}
                                    className="hidden text-[#8A8A96] group-hover:inline-flex hover:text-[#D94848]"
                                  >
                                    <X className="h-[12px] w-[12px]" />
                                  </button>
                                </div>
                              ))}

                              <button
                                type="button"
                                onClick={() => handleOpenAddSlot(row.day)}
                                aria-label={`Add hours to ${row.day}`}
                                className="inline-flex h-[33px] w-[33px] items-center justify-center rounded-[8px] border border-[#E2E0E6] bg-white text-[#5F5F69] hover:border-[#18171D] hover:text-[#18171D]"
                              >
                                <Plus className="h-[14px] w-[14px]" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[13.5px] text-[#8A8A96]">Unavailable</span>
                          )}
                        </div>

                        {/* Copy Button */}
                        <div className="relative">
                          <button
                            type="button"
                            disabled={!row.enabled}
                            onClick={() =>
                              isCopyingThis ? setCopySourceDay(null) : handleOpenCopyPopover(row.day)
                            }
                            className={`text-[12.5px] font-medium ${
                              row.enabled
                                ? 'text-[#5F5F69] hover:text-[#18171D]'
                                : 'cursor-not-allowed text-[#B5B5BD]'
                            }`}
                          >
                            Copy
                          </button>

                          {/* C26 / C26b Copy Hours Popover */}
                          {isCopyingThis && copySourceRow ? (
                            <div
                              role="dialog"
                              aria-label={`Copy ${row.day}'s hours`}
                              className="absolute top-[28px] right-0 z-30 w-[290px] rounded-[14px] border border-[#E2E0E6] bg-white p-[16px] shadow-[0_12px_32px_rgba(0,0,0,0.14)]"
                            >
                              <div className="text-[14px] font-semibold text-[#18171D]">
                                Copy {row.day}&apos;s hours to
                              </div>
                              <div className="mt-[2px] text-[12px] text-[#757575]">
                                {row.slots.map((s) => formatSlotRange(s.start, s.end)).join(', ')}
                              </div>

                              {matchingDaysInCopy.length > 0 ? (
                                <div className="mt-[10px] rounded-[8px] bg-[#F4F4F6] px-[10px] py-[8px] text-[11.5px] leading-[16px] text-[#5F5F69]">
                                  {matchingDaysInCopy
                                    .map((m) => m.day.slice(0, 3))
                                    .join(', ')}{' '}
                                  already have these hours — nothing to copy there.
                                </div>
                              ) : null}

                              <div className="mt-[12px] flex flex-col gap-[9px]">
                                {weeklyAvailability
                                  .filter((target) => target.day !== row.day)
                                  .map((target) => {
                                    const alreadyMatches =
                                      target.enabled &&
                                      slotsSignature(target.slots) ===
                                        slotsSignature(row.slots)
                                    const checked =
                                      alreadyMatches || copySelectedDays.has(target.day)

                                    return (
                                      <label
                                        key={target.day}
                                        className={`flex items-center justify-between text-[13px] ${
                                          alreadyMatches
                                            ? 'cursor-not-allowed text-[#9B9BA6]'
                                            : 'text-[#353241]'
                                        }`}
                                      >
                                        <span className="flex items-center gap-[8px]">
                                          <input
                                            type="checkbox"
                                            disabled={alreadyMatches}
                                            checked={checked}
                                            onChange={() => {
                                              if (alreadyMatches) return
                                              setCopySelectedDays((prev) => {
                                                const next = new Set(prev)
                                                if (next.has(target.day)) {
                                                  next.delete(target.day)
                                                } else {
                                                  next.add(target.day)
                                                }
                                                return next
                                              })
                                            }}
                                            className="sr-only"
                                          />
                                          <span
                                            className={`flex h-[16px] w-[16px] items-center justify-center rounded-[4px] border ${
                                              alreadyMatches
                                                ? 'border-[#DFDFE4] bg-[#E5E5E8] text-white'
                                                : checked
                                                  ? 'border-[#18171D] bg-[#18171D] text-white'
                                                  : 'border-[#D8D5CF] bg-white'
                                            }`}
                                          >
                                            {checked ? (
                                              <Check className="h-[11px] w-[11px]" strokeWidth={3} />
                                            ) : null}
                                          </span>
                                          <span>{target.day}</span>
                                        </span>

                                        {alreadyMatches ? (
                                          <span className="text-[11px] text-[#9B9BA6]">
                                            Same hours
                                          </span>
                                        ) : !target.enabled ? (
                                          <span className="text-[11px] text-[#8A8A96]">
                                            Turns it on
                                          </span>
                                        ) : null}
                                      </label>
                                    )
                                  })}
                              </div>

                              <p className="mt-[12px] text-[11px] text-[#8A8A96]">
                                Replaces the hours on the days you pick.
                              </p>

                              <div className="mt-[12px] flex items-center justify-end gap-[8px]">
                                <button
                                  type="button"
                                  onClick={() => setCopySourceDay(null)}
                                  className="h-[34px] rounded-[8px] border border-[#E2E0E6] bg-white px-[12px] text-[12.5px] font-medium text-[#353241]"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={copySelectedDays.size === 0}
                                  onClick={handleApplyCopyHours}
                                  className="h-[34px] rounded-[8px] bg-[#18171D] px-[14px] text-[12.5px] font-semibold text-white disabled:bg-[#E5E5E8] disabled:text-[#9898A3]"
                                >
                                  {copyCtaLabel}
                                </button>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      {/* C25 Inline Add-Hours Editor Row */}
                      {isAddingHere ? (
                        <div className="relative flex flex-wrap items-center gap-[8px] pl-[136px]">
                          {/* Start Dropdown */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenTimeDropdown((prev) =>
                                  prev === 'start' ? null : 'start',
                                )
                              }
                              className="flex h-[34px] items-center gap-[6px] rounded-[8px] border border-[#18171D] bg-white px-[10px] text-[13px] font-medium text-[#18171D]"
                            >
                              <span>{draftStart}</span>
                              <ChevronDown className="h-[13px] w-[13px] text-[#5F5F69]" />
                            </button>

                            {openTimeDropdown === 'start' ? (
                              <div className="absolute top-[38px] left-0 z-30 w-[210px] rounded-[12px] border border-[#E2E0E6] bg-white py-[6px] shadow-[0_12px_32px_rgba(0,0,0,0.14)]">
                                <div className="max-h-[210px] overflow-y-auto">
                                  {TIME_OPTIONS_30M.slice(20, 26).map((opt) => {
                                    const inUse = isMinuteInUse(row.day, opt)
                                    const selected = draftStart === opt
                                    return (
                                      <button
                                        key={opt}
                                        type="button"
                                        disabled={inUse}
                                        onClick={() => {
                                          setDraftStart(opt)
                                          setOpenTimeDropdown(null)
                                        }}
                                        className={`flex w-full items-center justify-between px-[12px] py-[7px] text-left text-[13px] ${
                                          inUse
                                            ? 'cursor-not-allowed text-[#B5B5BD]'
                                            : selected
                                              ? 'bg-[#F5F5F7] font-semibold text-[#18171D]'
                                              : 'text-[#353241] hover:bg-[#F7F7F9]'
                                        }`}
                                      >
                                        <span>{opt}</span>
                                        {inUse ? (
                                          <span className="text-[11px]">In use</span>
                                        ) : selected ? (
                                          <Check className="h-[13px] w-[13px]" />
                                        ) : null}
                                      </button>
                                    )
                                  })}
                                </div>
                                <div className="border-t border-[#F0EFF3] px-[12px] pt-[6px] pb-[4px] text-[11px] leading-[15px] text-[#8A8A96]">
                                  Times already in your hours are greyed out.
                                </div>
                              </div>
                            ) : null}
                          </div>

                          <span className="text-[#8A8A96]">–</span>

                          {/* End Dropdown */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenTimeDropdown((prev) => (prev === 'end' ? null : 'end'))
                              }
                              className="flex h-[34px] items-center gap-[6px] rounded-[8px] border border-[#D8D5CF] bg-white px-[10px] text-[13px] font-medium text-[#353241]"
                            >
                              <span>{draftEnd}</span>
                              <ChevronDown className="h-[13px] w-[13px] text-[#5F5F69]" />
                            </button>

                            {openTimeDropdown === 'end' ? (
                              <div className="absolute top-[38px] left-0 z-30 max-h-[210px] w-[150px] overflow-y-auto rounded-[12px] border border-[#E2E0E6] bg-white py-[6px] shadow-[0_12px_32px_rgba(0,0,0,0.14)]">
                                {TIME_OPTIONS_30M.filter(
                                  (t) =>
                                    timeLabelToMinutes(t) > timeLabelToMinutes(draftStart),
                                ).map((opt) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      setDraftEnd(opt)
                                      setOpenTimeDropdown(null)
                                    }}
                                    className="flex w-full items-center justify-between px-[12px] py-[7px] text-left text-[13px] text-[#353241] hover:bg-[#F7F7F9]"
                                  >
                                    <span>{opt}</span>
                                    {draftEnd === opt ? <Check className="h-[13px] w-[13px]" /> : null}
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            onClick={handleConfirmAddSlot}
                            aria-label="Confirm time slot"
                            className="flex h-[32px] w-[32px] items-center justify-center rounded-[8px] bg-[#18171D] text-white hover:bg-[#272630]"
                          >
                            <Check className="h-[14px] w-[14px]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAddingDay(null)
                              setOpenTimeDropdown(null)
                            }}
                            aria-label="Cancel add slot"
                            className="flex h-[32px] w-[32px] items-center justify-center rounded-[8px] border border-[#E2E0E6] bg-white text-[#5F5F69] hover:text-[#18171D]"
                          >
                            <X className="h-[14px] w-[14px]" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>

              {/* Info Banner */}
              <div className="mt-[18px] flex items-start gap-[10px] rounded-[10px] bg-[#F4F4F6] px-[14px] py-[12px] text-[12px] leading-[18px] text-[#5F5F69]">
                <Shield className="mt-[2px] h-[14px] w-[14px] shrink-0 text-[#757575]" />
                <span>
                  Changes to your hours only apply to new bookings — calls already booked won&apos;t
                  change. Every request needs your approval, and unanswered requests expire after
                  48h or 2h before the call.
                </span>
              </div>
            </section>

            {/* Right Column (360px) */}
            <div className="flex w-full flex-col gap-[16px] lg:w-[360px] lg:shrink-0">
              {/* Unavailable Days Card */}
              <section className="rounded-[14px] border border-[#E2E0E6] bg-white p-[20px]">
                <h2 className="text-[15px] font-semibold text-[#18171D]">Unavailable days</h2>
                <p className="mt-[4px] text-[12.5px] leading-[18px] text-[#5F5F69]">
                  No one can book you on these days. If your AI agent is on, it still takes brand
                  calls.
                </p>

                <div className="mt-[14px] flex flex-col gap-[8px]">
                  {unavailableRanges.map((range) => (
                    <div
                      key={range.id}
                      className="flex items-center justify-between rounded-[10px] border border-[#E2E0E6] bg-[#FAFAFB] px-[10px] py-[8px]"
                    >
                      <div className="flex items-center gap-[10px]">
                        <div className="flex h-[36px] min-w-[44px] flex-col items-center justify-center rounded-[7px] bg-white px-[6px] text-center shadow-2xs">
                          <span className="text-[9px] font-semibold text-[#8A8A96]">
                            {range.badgeMonth}
                          </span>
                          <span className="text-[12px] font-bold text-[#18171D]">
                            {range.badgeDays}
                          </span>
                        </div>
                        <div>
                          <div className="text-[13px] font-semibold text-[#18171D]">
                            {range.title}
                          </div>
                          <div className="text-[11.5px] text-[#757575]">{range.subtitle}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeUnavailableRange(range.id)}
                        aria-label={`Remove ${range.title}`}
                        className="rounded p-1 text-[#8A8A96] hover:bg-white hover:text-[#18171D]"
                      >
                        <X className="h-[14px] w-[14px]" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setUnavailableModalOpen(true)}
                  className="mt-[12px] flex h-[38px] w-full items-center justify-center rounded-[10px] border border-[#E2E0E6] bg-white text-[13px] font-semibold text-[#18171D] hover:bg-[#FAFAF8]"
                >
                  Add unavailable days
                </button>
              </section>

              {/* Booking Rules Card */}
              <section className="rounded-[14px] border border-[#E2E0E6] bg-white p-[20px]">
                <h2 className="text-[15px] font-semibold text-[#18171D]">Booking rules</h2>
                <p className="mt-[4px] text-[12.5px] text-[#5F5F69]">
                  Recommended settings — most creators keep these.
                </p>

                <div className="mt-[14px] flex flex-col gap-[12px]">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="rule-break" className="text-[13px] text-[#353241]">
                      Break between calls
                    </label>
                    <select
                      id="rule-break"
                      value={bookingRules.breakMinutes}
                      onChange={(e) =>
                        setBookingRules((prev) => ({
                          ...prev,
                          breakMinutes: Number(e.target.value),
                        }))
                      }
                      className="h-[32px] rounded-[8px] border border-[#E2E0E6] bg-white px-[10px] text-[12.5px] font-medium text-[#18171D]"
                    >
                      <option value={0}>0 min</option>
                      <option value={10}>10 min</option>
                      <option value={15}>15 min</option>
                      <option value={30}>30 min</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="rule-notice" className="text-[13px] text-[#353241]">
                      Notice before a booking
                    </label>
                    <select
                      id="rule-notice"
                      value={bookingRules.noticeHours}
                      onChange={(e) =>
                        setBookingRules((prev) => ({
                          ...prev,
                          noticeHours: Number(e.target.value),
                        }))
                      }
                      className="h-[32px] rounded-[8px] border border-[#E2E0E6] bg-white px-[10px] text-[12.5px] font-medium text-[#18171D]"
                    >
                      <option value={6}>6 hours</option>
                      <option value={12}>12 hours</option>
                      <option value={24}>24 hours</option>
                      <option value={48}>48 hours</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="rule-ahead" className="text-[13px] text-[#353241]">
                      Book up to
                    </label>
                    <select
                      id="rule-ahead"
                      value={bookingRules.bookAheadDays}
                      onChange={(e) =>
                        setBookingRules((prev) => ({
                          ...prev,
                          bookAheadDays: Number(e.target.value),
                        }))
                      }
                      className="h-[32px] rounded-[8px] border border-[#E2E0E6] bg-white px-[10px] text-[12.5px] font-medium text-[#18171D]"
                    >
                      <option value={14}>14 days ahead</option>
                      <option value={30}>30 days ahead</option>
                      <option value={60}>60 days ahead</option>
                      <option value={90}>90 days ahead</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetBookingRulesToRecommended}
                  className="mt-[14px] text-[12.5px] font-semibold text-[#18171D] hover:underline"
                >
                  Reset to recommended
                </button>
              </section>

              {/* Barter Collaborations Card */}
              <section className="rounded-[14px] border border-[#E2E0E6] bg-white p-[20px]">
                <h2 className="text-[15px] font-semibold text-[#18171D]">Barter collaborations</h2>
                <p className="mt-[4px] text-[12.5px] leading-[18px] text-[#5F5F69]">
                  Whether brands can offer you a product-exchange deal instead of a paid one — based
                  on your Instagram follower count.
                </p>

                <div className="mt-[12px] flex items-center gap-[8px] rounded-[8px] bg-[#F4F4F6] px-[10px] py-[8px] text-[12px] font-medium text-[#18171D]">
                  <span className="h-[6px] w-[6px] rounded-full bg-[#18171D]" />
                  <span>Available to you — under 10,000 Instagram followers</span>
                </div>

                <p className="mt-[10px] text-[11.5px] leading-[17px] text-[#757575]">
                  AI never takes a barter call, even if your AI agent is on. You&apos;ll handle
                  those yourself.
                </p>
              </section>
            </div>
          </div>
        ) : (
          /* Pricing Tab (Referenced by C5 / C42) */
          <div className="mt-[24px] grid grid-cols-1 gap-[20px] md:grid-cols-2">
            <section className="rounded-[14px] border border-[#E2E0E6] bg-white p-[24px]">
              <h2 className="text-[16px] font-semibold text-[#18171D]">Fan call pricing</h2>
              <p className="mt-[4px] text-[13px] text-[#5F5F69]">
                Set prices for 1:1 fan video and voice sessions.
              </p>

              <div className="mt-[18px] flex flex-col gap-[14px]">
                {[
                  { label: 'Video call · 15 min', key: 'video15Price' as const },
                  { label: 'Video call · 30 min', key: 'video30Price' as const },
                  { label: 'Voice call · 15 min', key: 'voice15Price' as const },
                  { label: 'Voice call · 30 min', key: 'voice30Price' as const },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-4">
                    <span className="text-[14px] font-medium text-[#353241]">{item.label}</span>
                    <div className="flex h-[40px] w-[140px] items-center rounded-[10px] border border-[#E2E0E6] px-[12px]">
                      <span className="mr-1 text-[#8A8A96]">₹</span>
                      <input
                        type="number"
                        value={pricing[item.key]}
                        onChange={(e) =>
                          setPricing((prev) => ({
                            ...prev,
                            [item.key]: Number(e.target.value) || 0,
                          }))
                        }
                        className="w-full bg-transparent text-right text-[14px] font-semibold text-[#18171D] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[14px] border border-[#E2E0E6] bg-white p-[24px]">
              <h2 className="text-[16px] font-semibold text-[#18171D]">Brand collab pricing</h2>
              <p className="mt-[4px] text-[13px] text-[#5F5F69]">
                Fee charged to brands booking discovery calls directly.
              </p>

              <div className="mt-[18px] flex items-center justify-between gap-4">
                <span className="text-[14px] font-medium text-[#353241]">Brand collab · 30 min</span>
                <div className="flex h-[40px] w-[140px] items-center rounded-[10px] border border-[#E2E0E6] px-[12px]">
                  <span className="mr-1 text-[#8A8A96]">₹</span>
                  <input
                    type="number"
                    value={pricing.brandCallPrice}
                    onChange={(e) =>
                      setPricing((prev) => ({
                        ...prev,
                        brandCallPrice: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full bg-transparent text-right text-[14px] font-semibold text-[#18171D] focus:outline-none"
                  />
                </div>
              </div>

              <label className="mt-[20px] flex items-center justify-between rounded-[10px] border border-[#E2E0E6] bg-[#FAFAFB] px-[14px] py-[12px]">
                <div>
                  <div className="text-[13.5px] font-semibold text-[#18171D]">
                    Accept barter requests
                  </div>
                  <div className="text-[12px] text-[#5F5F69]">
                    Allow eligible brands to pitch product exchanges
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={pricing.acceptBarter}
                  onChange={(e) =>
                    setPricing((prev) => ({ ...prev, acceptBarter: e.target.checked }))
                  }
                  className="h-[18px] w-[18px] accent-[#18171D]"
                />
              </label>
            </section>
          </div>
        )}

        {/* C5 Bottom-Right Floating Booking Link Pill (53px tall, radius 999px) */}
        <div className="fixed right-[16px] bottom-[24px] z-20 flex h-[53px] max-w-[calc(100vw-32px)] items-center gap-[10px] rounded-full border border-[#E2E0E6] bg-white py-[8px] pr-[8px] pl-[16px] shadow-[0_8px_24px_0_rgba(0,0,0,0.14)] sm:right-[32px]">
          <div className="flex min-w-0 items-center gap-[8px]">
            <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-[#F4F4F6] text-[12px]">
              🌐
            </span>
            <div className="min-w-0 leading-tight">
              <div className="text-[10.5px] text-[#8A8A96]">Your booking page</div>
              <div className="truncate text-[12.5px] font-semibold text-[#18171D]">
                creator.link/{profile.username || 'aisha'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyBookingLink}
            className="flex h-[34px] items-center gap-[4px] rounded-full border border-[#E2E0E6] bg-white px-[12px] text-[12px] font-semibold text-[#353241] hover:bg-[#FAFAF8]"
          >
            <Copy className="h-[12px] w-[12px]" />
            <span>Copy</span>
          </button>

          <button
            type="button"
            onClick={() => navigate(`/book/${profile.username || 'aisha'}`)}
            className="flex h-[34px] items-center gap-[4px] rounded-full bg-[#18171D] px-[14px] text-[12px] font-semibold text-white hover:bg-[#272630]"
          >
            <ArrowUpRight className="h-[13px] w-[13px]" />
            <span>Open</span>
          </button>
        </div>

        {/* C27: Add Unavailable Days Modal */}
        {unavailableModalOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-[16px]">
            <div
              role="dialog"
              aria-label="Add unavailable days"
              className="w-full max-w-[460px] rounded-[18px] border border-[#E2E0E6] bg-white p-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-[18px] font-bold text-[#18171D]">Add unavailable days</h2>
                  <p className="mt-[2px] text-[12.5px] text-[#5F5F69]">
                    Pick the days you&apos;re not available. No one can book you on these days.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUnavailableModalOpen(false)}
                  className="rounded p-1 text-[#8A8A96] hover:bg-[#F5F6F9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Calendar Grid */}
              <div className="mt-[16px] rounded-[12px] border border-[#EDEDED] p-[14px]">
                <div className="text-center text-[13.5px] font-semibold text-[#18171D]">
                  October 2026
                </div>

                <div className="mt-[10px] grid grid-cols-7 text-center text-[11px] font-medium text-[#8A8A96]">
                  {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((wd) => (
                    <span key={wd} className="py-1">
                      {wd}
                    </span>
                  ))}
                </div>

                <div className="mt-[4px] grid grid-cols-7 gap-y-[4px] text-center text-[12.5px]">
                  {Array.from({ length: OCTOBER_LEADING_BLANKS }).map((_, i) => (
                    <span key={`blank-${i}`} />
                  ))}
                  {OCTOBER_2026_DAYS.map((dayNum) => {
                    const isAlreadyBlocked = dayNum >= 15 && dayNum <= 18
                    const low = Math.min(calStartDay, calEndDay)
                    const high = Math.max(calStartDay, calEndDay)
                    const isEndpoint = dayNum === low || dayNum === high
                    const isInRange = dayNum > low && dayNum < high

                    return (
                      <button
                        key={dayNum}
                        type="button"
                        disabled={isAlreadyBlocked}
                        onClick={() => handleCalendarDayClick(dayNum)}
                        className={`mx-auto flex h-[34px] w-full items-center justify-center font-medium transition-colors ${
                          isAlreadyBlocked
                            ? 'cursor-not-allowed text-[#B8B8C0] line-through'
                            : isEndpoint
                              ? 'rounded-[8px] bg-[#18171D] font-semibold text-white'
                              : isInRange
                                ? 'bg-[#E5E4E9] text-[#18171D]'
                                : 'rounded-[8px] text-[#353241] hover:bg-[#F4F4F6]'
                        }`}
                      >
                        {dayNum}
                      </button>
                    )
                  })}
                </div>

                <div className="mt-[10px] border-t border-[#F0EFF3] pt-[8px] text-[11px] text-[#8A8A96]">
                  Oct 15–18 is already unavailable (Travelling)
                </div>
              </div>

              {/* Selected Summary Pill */}
              <div className="mt-[12px] flex items-center gap-[8px] rounded-[8px] bg-[#F4F4F6] px-[12px] py-[8px] text-[12.5px] font-semibold text-[#18171D]">
                <Calendar className="h-[14px] w-[14px] text-[#5F5F69]" />
                <span>
                  {formatShortOctDay(Math.min(calStartDay, calEndDay))} –{' '}
                  {formatShortOctDay(Math.max(calStartDay, calEndDay))} · {selectedDayCount}{' '}
                  {selectedDayCount === 1 ? 'day' : 'days'} unavailable
                </span>
              </div>

              {/* Optional Note */}
              <div className="mt-[12px]">
                <label
                  htmlFor="unavail-note"
                  className="text-[12.5px] font-semibold text-[#353241]"
                >
                  Note for yourself (optional)
                </label>
                <input
                  id="unavail-note"
                  type="text"
                  placeholder="e.g. Travelling, Goa shoot..."
                  value={unavailNote}
                  onChange={(e) => setUnavailNote(e.target.value)}
                  className="mt-[6px] h-[42px] w-full rounded-[10px] border border-[#E2E0E6] px-[12px] text-[13.5px] text-[#18171D] focus:border-[#353241] focus:outline-none"
                />
              </div>

              {/* Amber Warning Box for Booked Conflicts */}
              {selectedConflicts.length > 0 ? (
                <div className="mt-[12px] rounded-[10px] border border-[#F3D3A6] bg-[#FFF6EA] p-[12px]">
                  <div className="flex items-center gap-[6px] text-[12.5px] font-semibold text-[#B45309]">
                    <AlertTriangle className="h-[14px] w-[14px]" />
                    <span>
                      {selectedConflicts.length} booked{' '}
                      {selectedConflicts.length === 1 ? 'call falls' : 'calls fall'} on these days
                    </span>
                  </div>
                  <div className="mt-[6px] flex flex-col gap-[3px] text-[12px] text-[#353241]">
                    {selectedConflicts.map((c) => (
                      <div key={c.name}>
                        <span className="font-semibold">{c.name}</span>{' '}
                        <span className="text-[#5F5F69]">{c.detail}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-[6px] text-[11px] leading-[15px] text-[#B45309]">
                    These calls stay booked. If you can&apos;t make one, cancel it from Upcoming —
                    they&apos;ll get your booking link to pick another time.
                  </p>
                </div>
              ) : null}

              <div className="mt-[18px] flex justify-end gap-[10px]">
                <button
                  type="button"
                  onClick={() => setUnavailableModalOpen(false)}
                  className="h-[40px] rounded-[10px] border border-[#E2E0E6] bg-white px-[16px] text-[13px] font-medium text-[#353241]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddUnavailableRange}
                  className="h-[40px] rounded-[10px] bg-[#18171D] px-[18px] text-[13px] font-semibold text-white hover:bg-[#272630]"
                >
                  Add unavailable days
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* C41 / C42 Unsaved Changes Modals */}
        {unsavedPrompt ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-[16px]">
            <div
              role="dialog"
              aria-label="Save changes to availability?"
              className="w-full max-w-[420px] rounded-[18px] border border-[#E2E0E6] bg-white p-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
            >
              <h2 className="text-[17px] font-bold text-[#18171D]">
                Save changes to availability?
              </h2>
              <p className="mt-[6px] text-[13.5px] leading-[20px] text-[#5F5F69]">
                {unsavedPrompt === 'leave'
                  ? "You changed your weekly hours. If you leave now, these changes won't be saved."
                  : "You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost."}
              </p>

              <div className="mt-[20px] grid grid-cols-2 gap-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    discardAvailabilityChanges()
                    const mode = unsavedPrompt
                    setUnsavedPrompt(null)
                    if (mode === 'leave') {
                      navigate('/bookings?view=calls')
                    } else {
                      setActiveTab('pricing')
                    }
                  }}
                  className="h-[42px] rounded-[10px] border border-[#E2E0E6] bg-white text-[13.5px] font-semibold text-[#18171D] hover:bg-[#FAFAF8]"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const mode = unsavedPrompt
                    await saveAvailability()
                    setUnsavedPrompt(null)
                    if (mode === 'leave') {
                      navigate('/bookings?view=calls')
                    } else {
                      setActiveTab('pricing')
                    }
                  }}
                  className="h-[42px] rounded-[10px] bg-[#18171D] text-[13.5px] font-semibold text-white hover:bg-[#272630]"
                >
                  {unsavedPrompt === 'leave' ? 'Save and leave' : 'Save availability'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setUnsavedPrompt(null)}
                className="mt-[14px] w-full text-center text-[13px] font-semibold text-[#18171D] hover:underline"
              >
                {unsavedPrompt === 'leave' ? 'Keep editing' : 'Stay on Availability'}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardShell>
  )
}
