import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSupabaseClient, isSupabaseConfigured } from './lib/supabase'
import './App.css'

type IconName =
  | 'home'
  | 'compass'
  | 'book'
  | 'users'
  | 'chat'
  | 'map'
  | 'inbox'
  | 'user'
  | 'settings'
  | 'search'
  | 'bell'
  | 'chevron'
  | 'arrow'
  | 'heart'
  | 'message'
  | 'more'
  | 'calendar'
  | 'pin'
  | 'clock'
  | 'plus'
  | 'spark'
  | 'filter'
  | 'close'
  | 'send'
  | 'check'
  | 'calculator'
  | 'file'
  | 'school'

const iconShapes: Record<IconName, ReactNode> = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16M8 7h8M8 11h7" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  chat: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>,
  inbox: <><path d="M4 4h16v16H4z" /><path d="M4 13h4l2 3h4l2-3h4" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
  message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
  filter: <><path d="M4 7h16M7 12h10M10 17h4" /><circle cx="8" cy="7" r="1.5" fill="currentColor" /><circle cx="15" cy="12" r="1.5" fill="currentColor" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  calculator: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01M16 18h.01" /></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
  school: <><path d="m2 9 10-5 10 5-10 5-10-5Z" /><path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6" /></>,
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconShapes[name]}
    </svg>
  )
}

function AuthDialog({
  mode,
  loading,
  error,
  message,
  onClose,
  onModeChange,
  onSubmit,
  onForgotPassword,
  onResendConfirmation,
}: {
  mode: 'sign-in' | 'sign-up'
  loading: boolean
  error: string
  message: string
  onClose: () => void
  onModeChange: (mode: 'sign-in' | 'sign-up') => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onForgotPassword: (email: string) => void
  onResendConfirmation: (email: string) => void
}) {
  const [email, setEmail] = useState('')
  const configured = isSupabaseConfigured()
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="dialog auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-dialog-title">
        <button className="dialog-close" aria-label="Close sign-in dialog" onClick={onClose}><Icon name="close" size={19} /></button>
        <span className="dialog-icon"><Icon name="users" size={21} /></span>
        <h2 id="auth-dialog-title">{mode === 'sign-up' ? 'Join your campus community' : 'Welcome back'}</h2>
        <p>{mode === 'sign-up' ? 'Create your student account using your BMSIT&M email.' : 'Sign in with your college student email.'}</p>
        {!configured && <div className="auth-config-warning">Supabase configuration is missing. Add your project URL and publishable key to <code>.env.local</code>, then restart the dev server.</div>}
        {error && <div className="auth-error" role="alert">{error}</div>}
        {message && <div className="auth-message" role="status">{message}</div>}
        <form className="auth-form" onSubmit={onSubmit}>
          {mode === 'sign-up' && <label>Full name<input name="fullName" autoComplete="name" placeholder="Your name" required /></label>}
          <label>College email<input name="email" type="email" autoComplete="email" placeholder="you@bmsit.in" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input name="password" type="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} minLength={8} placeholder="At least 8 characters" required /></label>
          <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'sign-up' ? 'Create student account' : 'Sign in'}</button>
        </form>
        {mode === 'sign-in' && <div className="auth-recovery-actions">
          <button type="button" disabled={loading} onClick={() => onForgotPassword(email)}>Forgot password?</button>
          <button type="button" disabled={loading} onClick={() => onResendConfirmation(email)}>Resend confirmation email</button>
        </div>}
        <button className="auth-mode-toggle" onClick={() => onModeChange(mode === 'sign-up' ? 'sign-in' : 'sign-up')}>
          {mode === 'sign-up' ? 'Already have an account? Sign in' : 'New to CampuSphere? Create an account'}
        </button>
      </section>
    </div>
  )
}

function PasswordResetDialog({
  loading,
  error,
  onClose,
  onSubmit,
}: {
  loading: boolean
  error: string
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <form className="dialog auth-dialog" role="dialog" aria-modal="true" aria-labelledby="password-reset-title" onSubmit={onSubmit}>
        <span className="dialog-icon"><Icon name="settings" size={21} /></span>
        <h2 id="password-reset-title">Set a new password</h2>
        <p>Choose a new password for your CampuSphere account.</p>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <div className="auth-form">
          <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" required /></label>
          <label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} placeholder="Enter the password again" required /></label>
          <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Updating…' : 'Update password'}</button>
        </div>
        <button type="button" className="auth-mode-toggle" disabled={loading} onClick={onClose}>Cancel</button>
      </form>
    </div>
  )
}

const navigation: { label: string; displayLabel: string; icon: IconName }[] = [
  { label: 'Home', displayLabel: 'Dashboard', icon: 'home' },
  { label: 'Resources', displayLabel: 'Resource sharing', icon: 'book' },
  { label: 'Guidance', displayLabel: 'Senior guidance', icon: 'users' },
  { label: 'Q&A Community', displayLabel: 'Student Q&A', icon: 'chat' },
  { label: 'Campus info', displayLabel: 'Campus information', icon: 'map' },
]

const guidancePosts = [
  { tips: 3, category: 'Internships', title: 'Your first internship: where to start', body: 'You don’t need a perfect resume to get started. Here’s what helped me find my first opportunity.', initials: 'AR', name: 'Ananya Rao', department: 'Computer Science · 3rd year', date: 'Nov 28, 2026', read: '5 min read' },
  { tips: 5, category: 'Programming', title: 'A practical roadmap to learning DSA', body: 'From arrays to graphs, a realistic study plan that fits around your semester.', initials: 'RK', name: 'Rohan Kumar', department: 'Computer Science · 4th year', date: 'Nov 26, 2026', read: '7 min read' },
  { tips: 2, category: 'Projects', title: 'How to choose a project you can finish', body: 'Start with a small problem you care about. Scope it down, build a prototype, then get feedback early.', initials: 'SP', name: 'Sneha Prasad', department: 'Information Science · 4th year', date: 'Nov 22, 2026', read: '4 min read' },
  { tips: 4, category: 'College life', title: 'Making the most of your first year', body: 'A few things I wish I knew earlier about clubs, asking for help, and finding your people.', initials: 'VM', name: 'Vivek M.', department: 'Electronics · 3rd year', date: 'Nov 19, 2026', read: '6 min read' },
  { tips: 6, category: 'Placements', title: 'What helped me feel ready for placements', body: 'A simple weekly routine for practice, projects, and interview prep without burning out.', initials: 'NS', name: 'Nisha S.', department: 'Computer Science · 4th year', date: 'Nov 14, 2026', read: '8 min read' },
]

const qaQuestions = [
  { answers: 3, title: 'What’s the best way to get started with DSA?', body: 'I’m in my second year and know the basics of C. Should I learn a new language before starting data structures? Would love some advice from seniors.', initials: 'AN', name: 'Aditya N.', date: 'Nov 30, 2026', category: 'Programming' },
  { answers: 2, title: 'Any recommendations for a third-semester mini project?', body: 'Our team is looking for a useful project that we can build with basic web development skills. What are some problems worth solving?', initials: 'SP', name: 'Sneha Patel', date: 'Nov 29, 2026', category: 'Projects' },
  { answers: 5, title: 'Where can I find the lab manual for electronics?', body: 'I checked the department portal but could not find the latest version. Is there a campus resource or senior who can point me to it?', initials: 'VK', name: 'Varun K.', date: 'Nov 28, 2026', category: 'Academics' },
  { answers: 1, title: 'How do I join a technical club this semester?', body: 'I’m interested in robotics and coding clubs. Do they accept new members mid-year, and where are announcements posted?', initials: 'RM', name: 'Riya M.', date: 'Nov 27, 2026', category: 'Campus life' },
]

type ResourceCard = {
  id: string | number
  title: string
  category: string
  owner: string
  year: string
  initials: string
  color: string
  tag: string
  detail: string
  kind: string
  symbol: string
  ownerId?: string
}

