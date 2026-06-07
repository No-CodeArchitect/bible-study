import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Header from '../components/layout/Header'
import Spinner from '../components/ui/Spinner'
import VerseTyping from '../components/curriculum/VerseTyping'
import VerseImageCard from '../components/curriculum/VerseImageCard'

export default function CurriculumDetail() {
  const { week } = useParams()
  const [searchParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [tab, setTab] = useState(searchParams.get('tab') === 'image' ? 'image' : 'typing')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('curriculum')
      .select('*')
      .eq('week_number', parseInt(week))
      .single()
      .then(({ data }) => {
        setData(data)
        setLoading(false)
      })
  }, [week])

  if (loading) return <><Header title="로딩 중..." showBack /><Spinner size="lg" /></>
  if (!data) return <><Header title="없음" showBack /><p className="text-center py-10 text-slate-500">주차 정보를 찾을 수 없습니다</p></>

  const hasVerse = !!data.verse_text

  return (
    <div className="pb-24">
      <Header title={`${data.week_number}주차 · ${data.title}`} showBack />
      <div className="px-4 py-4 max-w-lg mx-auto">
        {hasVerse ? (
          <>
            <div className="flex gap-1 mb-4 bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => setTab('typing')}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors min-h-[44px]
                  ${tab === 'typing' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}
              >
                암송 연습
              </button>
              <button
                onClick={() => setTab('image')}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors min-h-[44px]
                  ${tab === 'image' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}
              >
                이미지 생성
              </button>
            </div>
            {tab === 'typing' ? (
              <VerseTyping verseText={data.verse_text} verseRef={data.verse_reference} />
            ) : (
              <VerseImageCard verseRef={data.verse_reference} verseText={data.verse_text} />
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <p className="text-slate-500 text-sm">이 주차의 암송 구절이 아직 등록되지 않았습니다.</p>
            <p className="text-slate-400 text-xs mt-2">관리자가 등록하면 자동으로 표시됩니다.</p>
          </div>
        )}
      </div>
    </div>
  )
}
