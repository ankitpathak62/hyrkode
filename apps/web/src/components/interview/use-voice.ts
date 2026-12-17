import { useCallback, useEffect, useRef, useState } from 'react';

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: (e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
  start(): void;
  stop(): void;
  abort(): void;
}
type VoiceBrowser = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

export function useVoice(language: string, setAnswer: (text: string) => void) {
  const mic = useRef<Recognition | null>(null);
  const autoSend = useRef(false);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const [mode, setMode] = useState<'idle' | 'speaking' | 'listening'>('idle');
  const [notice, setNotice] = useState('');
  const [muted, setMuted] = useState(false);

  const stop = useCallback(() => {
    const old = mic.current;
    mic.current = null;
    old?.abort();
    if (speech.current) {
      speech.current = null;
      window.speechSynthesis.cancel();
    }
    setMode('idle');
    setNotice('');
  }, []);
  useEffect(() => {
    const pause = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', pause);
    return () => { document.removeEventListener('visibilitychange', pause); stop(); };
  }, [stop]);

  function speak(text: string, send?: (answer: string) => void) {
    stop();
    if (muted || document.hidden) return;
    const fail = () => setNotice('Read the question below. Voice playback is unavailable for this language or browser.');
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return fail();
    const item = new SpeechSynthesisUtterance(text);
    item.lang = language;
    item.rate = 0.96;
    speech.current = item;
    item.onend = item.onerror = (event: SpeechSynthesisEvent) => {
      if (speech.current !== item) return;
      speech.current = null;
      setMode('idle');
      if (event.type === 'error') fail();
      else if (send && !document.hidden) listen('', send);
    };
    setMode('speaking');
    try { window.speechSynthesis.speak(item); } catch { stop(); fail(); }
  }

  function listen(prefix: string, send?: (answer: string) => void) {
    if (mic.current) { autoSend.current = false; mic.current.stop(); return; }
    stop();
    const browser = window as VoiceBrowser;
    const Engine = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Engine) return setNotice('Speech recognition is unavailable here. Type your answer or use a supported browser.');
    try {
      const session = new Engine();
      mic.current = session;
      session.lang = language;
      let finalText = '';
      autoSend.current = !!send;
      session.continuous = !send;
      session.interimResults = true;
      session.onresult = e => {
        if (mic.current !== session) return;
        const transcript = Array.from(e.results, r => r[0].transcript.trim()).join(' ');
        finalText = Array.from(e.results).every(r => r.isFinal) ? transcript.slice(0, 2000) : '';
        setAnswer((prefix.trim() + ' ' + transcript).trim().slice(0, 2000));
        if (prefix.length + transcript.length >= 2000) session.stop();
      };
      session.onerror = e => {
        if (mic.current !== session) return;
        mic.current = null;
        setMode('idle');
        setNotice(e.error === 'not-allowed' ? 'Microphone permission denied. Allow access or type your answer.' :
          'Could not transcribe audio. Check your microphone and connection, or type your answer.');
      };
      session.onend = () => {
        if (mic.current !== session) return;
        mic.current = null;
        setMode('idle');
        if (autoSend.current && finalText && !document.hidden) send?.(finalText);
      };
      setMode('listening');
      session.start();
    } catch {
      stop();
      setNotice('Microphone unavailable. Type your answer to continue.');
    }
  }
  return { mode, speak, listen, muted, notice, stop, toggle: () => { stop(); setMuted(!muted); } };
}
