'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, Download, FileUp, LoaderCircle, Mic, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import type { InterviewInput, InterviewReport, InterviewStatus, InterviewTurn } from '@hyrkode/shared';
import { ApiClientError, apiFetch } from '@/lib/api-client';
import { InterviewBot } from './bot';
import { guided } from './guided';
import { readResume } from './resume';
import { useVoice } from './use-voice';

const getStatus = () => apiFetch<{ data: InterviewStatus }>('/interview/status').then(r => r.data);

export function InterviewStudio({ role, company }: { role: string; company: string }) {
  const status = useQuery({ queryKey: ['interview-status'], queryFn: getStatus, retry: false });
  const [input, setInput] = useState<InterviewInput>({ role, company, language: 'en-IN', count: 5,
    resume: '', level: 'Entry level', history: [] });
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [report, setReport] = useState<InterviewReport>();
  const [handsFree, setHandsFree] = useState(false);
  const [ai, setAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const voice = useVoice(input.language, setAnswer);
  const setup = !question && !report;
  const listening = voice.mode === 'listening';
  const speaking = voice.mode === 'speaking';
  const position = input.history.length + 1;
  const activeAI = ai && (!setup || !!status.data?.configured);
  const stage = busy ? 'Thinking' : reading ? 'Reading résumé' : report ? 'Complete' : speaking ? 'Speaking' :
    listening ? 'Listening' : setup ? 'Ready' : 'Your turn';
  useEffect(() => () => request.current?.abort(), []);

  function reset() {
    request.current?.abort();
    request.current = null;
    voice.stop();
    setInput({ role, company, level: input.level, count: input.count, resume: '', language: input.language, history: [] });
    setBusy(false); setHandsFree(false); setAi(false); setQuestion(''); setAnswer(''); setError(''); setReport(undefined);
  }

  async function advance(online: boolean, spoken?: { text: string; question: string; context: InterviewInput }) {
    const current = spoken?.context ?? input;
    const prompt = spoken?.question ?? question;
    const reply = (spoken?.text ?? answer).trim();
    if (request.current || reading || current.role.trim().length < 2 || (prompt && !reply)) return;
    const controller = new AbortController();
    request.current = controller;
    voice.stop();
    setError('');
    setBusy(true);
    const payload = prompt ? { ...current, history: [...current.history, { question: prompt, answer: reply }] } : current;
    try {
      const response = online ? (await apiFetch<{ data: InterviewTurn }>('/interview/turn', {
        method: 'POST', body: JSON.stringify(payload), signal: controller.signal,
      })).data : guided(payload);
      if (controller.signal.aborted) return;
      setAi(online);
      setInput(payload);
      setAnswer('');
      if ('question' in response) {
        setQuestion(response.question);
        voice.speak(response.question, handsFree ? text => {
          void advance(online, { text, question: response.question, context: payload });
        } : undefined);
      } else {
        setReport(response);
        setQuestion('');
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof ApiClientError ? err.message : 'Connection failed. Retry or use guided practice.');
    } finally {
      if (!controller.signal.aborted) { request.current = null; setBusy(false); }
    }
  }

  async function upload(file: File) {
    setReading(true); setError('');
    try {
      const resume = await readResume(file);
      setInput(prev => ({ ...prev, resume }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to read file. Paste your résumé below.');
    } finally { setReading(false); }
  }

  function download() {
    const lines = [input.role, ...input.history.map((item, i) => (i + 1) + '. ' + item.question + '\n' + item.answer),
      'Observations', ...report!.observations, 'Next steps', ...report!.nextSteps];
    const url = URL.createObjectURL(new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'hyrkode-interview.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const errors = error && <div role="alert" className="iv-error">{error}
    {activeAI && <button type="button" disabled={busy || input.role.trim().length < 2 || (!!question && !answer.trim())} onClick={() => advance(false)}>Continue in guided mode</button>}
  </div>;
  const history = !!input.history.length && <details className="iv-history">
    <summary>Review answers ({input.history.length})</summary>
    {input.history.map((h, i) => <div key={i}><strong>{i + 1}. {h.question}</strong><p>{h.answer}</p></div>)}
  </details>;

  return <section className="iv">
    <div className="iv-heading">
      <h2>{report ? 'Interview review' : setup ? 'Mock interview studio' : input.role}</h2>
      <span>{activeAI ? 'AI interview' : 'Guided practice'}</span>
    </div>
    <div className="iv-grid">
      <aside className="iv-stage">
        <div className="iv-top"><span aria-live="polite"><i />{stage}</span>
          <button type="button" aria-label={voice.muted ? 'Enable voice' : 'Mute voice'} disabled={busy} onClick={() => { setHandsFree(false); voice.toggle(); }}>
            {voice.muted ? <VolumeX /> : <Volume2 />}</button>
        </div>
        <InterviewBot state={stage} />
        <div className="iv-intro">
          <h3>{report ? 'Session complete' : setup ? 'Meet Mira' : 'Mira'}</h3>
          <p>{report ? 'Review your answers and choose one skill to practise next.' : setup ?
            'Your practice interviewer. Bring a project or résumé and answer by voice or text.' :
            [input.company, input.level, input.language === 'hi-IN' ? 'Hindi' : 'English'].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="iv-track">
          {setup ? <><span>01 &nbsp; Set up</span><span>02 &nbsp; Interview</span><span>03 &nbsp; Review</span></> :
            Array.from({ length: input.count }, (_, i) => <i key={i} className={i < input.history.length ? 'done' : i === input.history.length ? 'active' : ''} />)}
        </div>
      </aside>
      {setup ? <form className="iv-pane" onSubmit={e => { e.preventDefault(); void advance(activeAI); }}>
        <h3>Set up your interview</h3>
        <fieldset disabled={busy || reading}>
          <div className="iv-fields">
            <label>Target role<input required minLength={2} maxLength={100} placeholder="e.g. Data analyst" value={input.role}
              onChange={e => setInput({ ...input, role: e.target.value })} /></label>
            <label>Company <small>Optional</small><input maxLength={100} placeholder="e.g. Google" value={input.company}
              onChange={e => setInput({ ...input, company: e.target.value })} /></label>
          </div>
          <div className="iv-fields three">
            <label>Experience<select value={input.level} onChange={e => setInput({ ...input, level: e.target.value as InterviewInput['level'] })}>
              <option>Entry level</option><option>Mid level</option><option>Senior</option></select></label>
            <label>Language<select value={input.language} onChange={e => setInput({ ...input, language: e.target.value as InterviewInput['language'] })}>
              <option value="en-IN">English</option><option value="hi-IN">Hindi</option></select></label>
            <label>Questions<select value={input.count} onChange={e => setInput({ ...input, count: Number(e.target.value) as InterviewInput['count'] })}>
              {[3,5,7].map(n => <option key={n}>{n}</option>)}</select></label>
          </div>
          <div>
            <div className="iv-row"><label htmlFor="resume">Résumé or project notes</label>
              <label className="iv-upload"><FileUp size={15} />{reading ? 'Reading…' : 'Upload PDF / TXT'}
                <input className="sr-only" type="file" accept=".txt,.pdf" onChange={e => {
                  const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = '';
                }} /></label>
            </div>
            <textarea id="resume" maxLength={6000} rows={4} value={input.resume} placeholder="Describe your responsibilities, tools and results. Leave blank for role-based questions."
              onChange={e => setInput({ ...input, resume: e.target.value })}/>
            <small>Up to 3 MB, first 6 pages · {input.resume.length}/6000 characters. Remove private details.</small>
          </div>
          <label className="iv-consent">
            <input type="checkbox" disabled={voice.muted} checked={handsFree} onChange={e => setHandsFree(e.target.checked)}/>
            <span>Hands-free interview<small>After each question, open the mic and send your answer automatically when you pause. Your browser may send audio to its speech service.</small></span>
          </label>
          {status.data?.configured ? <label className="iv-consent">
            <input type="checkbox" checked={activeAI} onChange={e => { setAi(e.target.checked); setError(''); }}/>
            <span>Use AI follow-ups and feedback<small>Share these details and each submitted answer with {status.data.provider} ({status.data.model}) and its model provider. Leave unchecked for guided practice.</small></span>
          </label> : <p className="iv-note">Guided mode uses built-in prompts and answer checks. {status.isPending ? 'Checking AI availability…' : status.isError ? 'AI connection unavailable.' : 'AI model not connected.'}</p>}
          {errors}
          <button className="iv-primary" disabled={input.role.trim().length < 2}>{busy ? <LoaderCircle className="animate-spin" /> : <>Start interview <ArrowRight /></>}</button>
        </fieldset>
      </form> : report ? <div className="iv-pane">
        <h3><Check /> {input.count} questions completed</h3>
        <p className="iv-note">{ai ? 'AI feedback can be inaccurate. Check it against your own experience.' : 'Guided feedback checks answer length and use of numbers. It does not grade correctness.'}</p>
        <h4>Observations</h4><ul>{report.observations.map((o,i) => <li key={i}>{o}</li>)}</ul>
        <h4>Practise next</h4><ul>{report.nextSteps.map((o,i) => <li key={i}>{o}</li>)}</ul>
        {history}
        <div className="iv-actions"><button onClick={download}><Download />Save notes</button>
          <button className="iv-primary" onClick={reset}><RotateCcw />New interview</button></div>
      </div> : <div className="iv-pane">
        <div className="iv-row"><strong>Question {position} of {input.count}</strong>
          <button onClick={() => { setHandsFree(false); if (speaking) voice.stop(); else voice.speak(question); }} disabled={busy || voice.muted || listening}>
            {speaking ? <><Square /> Stop voice</> : <><Volume2 /> Replay</>}</button>
        </div>
        <h3 lang={input.language} aria-live="polite">{question}</h3>
        <label>Your answer<textarea rows={6} maxLength={2000} placeholder="Speak or type your answer here…" readOnly={busy || listening || (handsFree && speaking)}
          value={answer} onChange={e => setAnswer(e.target.value)} /></label>
        {handsFree ? <div className="iv-row"><small>Hands-free · Answers send automatically after a pause.</small>
          <button disabled={busy} onClick={() => { voice.stop(); setHandsFree(false); }}>Switch to manual</button></div> :
          <small>{answer.length}/2000 · Stop the mic to edit before sending. Your browser may send audio to its speech service.</small>}
        {voice.notice && <p role="status" className="iv-note">{voice.notice}</p>}
        {errors}
        <div className="iv-actions">
          <button disabled={busy} aria-pressed={listening} onClick={() => { setHandsFree(false); voice.listen(answer); }}>
            {listening ? <><Square />Stop mic</> : <><Mic />Use mic</>}</button>
          <button disabled={busy || listening || !answer.trim()} className="iv-primary" onClick={() => advance(ai)}>
            {busy ? <LoaderCircle className="animate-spin" /> : <>{position === input.count ? 'Get feedback' : 'Send answer'}<ArrowRight /></>}</button>
        </div>
        {history}
        <details className="iv-history"><summary>End interview</summary><button onClick={reset}>Discard answers and reset</button></details>
      </div>}
    </div>
  </section>;
}
