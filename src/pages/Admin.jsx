import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ui/Toast'
import Header from '../components/layout/Header'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

export default function Admin() {
  const { user } = useAuth()
  const toast = useToast()
  const [tab, setTab] = useState('curriculum')
  const [weeks, setWeeks] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    const [wRes, mRes] = await Promise.all([
      supabase.from('curriculum').select('*').order('scheduled_date', { ascending: true }),
      supabase.from('users').select('id, nickname, is_admin, share_enabled, created_at').order('created_at', { ascending: true }),
    ])
    setWeeks(wRes.data || [])
    setMembers(mRes.data || [])
    setLoading(false)
  }

  function updateWeek(id, field, value) {
    setWeeks((prev) => prev.map((w) => w.id === id ? { ...w, [field]: value } : w))
  }

  async function saveWeek(w) {
    setSaving(true)
    const { error } = await supabase
      .from('curriculum')
      .update({
        scheduled_date: w.scheduled_date,
        title: w.title,
        verse_reference: w.verse_reference,
        verse_text: w.verse_text,
        is_off: w.is_off,
        week_number: w.week_number,
        updated_at: new Date().toISOString(),
      })
      .eq('id', w.id)

    if (error) toast('저장 실패', 'error')
    else toast('저장되었습니다')
    setSaving(false)
  }

  async function addWeek() {
    const maxWeek = Math.max(0, ...weeks.filter((w) => w.week_number).map((w) => w.week_number))
    const { data, error } = await supabase
      .from('curriculum')
      .insert({
        week_number: maxWeek + 1,
        scheduled_date: new Date().toISOString().slice(0, 10),
        title: '새 주차',
      })
      .select()
      .single()
    if (error) { toast('추가 실패', 'error'); return }
    setWeeks((prev) => [...prev, data])
    toast('주차가 추가되었습니다')
  }

  async function deleteWeek(id) {
    if (!window.confirm('이 주차를 삭제하시겠습니까?')) return
    const { error } = await supabase.from('curriculum').delete().eq('id', id)
    if (error) { toast('삭제 실패', 'error'); return }
    setWeeks((prev) => prev.filter((w) => w.id !== id))
    toast('삭제되었습니다')
  }

  async function deleteMember(id, nickname) {
    if (!window.confirm(`"${nickname}" 계정을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`)) return
    const { error } = await supabase.from('users').delete().eq('id', id)
    if (error) { toast('삭제 실패', 'error'); return }
    setMembers((prev) => prev.filter((m) => m.id !== id))
    toast('삭제되었습니다')
  }

  if (!user.isAdmin) return <><Header title="접근 불가" showBack /><p className="text-center py-16 text-slate-500">관리자만 접근할 수 있습니다.</p></>
  if (loading) return <><Header title="관리자" showBack /><Spinner size="lg" /></>

  return (
    <div className="pb-24">
      <Header title="관리자 페이지" showBack />
      <div className="px-4 py-4 max-w-lg mx-auto">
        <div className="flex gap-1 mb-4 bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setTab('curriculum')}
            className={`flex-1 py-2 rounded-md text-sm font-medium min-h-[44px] ${tab === 'curriculum' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}
          >
            커리큘럼
          </button>
          <button
            onClick={() => setTab('members')}
            className={`flex-1 py-2 rounded-md text-sm font-medium min-h-[44px] ${tab === 'members' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}
          >
            멤버 관리
          </button>
        </div>

        {tab === 'curriculum' && (
          <div className="space-y-3">
            {weeks.map((w) => (
              <div key={w.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={w.week_number || ''}
                    onChange={(e) => updateWeek(w.id, 'week_number', e.target.value ? parseInt(e.target.value) : null)}
                    className="w-16 px-2 py-1 border border-slate-200 rounded text-sm text-center"
                    placeholder="주차"
                  />
                  <input
                    type="date"
                    value={w.scheduled_date}
                    onChange={(e) => updateWeek(w.id, 'scheduled_date', e.target.value)}
                    className="flex-1 px-2 py-1 border border-slate-200 rounded text-sm"
                  />
                  <label className="flex items-center gap-1 text-xs text-slate-500">
                    <input
                      type="checkbox"
                      checked={w.is_off}
                      onChange={(e) => updateWeek(w.id, 'is_off', e.target.checked)}
                    />
                    휴강
                  </label>
                </div>
                <input
                  type="text"
                  value={w.title}
                  onChange={(e) => updateWeek(w.id, 'title', e.target.value)}
                  className="w-full px-2 py-1 border border-slate-200 rounded text-sm"
                  placeholder="주제"
                />
                <input
                  type="text"
                  value={w.verse_reference || ''}
                  onChange={(e) => updateWeek(w.id, 'verse_reference', e.target.value)}
                  className="w-full px-2 py-1 border border-slate-200 rounded text-sm"
                  placeholder="구절 출처 (예: 요 15:5)"
                />
                <textarea
                  value={w.verse_text || ''}
                  onChange={(e) => updateWeek(w.id, 'verse_text', e.target.value)}
                  className="w-full px-2 py-1 border border-slate-200 rounded text-sm resize-none"
                  rows={2}
                  placeholder="구절 본문"
                />
                <div className="flex gap-2">
                  <Button onClick={() => saveWeek(w)} className="flex-1 text-xs" disabled={saving}>저장</Button>
                  <Button onClick={() => deleteWeek(w.id)} variant="danger" className="text-xs">삭제</Button>
                </div>
              </div>
            ))}
            <Button onClick={addWeek} variant="secondary" className="w-full">+ 주차 추가</Button>
          </div>
        )}

        {tab === 'members' && (
          <div className="space-y-2">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {m.nickname[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {m.nickname} {m.is_admin && <span className="text-xs text-primary">(관리자)</span>}
                    </p>
                    <p className="text-xs text-slate-400">
                      가입: {m.created_at?.slice(0, 10)} · 공유: {m.share_enabled ? 'ON' : 'OFF'}
                    </p>
                  </div>
                </div>
                {!m.is_admin && (
                  <Button onClick={() => deleteMember(m.id, m.nickname)} variant="danger" className="text-xs px-3">
                    삭제
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