type ResourceRow = {
  id: string
  title: string
  category: string
  description: string
  exchange_type: string
  status: string
  location: string | null
  owner_id: string
  profiles: { display_name: string; branch: string | null; academic_year: number | null } | null
}

type StudentProfile = {
  id: string
  display_name: string
  branch: string | null
  academic_year: number | null
  section: string | null
  bio: string | null
  skills: string[]
}

function isProfileComplete(profile: StudentProfile | null) {
  return Boolean(
    profile?.display_name.trim()
    && profile.branch?.trim()
    && profile.academic_year
    && profile.section?.trim()
    && profile.bio?.trim()
    && profile.skills.length,
  )
}

function formatAcademicYear(year: number | null) {
  if (!year) return 'Student'
  const suffix = year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th'
  return `${year}${suffix} year`
}

function emailDeliveryError(error: { message: string; status?: number; code?: string }, action: string) {
  const details = `${error.code ?? ''} ${error.message}`.toLowerCase()
  if (error.status === 429 || /over_email_send_rate_limit|over_request_rate_limit|too many requests|rate limit/.test(details)) {
    return 'Supabase’s email limit was reached. Wait before trying again, or configure custom SMTP and review Authentication → Rate Limits.'
  }
  if ((error.status !== undefined && error.status >= 500) || /error sending/.test(details)) {
    return `Supabase could not send the ${action}. Check your SMTP settings and provider logs, then inspect Supabase Logs → Auth for details.`
  }
  return `Could not send the ${action}: ${error.message}`
}

function mapResourceRows(rows: ResourceRow[], currentUserId: string): ResourceCard[] {
  const colors = ['lavender', 'peach', 'mint']
  return rows.map((row, index) => {
    const owner = row.profiles?.display_name || 'Campus student'
    const initials = owner.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    return {
      id: row.id,
      title: row.title,
      category: row.category,
      owner,
      year: [formatAcademicYear(row.profiles?.academic_year ?? null), row.profiles?.branch].filter(Boolean).join(' · '),
      initials,
      color: colors[index % colors.length],
      tag: row.status === 'available' ? 'Available' : row.status,
      detail: row.location || row.description || 'Shared by a campus student',
      kind: row.exchange_type[0].toUpperCase() + row.exchange_type.slice(1),
      symbol: row.category.toLowerCase().includes('calculator') ? '▦' : row.category.toLowerCase().includes('drawing') ? '✎' : '▤',
      ownerId: row.owner_id === currentUserId ? currentUserId : undefined,
    }
  })
}

const initialResources: ResourceCard[] = [
  { id: 1, title: 'Casio fx-991EX Scientific Calculator', category: 'Scientific calculators', owner: 'Aarav Mehta', year: '3rd year · CSE', initials: 'AM', color: 'lavender', tag: 'Available', detail: 'Pick up near the library', symbol: '▦', kind: 'Lend' },
  { id: 2, title: 'Engineering Mathematics — B.S. Grewal', category: 'Engineering textbooks', owner: 'Priya Nair', year: '2nd year · ECE', initials: 'PN', color: 'peach', tag: 'Available', detail: 'Good condition · 1 week', symbol: '▤', kind: 'Donate' },
  { id: 3, title: 'Data Structures & Algorithms Notes', category: 'Notes and study materials', owner: 'Rohan Shetty', year: '4th year · CSE', initials: 'RS', color: 'mint', tag: 'Available', detail: 'Complete handwritten notes', symbol: '▤', kind: 'Lend' },
  { id: 4, title: 'Engineering Drawing Kit', category: 'Drawing instruments', owner: 'Meera Rao', year: '2nd year · ME', initials: 'MR', color: 'peach', tag: 'Available', detail: 'Available until next month', symbol: '✎', kind: 'Lend' },
  { id: 5, title: 'Arduino Uno + Sensor Kit', category: 'Project equipment', owner: 'Kiran Das', year: '3rd year · ECE', initials: 'KD', color: 'lavender', tag: 'Available', detail: 'Great for mini projects', symbol: '⌘', kind: 'Lend' },
  { id: 6, title: 'Computer Networks Textbook', category: 'Engineering textbooks', owner: 'Sana Iqbal', year: '4th year · ISE', initials: 'SI', color: 'mint', tag: 'Available', detail: 'Free for someone who needs it', symbol: '▤', kind: 'Donate' },
]

const initialPosts = [
  { id: 1, initials: 'SK', name: 'Sanjana K.', color: 'rose', department: 'Computer Science · 3rd year', time: '2 hours ago', title: 'What’s the best way to prepare for the DBMS internals?', body: 'Our internals are coming up next week. Would love to hear what worked for you — especially for normalization and transactions!', tags: ['Academics', 'DBMS'], likes: 24, replies: 8, liked: false },
  { id: 2, initials: 'AM', name: 'Aditya M.', color: 'lavender', department: 'Electronics · 4th year', time: 'Yesterday', title: 'The robotics club is hosting a beginner-friendly workshop 🤖', body: 'No experience needed! We’ll build a line-following bot from scratch. Components and snacks are on us. Hope to see you there.', tags: ['Clubs', 'Workshop'], likes: 18, replies: 5, liked: false },
]

const events = [
  { day: '12', month: 'DEC', title: 'Design thinking workshop', detail: 'Innovation Lab · 2:00 PM', color: 'event-purple' },
  { day: '15', month: 'DEC', title: 'Campus hackathon 2026', detail: 'Main Auditorium · 9:00 AM', color: 'event-orange' },
  { day: '18', month: 'DEC', title: 'Internship prep session', detail: 'Seminar Hall B · 4:30 PM', color: 'event-blue' },
]

const pageHeadings: Record<string, string> = {
  Home: 'Your campus, connected.',
  Explore: 'Explore your community.',
  Resources: 'Find what you need.',
  Guidance: 'Learn from each other.',
  Mentorship: 'Meet your next mentor.',
  'Q&A Community': 'Questions bring us together.',
  'Campus info': 'Everything campus, in one place.',
  'My requests': 'Your requests, at a glance.',
  Profile: 'Your campus profile.',
  Settings: 'Make it yours.',
}

