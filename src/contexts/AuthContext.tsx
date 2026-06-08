/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react'

import type { User } from '@/types'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import {
  demoLogin,
  getDemoUser,
  setDemoUser,
  deleteDemoAccount,
  findDemoUserById,
  checkDemoUserExists,
  addDemoUser,
} from '@/lib/mock-data'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (
    email: string,
    password: string
  ) => Promise<{ error?: string }>
  signup: (data: {
    email: string
    password: string
    username: string
    region: string
  }) => Promise<{ error?: string }>
  logout: () => Promise<void>
  deleteAccount: () => Promise<{ error?: string }>
  isGovernment: boolean
  isCitizen: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({
  children,
}: {
  children: ReactNode
}) {
  const userRef = useRef<User | null>(null)

  const [user, setUser] = useState<User | null>(() => {
    if (!isSupabaseConfigured) {
      const stored = localStorage.getItem('smartnagar_demo_user')
      if (stored) {
        const demoUser = findDemoUserById(stored)
        if (demoUser) {
          setDemoUser(demoUser)
          return demoUser
        }
      }
      return getDemoUser()
    }
    return null
  })
  const [loading, setLoading] = useState(isSupabaseConfigured)

  // Keep ref in sync with user state so deleteAccount always targets the current user
  useEffect(() => {
    userRef.current = user
  }, [user])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return
    }

    const supabase = getSupabase()!

    const fetchProfile = async (authUser: { id: string; email?: string } | null | undefined) => {
      if (!authUser) {
        setUser(null)
        setLoading(false)
        return
      }

      try {
        const { data: profile, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .maybeSingle()

        if (error) {
          console.error('Profile fetch error:', error)
        }

        // If profile exists
        if (profile) {
          setUser(profile as User)
        } else {
          // fallback user
          setUser({
            id: authUser.id,
            email: authUser.email,
            username: authUser.email?.split('@')[0] || 'User',
            region: '',
            role: 'citizen',
            points: 0,
            badges: [],
            created_at: new Date().toISOString(),
          } as User)
        }
      } catch (err) {
        console.error(err)
      }

      setLoading(false)
    }

    // Initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      fetchProfile(session?.user)
    })

    // Auth listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      fetchProfile(session?.user)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      if (isSupabaseConfigured) {
        const supabase = getSupabase()!

        let { error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          })

        if (error) {
          // If it's one of the demo credentials, auto-provision the user in Supabase
          const isDemoCitizen = email === 'citizen@smartnagar.demo' && password === 'demo123'
          const isDemoGov = email === 'admin@smartnagar.demo' && password === 'demo123'

          if (isDemoCitizen || isDemoGov) {
            const role = isDemoCitizen ? 'citizen' : 'government'
            const username = isDemoCitizen ? 'Priya Sharma' : 'Municipal Admin'
            const region = isDemoCitizen ? 'Andheri West' : 'Mumbai Central'

            try {
              const signUpResult = await supabase.auth.signUp({
                email,
                password,
              })

              if (!signUpResult.error && signUpResult.data.user) {
                await supabase.from('users').upsert({
                  id: signUpResult.data.user.id,
                  email,
                  username,
                  region,
                  role,
                })

                const retry = await supabase.auth.signInWithPassword({ email, password })
                if (!retry.error) {
                  return {}
                }
                error = retry.error
              } else if (signUpResult.error) {
                error = signUpResult.error
              }
            } catch (signupErr) {
              return { error: signupErr instanceof Error ? signupErr.message : 'Auto-provisioning failed' }
            }
          }
          return { error: error?.message || 'Login failed' }
        }

        return {}
      }

      const demoUser = demoLogin(email, password)

      if (!demoUser) {
        return {
          error:
            'Invalid credentials. Try citizen@smartnagar.demo / demo123',
        }
      }

      localStorage.setItem(
        'smartnagar_demo_user',
        demoUser.id
      )

      setUser(demoUser)

      return {}
    },
    []
  )

  const signup = useCallback(
    async (data: {
      email: string
      password: string
      username: string
      region: string
    }) => {
      if (isSupabaseConfigured) {
        const supabase = getSupabase()!

        const { data: authData, error } =
          await supabase.auth.signUp({
            email: data.email,
            password: data.password,
          })

        if (error) {
          return { error: error.message }
        }

        if (authData.user) {
          const { error: insertError } = await supabase
            .from('users')
            .upsert({
              id: authData.user.id,
              email: data.email,
              username: data.username,
              region: data.region,
              role: 'citizen',
            })

          if (insertError) {
            console.error(insertError)
          }
        }

        return {}
      }

      const exists = checkDemoUserExists(data.email)

      if (exists) {
        return {
          error: 'An account with this email already exists',
        }
      }

      const newUser: User = {
        id: `user-${Date.now()}`,
        email: data.email,
        username: data.username,
        region: data.region,
        role: 'citizen',
        points: 0,
        badges: [],
        created_at: new Date().toISOString(),
      }

      addDemoUser(newUser)

      setDemoUser(newUser)

      localStorage.setItem(
        'smartnagar_demo_user',
        newUser.id
      )

      setUser(newUser)

      return {}
    },
    []
  )

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await getSupabase()!.auth.signOut()
    }

    setDemoUser(null)
    localStorage.removeItem('smartnagar_demo_user')
    userRef.current = null
    setUser(null)
  }, [])

  const deleteAccount = useCallback(async () => {
    // Always use the ref to get the current user — avoids stale closure from useCallback dependency
    const currentUser = userRef.current

    if (isSupabaseConfigured) {
      const supabase = getSupabase()!

      try {
        const { error } = await supabase.rpc('delete_user_account')
        if (error) return { error: error.message }
      } catch (err) {
        return { error: err instanceof Error ? err.message : 'Failed to delete account' }
      }

      await logout()
      return {}
    }

    // Demo mode
    if (!currentUser) return { error: 'No user session found' }

    try {
      deleteDemoAccount(currentUser.id)
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to delete account data' }
    }

    await logout()
    return {}
  }, [logout])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        deleteAccount,
        isGovernment:
          user?.role === 'government' ||
          user?.role === 'admin',
        isCitizen: user?.role === 'citizen',
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)

  if (!ctx) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    )
  }

  return ctx
}