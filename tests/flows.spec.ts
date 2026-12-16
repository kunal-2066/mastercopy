import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const AUDIT_DIR = path.resolve('test-results/visual-audit')

test.beforeAll(() => {
  fs.mkdirSync(AUDIT_DIR, { recursive: true })
})

test.describe('Figma Assignment Complete Login & Bookings Flows', () => {
  test('1. Existing creator login, forgot password recovery & error states + visual captures', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    const pageErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => pageErrors.push(err.message))

    await page.setViewportSize({ width: 1440, height: 960 })

    // Landing Page (01)
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /Lo-Fi Dummy Headline/i })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '01-landing.png') })

    // Navigate to Auth (3a Default)
    await page.getByRole('button', { name: 'Sign In' }).click()
    await expect(page.getByRole('heading', { name: 'Welcome to Creators.app' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue with Email' })).toBeDisabled()
    await page.screenshot({ path: path.join(AUDIT_DIR, '02-3a-email-default.png') })

    // 3a Invalid email error
    await page.getByLabel('Email').fill('aanya.kapoor')
    await page.getByRole('button', { name: 'Continue with Email' }).click()
    await expect(page.getByRole('alert')).toContainText('Please enter a valid email address.')
    await page.screenshot({ path: path.join(AUDIT_DIR, '03-3a-email-error.png') })

    // 3a Valid existing email -> 3b
    await page.getByLabel('Email').fill('aanya@example.com')
    await page.screenshot({ path: path.join(AUDIT_DIR, '04-3a-email-filled.png') })
    await page.getByRole('button', { name: 'Continue with Email' }).click()

    await expect(page.getByRole('heading', { name: 'Enter your password' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '05-3b-password-default.png') })

    // 3b Forgot Password branch (3b-recovery-1 -> 3b-recovery-2 -> Back to Log In)
    await page.getByRole('button', { name: 'Forgot password?' }).click()
    await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '06-3b-recovery-1.png') })

    await page.getByRole('button', { name: 'Send Reset Link' }).click()
    await expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '07-3b-recovery-2.png') })

    await page.getByRole('button', { name: 'Back to Log In' }).click()
    await expect(page.getByRole('heading', { name: 'Enter your password' })).toBeVisible()

    // Also verify Resend link cycle (3b-recovery-2 -> 3b-recovery-1)
    await page.getByRole('button', { name: 'Forgot password?' }).click()
    await page.getByRole('button', { name: 'Send Reset Link' }).click()
    await page.getByRole('button', { name: "Didn't get it? Resend link" }).click()
    await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible()
    await page.getByRole('button', { name: 'Back to password login' }).click()

    // 3b Wrong password error -> Valid password login
    await page.getByPlaceholder('Enter your password').fill('wrongpass')
    await page.getByRole('button', { name: 'Log In' }).click()
    await expect(page.getByRole('alert')).toContainText('Incorrect password. Try again or reset it.')
    await page.screenshot({ path: path.join(AUDIT_DIR, '08-3b-password-error.png') })

    await page.getByPlaceholder('Enter your password').fill('Creator@123')
    await page.getByRole('button', { name: 'Log In' }).click()
    await expect(page).toHaveURL(/\/bookings/)

    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('2. New creator signup (Email + Phone OTP), Profile Completion, Crop & Website Customizer', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.setViewportSize({ width: 1440, height: 960 })

    // Phone toggle + OTP flow (3a Phone -> 3e)
    await page.goto('/auth')
    await page.getByRole('button', { name: 'Use Mobile Number' }).click()
    await expect(page.getByLabel('Mobile number')).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '09-3a-phone-default.png') })

    await page.getByLabel('Mobile number').fill('+91 98765 43210')
    await page.getByRole('button', { name: 'Send Code' }).click()
    await expect(page.getByRole('heading', { name: 'Enter verification code' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '10-3e-otp-default.png') })

    // 3e Invalid OTP ("000000")
    const otpInputs = page.locator('input[aria-label^="Verification digit"]')
    for (let i = 0; i < 6; i++) {
      await otpInputs.nth(i).fill('0')
    }
    await page.getByRole('button', { name: 'Verify' }).click()
    await expect(page.getByRole('alert')).toContainText("That code didn't match. Try again.")
    await page.screenshot({ path: path.join(AUDIT_DIR, '11-3e-otp-error.png') })

    // New email account flow (3a -> 3c -> 3f -> Crop -> 3g -> C0 alt)
    await page.goto('/auth')
    await page.getByLabel('Email').fill('new.creator@example.com')
    await page.getByRole('button', { name: 'Continue with Email' }).click()
    await expect(page.getByRole('heading', { name: 'Create a password' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '12-3c-create-password.png') })

    // Weak password error
    await page.getByPlaceholder('Create a password').fill('weak123')
    await page.getByPlaceholder('Create a password').blur()
    await expect(page.getByRole('alert')).toContainText('Password must be 8+ characters')
    await page.screenshot({ path: path.join(AUDIT_DIR, '13-3c-weak-password-error.png') })

    // Strong password
    await page.getByPlaceholder('Create a password').fill('Creator@2026!')
    await page.getByRole('button', { name: 'Create Account' }).click()
    await expect(page).toHaveURL(/\/onboarding\/profile/)
    await page.screenshot({ path: path.join(AUDIT_DIR, '14-3f-profile-default.png') })

    // Username taken error + missing photo validation
    await page.getByLabel('First Name').fill('Aanya')
    await page.getByLabel('Last Name').fill('Kapoor')
    await page.getByLabel('Username').fill('aanya')
    await expect(page.getByRole('alert')).toContainText('This username is already taken.')
    await page.screenshot({ path: path.join(AUDIT_DIR, '15-3f-username-taken.png') })

    // Pick suggested username, trigger missing photo error
    await page.getByRole('button', { name: 'aanya.kapoor' }).click()
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByRole('alert')).toContainText('A profile photo is required')
    await page.screenshot({ path: path.join(AUDIT_DIR, '16-3f-missing-photo.png') })

    // Trigger file-too-large error (>5MB PNG) and upload-failed screen ("fail.png")
    await page.locator('input[type="file"]').setInputFiles({
      name: 'oversized.png',
      mimeType: 'image/png',
      buffer: Buffer.alloc(5 * 1024 * 1024 + 1024),
    })
    await expect(page.getByRole('alert')).toContainText('This file is too large')
    await page.screenshot({ path: path.join(AUDIT_DIR, '16b-3f-file-too-large.png') })

    await page.locator('input[type="file"]').setInputFiles({
      name: 'fail.png',
      mimeType: 'image/png',
      buffer: Buffer.from('fake'),
    })
    await expect(page.getByRole('heading', { name: 'Upload failed' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '16c-3f-upload-failed.png') })
    await page.getByRole('button', { name: 'Cancel' }).click()

    // Upload real PNG file from assets -> Crop Photo -> Save Photo (PRO-002)
    await page
      .locator('input[type="file"]')
      .setInputFiles(path.resolve('src/assets/images/profile-crop-source.png'))
    await expect(page.getByRole('heading', { name: 'Crop your photo' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '17-3f-crop-photo.png') })

    await page.getByRole('button', { name: 'Save Photo' }).click()
    await expect(page.getByRole('button', { name: 'Replace Photo' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '18-3f-pro-002-saved.png') })

    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page).toHaveURL(/\/onboarding\/website/)

    // 3g Website Preview & Customize (1440x1168)
    await page.setViewportSize({ width: 1440, height: 1168 })
    await expect(page.getByRole('heading', { name: "Here's your website" })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '19-3g-website-customize.png') })

    await page.getByRole('button', { name: 'Orange' }).click()
    await page.getByRole('button', { name: /Figtree/i }).click()
    await page.getByRole('button', { name: 'Complete Building the Website' }).click()

    // Should enter Bookings Intro C0 (alt) for new user
    await page.setViewportSize({ width: 1440, height: 1024 })
    await expect(page).toHaveURL(/\/bookings\/intro/)
    await expect(
      page.getByRole('heading', { name: /Get paid for your time, and let brands come to you/i }),
    ).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '20-C0-bookings-intro.png') })

    expect(consoleErrors).toEqual([])
  })

  test('3. Bookings & Availability complete interactive flows (C5, C25-C27, C40-C42, C1, C23, C36, C32, C48-C51b)', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.setViewportSize({ width: 1440, height: 1024 })

    // C5 Availability
    await page.goto('/bookings/availability')
    await expect(page.getByRole('heading', { name: 'Availability' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '21-C5-availability.png') })

    // C25 Inline Add Hours
    await page.getByRole('button', { name: 'Add hours to Monday' }).click()
    await expect(page.getByText('Times already in your hours are greyed out.')).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '22-C25-add-hours.png') })
    await page.getByRole('button', { name: 'Confirm time slot' }).click()
    await expect(page.getByText('7:00 – 9:00 PM')).toBeVisible()

    // C26 Copy Hours Popover
    const copyButtons = page.getByRole('button', { name: 'Copy', exact: true })
    await copyButtons.first().click()
    await expect(page.getByText("Copy Monday's hours to")).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '23-C26-copy-popover.png') })
    await page.getByRole('button', { name: /Copy to \d+ days/i }).click()

    // C26b Copy again (Same hours disabled)
    await copyButtons.nth(1).click()
    await expect(page.getByText(/already have these hours/i)).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '24-C26b-copy-same-hours.png') })
    await page.getByRole('button', { name: 'Cancel' }).click()

    // C27 Add Unavailable Days Modal
    await page.getByRole('button', { name: 'Add unavailable days' }).click()
    await expect(page.getByRole('dialog', { name: 'Add unavailable days' })).toBeVisible()
    await expect(page.getByText(/2 booked calls fall on these days/i)).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '25-C27-unavailable-modal.png') })
    await page
      .getByRole('dialog', { name: 'Add unavailable days' })
      .getByRole('button', { name: 'Add unavailable days' })
      .click()

    // C42 Switch to Pricing while dirty -> Unsaved Modal -> Stay
    await page.getByRole('button', { name: 'Pricing', exact: true }).click()
    await expect(page.getByRole('dialog', { name: 'Save changes to availability?' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '26-C42-unsaved-tab-modal.png') })
    await page.getByRole('button', { name: 'Stay on Availability' }).click()

    // C40 / C40b Save availability + Toast
    await page.getByRole('button', { name: 'Save availability' }).click()
    await expect(page.getByRole('status')).toContainText('Availability saved')
    await page.screenshot({ path: path.join(AUDIT_DIR, '27-C40b-saved-toast.png') })

    // C41 Unsaved changes when leaving Availability via <- Bookings
    await page.getByRole('button', { name: 'Reset to recommended' }).click()
    await page.locator('#rule-break').selectOption('30')
    await page.getByRole('button', { name: 'Bookings', exact: true }).first().click()
    await expect(page.getByRole('dialog', { name: 'Save changes to availability?' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '27b-C41-unsaved-leave-modal.png') })
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect(page).toHaveURL(/\/bookings/)

    // C1 Calls Landing
    await page.goto('/bookings?view=calls')
    await expect(page.getByText('Priya Sharma')).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '28-C1-calls-landing.png') })

    // C23 View Details Side Panel
    await page.getByRole('button', { name: /View details/i }).first().click()
    await expect(
      page.getByRole('dialog', { name: 'Request details for Priya Sharma' }),
    ).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '29-C23-side-panel.png') })

    // C36 Decline Modal
    await page
      .getByRole('dialog', { name: 'Request details for Priya Sharma' })
      .getByRole('button', { name: 'Decline' })
      .click()
    await expect(page.getByRole('dialog', { name: "Decline Priya's request?" })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '30-C36-decline-modal.png') })

    await page.getByRole('button', { name: 'Decline request' }).click()
    await expect(page.getByRole('status')).toContainText('Request declined · Priya is refunded ₹1,500')
    await page.screenshot({ path: path.join(AUDIT_DIR, '31-C32-after-decline.png') })

    // C48 Join Window Open (10 min before)
    await page.goto('/bookings?view=calls&state=join-window')
    await expect(page.getByText('Starts in 8 min')).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '32-C48-join-window.png') })

    // C50 Call Started (Live)
    await page.goto('/bookings?view=calls&state=live')
    await expect(page.getByText('Live now')).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '33-C50-live-now.png') })

    // C51 & C51b Global Any-Page Call Notifications on /home
    await page.goto('/home?notify=upcoming')
    await expect(page.getByText('STARTS IN 10 MIN')).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '34-C51-home-upcoming-toast.png') })

    await page.goto('/home?notify=live')
    await expect(page.getByText('LIVE NOW')).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '35-C51b-home-live-toast.png') })

    // Open live call lobby from C51b Join now -> Leave call
    await page.getByRole('button', { name: 'Join now' }).click()
    await expect(page.getByText('Connected with Kabir Singh')).toBeVisible()
    await page.getByRole('button', { name: 'Leave call' }).click()

    // C49 Universal Cancel all upcoming calls
    await page.goto('/bookings?view=c49')
    await expect(page.getByRole('button', { name: 'Cancel all upcoming calls' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '35b-C49-cancel-all.png') })

    // Public booking page (/book/aanya)
    await page.goto('/book/aanya')
    await expect(page.getByRole('heading', { name: /Book a 1:1 call/i })).toBeVisible()
    await page.getByPlaceholder('Your name').fill('Neha Kapoor')
    await page.getByRole('button', { name: /Request Video call/i }).click()
    await expect(page.getByText('Request submitted!')).toBeVisible()

    // Responsive Mobile (390x844) & Tablet (768x1024) checks
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/auth')
    await expect(page.getByRole('heading', { name: 'Welcome to Creators.app' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '36-mobile-auth.png') })

    await page.goto('/bookings?view=calls')
    await expect(page.getByText('Priya Sharma')).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '37-mobile-bookings.png') })

    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/bookings/availability')
    await expect(page.getByRole('heading', { name: 'Availability' })).toBeVisible()
    await page.screenshot({ path: path.join(AUDIT_DIR, '38-tablet-availability.png') })

    expect(consoleErrors).toEqual([])
  })
})
