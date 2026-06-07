import { useState, useRef } from 'react'
import { useToast } from '../ui/Toast'
import { copyImageToClipboard, downloadImage } from '../../lib/imageGen'
import Button from '../ui/Button'

const templates = [
  {
    id: 'dawn',
    name: '새벽 하늘빛',
    bg: 'linear-gradient(135deg, #0f1b33 0%, #1e3a5f 40%, #2d5a8e 100%)',
    textColor: '#e2e8f0',
    accentColor: '#d4a853',
    svg: `<svg viewBox="0 0 40 50" fill="none" xmlns="http://www.w3.org/2000/svg" opacity="0.15"><rect x="17" y="5" width="6" height="40" fill="white"/><rect x="8" y="16" width="24" height="6" fill="white"/></svg>`,
  },
  {
    id: 'forest',
    name: '녹음 숲길',
    bg: 'linear-gradient(135deg, #1a3a2a 0%, #2d5a3e 50%, #4a7a5a 100%)',
    textColor: '#e8f5e9',
    accentColor: '#a5d6a7',
    svg: `<svg viewBox="0 0 100 60" fill="none" xmlns="http://www.w3.org/2000/svg" opacity="0.08"><ellipse cx="20" cy="50" rx="15" ry="20" fill="white"/><ellipse cx="50" cy="45" rx="20" ry="25" fill="white"/><ellipse cx="80" cy="50" rx="15" ry="20" fill="white"/></svg>`,
  },
  {
    id: 'parchment',
    name: '따뜻한 양피지',
    bg: 'linear-gradient(135deg, #f5f0e1 0%, #ede4cc 50%, #e8dcc0 100%)',
    textColor: '#3e2723',
    accentColor: '#8d6e63',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" opacity="0.1"><rect x="5" y="5" width="90" height="90" rx="2" stroke="#8d6e63" stroke-width="2" fill="none"/><rect x="10" y="10" width="80" height="80" rx="1" stroke="#8d6e63" stroke-width="0.5" fill="none"/></svg>`,
  },
]

function getVerseFontSize(text) {
  const len = text.length
  if (len >= 80) return 14
  if (len >= 50) return 16
  return 18
}

export default function VerseImageCard({ verseRef, verseText }) {
  const [selected, setSelected] = useState(0)
  const cardRef = useRef(null)
  const toast = useToast()
  const tpl = templates[selected]
  const fontSize = getVerseFontSize(verseText)

  async function handleCopy() {
    const ok = await copyImageToClipboard(cardRef.current)
    if (ok) {
      toast('복사됨!')
    } else {
      await downloadImage(cardRef.current, `${verseRef}.png`)
      toast('클립보드 미지원으로 이미지를 저장했습니다')
    }
  }

  async function handleDownload() {
    await downloadImage(cardRef.current, `${verseRef}.png`)
    toast('이미지가 저장되었습니다')
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {templates.map((t, i) => (
          <button
            key={t.id}
            onClick={() => setSelected(i)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-colors min-h-[44px]
              ${i === selected ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="flex justify-center">
        <div
          ref={cardRef}
          className="relative overflow-hidden rounded-xl"
          style={{
            width: 390,
            height: 280,
            background: tpl.bg,
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            dangerouslySetInnerHTML={{ __html: tpl.svg }}
            style={{ width: '100%', height: '100%' }}
          />
          <div className="relative z-10">
            <p
              style={{
                color: tpl.accentColor,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.1em',
                marginBottom: 12,
              }}
            >
              {verseRef}
            </p>
            <p
              style={{
                color: tpl.textColor,
                fontSize,
                lineHeight: 1.7,
                wordBreak: 'keep-all',
              }}
            >
              {verseText}
            </p>
          </div>
          <p
            className="relative z-10"
            style={{
              color: tpl.accentColor,
              fontSize: 10,
              opacity: 0.7,
              textAlign: 'right',
            }}
          >
            목감신일교회 생활반
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleCopy} className="flex-1">이미지 복사</Button>
        <Button onClick={handleDownload} variant="secondary" className="flex-1">이미지 저장</Button>
      </div>
    </div>
  )
}
