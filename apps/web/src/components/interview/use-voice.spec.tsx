import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useVoice } from './use-voice';

let utterance: { onend: (e: { type: string }) => void };
const browser: { recognition?: FakeRecognition } = {};
class FakeRecognition {
  onresult!: (e: { results: { isFinal: boolean; 0: { transcript: string } }[] }) => void;
  onend!: () => void;
  start() { browser.recognition = this; }
  stop() { this.onend(); }
  abort() {}
  dictate(transcript: string, isFinal = true) {
    this.onresult({ results: [{ isFinal, 0: { transcript } }] });
  }
}

function setup() {
  vi.stubGlobal('SpeechRecognition', FakeRecognition);
  vi.stubGlobal('SpeechSynthesisUtterance', class {});
  vi.stubGlobal('speechSynthesis', { speak: (value: typeof utterance) => { utterance = value; }, cancel: vi.fn() });
  const setAnswer = vi.fn();
  const send = vi.fn();
  const hook = renderHook(() => useVoice('en-IN', setAnswer));
  act(() => hook.result.current.speak('What did you build?', send));
  expect(hook.result.current.mode).toBe('speaking');
  act(() => utterance.onend({ type: 'end' }));
  expect(hook.result.current.mode).toBe('listening');
  return { ...hook, send, setAnswer };
}

afterEach(() => vi.unstubAllGlobals());

it('shows interim text and auto-submits a final answer exactly once', () => {
  const { send, setAnswer } = setup();
  act(() => browser.recognition!.dictate('A', false));
  expect(setAnswer).toHaveBeenCalledWith('A');
  expect(send).not.toHaveBeenCalled();
  act(() => { browser.recognition!.dictate('A bridge'); browser.recognition!.onend(); browser.recognition!.onend(); });
  expect(send).toHaveBeenCalledExactlyOnceWith('A bridge');
});

it('stopping the mic for review or leaving the page cancels automatic submission', () => {
  const { result, send } = setup();
  act(() => { browser.recognition!.dictate('A bridge'); result.current.listen(''); });
  expect(send).not.toHaveBeenCalled();
  const next = setup();
  next.unmount();
  act(() => { browser.recognition!.dictate('A bridge'); browser.recognition!.onend(); });
  expect(next.send).not.toHaveBeenCalled();
});
