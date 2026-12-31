import { useState } from 'react'

type Item = { category: string; status: 'Confirmed' | 'Unclear' | 'Missing'; text: string; quote: string; question: string }

type Risk = { title: string; why: string; quotes: string[] }

function makeBrief(items: Item[]) {
  const line = (category: string) => {
    const found = items.filter((i) => i.category === category && i.status === 'Confirmed')
    const open = items.some((i) => i.category === category && i.status !== 'Confirmed')
    const lines = found.map((i) => `- ${i.text}`)
    if (open || !found.length) lines.push('- To be confirmed')
    return lines.join('\n')
  }
  const confirmed = items.filter((i) => i.status === 'Confirmed')
  const questions = items.filter((i) => i.status !== 'Confirmed' && i.question)
  return `PROJECT BRIEF (draft)

Budget:
${line('budget')}

Pages and sections:
${line('pages')}

Features:
${line('features')}

Content and assets:
${line('content')}

Deadline:
${line('deadline')}

Responsibilities:
${line('responsibilities')}

Definition of done:
${line('acceptance')}

Constraints:
${confirmed.filter((i) => i.category === 'constraints').map((i) => `- ${i.text}`).join('\n') || '- None stated'}

DELIVERABLES CHECKLIST
${confirmed.filter((i) => ['pages', 'features', 'content'].includes(i.category)).map((i) => `[ ] ${i.text}`).join('\n') || 'To be confirmed'}

QUESTIONS FOR THE CLIENT
${questions.map((i, n) => `${n + 1}. ${i.question}`).join('\n')}`
}

export default function App() {
  const [text, setText] = useState('')
  const [original, setOriginal] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [brief, setBrief] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [risks, setRisks] = useState<Risk[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [given, setGiven] = useState<{ question: string; answer: string }[]>([])

  async function review(source: string, list: { question: string; answer: string }[]) {
    setLoading(true); setError(''); setCopied(false)
    try {
      const r = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: source, answers: list }) })
      const data = await r.json().catch(() => ({}))
      if (!r.ok || !data.items) throw new Error(data.error || 'The server is not responding. Please try again.')
      setOriginal(source); setGiven(list); setItems(data.items); setRisks(data.risks || []); setBrief(makeBrief(data.items)); setAnswers({})
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally { setLoading(false) }
  }

  function applyAnswers() {
    const added = Object.entries(answers).filter(([, a]) => a.trim()).map(([question, answer]) => ({ question, answer }))
    if (added.length) review(original, [...given, ...added])
  }

  function download() {
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'project-brief.txt'; a.click()
    URL.revokeObjectURL(url)
  }

  async function copy() {
    try { await navigator.clipboard.writeText(brief); setCopied(true) }
    catch { setError('Copy failed. Select the text and copy it manually.') }
  }

  return (
    <main>
      <h1>BriefReady</h1>
      <p>Don’t guess the scope. Clarify it before you build.</p>
      <textarea aria-label="Project request" rows={6} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the client’s project request here" />
      <small>Your text is sent to Google’s Gemini API. Do not paste passwords or confidential details.</small>
      <div>
        <button onClick={() => review(text, [])} disabled={loading || text.trim().length < 10}>{loading ? 'Reviewing…' : 'Review request'}</button>
        <button onClick={() => setText('Build a modern website with booking functionality as soon as possible.')}>Try a sample</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {items.length > 0 && (
        <>
          <h2>Original request</h2>
          <blockquote>{original}</blockquote>
          {given.length > 0 && <><h2>Client answers</h2><ul>{given.map((g, n) => <li key={n}>{g.question} <b>{g.answer}</b></li>)}</ul></>}
          <h2>Scope risks</h2>
          {risks.length === 0 && <p>No specific risks were flagged. Still review the brief.</p>}
          {risks.map((x, n) => (
            <article key={n} className="Unclear"><b>{x.title}</b><div>{x.why}</div>{x.quotes.map((q, k) => <q key={k}>{q}</q>)}</article>
          ))}
          {(['Confirmed', 'Unclear', 'Missing'] as const).map((s) => (
            <section key={s}>
              <h2>{s}</h2>
              {items.filter((i) => i.status === s).map((i, n) => (
                <article key={n} className={s}>
                  <b>{i.category}</b>: {i.text}
                  {i.quote && <q>{i.quote}</q>}
                </article>
              ))}
            </section>
          ))}
          {items.some((i) => i.status !== 'Confirmed' && i.question) && (
            <section>
              <h2>Client questions</h2>
              <p>Type only what the client actually said. Updating rebuilds the brief and replaces your manual edits.</p>
              {items.filter((i) => i.status !== 'Confirmed' && i.question).map((i, n) => (
                <label key={n}>{i.question}
                  <input maxLength={500} value={answers[i.question] || ''} onChange={(e) => setAnswers({ ...answers, [i.question]: e.target.value })} />
                </label>
              ))}
              <button onClick={applyAnswers} disabled={loading || !Object.values(answers).some((a) => a.trim())}>{loading ? 'Updating…' : 'Update brief'}</button>
              {error && <p role="alert">{error}</p>}
            </section>
          )}
          <h2>Editable brief</h2>
          <textarea aria-label="Editable brief" rows={24} value={brief} onChange={(e) => { setBrief(e.target.value); setCopied(false) }} />
          <button onClick={copy}>{copied ? 'Copied' : 'Copy brief'}</button>
          <button onClick={download}>Download .txt</button>
        </>
      )}
    </main>
  )
}
