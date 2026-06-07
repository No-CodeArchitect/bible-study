import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ui/Toast'
import { getKSTDateString, formatKoreanDate } from '../lib/date'
import Toggle from '../components/ui/Toggle'
import Spinner from '../components/ui/Spinner'

export default function Home() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [currentWeek, setCurrentWeek] = useState(null)
  const [devotion, setDevotion] = useState(null)
  const [recentDays, setRecentDays] = useState([])
  const [loading, setLoading] = useState(true)
  const today = getKSTDateString()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [weekRes, devRes, recentRes] = await Promise.all([
        supabase
          .from('curriculum')
          .select('*')
          .eq('is_off', false)
          .lte('scheduled_date', today)
          .order('scheduled_date', { ascending: false })
          .limit(1),
        supabase
          .from('devotion_logs')
          .select('*')
          .eq('user_id', user.userId)
          .eq('log_date', today)
          .maybeSingle(),
        supabase
          .from('devotion_logs')
          .select('log_date, bible_done, prayer_done')
          .eq('user_id', user.userId)
          .gte('log_date', new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10))
          .lte('log_date', today)
          .order('log_date', { ascending: true }),
      ])

      if (weekRes.data?.length) setCurrentWeek(weekRes.data[0])
      setDevotion(devRes.data)

      const days = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000)
        const ds = d.toISOString().slice(0, 10)
        const log = recentRes.data?.find((r) => r.log_date === ds)
        days.push({ date: ds, day: d.getDate(), dow: ['일','월','화','수','목','금','토'][d.getDay()], log })
      }
      setRecentDays(days)
    } catch {
      toast('데이터를 불러오지 못했습니다', 'error')
    }
    setLoading(false)
  }

  async function quickToggle(field) {
    const newVal = !(devotion?.[field])
    const payload = {
      user_id: user.userId,
      log_date: today,
      [field]: newVal,
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabase
      .from('devotion_logs')
      .upsert(payload, { onConflict: 'user_id,log_date' })

    if (error) {
      toast('저장에 실패했습니다', 'error')
      return
    }
    setDevotion((prev) => ({ ...prev, ...payload }))
    toast('저장되었습니다')
  }

  if (loading) return <Spinner size="lg" />

  return (
    <div className="px-4 py-5 pb-24 max-w-lg mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-800">목감신일교회 생활반</h1>
          <p className="text-xs text-slate-500">{formatKoreanDate(today)}</p>
        </div>
        <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
          {user.nickname[0]}
        </div>
      </div>

      {currentWeek && (
        <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              {currentWeek.week_number}주차
            </span>
            <h2 className="text-sm font-semibold text-slate-800">{currentWeek.title}</h2>
          </div>
          {currentWeek.verse_reference && (
            <p className="text-xs text-slate-500 mb-1">{currentWeek.verse_reference}</p>
          )}
          {currentWeek.verse_text && (
            <p className="text-sm text-slate-600 mb-4 line-clamp-2">{currentWeek.verse_text}</p>
          )}
          <div className="flex gap-2">
            {currentWeek.verse_text && (
              <>
                <button
                  onClick={() => navigate(`/curriculum/${currentWeek.week_number}`)}
                  className="flex-1 text-center py-2 bg-primary text-white text-sm rounded-lg font-medium"
                >
                  암송 연습 시작
                </button>
                <button
                  onClick={() => navigate(`/curriculum/${currentWeek.week_number}?tab=image`)}
                  className="flex-1 text-center py-2 bg-accent/20 text-accent text-sm rounded-lg font-medium"
                >
                  이미지 만들기
                </button>
              </>
            )}
            {!currentWeek.verse_text && (
              <button
                onClick={() => navigate('/curriculum')}
                className="flex-1 text-center py-2 bg-slate-100 text-slate-600 text-sm rounded-lg font-medium"
              >
                커리큘럼 보기
              </button>
            )}
          </div>
        </section>
      )}

      <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <h2 className="text-sm font-semibold text-slate-800 mb-3">오늘 경건 체크</h2>
        <div className="space-y-2">
          <Toggle
            checked={!!devotion?.bible_done}
            onChange={() => quickToggle('bible_done')}
            label="성경 읽기"
          />
          <Toggle
            checked={!!devotion?.prayer_done}
            onChange={() => quickToggle('prayer_done')}
            label="기도하기"
          />
        </div>
        <Link to="/devotion" className="block text-xs text-primary font-medium mt-3">
          자세히 기록하기 →
        </Link>
      </section>

      <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <h2 className="text-sm font-semibold text-slate-800 mb-3">최근 7일</h2>
        <div className="flex justify-between">
          {recentDays.map((d) => {
            const done = d.log ? (d.log.bible_done ? 1 : 0) + (d.log.prayer_done ? 1 : 0) : 0
            const isToday = d.date === today
            return (
              <div key={d.date} className="flex flex-col items-center gap-1">
                <span className={`text-[10px] ${isToday ? 'text-primary font-bold' : 'text-slate-400'}`}>{d.dow}</span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium
                  ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''}
                  ${done === 2 ? 'bg-success/20 text-success' : done === 1 ? 'bg-warning/20 text-warning' : d.log ? 'bg-slate-100 text-slate-400' : 'bg-white text-slate-300'}`}
                >
                  {d.day}
                </div>
                <div className="flex gap-0.5">
                  {done >= 1 && <div className={`w-1.5 h-1.5 rounded-full ${done === 2 ? 'bg-success' : 'bg-warning'}`} />}
                  {done === 2 && <div className="w-1.5 h-1.5 rounded-full bg-success" />}
                  {done === 0 && d.log && <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
