import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ui/Toast'
import Header from '../components/layout/Header'
import Toggle from '../components/ui/Toggle'
import Button from '../components/ui/Button'

export default function Settings() {
  const { user, logout, updateSession } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [shareEnabled, setShareEnabled] = useState(user.shareEnabled || false)

  async function handleShareToggle(value) {
    if (value) {
      const ok = window.confirm('다른 반 구성원이 내 성경 읽기 현황을 볼 수 있게 됩니다. 공유하시겠습니까?')
      if (!ok) return
    }

    const { error } = await supabase
      .from('users')
      .update({ share_enabled: value })
      .eq('id', user.userId)

    if (error) {
      toast('설정 변경에 실패했습니다', 'error')
      return
    }

    setShareEnabled(value)
    updateSession({ shareEnabled: value })
    toast(value ? '공유가 활성화되었습니다' : '공유가 비활성화되었습니다')
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="pb-24">
      <Header title="설정" />
      <div className="px-4 py-4 max-w-lg mx-auto space-y-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white text-lg font-bold">
              {user.nickname[0]}
            </div>
            <div>
              <p className="text-base font-semibold text-slate-800">{user.nickname}</p>
              <p className="text-xs text-slate-500">{user.isAdmin ? '관리자' : '학생'}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-800 mb-3">경건생활 공유</h3>
          <Toggle
            checked={shareEnabled}
            onChange={handleShareToggle}
            label="경건생활 공유하기"
          />
          <p className="text-xs text-slate-400 mt-2">
            활성화하면 다른 반 구성원이 내 성경 읽기 현황을 볼 수 있습니다.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-2">
          <Link
            to="/share"
            className="block w-full text-left py-3 px-1 text-sm text-slate-700 border-b border-slate-100"
          >
            공유 캘린더 →
          </Link>
          {user.isAdmin && (
            <Link
              to="/admin"
              className="block w-full text-left py-3 px-1 text-sm text-primary font-medium"
            >
              관리자 메뉴 →
            </Link>
          )}
        </div>

        <Button onClick={handleLogout} variant="danger" className="w-full">
          로그아웃
        </Button>
      </div>
    </div>
  )
}
