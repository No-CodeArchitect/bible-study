import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './components/ui/Toast'
import TabBar from './components/layout/TabBar'
import Spinner from './components/ui/Spinner'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Curriculum from './pages/Curriculum'
import CurriculumDetail from './pages/CurriculumDetail'
import Devotion from './pages/Devotion'
import Calendar from './pages/Calendar'
import Share from './pages/Share'
import ShareDetail from './pages/ShareDetail'
import Settings from './pages/Settings'
import Admin from './pages/Admin'

function ProtectedLayout() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>
  if (!user) return <Navigate to="/login" replace />
  return (
    <div className="min-h-screen bg-slate-50">
      <Outlet />
      <TabBar />
    </div>
  )
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>
  if (user) return <Navigate to="/" replace />
  return children
}

function OfflineBanner() {
  const online = navigator.onLine
  if (online) return null
  return (
    <div className="fixed top-0 left-0 right-0 bg-warning text-white text-xs text-center py-1 z-50">
      인터넷 연결을 확인해주세요
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <OfflineBanner />
          <Routes>
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/curriculum" element={<Curriculum />} />
              <Route path="/curriculum/:week" element={<CurriculumDetail />} />
              <Route path="/devotion" element={<Devotion />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/share" element={<Share />} />
              <Route path="/share/:userId" element={<ShareDetail />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/admin" element={<Admin />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
