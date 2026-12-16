import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { AuthStartPage } from './pages/auth/AuthStartPage'
import { CreatePasswordPage } from './pages/auth/CreatePasswordPage'
import { LandingPage } from './pages/auth/LandingPage'
import { OtpVerifyPage } from './pages/auth/OtpVerifyPage'
import { PasswordLoginPage } from './pages/auth/PasswordLoginPage'
import { ProfileCompletionPage } from './pages/auth/ProfileCompletionPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { WebsitePreviewPage } from './pages/auth/WebsitePreviewPage'
import { AvailabilityPage } from './pages/bookings/AvailabilityPage'
import { BookingsIntroPage } from './pages/bookings/BookingsIntroPage'
import { BookingsPage } from './pages/bookings/BookingsPage'
import {
  DashboardSectionPage,
  HomeSkeletonPage,
  PublicBookingPage,
} from './pages/bookings/BookingsSecondaryPages'

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthStartPage />} />
          <Route path="/auth/password" element={<PasswordLoginPage />} />
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth/create-password" element={<CreatePasswordPage />} />
          <Route path="/auth/otp" element={<OtpVerifyPage />} />
          <Route path="/onboarding/profile" element={<ProfileCompletionPage />} />
          <Route path="/onboarding/website" element={<WebsitePreviewPage />} />

          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/bookings/intro" element={<BookingsIntroPage />} />
          <Route path="/bookings/availability" element={<AvailabilityPage />} />

          <Route path="/home" element={<HomeSkeletonPage />} />
          <Route
            path="/messages"
            element={
              <DashboardSectionPage
                title="Messages"
                description="Direct messages with fans and brand contacts."
              />
            }
          />
          <Route
            path="/analytics"
            element={
              <DashboardSectionPage
                title="Analytics"
                description="Audience growth, page traffic, and booking conversions."
              />
            }
          />
          <Route
            path="/brands"
            element={
              <DashboardSectionPage
                title="Brands & Work"
                description="Active sponsorships, AI-qualified brand inquiries, and deliverables."
              />
            }
          />
          <Route
            path="/dm-automation"
            element={
              <DashboardSectionPage
                title="DM Automation"
                description="Automated Instagram & YouTube comment-to-DM workflows."
              />
            }
          />
          <Route
            path="/scheduling"
            element={
              <DashboardSectionPage
                title="Scheduling Posts"
                description="Plan and schedule upcoming creator posts and member drops."
              />
            }
          />
          <Route
            path="/wallet"
            element={
              <DashboardSectionPage
                title="Wallet & Earnings"
                description="Track payouts, pending escrow holds from 1:1 calls, and withdrawals."
              />
            }
          />
          <Route
            path="/learn"
            element={
              <DashboardSectionPage
                title="Learn & Earn"
                description="Creator monetization playbooks and referral rewards."
              />
            }
          />
          <Route path="/book/:username" element={<PublicBookingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App