function App() {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing')
  const [session, setSession] = useState<Session | null>(null)
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileEditorOpen, setProfileEditorOpen] = useState(false)
  const [authModal, setAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [passwordResetOpen, setPasswordResetOpen] = useState(false)
  const [passwordResetLoading, setPasswordResetLoading] = useState(false)
  const [passwordResetError, setPasswordResetError] = useState('')
  const [dataError, setDataError] = useState('')
  const [resourcesLoading, setResourcesLoading] = useState(false)
  const [activeNav, setActiveNav] = useState('Home')
  const [query, setQuery] = useState('')
  const [resourceSearch, setResourceSearch] = useState('')
  const [resourceCategory, setResourceCategory] = useState('All categories')
  const [resourceType, setResourceType] = useState('All types')
  const [guidanceSearch, setGuidanceSearch] = useState('')
  const [guidanceCategory, setGuidanceCategory] = useState('All categories')
  const [qaSearch, setQaSearch] = useState('')
  const [qaCategory, setQaCategory] = useState('All categories')
  const [previewVisible, setPreviewVisible] = useState(true)
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [resources, setResources] = useState<ResourceCard[]>(initialResources)
  const [posts, setPosts] = useState(initialPosts)
  const [sortBy, setSortBy] = useState('Most liked')
  const [modal, setModal] = useState('')
  const [notice, setNotice] = useState('')
  const [rsvps, setRsvps] = useState<string[]>([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const filteredResources = useMemo(
    () => resources.filter((resource) =>
      `${resource.title} ${resource.category} ${resource.owner}`.toLowerCase().includes(resourceSearch.toLowerCase())
      && (resourceCategory === 'All categories' || resource.category === resourceCategory)
      && (resourceType === 'All types' || resource.kind === resourceType),
    ),
    [resourceSearch, resources, resourceCategory, resourceType],
  )

  const sortedPosts = useMemo(() => {
    const filtered = posts.filter((post) =>
      `${post.title} ${post.body} ${post.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()),
    )
    return sortBy === 'Most liked' ? [...filtered].sort((a, b) => b.likes - a.likes) : filtered
  }, [posts, query, sortBy])

  const filteredGuidance = useMemo(
    () => guidancePosts.filter((post) =>
      `${post.title} ${post.body} ${post.category} ${post.name}`.toLowerCase().includes(guidanceSearch.toLowerCase())
      && (guidanceCategory === 'All categories' || post.category === guidanceCategory),
    ),
    [guidanceSearch, guidanceCategory],
  )

  const filteredQuestions = useMemo(
    () => qaQuestions.filter((question) =>
      `${question.title} ${question.body} ${question.category} ${question.name}`.toLowerCase().includes(qaSearch.toLowerCase())
      && (qaCategory === 'All categories' || question.category === qaCategory),
    ),
    [qaSearch, qaCategory],
  )

  const setPage = (label: string) => {
    setActiveNav(label)
    setMobileMenuOpen(false)
    setProfileMenuOpen(false)
  }

  const showNotice = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2800)
  }

  const loadResources = async (activeSession: Session) => {
    setResourcesLoading(true)
    setDataError('')
    try {
      const { data, error } = await getSupabaseClient()
        .from('resources')
        .select('id,title,category,description,exchange_type,status,location,owner_id,profiles!resources_owner_id_fkey(display_name,branch,academic_year)')
        .eq('status', 'available')
        .order('created_at', { ascending: false })
        .returns<ResourceRow[]>()

      if (error) {
        setResources([])
        setDataError(`Could not load resources: ${error.message}`)
      } else {
        setResources(mapResourceRows(data, activeSession.user.id))
      }
    } catch (error) {
      setResources([])
      setDataError(error instanceof Error ? error.message : 'Could not load resources.')
    } finally {
      setResourcesLoading(false)
    }
  }

  useEffect(() => {
    if (!isSupabaseConfigured()) return

    let active = true
    let unsubscribe = () => {}
    try {
      const supabase = getSupabaseClient()
      supabase.auth.getSession().then(({ data, error }) => {
        if (!active) return
        if (error) {
          setAuthError(`Could not restore your sign-in: ${error.message}`)
          return
        }
        setSession(data.session)
        if (data.session) {
          setView('dashboard')
          setActiveNav('Profile')
          void loadResources(data.session)
        }
      }).catch((error: unknown) => {
        if (active) setAuthError(error instanceof Error ? error.message : 'Could not restore your sign-in.')
      })

      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
        setSession(nextSession)
        if (event === 'PASSWORD_RECOVERY') {
          setAuthModal(false)
          setPasswordResetError('')
          setPasswordResetOpen(true)
        }
        if (nextSession) {
          setAuthModal(false)
          setAuthError('')
          if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
            setView('dashboard')
            setActiveNav('Profile')
          }
          window.setTimeout(() => { void loadResources(nextSession) }, 0)
        } else {
          setStudentProfile(null)
          setProfileEditorOpen(false)
          setProfileLoading(false)
        }
      })
      unsubscribe = () => subscription.unsubscribe()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not initialize Supabase.'
      queueMicrotask(() => {
        if (active) setAuthError(message)
      })
    }

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!session) return

    let active = true
    void (async () => {
      setProfileLoading(true)
      setProfileError('')
      try {
        const { data, error } = await getSupabaseClient()
          .from('profiles')
          .select('id,display_name,branch,academic_year,section,bio,skills')
          .eq('id', session.user.id)
          .returns<StudentProfile>()
          .maybeSingle()

        if (!active) return
        if (error) {
          setProfileError(`Could not load your profile: ${error.message}`)
          setProfileEditorOpen(true)
          return
        }

        setStudentProfile(data)
        if (!isProfileComplete(data)) {
          setActiveNav('Profile')
          setProfileEditorOpen(true)
        }
      } catch (error) {
        if (!active) return
        setProfileError(error instanceof Error ? `Could not load your profile: ${error.message}` : 'Could not load your profile.')
        setProfileEditorOpen(true)
      } finally {
        if (active) setProfileLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [session])

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError('')
    setAuthMessage('')
    if (!isSupabaseConfigured()) {
      setAuthError('Supabase project settings are missing. Add your project URL and publishable key to .env.local, then restart the app.')
      return
    }

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '').trim().toLowerCase()
    const password = String(formData.get('password') || '')
    const fullName = String(formData.get('fullName') || '').trim()
    if (!/^[^@\s]+@bmsit\.in$/i.test(email)) {
      setAuthError('Use your college email address ending in @bmsit.in.')
      return
    }
    if (authMode === 'sign-up' && !fullName) {
      setAuthError('Enter your name to create your student profile.')
      return
    }

    setAuthLoading(true)
    try {
      const supabase = getSupabaseClient()
      const result = authMode === 'sign-up'
        ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin },
        })
        : await supabase.auth.signInWithPassword({ email, password })

      if (result.error) {
        if (authMode === 'sign-up' && /already (?:registered|exists)|user exists/i.test(result.error.message)) {
          setAuthMode('sign-in')
          setAuthMessage('An account may already exist for this email. Sign in instead, or reset your password if needed.')
        } else {
          setAuthError(result.error.message)
        }
      } else if (authMode === 'sign-up' && !result.data.session) {
        const accountAlreadyExists = result.data.user?.identities?.length === 0
        setAuthMessage(accountAlreadyExists
          ? 'An account may already exist for this email. Sign in instead, or reset your password if needed.'
          : 'Check your college inbox to confirm your email, then sign in.')
        setAuthMode('sign-in')
      } else {
        setSession(result.data.session)
        setView('dashboard')
        setActiveNav('Profile')
        setAuthModal(false)
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-in failed. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const requestPasswordReset = async (emailInput: string) => {
    const email = emailInput.trim().toLowerCase()
    setAuthError('')
    setAuthMessage('')
    if (!/^[^@\s]+@bmsit\.in$/i.test(email)) {
      setAuthError('Enter your @bmsit.in email first.')
      return
    }

    setAuthLoading(true)
    try {
      const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      })
      if (error) {
        setAuthError(emailDeliveryError(error, 'password reset email'))
      } else {
        setAuthMessage('If an account exists for this address, password reset instructions will be sent to your inbox.')
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not request a password reset.')
    } finally {
      setAuthLoading(false)
    }
  }

  const resendConfirmation = async (emailInput: string) => {
    const email = emailInput.trim().toLowerCase()
    setAuthError('')
    setAuthMessage('')
    if (!/^[^@\s]+@bmsit\.in$/i.test(email)) {
      setAuthError('Enter your @bmsit.in email first.')
      return
    }

    setAuthLoading(true)
    try {
      const { error } = await getSupabaseClient().auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: window.location.origin },
      })
      if (error) {
        setAuthError(emailDeliveryError(error, 'confirmation email'))
      } else {
        setAuthMessage('If this account still needs confirmation, a new link will be sent to your inbox.')
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not resend the confirmation email.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handlePasswordResetSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordResetError('')
    const formData = new FormData(event.currentTarget)
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')
    if (password.length < 8) {
      setPasswordResetError('Your password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setPasswordResetError('The passwords do not match.')
      return
    }

    setPasswordResetLoading(true)
    try {
      const { error } = await getSupabaseClient().auth.updateUser({ password })
      if (error) {
        setPasswordResetError(`Could not update your password: ${error.message}`)
        return
      }
      setPasswordResetOpen(false)
      setView('dashboard')
      setActiveNav('Profile')
      showNotice('Password updated. You are now signed in.')
    } catch (error) {
      setPasswordResetError(error instanceof Error ? error.message : 'Could not update your password.')
    } finally {
      setPasswordResetLoading(false)
    }
  }

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!session) {
      setProfileEditorOpen(false)
      setAuthMode('sign-in')
      setAuthModal(true)
      return
    }

    setProfileError('')
    const formData = new FormData(event.currentTarget)
    const displayName = String(formData.get('displayName') || '').trim()
    const branch = String(formData.get('branch') || '').trim()
    const academicYear = Number(formData.get('academicYear'))
    const section = String(formData.get('section') || '').trim()
    const bio = String(formData.get('bio') || '').trim()
    const skills = [...new Set(String(formData.get('skills') || '')
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean))]

    if (!displayName || !branch || !section || !bio || !skills.length || !Number.isInteger(academicYear) || academicYear < 1 || academicYear > 8) {
      setProfileError('Complete each field and add at least one skill, separated by commas.')
      return
    }

    const updatedProfile: StudentProfile = {
      id: session.user.id,
      display_name: displayName,
      branch,
      academic_year: academicYear,
      section,
      bio,
      skills,
    }

    setProfileSaving(true)
    try {
      const { error } = await getSupabaseClient().from('profiles').upsert(updatedProfile)
      if (error) {
        setProfileError(`Could not save your profile: ${error.message}`)
        return
      }

      setStudentProfile(updatedProfile)
      setProfileEditorOpen(false)
      showNotice('Your profile has been saved.')
    } catch (error) {
      setProfileError(error instanceof Error ? `Could not save your profile: ${error.message}` : 'Could not save your profile.')
    } finally {
      setProfileSaving(false)
    }
  }

  const handleSignOut = async () => {
    try {
      const { error } = await getSupabaseClient().auth.signOut()
      if (error) {
        showNotice(`Could not sign out: ${error.message}`)
      } else {
        setProfileMenuOpen(false)
        setSession(null)
        setView('landing')
        setResources(initialResources)
        showNotice('You have signed out.')
      }
    } catch (error) {
      showNotice(error instanceof Error ? `Could not sign out: ${error.message}` : 'Could not sign out.')
    }
  }

  const toggleLike = (postId: number) => {
    setPosts((current) => current.map((post) => post.id === postId
      ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }
      : post))
  }

  const requestResource = async (resourceId: string | number) => {
    if (!session) {
      setAuthMode('sign-in')
      setAuthModal(true)
      return
    }
    if (typeof resourceId !== 'string') {
      showNotice('This is a sample listing. Sign in after the live resource list is loaded to request an item.')
      return
    }
    try {
      const { error } = await getSupabaseClient().from('resource_requests').insert({
        resource_id: resourceId,
        requester_id: session.user.id,
      })
      if (error) {
        showNotice(`Could not send request: ${error.message}`)
        return
      }
      setResources((current) => current.map((resource) =>
        resource.id === resourceId ? { ...resource, tag: 'Requested' } : resource,
      ))
      showNotice('Request sent! The owner will be in touch.')
    } catch (error) {
      showNotice(error instanceof Error ? `Could not send request: ${error.message}` : 'Could not send request.')
    }
  }

  const handleShareResource = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!session) {
      setModal('')
      setAuthMode('sign-in')
      setAuthModal(true)
      return
    }

    const formData = new FormData(event.currentTarget)
    const title = String(formData.get('title') || '').trim()
    const category = String(formData.get('category') || '')
    const exchangeType = String(formData.get('exchangeType') || '')
    const description = String(formData.get('description') || '').trim()
    const location = String(formData.get('location') || '').trim()
    try {
      const { error } = await getSupabaseClient().from('resources').insert({
        owner_id: session.user.id,
        title,
        category,
        exchange_type: exchangeType,
        description,
        location: location || null,
      })
      if (error) {
        showNotice(`Could not share resource: ${error.message}`)
        return
      }
      setModal('')
      await loadResources(session)
      showNotice('Your resource has been shared.')
    } catch (error) {
      showNotice(error instanceof Error ? `Could not share resource: ${error.message}` : 'Could not share resource.')
    }
  }

  const toggleRsvp = (title: string) => {
    setRsvps((current) => current.includes(title)
      ? current.filter((event) => event !== title)
      : [...current, title])
  }

  const profileAcademicDetails = [
    studentProfile?.branch,
    studentProfile?.academic_year ? formatAcademicYear(studentProfile.academic_year) : null,
    studentProfile?.section ? `Section ${studentProfile.section}` : null,
  ].filter(Boolean).join(' · ')

  if (view === 'landing' && !session) {
    return (
      <div className="landing-page">
        <header className="landing-header">
          <a className="landing-brand" href="#" onClick={(event) => event.preventDefault()}>
            <span className="brand-mark"><span /></span>
            <span>Campu<span className="brand-accent">Sphere</span></span>
          </a>
          <div className="landing-header-actions">
            <button className="landing-enter" onClick={() => { setAuthMode('sign-in'); setAuthError(''); setAuthMessage(''); setAuthModal(true) }}>Sign in</button>
            <div className="more-menu-wrap">
              <button className="landing-more" aria-label="Open all sections" aria-expanded={moreMenuOpen} onClick={() => setMoreMenuOpen((open) => !open)}>
                <span /><span /><span />
              </button>
              {moreMenuOpen && (
                <div className="landing-more-menu">
                  {[
                    ['Home', 'home'],
                    ['Resources', 'book'],
                    ['Mentorship', 'user'],
                    ['Q&A Community', 'chat'],
                    ['Campus info', 'map'],
                  ].map(([label, icon]) => (
                    <button key={label} onClick={() => { setActiveNav(label); setView('dashboard'); setMoreMenuOpen(false) }}>
                      <span className="more-menu-icon"><Icon name={icon as IconName} size={16} /></span>
                      <span>{label}</span>
                      <Icon name="chevron" size={14} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="landing-main">
          <section className="landing-hero">
            <div className="hero-copy">
              <div className="hero-kicker"><span />THE BMSIT&amp;M STUDENT COMMUNITY</div>
              <h1><strong>CampuSphere</strong><span>Connect. Share.<br />Grow Together.</span></h1>
              <p>Your campus. Your community. One place to find resources, learn from seniors, and help each other make the most of college life.</p>
              <div className="hero-actions">
                <button className="hero-primary" onClick={() => { setAuthMode('sign-in'); setAuthError(''); setAuthMessage(''); setAuthModal(true) }}>Sign in to your community <Icon name="arrow" size={16} /></button>
                <button className="hero-secondary" onClick={() => { setActiveNav('Explore'); setView('dashboard') }}>Explore CampuSphere <Icon name="arrow" size={16} /></button>
              </div>
              <div className="hero-trust"><span className="trust-shield"><Icon name="check" size={12} /></span> Exclusively for students of BMS Institute of Technology and Management</div>
            </div>
          </section>
        </main>
        {authModal && <AuthDialog mode={authMode} loading={authLoading} error={authError} message={authMessage} onClose={() => setAuthModal(false)} onModeChange={(mode) => { setAuthMode(mode); setAuthError(''); setAuthMessage('') }} onSubmit={handleAuthSubmit} onForgotPassword={requestPasswordReset} onResendConfirmation={resendConfirmation} />}
        {passwordResetOpen && <PasswordResetDialog loading={passwordResetLoading} error={passwordResetError} onClose={() => setPasswordResetOpen(false)} onSubmit={handlePasswordResetSubmit} />}
      </div>
    )
  }

  return (
    <div className="app-shell">
      {mobileMenuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage('Home') }}>
          <span className="brand-mark"><span /></span>
          <span>Campu<span className="brand-accent">Sphere</span></span>
        </a>
        <div className="college-identity"><strong>BMSIT&amp;M</strong><small>STUDENT COMMUNITY</small></div>
        <div className="sidebar-section-label">YOUR CAMPUS, CONNECTED</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button key={item.label} className={`nav-item ${activeNav === item.label ? 'nav-active' : ''}`} onClick={() => setPage(item.label)}>
              <Icon name={item.icon} size={19} /><span>{item.displayLabel}</span>
              {item.label === 'Q&A Community' && <span className="nav-count">4</span>}
            </button>
          ))}
        </nav>
        <div className="nav-separator" />
        <button className={`nav-item ${activeNav === 'My requests' ? 'nav-active' : ''}`} onClick={() => setPage('My requests')}>
          <Icon name="inbox" size={19} /><span>My requests</span><span className="request-count">2</span>
        </button>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><Icon name="spark" size={17} /></div>
            <strong>Good things grow here.</strong>
            <p>A little help goes a long way. Share something today.</p>
            <button onClick={() => setModal('share')}>Share a resource <Icon name="arrow" size={14} /></button>
          </div>
          <button className="sidebar-user" onClick={() => setPage('Profile')}>
            <span className="avatar avatar-user">{session?.user.email?.slice(0, 2).toUpperCase() ?? 'AS'}</span>
            <span className="user-copy"><strong>{session?.user.email ?? 'Student preview'}</strong><small>{session ? 'BMSIT&M student' : 'Preview account'}</small></span>
            <Icon name="chevron" size={16} />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className={`topbar ${['Resources', 'Guidance', 'Profile', 'Q&A Community'].includes(activeNav) ? 'resource-topbar' : ''}`}>
          <button className="mobile-menu-button" aria-label="Open navigation" onClick={() => setMobileMenuOpen(true)}><span /><span /><span /></button>
          <div className="breadcrumb"><span className="school-cap"><Icon name="school" size={17} /></span><span>BMS Institute of Technology and Management</span><Icon name="chevron" size={14} /><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            {!['Resources', 'Guidance', 'Profile', 'Q&A Community'].includes(activeNav) && <label className="global-search">
              <Icon name="search" size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything..." aria-label="Search resources and community posts" />
              <kbd>⌘ K</kbd>
            </label>}
            {['Resources', 'Guidance', 'Profile', 'Q&A Community'].includes(activeNav) && <button className="notification-button" aria-label="Search" onClick={() => document.getElementById(activeNav === 'Resources' ? 'resource-search' : activeNav === 'Guidance' ? 'guidance-search' : 'qa-search')?.focus()}><Icon name="search" size={19} /></button>}
            <button className="notification-button" aria-label="Notifications" onClick={() => showNotice('You’re all caught up!')}><Icon name="bell" size={19} /><span /></button>
            <div className="profile-menu-wrap">
              <button className="top-avatar" aria-label="Open your profile menu" aria-expanded={profileMenuOpen} onClick={() => setProfileMenuOpen((open) => !open)}>AS</button>
              <button className="profile-menu-toggle" aria-label="Toggle profile menu" aria-expanded={profileMenuOpen} onClick={() => setProfileMenuOpen((open) => !open)}>⌄</button>
              {profileMenuOpen && <div className="profile-dropdown"><div><strong>{session?.user.email ?? 'Student preview'}</strong><small>{session ? 'BMSIT&M student' : 'Preview account'}</small></div><button onClick={() => { setPage('Profile'); setProfileMenuOpen(false) }}><Icon name="user" size={16} /> View profile</button>{session && <button onClick={() => void handleSignOut()}><Icon name="close" size={16} /> Sign out</button>}</div>}
            </div>
          </div>
        </header>

        <div className={`page-content ${['Resources', 'Guidance', 'Profile', 'Q&A Community'].includes(activeNav) ? 'resources-page-content' : ''}`}>
          {!['Resources', 'Guidance', 'Profile', 'Q&A Community', 'Mentorship', 'Explore', 'Campus info', 'My requests'].includes(activeNav) && <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot" /> YOUR CAMPUS COMMUNITY</div>
              <h1>{pageHeadings[activeNav] ?? 'Your campus, connected.'}</h1>
              <p className="welcome-copy">Hey Jamie, good to see you. What can we help you find today?</p>
            </div>
            <button className="primary-button" onClick={() => setModal('ask')}><Icon name="plus" size={17} /> Create a post</button>
          </section>}

          {activeNav === 'Resources' && (
            <section className="resource-sharing-page">
              {previewVisible && !session && <div className="preview-notice"><span className="preview-info">i</span><span><strong>Frontend preview</strong> · Example content only. Sign in to view and share live resources.</span><button aria-label="Dismiss preview notice" onClick={() => setPreviewVisible(false)}><Icon name="close" size={16} /></button></div>}
              <div className="resource-page-heading">
                <div><span>SHARE A LITTLE. HELP A LOT.</span><h1>Resource sharing</h1><p>What you need might be just a classroom away.</p></div>
                <button className="share-resource-button" onClick={() => setModal('share')}><Icon name="plus" size={17} /> Share a resource</button>
              </div>
              <div className="resource-filters">
                <label className="resource-search"><Icon name="search" size={19} /><input id="resource-search" value={resourceSearch} onChange={(event) => setResourceSearch(event.target.value)} placeholder="Search textbooks, calculators, notes..." aria-label="Search resources" /></label>
                <select value={resourceCategory} onChange={(event) => setResourceCategory(event.target.value)} aria-label="Filter by category">
                  <option>All categories</option>
                  {[...new Set(resources.map((resource) => resource.category))].map((category) => <option key={category}>{category}</option>)}
                </select>
                <select value={resourceType} onChange={(event) => setResourceType(event.target.value)} aria-label="Filter by resource type">
                  <option>All types</option><option>Lend</option><option>Donate</option>
                </select>
              </div>
              <div className="resource-results-line"><span>{resourcesLoading ? 'Loading resources…' : `${filteredResources.length} ${session ? 'resources' : 'example resources'}`}</span><button onClick={() => { setResourceSearch(''); setResourceCategory('All categories'); setResourceType('All types') }}>Reset filters</button></div>
              {dataError && <div className="resource-data-error" role="alert">{dataError}</div>}
              <div className="resource-sharing-grid">
                {resourcesLoading ? <div className="resource-loading">Loading campus resources…</div> : filteredResources.length ? filteredResources.map((resource) => (
                  <article className="sharing-card" key={resource.id}>
                    <div className={`sharing-card-art art-${resource.color}`}><span className="sharing-type">{resource.kind}</span><span className="sharing-symbol"><Icon name={resource.category.toLowerCase().includes('calculator') ? 'calculator' : resource.category.toLowerCase().includes('textbook') ? 'book' : 'file'} size={54} /></span></div>
                    <div className="sharing-card-body"><span className="sharing-category">{resource.category}</span><h2>{resource.title}</h2><div className="sharing-owner"><span className={`avatar avatar-${resource.color}`}>{resource.initials}</span><span><strong>{resource.owner}</strong><small>{resource.year}</small></span></div><div className="sharing-card-footer"><span>{resource.detail}</span><button disabled={resource.tag === 'Requested' || resource.ownerId === session?.user.id} onClick={() => void requestResource(resource.id)}>{resource.tag === 'Requested' ? 'Requested' : resource.ownerId === session?.user.id ? 'Your listing' : 'Request'}</button></div></div>
                  </article>
                )) : <div className="empty-search">No resources match these filters. Try changing your search.</div>}
              </div>
            </section>
          )}

          {activeNav === 'Guidance' && (
            <section className="resource-sharing-page guidance-listing-page">
              {previewVisible && <div className="preview-notice"><span className="preview-info">i</span><span><strong>Frontend preview</strong> · Example content only. Accounts and shared data aren’t connected yet.</span><button aria-label="Dismiss preview notice" onClick={() => setPreviewVisible(false)}><Icon name="close" size={16} /></button></div>}
              <div className="resource-page-heading guidance-page-heading">
                <div><span>SOMEONE’S BEEN WHERE YOU ARE</span><h1>Senior guidance</h1><p>Honest advice, useful experiences and a little direction from your seniors.</p></div>
                <button className="share-resource-button" onClick={() => setModal('guidance')}><Icon name="plus" size={17} /> Share your experience</button>
              </div>
              <div className="guidance-filters">
                <label className="resource-search"><Icon name="search" size={19} /><input id="guidance-search" value={guidanceSearch} onChange={(event) => setGuidanceSearch(event.target.value)} placeholder="Search advice, experiences and topics..." aria-label="Search guidance posts" /></label>
                <select value={guidanceCategory} onChange={(event) => setGuidanceCategory(event.target.value)} aria-label="Filter guidance by category">
                  <option>All categories</option>
                  {[...new Set(guidancePosts.map((post) => post.category))].map((category) => <option key={category}>{category}</option>)}
                </select>
              </div>
              <div className="resource-results-line"><span>{filteredGuidance.length} example guidance posts</span><button onClick={() => { setGuidanceSearch(''); setGuidanceCategory('All categories') }}>Reset filters</button></div>
              <div className="guidance-post-grid">
                {filteredGuidance.length ? filteredGuidance.map((post) => (
                  <article className="guidance-post-card" key={post.title}>
                    <div className="guidance-stat"><strong>{post.tips}</strong><span>tips</span></div>
                    <div className="guidance-post-content">
                      <h2>{post.title}</h2>
                      <p>{post.body}</p>
                      <div className="guidance-post-author"><span className="avatar avatar-lavender">{post.initials}</span><strong>{post.name}</strong><span>·</span><small>{post.date}</small><span className="guidance-post-category">{post.category}</span></div>
                    </div>
                  </article>
                )) : <div className="empty-search">No guidance posts match your search. Try another topic.</div>}
              </div>
            </section>
          )}

          {activeNav === 'Q&A Community' && (
            <section className="resource-sharing-page qa-listing-page">
              <div className="qa-page-heading">
                <div><span>NO QUESTION IS TOO SMALL</span><h1>Student Q&amp;A</h1><p>Ask your community. Share what you know. Figure things out together.</p></div>
                <button className="share-resource-button" onClick={() => setModal('ask')}><Icon name="plus" size={17} /> Ask a question</button>
              </div>
              <div className="qa-filters">
                <label className="resource-search"><Icon name="search" size={19} /><input id="qa-search" value={qaSearch} onChange={(event) => setQaSearch(event.target.value)} placeholder="Search questions and topics..." aria-label="Search questions" /></label>
                <select value={qaCategory} onChange={(event) => setQaCategory(event.target.value)} aria-label="Filter questions by category">
                  <option>All categories</option>
                  {[...new Set(qaQuestions.map((question) => question.category))].map((category) => <option key={category}>{category}</option>)}
                </select>
              </div>
              <div className="resource-results-line"><span>{filteredQuestions.length} example questions</span><button onClick={() => { setQaSearch(''); setQaCategory('All categories') }}>Reset filters</button></div>
              <div className="qa-question-list">
                {filteredQuestions.length ? filteredQuestions.map((question) => (
                  <article className="qa-question-card" key={question.title}>
                    <button className="qa-answer-count" onClick={() => setModal('reply')}><strong>{question.answers}</strong><span>answers</span></button>
                    <div className="qa-question-content">
                      <button className="qa-question-title" onClick={() => setModal('reply')}>{question.title}</button>
                      <p>{question.body}</p>
                      <div className="qa-question-meta"><span className="avatar avatar-lavender">{question.initials}</span><span>{question.name}</span><span>·</span><span>{question.date}</span><span className="qa-category">{question.category}</span></div>
                    </div>
                  </article>
                )) : <div className="empty-search">No questions match your search. Try another topic.</div>}
              </div>
            </section>
          )}

          {activeNav === 'Mentorship' && (
            <section className="dedicated-section">
              <div className="dedicated-intro"><div><span>SENIOR MENTORS</span><h2>Talk to someone who has been there.</h2></div><p>Choose a mentor for internships, electives, projects, clubs, or college life.</p></div>
              <div className="mentor-grid">
                {[
                  ['NK', 'Nisha Kumar', '4th year · CSE', 'Internships · React · DSA', 'teal'],
                  ['AV', 'Aarav Varma', '4th year · ISE', 'Placements · Projects · GDSC', 'peach'],
                  ['RS', 'Riya Shah', '3rd year · AIML', 'Electives · ML · Research', 'purple'],
                ].map(([initials, name, year, skills, color]) => (
                  <article className="mentor-profile" key={name}><span className={`avatar avatar-${color}`}>{initials}</span><div><h3>{name}</h3><p>{year}</p><small>{skills}</small></div><button onClick={() => showNotice(`Mentorship request sent to ${name}.`)}>Request guidance</button></article>
                ))}
              </div>
            </section>
          )}

          {activeNav === 'Explore' && (
            <section className="dedicated-section">
              <div className="dedicated-intro"><div><span>DISCOVER CAMPUS</span><h2>Explore what is useful right now.</h2></div><p>Browse people, resources, discussions, and opportunities across your college.</p></div>
              <div className="explore-grid">
                {[['Resources', '36 items shared', 'book'], ['Senior mentors', '24 people available', 'users'], ['Campus questions', '186 discussions', 'chat'], ['Opportunities', '8 new listings', 'calendar']].map(([title, count, icon]) => (
                  <button className="explore-card" key={title} onClick={() => setActiveNav(title === 'Campus questions' ? 'Q&A Community' : title === 'Senior mentors' ? 'Mentorship' : title === 'Resources' ? 'Resources' : 'Campus info')}><span><Icon name={icon as IconName} size={22} /></span><div><h3>{title}</h3><p>{count}</p></div><Icon name="arrow" size={17} /></button>
                ))}
              </div>
            </section>
          )}

          {activeNav === 'Campus info' && (
            <section className="dedicated-section">
              <div className="dedicated-intro"><div><span>CAMPUS DIRECTORY</span><h2>Find essential campus information.</h2></div><p>Quick access to places, procedures, events, clubs, and student facilities.</p></div>
              <div className="campus-info-grid">
                {[
                  ['Campus places', 'Library, labs & buildings', 'pin'],
                  ['College procedures', 'Forms, exams & permissions', 'inbox'],
                  ['Events & workshops', 'This week on campus', 'calendar'],
                  ['Clubs & activities', 'Communities and teams', 'users'],
                ].map(([title, detail, icon]) => (
                  <button className="campus-info-card" key={title} onClick={() => showNotice(`${title} is opening soon.`)}><span><Icon name={icon as IconName} size={20} /></span><div><h3>{title}</h3><p>{detail}</p></div><Icon name="arrow" size={16} /></button>
                ))}
              </div>
            </section>
          )}

          {activeNav === 'My requests' && (
            <section className="dedicated-section requests-page">
              <div className="dedicated-intro"><div><span>RESOURCE REQUESTS</span><h2>Everything you have asked for.</h2></div><p>Track responses and collection details for resources shared by other students.</p></div>
              <div className="request-list">
                {[
                  ['Casio fx-991EX Scientific Calculator', 'Aarav Mehta', 'Awaiting owner response', 'lavender', 'AM'],
                  ['Engineering Drawing Kit', 'Meera Rao', 'Ready for collection', 'peach', 'MR'],
                ].map(([title, owner, status, color, initials]) => (
                  <article className="request-row" key={title}>
                    <span className={`avatar avatar-${color}`}>{initials}</span>
                    <div><h3>{title}</h3><p>Shared by {owner}</p></div>
                    <span className={`request-status ${status === 'Ready for collection' ? 'request-ready' : ''}`}>{status}</span>
                    <button aria-label={`View request for ${title}`} onClick={() => showNotice(`Request for “${title}” is selected.`)}><Icon name="arrow" size={16} /></button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeNav === 'Profile' && (
            <section className="profile-page">
              {!session && previewVisible && <div className="preview-notice"><span className="preview-info">i</span><span><strong>Frontend preview</strong> · Example content only. Sign in to create your student profile.</span><button aria-label="Dismiss preview notice" onClick={() => setPreviewVisible(false)}><Icon name="close" size={16} /></button></div>}
              <h1>My profile</h1>
              <p className="profile-subtitle">A little about you, and what you bring to your community.</p>
              {profileError && !profileEditorOpen && <div className="auth-error" role="alert">{profileError}</div>}
              <div className="profile-banner"><Icon name="book" size={42} /></div>
              <div className="profile-details">
                <div className="profile-student-avatar">{(studentProfile?.display_name || session?.user.email || 'AS').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</div>
                <div className="profile-student-copy">
                  <h2>{session ? studentProfile?.display_name || session.user.user_metadata.full_name || 'Your profile' : 'Student preview'}</h2>
                  <p>{session
                    ? profileAcademicDetails || (profileLoading ? 'Loading your profile…' : 'Add your department, year, and section')
                    : 'Computer Science · 2nd year · Section A'}</p>
                  <span>BMSIT&amp;M</span>
                </div>
                <button disabled={Boolean(session && profileLoading)} onClick={() => {
                  if (session) {
                    setProfileError('')
                    setProfileEditorOpen(true)
                  } else {
                    setAuthMode('sign-in')
                    setAuthError('')
                    setAuthMessage('')
                    setAuthModal(true)
                  }
                }}><Icon name="settings" size={15} /> {session ? 'Edit profile' : 'Sign in to edit'}</button>
              </div>
              <div className="profile-info-grid">
                <section><h3>A little about me</h3><p>{session ? studentProfile?.bio || (profileLoading ? 'Loading your profile…' : 'Add a short introduction to your profile.') : 'Curious about technology, always up for learning something new, and happy to help a classmate. This is an example profile, not a signed-in student.'}</p></section>
                <section><h3>Skills &amp; areas of knowledge</h3><div className="skill-tags">{session
                  ? studentProfile?.skills.length ? studentProfile.skills.map((skill) => <span key={skill}>{skill}</span>) : <span>{profileLoading ? 'Loading your profile…' : 'Add your skills in Edit profile'}</span>
                  : <><span>C programming</span><span>Web development</span><span>Mathematics</span><span>Problem solving</span></>}</div></section>
              </div>
            </section>
          )}

          {activeNav === 'Home' && (
          <>
          <section className="quick-actions" aria-label="Quick actions">
            <button className="quick-card quick-resource" onClick={() => setPage('Resources')}>
              <span className="quick-icon"><Icon name="book" size={19} /></span><span><strong>Find a resource</strong><small>Borrow what you need</small></span><Icon name="arrow" size={16} />
            </button>
            <button className="quick-card quick-question" onClick={() => setModal('ask')}>
              <span className="quick-icon"><Icon name="chat" size={19} /></span><span><strong>Ask a question</strong><small>Get help from peers</small></span><Icon name="arrow" size={16} />
            </button>
            <button className="quick-card quick-guidance" onClick={() => setPage('Guidance')}>
              <span className="quick-icon"><Icon name="users" size={19} /></span><span><strong>Find guidance</strong><small>Learn from a senior</small></span><Icon name="arrow" size={16} />
            </button>
            <button className="quick-card quick-campus" onClick={() => setPage('Campus info')}>
              <span className="quick-icon"><Icon name="compass" size={19} /></span><span><strong>Explore campus</strong><small>Events, tips & more</small></span><Icon name="arrow" size={16} />
            </button>
          </section>

          <div className="dashboard-grid">
            <div className="feed-column">
              <section className="section-block">
                <div className="section-heading">
                  <div><h2>Popular resources</h2><p>Useful things shared by your campus</p></div>
                  <button className="text-link" onClick={() => setPage('Resources')}>See all <Icon name="arrow" size={15} /></button>
                </div>
                <div className="resource-grid">
                  {filteredResources.length ? filteredResources.map((resource) => (
                    <article className="resource-card" key={resource.id}>
                      <div className={`resource-art art-${resource.color}`}>
                        <span className="resource-category">{resource.category}</span>
                        <span className="resource-symbol">{resource.symbol}</span>
                        <span className={`availability ${resource.tag === 'Requested' ? 'availability-requested' : ''}`}><span />{resource.tag}</span>
                      </div>
                      <div className="resource-info">
                        <h3>{resource.title}</h3>
                        <div className="resource-owner"><span className={`avatar avatar-${resource.color}`}>{resource.initials}</span><span><strong>{resource.owner}</strong><small>{resource.year}</small></span></div>
                        <div className="resource-card-footer"><span>{resource.detail}</span><button aria-label={`Request ${resource.title}`} disabled={resource.tag === 'Requested'} onClick={() => requestResource(resource.id)}>{resource.tag === 'Requested' ? <Icon name="check" size={16} /> : <Icon name="arrow" size={16} />}</button></div>
                      </div>
                    </article>
                  )) : <div className="empty-search">No resources found for “{query}”.</div>}
                </div>
              </section>

              <section className="section-block community-section">
                <div className="section-heading">
                  <div><h2>From the community <span className="heading-dot" /></h2><p>Conversations happening around campus</p></div>
                  <div className="feed-actions">
                    <label className="sort-control"><Icon name="filter" size={15} /><select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort community posts"><option>Most liked</option><option>Most recent</option></select></label>
                    <button className="text-link see-community" onClick={() => setPage('Q&A Community')}>View all <Icon name="arrow" size={15} /></button>
                  </div>
                </div>
                <div className="post-list">
                  {sortedPosts.length ? sortedPosts.map((post) => (
                    <article className="post-card" key={post.id}>
                      <div className="post-topline"><span className={`avatar avatar-${post.color}`}>{post.initials}</span><div className="post-author"><strong>{post.name}</strong><span>{post.department}</span></div><span className="post-time">{post.time}</span><button className="icon-button post-more" aria-label="More post options" onClick={() => showNotice('Post options are coming soon.')}><Icon name="more" size={19} /></button></div>
                      <h3>{post.title}</h3><p className="post-body">{post.body}</p>
                      <div className="post-tags">{post.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                      <div className="post-footer">
                        <button className={`post-action ${post.liked ? 'liked' : ''}`} onClick={() => toggleLike(post.id)}><Icon name="heart" size={17} />{post.likes} likes</button>
                        <button className="post-action" onClick={() => setModal('reply')}><Icon name="message" size={17} />{post.replies} replies</button>
                        <button className="reply-link" onClick={() => setModal('reply')}>Join the conversation <Icon name="arrow" size={14} /></button>
                      </div>
                    </article>
                  )) : <div className="empty-search">No conversations found for “{query}”.</div>}
                </div>
              </section>
            </div>

            <aside className="right-column">
              <section className="side-card campus-card">
                <div className="side-card-heading"><div><h2>Campus at a glance</h2><p>Monday, December 7</p></div><button className="icon-button" aria-label="Campus details" onClick={() => setPage('Campus info')}><Icon name="arrow" size={17} /></button></div>
                <div className="campus-stats">
                  <div><span className="stat-icon stat-violet"><Icon name="users" size={17} /></span><span><strong>1,284</strong><small>students online</small></span><i className="stat-trend">+12%</i></div>
                  <div><span className="stat-icon stat-orange"><Icon name="book" size={17} /></span><span><strong>36</strong><small>resources shared</small></span><i className="stat-trend">+8%</i></div>
                </div>
                <div className="campus-status"><span className="live-dot" /> All systems running smoothly <span className="status-check"><Icon name="check" size={12} /></span></div>
              </section>

              <section className="side-card events-card">
                <div className="side-card-heading"><div><h2>Coming up on campus</h2><p>Don’t miss what’s next</p></div><button className="icon-button" aria-label="View all events" onClick={() => setPage('Campus info')}><Icon name="arrow" size={17} /></button></div>
                <div className="event-list">
                  {events.map((event) => (
                    <div className="event-row" key={event.title}>
                      <div className={`event-date ${event.color}`}><strong>{event.day}</strong><small>{event.month}</small></div>
                      <div className="event-copy"><strong>{event.title}</strong><span>{event.detail}</span></div>
                      <button className={`event-action ${rsvps.includes(event.title) ? 'event-rsvpd' : ''}`} aria-label={rsvps.includes(event.title) ? 'Cancel RSVP' : 'RSVP to event'} onClick={() => toggleRsvp(event.title)}>{rsvps.includes(event.title) ? <Icon name="check" size={16} /> : <Icon name="plus" size={16} />}</button>
                    </div>
                  ))}
                </div>
                <button className="all-events-link" onClick={() => setPage('Campus info')}>Explore all events <Icon name="arrow" size={14} /></button>
              </section>

              <section className="mentor-card">
                <div className="mentor-top"><span className="mentor-spark"><Icon name="spark" size={18} /></span><span className="mentor-label">A LITTLE GUIDANCE</span><span className="mentor-online"><i /> ONLINE</span></div>
                <h2>Good advice can change everything.</h2>
                <p>Find a senior who’s been where you are.</p>
                <div className="mentor-person">
                  <div className="mentor-avatars"><span className="avatar avatar-teal">NK</span><span className="avatar avatar-peach">AV</span><span className="avatar avatar-purple">RS</span></div>
                  <span><strong>24 mentors</strong><small>ready to help you grow</small></span>
                </div>
                <button onClick={() => setPage('Mentorship')}>Find your mentor <Icon name="arrow" size={15} /></button>
              </section>

              <div className="footer-note"><span>Made for campus life</span><span>·</span><span>By students, for students</span><span className="footer-heart">♥</span></div>
            </aside>
          </div>
          </>
          )}
        </div>
      </main>

      {authModal && <AuthDialog mode={authMode} loading={authLoading} error={authError} message={authMessage} onClose={() => setAuthModal(false)} onModeChange={(mode) => { setAuthMode(mode); setAuthError(''); setAuthMessage('') }} onSubmit={handleAuthSubmit} onForgotPassword={requestPasswordReset} onResendConfirmation={resendConfirmation} />}
      {passwordResetOpen && <PasswordResetDialog loading={passwordResetLoading} error={passwordResetError} onClose={() => setPasswordResetOpen(false)} onSubmit={handlePasswordResetSubmit} />}
      {profileEditorOpen && session && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && (isProfileComplete(studentProfile) || profileError)) setProfileEditorOpen(false) }}>
        <form className="dialog profile-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-editor-title" onSubmit={handleProfileSubmit}>
          <button type="button" className="dialog-close" aria-label="Close profile editor" disabled={!isProfileComplete(studentProfile) && !profileError} onClick={() => setProfileEditorOpen(false)}><Icon name="close" size={19} /></button>
          <span className="dialog-icon"><Icon name="user" size={21} /></span>
          <h2 id="profile-editor-title">{isProfileComplete(studentProfile) ? 'Edit your profile' : 'Complete your student profile'}</h2>
          <p>Tell your campus community a little about yourself.</p>
          {profileError && <div className="auth-error" role="alert">{profileError}</div>}
          <div className="profile-editor-fields">
            <label>Full name<input name="displayName" autoComplete="name" defaultValue={studentProfile?.display_name || session.user.user_metadata.full_name || ''} maxLength={100} required /></label>
            <label>Department / branch<input name="branch" placeholder="e.g. Computer Science" defaultValue={studentProfile?.branch || ''} maxLength={100} required /></label>
            <div className="profile-editor-row">
              <label>Academic year<select name="academicYear" defaultValue={studentProfile?.academic_year || ''} required><option value="" disabled>Select year</option>{[1, 2, 3, 4, 5, 6, 7, 8].map((year) => <option key={year} value={year}>{formatAcademicYear(year)}</option>)}</select></label>
              <label>Section<input name="section" placeholder="e.g. A" defaultValue={studentProfile?.section || ''} maxLength={20} required /></label>
            </div>
            <label>A little about me<textarea name="bio" placeholder="What are you interested in? What can you help others with?" defaultValue={studentProfile?.bio || ''} maxLength={1000} required /></label>
            <label>Skills &amp; areas of knowledge<input name="skills" placeholder="e.g. C programming, Web development" defaultValue={studentProfile?.skills.join(', ') || ''} maxLength={500} required /><small>Separate skills with commas.</small></label>
          </div>
          <div className="profile-editor-actions">
            <span>Only share what you’re comfortable sharing.</span>
            <button className="primary-button" type="submit" disabled={profileSaving}>{profileSaving ? 'Saving…' : 'Save profile'}</button>
          </div>
        </form>
      </div>}
      {notice && <div className="toast"><span className="toast-check"><Icon name="check" size={14} /></span>{notice}</div>}
      {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal('') }}>
        {modal === 'share' ? (
          <form className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onSubmit={handleShareResource}>
            <button type="button" className="dialog-close" aria-label="Close dialog" onClick={() => setModal('')}><Icon name="close" size={19} /></button>
            <span className="dialog-icon"><Icon name="book" size={21} /></span>
            <h2 id="dialog-title">Share a resource</h2>
            <p>Add an item other students can borrow or use.</p>
            <input className="dialog-input" name="title" placeholder="Resource title" aria-label="Resource title" minLength={2} maxLength={120} required />
            <select className="dialog-input" name="category" aria-label="Resource category" required defaultValue="">
              <option value="" disabled>Select a category</option>
              <option>Scientific calculators</option><option>Engineering textbooks</option><option>Notes and study materials</option><option>Drawing instruments</option><option>Project equipment</option><option>Other</option>
            </select>
            <select className="dialog-input" name="exchangeType" aria-label="Resource exchange type" required defaultValue="lend">
              <option value="lend">Lend</option><option value="rent">Rent</option><option value="donate">Donate</option>
            </select>
            <textarea className="dialog-input dialog-textarea" name="description" placeholder="Description, condition, and useful details" aria-label="Resource description" maxLength={2000} />
            <input className="dialog-input" name="location" placeholder="Meet-up spot on campus (optional)" aria-label="Campus meet-up location" maxLength={120} />
            <div className="dialog-bottom"><span>Shared with signed-in campus students.</span><button className="primary-button" type="submit"><Icon name="send" size={15} /> Publish resource</button></div>
          </form>
        ) : (
          <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
            <button className="dialog-close" aria-label="Close dialog" onClick={() => setModal('')}><Icon name={modal === 'guidance' ? 'users' : modal === 'reply' ? 'message' : 'chat'} size={19} /></button>
            <h2 id="dialog-title">{modal === 'guidance' ? 'Share your experience' : modal === 'reply' ? 'Join the conversation' : 'Ask your campus community'}</h2>
            <p>{modal === 'guidance' ? 'Pass on advice that could help another student.' : 'Your classmates are here to help. What’s on your mind?'}</p>
            <input className="dialog-input" placeholder={modal === 'guidance' ? 'Give your experience a title' : 'Give your post a title'} aria-label="Post title" />
            <textarea className="dialog-input dialog-textarea" placeholder={modal === 'guidance' ? 'Share the advice or experience you think would help...' : 'Add some details to help people answer...'} aria-label="Details" />
            <div className="dialog-bottom"><span>This demo does not publish posts yet.</span><button className="primary-button" onClick={() => { setModal(''); showNotice('Post publishing is not connected yet.') }}><Icon name="close" size={15} /> Close</button></div>
          </section>
        )}
      </div>}
    </div>
  )
}

export default App
