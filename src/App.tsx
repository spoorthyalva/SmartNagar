import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { Navbar } from '@/components/layout/Navbar'
import LandingPage from '@/pages/LandingPage'
import FeedPage from '@/pages/FeedPage'
import SuccessStoriesPage from '@/pages/SuccessStoriesPage'
import MapPage from '@/pages/MapPage'
import AnalyticsPage from '@/pages/AnalyticsPage'
import LoginPage from '@/pages/LoginPage'
import SignupPage from '@/pages/SignupPage'
import ReportPage from '@/pages/ReportPage'
import IssueDetailPage from '@/pages/IssueDetailPage'
import LeaderboardPage from '@/pages/LeaderboardPage'
import AdminDashboard from '@/pages/AdminDashboard'

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-white/30 bg-white/50 backdrop-blur-sm py-8 px-4">
        <div className="mx-auto max-w-7xl flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-civic-700 to-teal-500">
              <span className="text-xs font-bold text-white">SN</span>
            </div>
            <span className="font-sora font-bold gradient-text">SmartNagar</span>
          </div>
          <p className="text-sm text-civic-500">© 2026 SmartNagar. Developed by Spoorthy Alva. Building better cities together.</p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppLayout>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/nearby" element={<FeedPage mode="nearby" />} />
              <Route path="/trending" element={<FeedPage mode="trending" />} />
              <Route path="/resolved" element={<FeedPage mode="resolved" />} />
              <Route path="/stories" element={<SuccessStoriesPage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/issues/:id" element={<IssueDetailPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </AppLayout>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
