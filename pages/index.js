import { useState, useRef, useCallback, useEffect } from 'react'
import Head from 'next/head'

const QUESTION_TYPES = [
  { value: 'points_2', label: '2 mark (explain/define)' },
  { value: 'points_4', label: '4 mark (explain with diagram)' },
  { value: 'points_5', label: '5 mark (DRQ short)' },
  { value: 'points_8', label: '8 mark (DRQ analyse)' },
  { value: 'levels_10', label: '10 mark (DRQ discuss)' },
  { value: 'levels_12', label: '12 mark (DRQ discuss)' },
  { value: 'levels_15', label: '15 mark (DRQ evaluate)' },
  { value: 'essay_25', label: '25 mark (Section C essay)' },
]

function parseResult(text) {
  // Try to extract JSON from the response
  const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) ||
                    text.match(/\{[\s\S]*"score"[\s\S]*\}/)
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[1] || jsonMatch[0])
    } catch {}
  }
  // Fallback: try to parse entire text as JSON
  try {
    return JSON.parse(text.trim())
  } catch {}
  return null
}

function ScoreBadge({ score, max }) {
  const pct = max > 0 ? score / max : 0
  const grade = pct >= 0.9 ? 'A*' : pct >= 0.8 ? 'A' : pct >= 0.7 ? 'B' : pct >= 0.6 ? 'C' : pct >= 0.5 ? 'D' : 'U'
  const gradeColor = pct >= 0.7 ? '#2d6a4f' : pct >= 0.5 ? '#7c4d00' : '#8b1a1a'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span className="score-badge">{score}/{max}</span>
      <span className="grade-badge" style={{ background: gradeColor }}>{grade}</span>
    </div>
  )
}

function BreakdownGrid({ breakdown }) {
  if (!breakdown || Object.keys(breakdown).length === 0) return null
  return (
    <div className="breakdown-grid">
      {Object.entries(breakdown).map(([key, val]) => (
        <div key={key} className="breakdown-cell">
          <div className="label">{key}</div>
          <div className="val">{val}</div>
        </div>
      ))}
    </div>
  )
}

