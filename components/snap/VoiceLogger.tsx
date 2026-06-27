'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Loader2, CheckCircle, AlertCircle, RotateCcw } from 'lucide-react';
import { HalalBadge } from '@/components/shared/HalalBadge';
import type { RecognizedFood } from '@/types';

interface VoiceLoggerProps {
  onResult: (items: RecognizedFood[], totalCalories: number) => void;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'result' | 'error';

// Augment window type for SpeechRecognition cross-browser
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
declare global {
  interface Window {
    SpeechRecognition: new () => ISpeechRecognition;
    webkitSpeechRecognition: new () => ISpeechRecognition;
  }
}

export function VoiceLogger({ onResult }: VoiceLoggerProps) {
  const [state, setState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [items, setItems] = useState<RecognizedFood[]>([]);
  const [totalCalories, setTotalCalories] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const SpeechRecognitionClass = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setSupported(false);
    }
    return () => {
      recognitionRef.current?.abort();
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, []);

  const parseTranscript = useCallback(async (text: string) => {
    if (!text.trim()) return;
    setState('processing');
    setError(null);
    try {
      const res = await fetch('/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Parsing failed');
      }
      const data = await res.json();
      setItems(data.items);
      setTotalCalories(data.totalCalories);
      setState('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse voice input');
      setState('error');
    }
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognitionClass = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) return;

    setTranscript('');
    setInterimTranscript('');
    setError(null);
    setState('listening');

    const recognition = new SpeechRecognitionClass();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognitionRef.current = recognition;

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalText += result[0].transcript;
        } else {
          interimText += result[0].transcript;
        }
      }

      if (finalText) {
        setTranscript((prev) => (prev + ' ' + finalText).trim());
        // Reset silence timer on new final speech
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          recognition.stop();
        }, 2000);
      }
      setInterimTranscript(interimText);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setError('Microphone permission denied. Please allow microphone access in your browser settings.');
      } else if (event.error === 'no-speech') {
        setError('No speech detected. Please speak clearly and try again.');
      } else if (event.error !== 'aborted') {
        setError(`Microphone error: ${event.error}`);
      }
      setState('error');
    };

    recognition.onend = () => {
      setInterimTranscript('');
      // Get final transcript from state (need current value)
      setTranscript((current) => {
        if (current.trim()) {
          parseTranscript(current);
        } else if (state === 'listening') {
          setState('idle');
        }
        return current;
      });
    };

    recognition.start();
  }, [parseTranscript, state]);

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    recognitionRef.current?.stop();
  }, []);

  const reset = () => {
    recognitionRef.current?.abort();
    setTranscript('');
    setInterimTranscript('');
    setItems([]);
    setTotalCalories(0);
    setError(null);
    setState('idle');
  };

  const handleAddToLog = () => {
    onResult(items, totalCalories);
  };

  // ── Unsupported ──────────────────────────────────────────
  if (!supported) {
    return (
      <div className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06] text-center">
        <MicOff size={28} className="text-slate-500 mx-auto mb-2" />
        <p className="text-sm text-white font-medium">Voice logging not supported</p>
        <p className="text-xs text-slate-500 mt-1">Use Chrome or Edge for voice logging. Safari has limited support.</p>
      </div>
    );
  }

  // ── Result ───────────────────────────────────────────────
  if (state === 'result' && items.length > 0) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
          <CheckCircle size={15} />
          <span>Parsed {items.length} food item{items.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Transcript */}
        <div className="p-3 rounded-xl bg-[#1a1a1a] border border-white/[0.06]">
          <p className="text-xs text-slate-500 mb-1">You said:</p>
          <p className="text-sm text-white italic">&ldquo;{transcript}&rdquo;</p>
        </div>

        {/* Items */}
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-[#141414] border border-white/[0.06]">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-white">{item.name}</p>
                  <HalalBadge isHalal={item.isHalal} size="sm" />
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{item.portion}</p>
                <div className="flex gap-2 text-xs mt-1">
                  <span className="text-blue-400">P {item.protein}g</span>
                  <span className="text-orange-400">C {item.carbs}g</span>
                  <span className="text-purple-400">F {item.fat}g</span>
                </div>
              </div>
              <span className="font-mono font-bold text-white text-sm">{item.calories} kcal</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a1a1a] border border-white/[0.06]">
          <span className="text-slate-400 text-sm">Total</span>
          <span className="font-mono font-bold text-white">{totalCalories} kcal</span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleAddToLog}
            className="flex-1 py-3 rounded-xl bg-primary text-black font-semibold text-sm hover:bg-primary-dark transition-colors"
          >
            + Add to Log
          </button>
          <button
            onClick={reset}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#1e1e1e] border border-white/[0.06] text-white text-sm hover:border-white/20 transition-colors"
          >
            <RotateCcw size={15} />
            Redo
          </button>
        </div>
      </div>
    );
  }

  // ── Idle / Listening / Processing / Error ────────────────
  return (
    <div className="p-6 rounded-2xl bg-[#141414] border border-white/[0.06] flex flex-col items-center gap-4 text-center">
      {/* Mic button */}
      <button
        onClick={state === 'listening' ? stopListening : startListening}
        disabled={state === 'processing'}
        className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all disabled:opacity-50 ${
          state === 'listening'
            ? 'bg-red-500 shadow-lg shadow-red-500/40 scale-110'
            : 'bg-primary/20 hover:bg-primary/30'
        }`}
      >
        {state === 'processing' ? (
          <Loader2 size={32} className="text-primary animate-spin" />
        ) : state === 'listening' ? (
          <>
            <Mic size={32} className="text-white" />
            {/* Pulse rings */}
            <span className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
          </>
        ) : (
          <Mic size={32} className="text-primary" />
        )}
      </button>

      {/* State text */}
      {state === 'idle' && (
        <div>
          <p className="text-white font-medium text-sm">Tap to speak</p>
          <p className="text-slate-500 text-xs mt-1">
            Say something like <span className="text-slate-400 italic">&ldquo;I had 2 rotis, dal and a cup of chai&rdquo;</span>
          </p>
        </div>
      )}

      {state === 'listening' && (
        <div className="w-full space-y-2">
          <p className="text-red-400 font-medium text-sm animate-pulse">Listening... tap again to stop</p>
          {(transcript || interimTranscript) && (
            <div className="p-3 rounded-xl bg-[#1a1a1a] text-left min-h-[48px]">
              <span className="text-sm text-white">{transcript}</span>
              <span className="text-sm text-slate-500"> {interimTranscript}</span>
            </div>
          )}
        </div>
      )}

      {state === 'processing' && (
        <div>
          <p className="text-white font-medium text-sm">Parsing your meal...</p>
          <p className="text-slate-500 text-xs mt-1">AI is identifying food items</p>
          {transcript && (
            <p className="text-xs text-slate-600 mt-2 italic">&ldquo;{transcript}&rdquo;</p>
          )}
        </div>
      )}

      {(state === 'error') && (
        <div className="w-full space-y-3">
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-left">
            <AlertCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-red-400">{error}</p>
          </div>
          <button
            onClick={reset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1e1e1e] border border-white/[0.06] text-white text-sm mx-auto"
          >
            <RotateCcw size={14} />
            Try Again
          </button>
        </div>
      )}

      {state === 'idle' && (
        <p className="text-xs text-slate-600">
          Works in Chrome, Edge · HTTPS required
        </p>
      )}
    </div>
  );
}
