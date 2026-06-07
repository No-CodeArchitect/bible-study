import { useState, useMemo } from 'react'

export default function VerseTyping({ verseText, verseRef }) {
  const [input, setInput] = useState('')
  const [showVerse, setShowVerse] = useState(true)

  const comparison = useMemo(() => {
    const result = []
    for (let i = 0; i < verseText.length; i++) {
      if (i < input.length) {
        result.push({ char: verseText[i], status: input[i] === verseText[i] ? 'correct' : 'wrong' })
      } else {
        result.push({ char: verseText[i], status: 'pending' })
      }
    }
    return result
  }, [input, verseText])

  const correctCount = comparison.filter((c) => c.status === 'correct').length
  const progress = Math.round((correctCount / verseText.length) * 100)
  const completed = progress === 100

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">{verseRef}</h3>
        <button
          onClick={() => setShowVerse(!showVerse)}
          className="text-xs text-primary font-medium px-3 py-1 rounded-full bg-primary/10 min-h-[36px]"
        >
          {showVerse ? '구절 숨기기' : '구절 보기'}
        </button>
      </div>

      {showVerse && (
        <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 leading-relaxed">
          {verseText}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-4 min-h-[80px] text-sm leading-relaxed">
        {comparison.map((c, i) => (
          <span
            key={i}
            className={
              c.status === 'correct' ? 'text-success' :
              c.status === 'wrong' ? 'bg-danger/20 text-danger' :
              'text-slate-300'
            }
          >
            {c.char}
          </span>
        ))}
      </div>

      <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-success rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-slate-500 text-right">{progress}%</p>

      {completed && (
        <div className="text-center py-3">
          <p className="text-lg font-bold text-success animate-bounce">암송 완료!</p>
        </div>
      )}

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="여기에 구절을 타이핑하세요..."
        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary min-h-[120px]"
      />

      <button
        onClick={() => setInput('')}
        className="text-sm text-slate-500 hover:text-slate-700"
      >
        다시 시작
      </button>
    </div>
  )
}
