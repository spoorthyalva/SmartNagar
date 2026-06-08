import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu, X, Bell, Globe, LogOut, User, Shield, MapPin, TrendingUp,
  BarChart3, Trophy, PlusCircle, Home, BookOpen, Settings, ShieldAlert,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/contexts/NotificationContext'
import { Button } from '@/components/ui/button'
import { cn, formatRelativeTime } from '@/lib/utils'

const languages = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
]

export function Navbar() {
  const { t, i18n } = useTranslation()
  const { user, logout, isGovernment, deleteAccount } = useAuth()
  const { notifications, unreadCount, markAsRead } = useNotifications()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)

  const publicLinks = [
    { to: '/', label: t('nav.home'), icon: Home },
    { to: '/nearby', label: t('nav.nearby'), icon: MapPin },
    { to: '/trending', label: t('nav.trending'), icon: TrendingUp },
    { to: '/stories', label: t('nav.stories'), icon: BookOpen },
    { to: '/map', label: t('nav.map'), icon: MapPin },
    { to: '/analytics', label: t('nav.analytics'), icon: BarChart3 },
  ]

  const authLinks = user
    ? [
        ...(isGovernment ? [{ to: '/admin', label: t('nav.admin'), icon: Shield }] : []),
        ...(!isGovernment ? [
          { to: '/report', label: t('nav.report'), icon: PlusCircle },
          { to: '/leaderboard', label: t('nav.leaderboard'), icon: Trophy },
        ] : []),
      ]
    : []

  const allLinks = [...publicLinks, ...authLinks]

  return (
    <nav className="sticky top-0 z-40 border-b border-white/30 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-civic-700 to-teal-500">
            <span className="text-sm font-bold text-white">SN</span>
          </div>
          <span className="font-sora text-xl font-bold gradient-text">SmartNagar</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {allLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                location.pathname === link.to
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-civic-600 hover:bg-civic-50 hover:text-civic-800'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-civic-600 hover:bg-civic-50"
            >
              <Globe className="h-4 w-4" />
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute right-0 top-full mt-1 rounded-xl border bg-white p-1 shadow-xl"
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => { i18n.changeLanguage(lang.code); setLangOpen(false) }}
                      className={cn(
                        'block w-full rounded-lg px-4 py-2 text-sm font-medium hover:bg-civic-50',
                        i18n.language === lang.code && 'bg-teal-50 text-teal-700'
                      )}
                    >
                      {lang.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Notifications */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg text-civic-600 hover:bg-civic-50"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="absolute right-0 top-full mt-1 w-80 rounded-xl border bg-white shadow-xl"
                  >
                    <div className="border-b px-4 py-3">
                      <h3 className="font-sora font-semibold">Notifications</h3>
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-center text-sm text-civic-500">No notifications</p>
                      ) : (
                        notifications.slice(0, 10).map((n) => (
                          <Link
                            key={n.id}
                            to={n.issue_id ? `/issues/${n.issue_id}` : '#'}
                            onClick={() => { markAsRead(n.id); setNotifOpen(false) }}
                            className={cn(
                              'block border-b px-4 py-3 text-sm transition-colors hover:bg-civic-50',
                              !n.read && 'bg-teal-50/50'
                            )}
                          >
                            <p className="text-civic-800">{n.message}</p>
                            <p className="mt-1 text-xs text-civic-400">{formatRelativeTime(n.created_at)}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex items-center gap-2 rounded-xl bg-civic-50 px-3 py-1.5">
                <User className="h-4 w-4 text-civic-600" />
                <span className="text-sm font-medium text-civic-700">{user.username}</span>
                {!isGovernment && (
                  <span className="rounded-full bg-teal-100 px-2 py-0.5 text-xs font-bold text-teal-700">
                    {user.points} pts
                  </span>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)}>
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login"><Button variant="ghost" size="sm">{t('nav.login')}</Button></Link>
              <Link to="/signup"><Button size="sm">{t('nav.signup')}</Button></Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-civic-600 hover:bg-civic-50 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/30 bg-white/90 backdrop-blur-xl lg:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              {allLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium',
                    location.pathname === link.to ? 'bg-teal-50 text-teal-700' : 'text-civic-700'
                  )}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="flex gap-2 pt-2">
                  <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full" size="sm">{t('nav.login')}</Button>
                  </Link>
                  <Link to="/signup" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full" size="sm">{t('nav.signup')}</Button>
                  </Link>
                </div>
              )}
              {user && (
                <div className="border-t border-civic-100 mt-4 pt-4 space-y-2">
                  <div className="flex items-center justify-between px-4 py-2">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-civic-600" />
                      <span className="text-sm font-semibold text-civic-700">{user.username}</span>
                    </div>
                    {!isGovernment && (
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 text-xs font-bold text-teal-700">
                        {user.points} pts
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" size="sm" onClick={() => { setMobileOpen(false); setSettingsOpen(true) }}>
                      <Settings className="h-4 w-4 mr-2" /> Settings
                    </Button>
                    <Button variant="ghost" className="flex-1 text-red-600 hover:text-red-700" size="sm" onClick={() => { setMobileOpen(false); logout() }}>
                      <LogOut className="h-4 w-4 mr-2" /> Logout
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Account Settings Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { if (!deletingAccount) setSettingsOpen(false) }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-white/90 p-6 shadow-2xl backdrop-blur-xl"
            >
              <button
                disabled={deletingAccount}
                onClick={() => setSettingsOpen(false)}
                className="absolute right-4 top-4 rounded-full p-1 text-civic-400 hover:bg-civic-50 hover:text-civic-600"
              >
                <X className="h-5 w-5" />
              </button>

              <h2 className="font-sora text-2xl font-bold text-civic-900 mb-6">Account Settings</h2>

              {!confirmDelete ? (
                <div className="space-y-6">
                  {/* User info */}
                  <div className="space-y-4 rounded-2xl bg-civic-50/50 p-4 border border-civic-100/50">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-civic-700 text-lg font-bold text-white">
                        {user?.username?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-sora font-semibold text-civic-800">{user?.username}</p>
                        <p className="text-xs text-civic-500">{user?.email}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-civic-100">
                      <div>
                        <span className="text-xs text-civic-400 block font-medium uppercase">Role</span>
                        <span className="text-sm font-semibold text-civic-700 capitalize">{user?.role}</span>
                      </div>
                      {!isGovernment && (
                        <div>
                          <span className="text-xs text-civic-400 block font-medium uppercase">Points</span>
                          <span className="text-sm font-bold text-teal-600">{user?.points} pts</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Region */}
                  <div>
                    <label className="text-sm font-medium text-civic-700 block mb-1">Region</label>
                    <div className="flex items-center gap-2 rounded-xl bg-civic-100/50 px-3 py-2 border border-civic-200">
                      <MapPin className="h-4 w-4 text-civic-600" />
                      <span className="text-sm font-semibold text-civic-700">{user?.region}</span>
                    </div>
                  </div>

                  {/* Danger zone */}
                  <div className="rounded-2xl border border-red-200/60 bg-red-50/40 p-4">
                    <h3 className="font-sora text-sm font-semibold text-red-800 flex items-center gap-2 mb-2">
                      <ShieldAlert className="h-4 w-4" /> Danger Zone
                    </h3>
                    <p className="text-xs text-red-700 mb-4">
                      Delete your account and all associated data permanently. This cannot be undone.
                    </p>
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => setConfirmDelete(true)}
                    >
                      Delete Account
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mx-auto">
                    <ShieldAlert className="h-6 w-6" />
                  </div>

                  <div className="text-center space-y-2">
                    <h3 className="font-sora font-bold text-lg text-slate-900">Are you absolutely sure?</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      This action will permanently delete your account, your points history, and all issues you have reported. You will be instantly logged out and your data will be permanently removed.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Button
                      variant="destructive"
                      className="w-full"
                      disabled={deletingAccount}
                      onClick={async () => {
                        setDeletingAccount(true)
                        const res = await deleteAccount()
                        setDeletingAccount(false)
                        if (res.error) {
                          alert(res.error)
                        } else {
                          setSettingsOpen(false)
                          setConfirmDelete(false)
                        }
                      }}
                    >
                      {deletingAccount ? 'Deleting...' : 'Yes, delete my account'}
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={deletingAccount}
                      onClick={() => setConfirmDelete(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </nav>
  )
}
