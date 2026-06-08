import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { CiviBot } from '@/components/civibot/CiviBot'
import { useAuth } from '@/contexts/AuthContext'
import { DEMO_CREDENTIALS } from '@/lib/mock-data'
import { getSupabase } from '@/lib/supabase'   // ✅ ADDED

export default function LoginPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // ✅ EMAIL LOGIN
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login(email, password)

    setLoading(false)

    if (result.error) {
      setError(result.error)
    } else {
      navigate('/')
    }
  }

  // ✅ GOOGLE LOGIN (NEW)
  async function handleGoogleLogin() {
    const supabase = getSupabase()
    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    })

    if (error) {
      setError(error.message)
    }
  }

  // Demo fill
  function fillDemo(role: 'citizen' | 'government') {
    const creds = DEMO_CREDENTIALS[role]
    setEmail(creds.email)
    setPassword(creds.password)
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <CiviBot
          message="Welcome back! Sign in to continue making your city better."
          size="sm"
          className="mb-6"
        />

        <Card>
          <CardHeader>
            <CardTitle>{t('auth.login')}</CardTitle>
            <CardDescription>Access your SmartNagar account</CardDescription>
          </CardHeader>

          <CardContent>
            {/* EMAIL LOGIN FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-civic-700">
                  {t('auth.email')}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-civic-700">
                  {t('auth.password')}
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t('common.loading') : t('auth.loginBtn')}
              </Button>
            </form>

            {/* 🔥 GOOGLE LOGIN BUTTON */}
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogleLogin}
              >
                Continue with Google
              </Button>
            </div>

            {/* DEMO LOGIN */}
            <div className="mt-6 rounded-xl bg-civic-50 p-4">
              <p className="text-xs font-semibold text-civic-600 mb-2">
                Demo Credentials
              </p>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo('citizen')}
                >
                  Citizen
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo('government')}
                >
                  Government
                </Button>
              </div>
            </div>

            {/* SIGNUP LINK */}
            <p className="mt-6 text-center text-sm text-civic-600">
              {t('auth.noAccount')}{' '}
              <Link
                to="/signup"
                className="font-medium text-teal-600 hover:text-teal-700"
              >
                {t('nav.signup')}
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}