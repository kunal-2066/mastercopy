import avatarSaved from '../assets/images/profile-avatar-saved.png'

const ACCOUNTS_STORAGE_KEY = 'creators_app_demo_accounts_v1'

interface StoredAccount {
  email: string
  password: string
  firstName: string
  lastName: string
  username: string
  avatarUrl: string | null
  hasSetupBookings: boolean
}

const DEFAULT_ACCOUNTS: StoredAccount[] = [
  {
    email: 'aanya@example.com',
    password: 'Creator@123',
    firstName: 'Aanya',
    lastName: 'Kapoor',
    username: 'aanya',
    avatarUrl: avatarSaved,
    hasSetupBookings: true,
  },
]

const TAKEN_USERNAMES = new Set(['aanya', 'creators', 'admin', 'support', 'maya'])

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY)
    if (!raw) return DEFAULT_ACCOUNTS
    const parsed = JSON.parse(raw) as StoredAccount[]
    return parsed.length > 0 ? parsed : DEFAULT_ACCOUNTS
  } catch {
    return DEFAULT_ACCOUNTS
  }
}

function saveAccounts(accounts: StoredAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts))
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
}

export function isValidIndianOrIntlPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 10
}

export function isStrongPassword(password: string): boolean {
  const hasMinLen = password.length >= 8
  const hasLetter = /[A-Za-z]/.test(password)
  const hasNumber = /\d/.test(password)
  const hasSymbol = /[^A-Za-z0-9]/.test(password)
  return hasMinLen && hasLetter && hasNumber && hasSymbol
}

export function checkAccountExists(email: string): StoredAccount | undefined {
  const normalized = email.trim().toLowerCase()
  return readAccounts().find((acc) => acc.email.toLowerCase() === normalized)
}

export function authenticateExistingAccount(
  email: string,
  password: string,
): { ok: true; account: StoredAccount } | { ok: false; error: string } {
  const account = checkAccountExists(email)
  if (!account) {
    return { ok: false, error: 'Incorrect password. Try again or reset it.' }
  }
  if (password !== account.password) {
    return { ok: false, error: 'Incorrect password. Try again or reset it.' }
  }
  return { ok: true, account }
}

export function registerNewAccount(email: string, password: string): StoredAccount {
  const accounts = readAccounts()
  const normalized = email.trim().toLowerCase()
  const next: StoredAccount = {
    email: normalized,
    password,
    firstName: '',
    lastName: '',
    username: '',
    avatarUrl: null,
    hasSetupBookings: false,
  }
  const filtered = accounts.filter((a) => a.email.toLowerCase() !== normalized)
  saveAccounts([...filtered, next])
  return next
}

export function updateStoredAccountProfile(
  email: string,
  patch: Partial<StoredAccount>,
): void {
  if (!email) return
  const accounts = readAccounts()
  const idx = accounts.findIndex(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase(),
  )
  if (idx === -1) return
  accounts[idx] = { ...accounts[idx], ...patch }
  saveAccounts(accounts)
}

export function verifyOtpCode(code: string): boolean {
  const trimmed = code.trim()
  if (trimmed.length !== 6) return false
  // Demo simulation: "000000" or "999999" intentionally fail to demonstrate error state (3e Error).
  // Any other 6-digit code such as "482916" or "123456" passes in this frontend-only flow.
  if (trimmed === '000000' || trimmed === '999999') return false
  return /^\d{6}$/.test(trimmed)
}

export function isUsernameTaken(username: string): boolean {
  const clean = username.trim().toLowerCase()
  return TAKEN_USERNAMES.has(clean)
}

export function getUsernameSuggestions(
  firstName: string,
  lastName: string,
  desired: string,
): string[] {
  const f = (firstName || desired || 'creator').trim().toLowerCase().replace(/[^a-z0-9]/g, '')
  const l = (lastName || 'k').trim().toLowerCase().replace(/[^a-z0-9]/g, '')
  const lInitial = l.slice(0, 1) || 'k'
  if (f === 'aanya' && l.startsWith('kapoor')) {
    return ['aanya.kapoor', 'aanya_k', 'itsaanya']
  }
  return [`${f}.${l}`, `${f}_${lInitial}`, `its${f}`]
}
