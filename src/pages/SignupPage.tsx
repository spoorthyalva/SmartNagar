import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CiviBot } from '@/components/civibot/CiviBot'
import { useAuth } from '@/contexts/AuthContext'
import { getPasswordStrength } from '@/lib/utils'
import { REGIONS } from '@/types'

export default function SignupPage() {
  const { t } = useTranslation()
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', username: '', region: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const strength = getPasswordStrength(form.password)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.region) { setError('Please select a region'); return }
    setError('')
    setLoading(true)
    const result = await signup(form)
    setLoading(false)
    if (result.error) {
      setError(result.error)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <CiviBot message="Join SmartNagar! Select your region so we can route issues to the right department." size="sm" className="mb-6" />
        <Card>
          <CardHeader>
            <CardTitle>{t('auth.signup')}</CardTitle>
            <CardDescription>Create your citizen account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-civic-700">{t('auth.username')}</label>
                <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-civic-700">{t('auth.email')}</label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-civic-700">{t('auth.password')}</label>
                <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required className="mt-1" />
                {form.password && (
                  <div className="mt-2">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 rounded-full bg-civic-100">
                        <div className={`h-full rounded-full transition-all ${strength.color}`} style={{ width: `${strength.score}%` }} />
                      </div>
                      <span className="text-xs font-medium text-civic-600">{strength.label}</span>
                    </div>
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-civic-700">{t('auth.region')}</label>
                <Select value={form.region} onValueChange={(v) => setForm({ ...form, region: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select region" /></SelectTrigger>
                  <SelectContent>
                    {REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t('common.loading') : t('auth.signupBtn')}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-civic-600">
              {t('auth.hasAccount')}{' '}
              <Link to="/login" className="font-medium text-teal-600 hover:text-teal-700">{t('nav.login')}</Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
