'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Skeleton } from '@/components/ui/skeleton';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => <Skeleton className="h-[340px] w-full rounded-xl" />,
});

interface MonacoCodeEditorProps {
  language: string;
  value: string;
  onChange: (nextValue: string) => void;
  height?: string;
  readOnly?: boolean;
}

export function MonacoCodeEditor({
  language,
  value,
  onChange,
  height = '340px',
  readOnly = false,
}: MonacoCodeEditorProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  // Monaco edits its own model before React receives the event. Commit the
  // matching controlled value before another keystroke or resize can arrive.
  const commitEdit = useCallback((next?: string) => {
    flushSync(() => onChange(next ?? ''));
  }, [onChange]);

  const isJsDomTest =
    typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);

  if (isJsDomTest) {
    return (
      <textarea
        aria-label="Solution code editor"
        data-monaco-language={language}
        value={value}
        readOnly={readOnly}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[340px] w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 font-mono text-xs leading-relaxed"
      />
    );
  }

  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--border)]"
      style={{ height }}
      data-monaco-language={language}
    >
      <MonacoEditor
        height="100%"
        language={language}
        theme={isDark ? 'vs-dark' : 'vs'}
        value={value}
        onChange={commitEdit}
        options={{
          minimap: { enabled: false },
          fontSize: height === '100%' ? 15 : 13,
          lineNumbersMinChars: 3,
          ariaLabel: 'Solution code editor',
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: language === 'python' ? 4 : 2,
          insertSpaces: true,
          wordWrap: 'on',
          readOnly,
          padding: { top: 12, bottom: 12 },
        }}
      />
    </div>
  );
}
