import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Header from '../components/layout/Header'
import Spinner from '../components/ui/Spinner'

export default function Share() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('users')
      .select('id, nickname, share_enabled')
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setMembers(data || [])
        setLoading(false)
      })
  }, [])

  if (loading) return <><Header title="공유 캘린더" /><Spinner size="lg" /></>

  return (
    <div className="pb-24">
      <Header title="공유 캘린더" />
      <div className="px-4 py-4 max-w-lg mx-auto">
        <p className="text-xs text-slate-500 mb-4">경건생활을 공유하고 있는 반 구성원의 캘린더를 볼 수 있습니다.</p>
        <div className="grid grid-cols-2 gap-3">
          {members.map((m) => {
            const isMe = m.id === user.userId
            const canView = m.share_enabled || isMe
            return (
              <button
                key={m.id}
                onClick={() => canView && navigate(`/share/${m.id}`)}
                disabled={!canView}
                className={`flex items-center gap-3 p-4 rounded-xl border transition-colors min-h-[44px]
                  ${canView
                    ? 'bg-white border-success/30 hover:border-success shadow-sm cursor-pointer'
                    : 'bg-slate-50 border-slate-100 cursor-not-allowed'}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0
                  ${canView ? 'bg-primary text-white' : 'bg-slate-200 text-slate-400'}`}>
                  {m.nickname[0]}
                </div>
                <div className="text-left min-w-0">
                  <p className={`text-sm font-medium truncate ${canView ? 'text-slate-800' : 'text-slate-400'}`}>
                    {m.nickname}{isMe ? ' (나)' : ''}
                  </p>
                  {!canView && (
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      비공개
                    </p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