function ResultDisplay({ result, question, marks }) {
  if (!result) return null
  const { score, breakdown, what_went_well, to_improve, missing, examiner_tips, overall_comment } = result
  return (
    <div className="result-card">
      <div className="result-header">
        <h2>Marking Complete</h2>
        <ScoreBadge score={score} max={marks} />
      </div>
      <div className="result-body">
        <BreakdownGrid breakdown={breakdown} />

        {what_went_well?.length > 0 && (
          <div className="feedback-section good">
            <h3>What Went Well</h3>
            <ul>{what_went_well.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
        )}

        {to_improve?.length > 0 && (
          <div className="feedback-section improve" style={{ marginTop: 14 }}>
            <h3>How to Improve</h3>
            <ul>{to_improve.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
        )}

        {missing?.length > 0 && (
          <div className="feedback-section missing" style={{ marginTop: 14 }}>
            <h3>What Was Missing</h3>
            <ul>{missing.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
        )}

        {examiner_tips?.length > 0 && (
          <div className="feedback-section examiner" style={{ marginTop: 14 }}>
            <h3>Examiner Tips</h3>
            <ul>{examiner_tips.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
        )}

        {overall_comment && (
          <div className="verdict-box">
            <strong>Overall Verdict</strong>
            {overall_comment}
          </div>
        )}
      </div>
    </div>
  )
}

function HistoryPanel({ history, onSelect }) {
  if (history.length === 0) {
    return <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '20px 0' }}>No marking history yet. Mark an answer to see it here.</p>
  }
  return (
    <div className="history-list">
      {[...history].reverse().map((item, i) => (
        <div key={i} className="history-item" onClick={() => onSelect(item)}>
          <div className="hi-top">
            <span className="hi-q">{item.question || '(no question)'}</span>
            <span className="hi-score">{item.result?.score ?? '?'}/{item.marks}</span>
          </div>
          <div className="hi-meta">{item.type} · {new Date(item.ts).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}</div>
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  const [tab, setTab] = useState('mark') // 'mark' | 'history'
  const [question, setQuestion] = useState('')
  const [marks, setMarks] = useState('')
  const [qtype, setQtype] = useState('points_8')
  const [answer, setAnswer] = useState('')
  const [image, setImage] = useState(null) // base64
  const [imagePreview, setImagePreview] = useState(null)
  const [ocrStatus, setOcrStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [selectedHistory, setSelectedHistory] = useState(null)

  const fileRef = useRef()
  const cameraRef = useRef()

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('econ_history')
      if (saved) setHistory(JSON.parse(saved))
    } catch {}
  }, [])

  const saveHistory = useCallback((newHistory) => {
    setHistory(newHistory)
    try { localStorage.setItem('econ_history', JSON.stringify(newHistory)) } catch {}
  }, [])

  const handleImageFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target.result
      setImagePreview(dataUrl)
      setImage(dataUrl.split(',')[1]) // base64 only
      setOcrStatus('Image uploaded. The AI will read your handwriting when marking.')
    }
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    handleImageFile(file)
  }, [handleImageFile])

  const removeImage = () => {
    setImage(null)
    setImagePreview(null)
    setOcrStatus('')
    if (fileRef.current) fileRef.current.value = ''
    if (cameraRef.current) cameraRef.current.value = ''
  }

  const handleSubmit = async () => {
    if (!question.trim()) { setError('Please enter the question.'); return }
    if (!marks || isNaN(marks) || Number(marks) <= 0) { setError('Please enter a valid mark allocation.'); return }
    if (!answer.trim() && !image) { setError('Please enter your answer or upload a photo of your work.'); return }

    setError('')
    setResult(null)
    setLoading(true)

    try {
      const res = await fetch('/api/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          marks: Number(marks),
          qtype,
          answer: answer.trim(),
          image: image || null,
        })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.')
        setLoading(false)
        return
      }

      const parsed = parseResult(data.raw)
      if (!parsed) {
        // Show raw as fallback
        setError('Could not parse structured feedback. Raw response: ' + data.raw?.slice(0, 400))
        setLoading(false)
        return
      }

      setResult(parsed)

      const entry = {
        ts: Date.now(),
        question: question.trim(),
        marks: Number(marks),
        type: QUESTION_TYPES.find(t => t.value === qtype)?.label || qtype,
        answer: answer.trim(),
        result: parsed,
      }
      const newHistory = [...history, entry].slice(-50) // keep last 50
      saveHistory(newHistory)

    } catch (err) {
      setError('Network error. Check your connection and try again.')
    }

    setLoading(false)
  }

  const handleHistorySelect = (item) => {
    setSelectedHistory(item)
    setTab('mark')
    setQuestion(item.question)
    setMarks(String(item.marks))
    const qtypeMatch = QUESTION_TYPES.find(t => t.label === item.type)
    if (qtypeMatch) setQtype(qtypeMatch.value)
    setAnswer(item.answer || '')
    setResult(item.result)
    setImage(null)
    setImagePreview(null)
    setOcrStatus('')
  }

  const resetForm = () => {
    setQuestion('')
    setMarks('')
    setQtype('points_8')
    setAnswer('')
    setImage(null)
    setImagePreview(null)
    setOcrStatus('')
    setResult(null)
    setError('')
    setSelectedHistory(null)
    if (fileRef.current) fileRef.current.value = ''
    if (cameraRef.current) cameraRef.current.value = ''
  }

  return (
    <>
      <Head>
        <title>Econ Marker — Edexcel A Level Economics</title>
        <meta name="description" content="AI-powered Edexcel Economics A marking tool. Accurate, examiner-style feedback on your DRQ and essay answers." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#1a3a5c" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className="site-header">
        <div className="container">
          <span style={{ fontSize: '1.4rem' }}>📚</span>
          <div>
            <h1>Econ Marker</h1>
          </div>
          <span className="tagline" style={{ marginLeft: 'auto' }}>Edexcel A Level Economics</span>
        </div>
      </header>

      <main className="container">
        <div className="tabs" style={{ marginTop: 20 }}>
          <button className={`tab ${tab === 'mark' ? 'active' : ''}`} onClick={() => setTab('mark')}>
            ✏️ Mark Answer
          </button>
          <button className={`tab ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
            🕒 History ({history.length})
          </button>
        </div>

        {tab === 'history' ? (
          <div className="card">
            <HistoryPanel history={history} onSelect={handleHistorySelect} />
          </div>
        ) : (
          <>
            <div className="card">
              {/* Question */}
              <label htmlFor="question">
                Question
                <span className="label-hint">paste the full question text</span>
              </label>
              <textarea
                id="question"
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="e.g. Evaluate the likely effects of a minimum wage on the labour market. (25 marks)"
                style={{ minHeight: 90 }}
              />

              {/* Marks + Type */}
              <div className="row-2" style={{ marginTop: 0 }}>
                <div>
                  <label htmlFor="marks">Marks available</label>
                  <input
                    id="marks"
                    type="number"
                    min="1"
                    max="25"
                    value={marks}
                    onChange={e => setMarks(e.target.value)}
                    placeholder="e.g. 25"
                  />
                </div>
                <div>
                  <label htmlFor="qtype">Question type</label>
                  <select id="qtype" value={qtype} onChange={e => setQtype(e.target.value)}>
                    {QUESTION_TYPES.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Written answer */}
              <label htmlFor="answer">
                Your Answer
                <span className="label-hint">type here, or upload a photo below</span>
              </label>
              <textarea
                id="answer"
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                style={{ minHeight: 160 }}
              />

              {/* Camera / upload */}
              <label style={{ marginTop: 16 }}>
                Photo of Written Work
                <span className="label-hint">optional — AI will read your handwriting</span>
              </label>

              {!imagePreview ? (
                <div
                  className="camera-area"
                  onDrop={handleDrop}
                  onDragOver={e => e.preventDefault()}
                >
                  <div className="camera-btns">
                    {/* Camera capture — works on iPhone */}
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => cameraRef.current?.click()}
                      type="button"
                    >
                      📷 Take Photo
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => fileRef.current?.click()}
                      type="button"
                    >
                      🖼️ Upload Image
                    </button>
                  </div>
                  <p>or drag & drop an image here</p>

                  {/* Hidden inputs */}
                  <input
                    ref={cameraRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    style={{ display: 'none' }}
                    onChange={e => handleImageFile(e.target.files[0])}
                  />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={e => handleImageFile(e.target.files[0])}
                  />
                </div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <img src={imagePreview} className="preview-img" alt="Your work" />
                  <div style={{ marginTop: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={removeImage} type="button">
                      ✕ Remove image
                    </button>
                  </div>
                </div>
              )}
              {ocrStatus && <div className="ocr-status">{ocrStatus}</div>}

              {error && <div className="error-box">⚠️ {error}</div>}

              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? '⏳ Marking...' : '✅ Mark My Answer'}
              </button>

              {result && (
                <button
                  className="btn btn-secondary"
                  onClick={resetForm}
                  type="button"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
                >
                  ✏️ Mark another answer
                </button>
              )}
            </div>

            {loading && (
              <div className="loading-wrap">
                <div className="spinner" />
                <p>Marking your answer against Edexcel criteria...</p>
                <p style={{ fontSize: '0.8rem', marginTop: 6 }}>This usually takes 10–20 seconds</p>
              </div>
            )}

            {result && !loading && (
              <ResultDisplay result={result} question={question} marks={Number(marks)} />
            )}
          </>
        )}
      </main>

      <footer>
        <div className="container">
          Econ Marker · Edexcel Economics A (9EC0/8EC0) · For revision use only
        </div>
      </footer>
    </>
  )
}
