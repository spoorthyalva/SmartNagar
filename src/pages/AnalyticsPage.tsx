import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CiviBot, CiviBotFloating } from '@/components/civibot/CiviBot'
import { DEMO_ANALYTICS, CIVIBOT_TIPS } from '@/lib/mock-data'

const COLORS = ['#0D9488', '#1E3A5F', '#14B8A6', '#0369A1', '#2DD4BF', '#0EA5E9', '#64748B']

export default function AnalyticsPage() {
  const { t } = useTranslation()
  const data = DEMO_ANALYTICS
  const [tip] = useState(() => CIVIBOT_TIPS[Math.floor(Math.random() * CIVIBOT_TIPS.length)])

  const statCards = [
    { title: t('analytics.totalIssues'), value: data.totalIssues.toLocaleString(), color: 'from-civic-700 to-civic-600' },
    { title: t('analytics.resolvedMonth'), value: data.resolvedThisMonth.toString(), color: 'from-teal-600 to-teal-500' },
    { title: t('analytics.avgResolution'), value: `${data.avgResolutionDays} days`, color: 'from-civic-600 to-teal-600' },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-sora text-3xl font-bold text-civic-900">{t('analytics.title')}</h1>
          <p className="mt-2 text-civic-600">Public transparency dashboard for civic issue data</p>
        </div>
        <CiviBot message={tip} size="sm" mood="tip" />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {statCards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="overflow-hidden">
              <div className={`h-1 bg-gradient-to-r ${card.color}`} />
              <CardContent className="pt-6">
                <p className="text-sm text-civic-600">{card.title}</p>
                <p className="mt-2 font-sora text-3xl font-bold text-civic-900">{card.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t('analytics.byRegion')}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.issuesByRegion}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="region" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="count" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t('analytics.byCategory')}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.issuesByCategory}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                >
                  {data.issuesByCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>{t('analytics.resolutionRate')}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.resolutionRateOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="rate" stroke="#0D9488" strokeWidth={3} dot={{ fill: '#0D9488', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <CiviBotFloating tip={tip} />
    </div>
  )
}
