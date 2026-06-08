import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ArrowRight, MapPin, TrendingUp, Shield, Users, BarChart3, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CiviBot } from '@/components/civibot/CiviBot'
import { IssueCard } from '@/components/issues/IssueCard'
import { getDemoIssues } from '@/lib/mock-data'

const stats = [
  { label: 'Issues Reported', value: '1,247', icon: MapPin },
  { label: 'Resolved This Month', value: '89', icon: CheckCircle },
  { label: 'Active Citizens', value: '3,400+', icon: Users },
  { label: 'Resolution Rate', value: '78%', icon: BarChart3 },
]

const features = [
  { icon: MapPin, title: 'Pin & Report', desc: 'Mark exact locations on an interactive map with photo evidence.' },
  { icon: TrendingUp, title: 'Track Progress', desc: 'Follow your issue from report to resolution with live timeline updates.' },
  { icon: Shield, title: 'AI-Powered', desc: 'CiviBot analyzes photos to suggest category, urgency, and captions.' },
  { icon: Users, title: 'Community Driven', desc: 'Upvote, comment, and share issues to amplify civic voice.' },
]

export default function LandingPage() {
  const { t } = useTranslation()
  const recentIssues = getDemoIssues().slice(0, 3)

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-12 sm:pt-20">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-teal-200/30 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-civic-200/30 blur-3xl" />
        </div>
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-1.5 text-sm font-medium text-teal-700">
                🤖 Powered by CiviBot AI
              </span>
              <h1 className="mt-6 font-sora text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                <span className="gradient-text">{t('hero.title')}</span>
              </h1>
              <p className="mt-6 text-lg text-civic-600 leading-relaxed max-w-lg">
                {t('hero.subtitle')}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/report">
                  <Button size="lg" className="gap-2">
                    {t('hero.cta')} <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/nearby">
                  <Button variant="secondary" size="lg">{t('hero.explore')}</Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="glass-card overflow-hidden p-2">
                <img
                  src="https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800"
                  alt="City skyline"
                  className="rounded-xl w-full h-64 sm:h-80 object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6">
                <CiviBot message="Welcome! I'm CiviBot — your civic guide. Let's make our city better together!" size="sm" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card text-center p-6"
            >
              <stat.icon className="mx-auto h-6 w-6 text-teal-600" />
              <p className="mt-3 font-sora text-2xl font-bold text-civic-900">{stat.value}</p>
              <p className="mt-1 text-sm text-civic-600">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-4">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center font-sora text-3xl font-bold text-civic-900">How SmartNagar Works</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50">
                  <f.icon className="h-6 w-6 text-teal-600" />
                </div>
                <h3 className="mt-4 font-sora font-semibold text-civic-900">{f.title}</h3>
                <p className="mt-2 text-sm text-civic-600">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Issues */}
      <section className="px-4">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between">
            <h2 className="font-sora text-2xl font-bold text-civic-900">Recent Civic Issues</h2>
            <Link to="/nearby" className="text-sm font-medium text-teal-600 hover:text-teal-700">
              View all →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentIssues.map((issue, i) => (
              <IssueCard key={issue.id} issue={issue} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4">
        <div className="mx-auto max-w-4xl">
          <div className="civic-gradient-bg rounded-3xl p-8 sm:p-12 text-center text-white">
            <h2 className="font-sora text-3xl font-bold">Ready to make a difference?</h2>
            <p className="mt-4 text-white/80 max-w-lg mx-auto">
              Join thousands of citizens reporting and resolving civic issues in their communities.
            </p>
            <Link to="/signup" className="mt-8 inline-block">
              <Button variant="secondary" size="lg">Get Started Free</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
