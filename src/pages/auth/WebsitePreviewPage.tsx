import {
  Bell,
  Check,
  ChevronDown,
  CreditCard,
  Image as ImageIcon,
  Link2,
  MapPin,
  Share2,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import websiteCreatorAvatar from '../../assets/images/website-creator-avatar.png'
import websiteHeroCover from '../../assets/images/website-hero-cover.png'
import { useApp, WEBSITE_COLOR_HEX, WEBSITE_FONT_STACK } from '../../context/AppContext'
import type { WebsiteColorKey, WebsiteFontKey } from '../../types/app'

const COLOR_OPTIONS: WebsiteColorKey[] = ['purple', 'charcoal', 'orange', 'red']
const FONT_OPTIONS: WebsiteFontKey[] = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']

export function WebsitePreviewPage() {
  const navigate = useNavigate()
  const { profile, updateProfile } = useApp()

  const [selectedColor, setSelectedColor] = useState<WebsiteColorKey>(profile.websiteColor)
  const [selectedFont, setSelectedFont] = useState<WebsiteFontKey>(profile.websiteFont)
  const [feedFilter, setFeedFilter] = useState<'All' | 'Members Only' | 'Public'>('All')
  const [reminderSet, setReminderSet] = useState(false)

  const activeHex = WEBSITE_COLOR_HEX[selectedColor].hex
  const activeFontStack = WEBSITE_FONT_STACK[selectedFont]
  const handleSlug = profile.username || 'aanya'
  const displayName =
    profile.firstName && profile.lastName
      ? `${profile.firstName} ${profile.lastName}`
      : 'Maya Chen'
  const avatarSrc = profile.avatarUrl || websiteCreatorAvatar

  const finishOnboarding = (markCompleted: boolean) => {
    updateProfile({
      websiteColor: selectedColor,
      websiteFont: selectedFont,
      hasCompletedWebsite: markCompleted,
      hasSetupBookings: false,
    })
    navigate('/bookings/intro')
  }

  return (
    <div className="min-h-screen w-full bg-white px-[16px] py-[36px] md:px-[44px] md:py-[44px]">
      <div className="mx-auto max-w-[1340px]">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-[24px] leading-[1.25] font-bold tracking-[-0.01em] text-[#18171D] md:text-[26px]">
            Here&apos;s your website
          </h1>
          <p className="mt-[6px] text-[14.5px] leading-[20px] text-[#5F5F69]">
            Preview and customize the look — you can always change this later.
          </p>
        </div>

        {/* Main 2-column Grid */}
        <div className="mt-[28px] flex flex-col gap-[24px] lg:flex-row lg:items-start">
          {/* Left: Browser Chrome Preview (800px desktop) */}
          <div className="w-full lg:w-[800px] lg:shrink-0">
            <div
              className="overflow-hidden rounded-[16px] border border-[#E2E0E6] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
              style={{ fontFamily: activeFontStack }}
            >
              {/* Browser Top Bar */}
              <div className="flex h-[38px] items-center gap-[14px] border-b border-[#EDEDED] bg-[#FAFAFB] px-[14px]">
                <div className="flex items-center gap-[6px]">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#D8D8DE]" />
                  <span className="h-[8px] w-[8px] rounded-full bg-[#D8D8DE]" />
                  <span className="h-[8px] w-[8px] rounded-full bg-[#D8D8DE]" />
                </div>
                <div className="flex h-[24px] min-w-[200px] items-center rounded-[6px] bg-white px-[12px] text-[11px] font-medium text-[#5F5F69] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                  creators.app/{handleSlug}
                </div>
              </div>

              {/* Site Mini Header */}
              <div className="flex items-center justify-between border-b border-[#F2F2F5] px-[20px] py-[10px] text-[11px]">
                <div className="flex items-center gap-[16px] font-medium text-[#353241]">
                  <span className="font-semibold text-[#18171D]">Home</span>
                  <span className="text-[#757575]">Exclusive</span>
                </div>
                <div className="flex items-center gap-[10px]">
                  <span className="font-medium text-[#353241]">Log In</span>
                  <span
                    className="rounded-[6px] px-[10px] py-[4px] font-semibold text-white"
                    style={{ backgroundColor: activeHex }}
                  >
                    Join
                  </span>
                  <Share2 className="h-[13px] w-[13px] text-[#757575]" />
                </div>
              </div>

              {/* Internal Creator Home Preview */}
              <div className="grid grid-cols-1 gap-[18px] p-[20px] md:grid-cols-[211px_1fr_196px]">
                {/* Left Column: Profile Hero + Highlights */}
                <div className="flex flex-col items-center text-center">
                  <div className="relative w-full">
                    <img
                      src={websiteHeroCover}
                      alt="Creator studio cover"
                      className="h-[220px] w-full rounded-[13.18px] object-cover"
                    />
                    <div
                      className="mx-auto -mt-[30px] h-[59px] w-[59px] overflow-hidden rounded-full bg-white p-[2px]"
                      style={{ border: `1.65px solid ${activeHex}` }}
                    >
                      <img
                        src={avatarSrc}
                        alt={displayName}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="mt-[8px] flex items-center justify-center gap-[4px]">
                    <span className="text-[13px] font-bold text-[#18171D]">{displayName}</span>
                    <span
                      className="inline-flex h-[12px] w-[12px] items-center justify-center rounded-full text-[8px] text-white"
                      style={{ backgroundColor: activeHex }}
                    >
                      <Check className="h-[8px] w-[8px]" strokeWidth={3} />
                    </span>
                  </div>

                  <p className="mt-[6px] text-[10px] leading-[14px] text-[#5F5F69]">
                    Yoga teacher &amp; slow living coach · Helping busy minds build a life that
                    feels good, one breath at a time{' '}
                    <span className="font-medium" style={{ color: activeHex }}>
                      see more
                    </span>
                  </p>

                  <div className="mt-[10px] flex w-full items-center gap-[6px]">
                    <span
                      className="flex h-[26px] flex-1 items-center justify-center rounded-[6px] text-[10px] font-semibold text-white"
                      style={{ backgroundColor: activeHex }}
                    >
                      Send Enquiry
                    </span>
                    <span className="flex h-[26px] items-center gap-1 rounded-[6px] border border-[#E2E0E6] bg-white px-[10px] text-[10px] font-medium text-[#353241]">
                      Connect <ChevronDown className="h-[10px] w-[10px]" />
                    </span>
                  </div>

                  {/* Highlights */}
                  <div className="mt-[16px] w-full text-left">
                    <div className="text-[10.5px] font-semibold text-[#18171D]">Highlights</div>
                    <div className="mt-[8px] grid grid-cols-5 gap-[6px]">
                      {['Yoga', 'Retreat', 'Studio', 'Q&A', 'Travel'].map((label) => (
                        <div key={label} className="flex flex-col items-center gap-[3px]">
                          <div className="checkerboard-sm h-[32px] w-[32px] rounded-[8px] border border-[#E6E6EA]" />
                          <span className="text-[8.5px] text-[#5F5F69]">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Middle Column: Recent Feed */}
                <div className="flex flex-col gap-[12px]">
                  <div className="flex items-center gap-[6px]">
                    {(['All', 'Members Only', 'Public'] as const).map((pill) => {
                      const active = feedFilter === pill
                      return (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => setFeedFilter(pill)}
                          className={`rounded-full px-[10px] py-[4px] text-[10px] font-medium transition-colors ${
                            active
                              ? 'bg-[#18171D] text-white'
                              : 'border border-[#E2E0E6] bg-white text-[#5F5F69]'
                          }`}
                        >
                          {pill}
                        </button>
                      )
                    })}
                  </div>

                  <div className="text-[11px] font-semibold text-[#18171D]">Recent</div>

                  {feedFilter !== 'Members Only' ? (
                    <div className="flex flex-col gap-[6px]">
                      <div className="flex items-center gap-[4px] text-[9px] text-[#757575]">
                        <MapPin className="h-[9px] w-[9px]" />
                        <span>Pinned · 1h ago</span>
                      </div>

                      {/* 4-tile media placeholder grid */}
                      <div className="grid h-[142px] grid-cols-3 gap-[4px]">
                        <div className="col-span-2 flex items-center justify-center rounded-[6px] bg-[#D0D0D2]">
                          <ImageIcon className="h-[14px] w-[14px] text-[#757575]" />
                        </div>
                        <div className="grid grid-cols-2 grid-rows-2 gap-[4px]">
                          <div className="flex items-center justify-center rounded-[4px] bg-[#D0D0D2]">
                            <ImageIcon className="h-[10px] w-[10px] text-[#757575]" />
                          </div>
                          <div className="flex items-center justify-center rounded-[4px] bg-[#D0D0D2]">
                            <ImageIcon className="h-[10px] w-[10px] text-[#757575]" />
                          </div>
                          <div className="flex items-center justify-center rounded-[4px] bg-[#D0D0D2]">
                            <ImageIcon className="h-[10px] w-[10px] text-[#757575]" />
                          </div>
                          <div className="flex items-center justify-center rounded-[4px] bg-[#3E3E44] text-[10px] font-semibold text-white">
                            +3
                          </div>
                        </div>
                      </div>
                      <p className="text-[10px] font-medium text-[#18171D]">
                        Sunday market haul + what&apos;s in my studio bag this week
                      </p>
                    </div>
                  ) : null}

                  <div className="border-t border-[#F0EFF3] pt-[8px]">
                    <div className="text-[9px] text-[#8A8A96]">2h ago</div>
                    <p className="mt-[3px] text-[10px] leading-[14px] text-[#353241]">
                      Three things I wish someone told me before my first year of teaching yoga:
                      your body will not look like your students&apos; bodies, rest is a practice
                      not a reward, and the...{' '}
                      <span className="font-semibold text-[#18171D]">see more</span>
                    </p>
                  </div>

                  {feedFilter !== 'Public' ? (
                    <div className="border-t border-[#F0EFF3] pt-[8px]">
                      <div className="text-[9px] text-[#8A8A96]">5h ago</div>
                      <div className="mt-[6px] grid h-[126px] grid-cols-3 gap-[4px]">
                        <div className="col-span-2 flex items-center justify-center rounded-[6px] bg-[#D0D0D2]">
                          <ImageIcon className="h-[14px] w-[14px] text-[#757575]" />
                        </div>
                        <div className="grid grid-rows-2 gap-[4px]">
                          <div className="flex items-center justify-center rounded-[4px] bg-[#D0D0D2]">
                            <ImageIcon className="h-[10px] w-[10px] text-[#757575]" />
                          </div>
                          <div className="flex items-center justify-center rounded-[4px] bg-[#D0D0D2]">
                            <ImageIcon className="h-[10px] w-[10px] text-[#757575]" />
                          </div>
                        </div>
                      </div>
                      <p className="mt-[6px] text-[10px] font-medium text-[#18171D]">
                        Studio shoot
                      </p>
                    </div>
                  ) : null}
                </div>

                {/* Right Column: Live Event + Subscriptions */}
                <div className="flex flex-col gap-[12px]">
                  <div
                    className="flex flex-col justify-between rounded-[12px] p-[14px] text-white"
                    style={{
                      minHeight: 158,
                      background: `linear-gradient(155deg, ${activeHex} 0%, #141226 88%)`,
                    }}
                  >
                    <div className="flex items-center gap-[5px] self-start rounded-full bg-white/15 px-[8px] py-[2px] text-[8.5px] font-semibold tracking-wide uppercase">
                      <Bell className="h-[9px] w-[9px]" />
                      <span>UPCOMING EVENT</span>
                    </div>

                    <div className="mt-[18px]">
                      <div className="text-[12px] leading-[15px] font-bold">
                        Live Q&amp;A: Building a Slow Morning Routine
                      </div>
                      <div className="mt-[4px] text-[9px] text-white/75">Sun, Apr 26 · 7:00 PM</div>
                      <button
                        type="button"
                        onClick={() => setReminderSet((prev) => !prev)}
                        className="mt-[10px] inline-flex items-center justify-center rounded-[6px] bg-white px-[10px] py-[4px] text-[9.5px] font-semibold text-[#18171D]"
                      >
                        {reminderSet ? 'Reminder Set ✓' : 'Set Reminder'}
                      </button>
                    </div>
                  </div>

                  {/* Subscriptions */}
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-semibold text-[#18171D]">Subscriptions</span>
                    <span className="text-[9.5px] text-[#757575]">View all ›</span>
                  </div>

                  {[
                    { title: 'Community', price: '₹199', desc: 'Community posts & Lives' },
                    { title: 'Inner Circle', price: '₹599', desc: 'Everything + 1:1 access' },
                  ].map((tier) => (
                    <div
                      key={tier.title}
                      className="rounded-[10px] border border-[#E6E5EB] bg-white p-[10px]"
                    >
                      <div className="text-[10px] font-semibold text-[#353241]">{tier.title}</div>
                      <div className="mt-[2px] flex items-baseline gap-[3px]">
                        <span className="text-[14px] font-bold text-[#18171D]">{tier.price}</span>
                        <span className="text-[9.5px] text-[#757575]">/mo</span>
                      </div>
                      <div className="mt-[2px] text-[9px] text-[#757575]">{tier.desc}</div>
                      <div
                        className="mt-[8px] flex h-[24px] w-full items-center justify-center rounded-[6px] text-[10px] font-semibold text-white"
                        style={{ backgroundColor: activeHex }}
                      >
                        Subscribe
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom CTAs */}
            <div className="mt-[22px] flex flex-wrap items-center gap-[14px]">
              <button
                type="button"
                onClick={() => finishOnboarding(true)}
                className="flex h-[56px] w-full items-center justify-center rounded-[12px] bg-[#592EFF] px-[24px] text-[15px] font-semibold text-white transition-colors hover:bg-[#4922E0] sm:h-[64px] sm:w-[278px]"
              >
                Complete Building the Website
              </button>
              <button
                type="button"
                onClick={() => finishOnboarding(false)}
                className="flex h-[56px] w-full items-center justify-center rounded-[12px] border border-[#E2E0E6] bg-[#FAFAF8] px-[24px] text-[15px] font-semibold text-[#18171D] transition-colors hover:bg-[#F1F0EC] sm:h-[64px] sm:w-[217px]"
              >
                Skip to Dashboard
              </button>
            </div>
          </div>

          {/* Right: Customize Panel (512px desktop) */}
          <div className="flex w-full flex-col gap-[16px] lg:w-[512px]">
            {/* Make it yours card */}
            <div className="rounded-[16px] border border-[#E2E0E6] bg-white p-[24px] shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
              <h2 className="text-[18px] font-semibold text-[#18171D]">Make it yours</h2>
              <p className="mt-[4px] text-[13.5px] text-[#5F5F69]">
                Pick a look for your site. You can change this anytime.
              </p>

              {/* Color Swatches */}
              <div className="mt-[20px]">
                <div className="text-[13px] font-medium text-[#5F5F69]">Color</div>
                <div className="mt-[12px] flex flex-wrap items-center gap-[20px]">
                  {COLOR_OPTIONS.map((key) => {
                    const item = WEBSITE_COLOR_HEX[key]
                    const isSelected = selectedColor === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedColor(key)}
                        className="flex flex-col items-center gap-[6px]"
                      >
                        <span
                          className={`flex h-[42px] w-[42px] items-center justify-center rounded-full transition-all ${
                            isSelected ? 'ring-2 ring-[#353241] ring-offset-2' : ''
                          }`}
                        >
                          <span
                            className="h-[36px] w-[36px] rounded-full"
                            style={{ backgroundColor: item.hex }}
                          />
                        </span>
                        <span
                          className={`text-[12px] ${
                            isSelected ? 'font-semibold text-[#18171D]' : 'text-[#757575]'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Font List */}
              <div className="mt-[22px]">
                <div className="text-[13px] font-medium text-[#5F5F69]">Font</div>
                <div className="mt-[10px] flex flex-col gap-[8px]">
                  {FONT_OPTIONS.map((font) => {
                    const isSelected = selectedFont === font
                    return (
                      <button
                        key={font}
                        type="button"
                        onClick={() => setSelectedFont(font)}
                        style={{ fontFamily: WEBSITE_FONT_STACK[font] }}
                        className={`flex h-[46px] w-full items-center gap-[10px] rounded-[10px] px-[14px] text-left transition-colors ${
                          isSelected
                            ? 'border-[1.5px] border-[#18171D] bg-white font-medium text-[#18171D]'
                            : 'border border-transparent bg-[#F2F1EE] text-[#353241] hover:bg-[#EAE8E4]'
                        }`}
                      >
                        <span className="text-[15px] font-semibold">Aa</span>
                        <span className="text-[14px]">{font}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Features Card */}
            <div className="flex flex-col gap-[16px] rounded-[16px] border border-[#E2E0E6] bg-white p-[24px] shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-[12px] text-[14px] text-[#5F5F69]">
                <ImageIcon className="h-[18px] w-[18px] shrink-0 text-[#5F5F69]" />
                <span>Post exclusive content for your subscribers</span>
              </div>
              <div className="flex items-center gap-[12px] text-[14px] text-[#5F5F69]">
                <CreditCard className="h-[18px] w-[18px] shrink-0 text-[#5F5F69]" />
                <span>Sell memberships &amp; one-off unlocks</span>
              </div>
              <div className="flex items-center gap-[12px] text-[14px] text-[#5F5F69]">
                <Link2 className="h-[18px] w-[18px] shrink-0 text-[#5F5F69]" />
                <span>Replace every other bio link with this one</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
