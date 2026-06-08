/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { Notification } from '@/types'
import { useAuth } from '@/contexts/AuthContext'
import { getDemoNotifications, markDemoNotificationRead, subscribeToDemoNotifications } from '@/lib/mock-data'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  markAsRead: (id: string) => void
  markAllRead: () => void
  showToast: (message: string, type?: string) => void
}

const NotificationContext = createContext<NotificationContextType | null>(null)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [toast, setToast] = useState<{ message: string; type?: string } | null>(null)

  const loadNotifications = useCallback(async () => {
    if (!user) { setNotifications([]); return }

    if (isSupabaseConfigured) {
      const { data } = await getSupabase()!
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)
      setNotifications((data as Notification[]) || [])
    } else {
      setNotifications(getDemoNotifications(user.id))
    }
  }, [user])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadNotifications()
    })
    return () => {
      active = false
    }
  }, [loadNotifications])

  useEffect(() => {
    if (!user) return
    if (isSupabaseConfigured) {
      const channel = getSupabase()!
        .channel('notifications')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        }, (payload) => {
          const notif = payload.new as Notification
          setNotifications((prev) => [notif, ...prev])
          setToast({ message: notif.message, type: notif.type })
          setTimeout(() => setToast(null), 4000)
        })
        .subscribe()
      return () => { getSupabase()!.removeChannel(channel) }
    } else {
      const unsubscribe = subscribeToDemoNotifications((notif) => {
        if (notif.user_id === user.id) {
          setNotifications((prev) => [notif, ...prev])
          setToast({ message: notif.message, type: notif.type })
          setTimeout(() => setToast(null), 4000)
        }
      })
      return unsubscribe
    }
  }, [user])

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    if (isSupabaseConfigured) {
      getSupabase()!.from('notifications').update({ read: true }).eq('id', id)
    } else {
      markDemoNotificationRead(id)
    }
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const showToast = useCallback((message: string, type?: string) => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllRead, showToast }}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className={`fixed bottom-6 left-1/2 z-[100] max-w-md rounded-2xl border px-6 py-4 shadow-2xl backdrop-blur-xl transition-all duration-300 ${
              toast.type === 'comment'
                ? 'border-teal-200/50 bg-teal-50/95 text-teal-900 shadow-teal-500/10'
                : toast.type === 'upvote_milestone'
                ? 'border-pink-200/50 bg-pink-50/95 text-pink-900 shadow-pink-500/10'
                : toast.type === 'badge_unlocked'
                ? 'border-yellow-200/50 bg-yellow-50/95 text-yellow-900 shadow-yellow-500/10'
                : toast.type === 'status_change'
                ? 'border-blue-200/50 bg-blue-50/95 text-blue-900 shadow-blue-500/10'
                : 'border-slate-200/50 bg-white/95 text-slate-900 shadow-slate-500/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">
                {toast.type === 'comment'
                  ? '💬'
                  : toast.type === 'upvote_milestone'
                  ? '🎉'
                  : toast.type === 'badge_unlocked'
                  ? '🏆'
                  : toast.type === 'status_change'
                  ? '⚙️'
                  : '🤖'}
              </span>
              <p className="text-sm font-semibold">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider')
  return ctx
}
