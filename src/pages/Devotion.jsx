import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ui/Toast'
import { getKSTDateString, formatKoreanDate } from '../lib/date'
import Header from '../components/layout/Header'
import Toggle from '../components/ui/Toggle'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

export default function Devotion() {
  const { user } = useAuth()
  const toast = useToast()
  const [searchParams] = useSearchParams()
  const dateParam = searchParams.get('date')
  const today = getKSTDateString()
  const targetDate = dateParam || today

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    bible_done: false,
    bible_range: '',
    prayer_done: false,
    prayer_minutes: '',
    prayer_memo: '',
  })

  useEffect(() => {
    setLoading(true)
    supabase
      .from('devotion_logs')
      .select('*')
      .eq('user_id', user.userId)
      .eq('log_date', targetDate)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setForm({
            bible_done: data.bible_done || false,
            bible_range: data.bible_range || '',
            prayer_done: data.prayer_done || false,
            prayer_minutes: data.prayer_minutes ?? '',
            prayer_memo: data.prayer_memo || '',
          })
        } else {
          setForm({ bible_done: false, bible_range: '', prayer_done: false, prayer_minutes: '', prayer_memo: '' })
        }
        setLoading(false)
      })
  }, [targetDate, user.userId])

  async function handleSave() {
    setSaving(true)
    const payload = {
      user_id: user.userId,
      log_date: targetDate,
      bible_done: form.bible_done,
      bible_range: form.bible_range || null,
      prayer_done: form.prayer_done,
      prayer_minutes: form.prayer_minutes ? parseInt(form.prayer_minutes) : null,
      prayer_memo: form.prayer_memo || null,
      updated_at: new Date().toISOString(),
    }
    const { error } = await supabase
      .from('devotion_logs')
      .upsert(payload, { onConflict: 'user_id,log_date' })

    if (error) {
      toast('저장에 실패했습니다', 'error')
    } else {
      toast('저장되었습니다')
    }
    setSaving(false)
  }

  if (loading) return <><Header title="경건 체크리스트" /><Spinner size="lg" /></>

  return (
    <div className="pb-24">
      <Header title="경건 체크리스트" />
      <div className="px-4 py-4 max-w-lg mx-auto space-y-4">
        <div className="text-center">
          <h2 className="text-base font-semibold text-slate-800">{formatKoreanDate(targetDate)}</h2>
          {targetDate !== today && (
            <p className="text-xs text-primary mt-1">과거 날짜 수정 모드</p>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
          <Toggle
            checked={form.bible_done}
            onChange={(v) => setForm({ ...form, bible_done: v })}
            label="성경 읽기"
          />
          {form.bible_done && (
            <div className="ml-15 pl-4 border-l-2 border-success/30">
              <label className="block text-xs text-slate-500 mb-1">오늘 읽은 범위</label>
              <input
                type="text"
                value={form.bible_range}
                onChange={(e) => setForm({ ...form, bible_range: e.target.value })}
                placeholder="예: 창 1-3, 시 23"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          )}

          <hr className="border-slate-100" />

          <Toggle
            checked={form.prayer_done}
            onChange={(v) => setForm({ ...form, prayer_done: v })}
            label="기도하기"
          />
          {form.prayer_done && (
            <div className="ml-15 pl-4 border-l-2 border-success/30 space-y-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">기도 시간 (분)</label>
                <input
                  type="number"
                  value={form.prayer_minutes}
                  onChange={(e) => setForm({ ...form, prayer_minutes: e.target.value })}
                  placeholder="예: 15"
                  min="0"
                  className="w-24 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">기도 내용 메모 (비공개)</label>
                <textarea
                  value={form.prayer_memo}
                  onChange={(e) => setForm({ ...form, prayer_memo: e.target.value })}
                  placeholder="기도 내용을 기록하세요..."
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
          )}
        </div>

        <Button onClick={handleSave} className="w-full" disabled={saving}>
          {saving ? '저장 중...' : '저장'}
        </Button>
      </div>
    </div>
  )
}
