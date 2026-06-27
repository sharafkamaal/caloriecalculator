'use client';
import { useState } from 'react';
import { Loader2, AlertCircle, Camera, Mic, CheckCircle2, Sparkles, Clock, Zap } from 'lucide-react';
import Link from 'next/link';
import { PhotoUploader } from '@/components/snap/PhotoUploader';
import { RecognitionResult } from '@/components/snap/RecognitionResult';
import { VoiceLogger } from '@/components/snap/VoiceLogger';
import { useAppStore } from '@/store/useAppStore';
import type { RecognizedFood, MealLog, MealType } from '@/types';

type Step = 'upload' | 'analyzing' | 'result' | 'success';
type InputMode = 'photo' | 'voice';

const MEAL_TYPES: { type: MealType; label: string; emoji: string; time: string }[] = [
  { type: 'breakfast', label: 'Breakfast', emoji: '🌅', time: '6–10 AM' },
  { type: 'lunch',     label: 'Lunch',     emoji: '☀️', time: '12–3 PM' },
  { type: 'dinner',    label: 'Dinner',    emoji: '🌙', time: '6–9 PM'  },
  { type: 'snack',     label: 'Snack',     emoji: '🍎', time: 'Anytime' },
];

const DETECTABLE_FOODS = [
  { emoji: '🍛', name: 'Biryani' },
  { emoji: '🥗', name: 'Salads' },
  { emoji: '🫓', name: 'Roti' },
  { emoji: '🍱', name: 'Bento' },
  { emoji: '🌯', name: 'Wraps' },
  { emoji: '🥘', name: 'Curries' },
];

export default function SnapPage() {
  const { addMealLog } = useAppStore();
  const [step, setStep] = useState<Step>('upload');
  const [inputMode, setInputMode] = useState<InputMode>('photo');
  const [result, setResult] = useState<{ items: RecognizedFood[]; totalCalories: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedMealType, setSelectedMealType] = useState<MealType>('lunch');

  const saveToLog = (items: RecognizedFood[], logMethod: 'photo' | 'voice') => {
    const newLog: MealLog = {
      id: `log-${Date.now()}`,
      userId: 'user-1',
      mealType: selectedMealType,
      loggedAt: new Date().toISOString(),
      logDate: new Date().toISOString().split('T')[0],
      totalCalories: items.reduce((s, i) => s + i.calories, 0),
      totalProteinG:  items.reduce((s, i) => s + i.protein, 0),
      totalCarbsG:    items.reduce((s, i) => s + i.carbs, 0),
      totalFatG:      items.reduce((s, i) => s + i.fat, 0),
      logMethod,
      items: items.map((item, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        foodName: item.name,
        portionLabel: item.portion,
        quantityG: 100,
        calories: item.calories,
        proteinG: item.protein,
        carbsG: item.carbs,
        fatG: item.fat,
        isHalal: item.isHalal,
        aiConfidence: item.confidence,
      })),
    };
    addMealLog(newLog);
    fetch('/api/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mealType: selectedMealType,
        logMethod,
        items: newLog.items.map((i) => ({
          foodName: i.foodName, portionLabel: i.portionLabel, quantityG: i.quantityG,
          calories: i.calories, proteinG: i.proteinG, carbsG: i.carbsG, fatG: i.fatG,
          isHalal: i.isHalal, aiConfidence: i.aiConfidence,
        })),
      }),
    }).catch(() => {});
  };

  const handleImageSelected = async (base64: string) => {
    setStep('analyzing');
    setError(null);
    try {
      const res = await fetch('/api/recognize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, mediaType: 'image/jpeg' }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Recognition failed');
      const data = await res.json();
      setResult({ items: data.items, totalCalories: data.totalCalories });
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setStep('upload');
    }
  };

  const handleAddToLog = (items: RecognizedFood[]) => { saveToLog(items, 'photo'); setStep('success'); };
  const handleVoiceResult = (items: RecognizedFood[], totalCalories: number) => { saveToLog(items, 'voice'); setResult({ items, totalCalories }); setStep('success'); };
  const reset = () => { setResult(null); setError(null); setStep('upload'); };

  // ── Success ───────────────────────────────────────────────
  if (step === 'success') {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center px-4 py-8">
        <div className="max-w-sm w-full text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center mx-auto">
            <CheckCircle2 size={36} className="text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white">Meal Logged!</h2>
            <p className="text-slate-400 text-sm mt-2">
              Your <span className="text-white capitalize">{selectedMealType}</span> has been saved and added to today&apos;s totals.
            </p>
          </div>
          <div className="flex gap-3 justify-center">
            <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-primary text-black font-semibold text-sm hover:bg-primary-dark transition-colors">
              View Dashboard
            </Link>
            <button onClick={reset} className="px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white text-sm hover:bg-white/[0.09] transition-colors">
              Log Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] px-4 py-6 lg:px-8 lg:py-8">
      {/* Page header */}
      <div className="mb-6 lg:mb-8">
        <h1 className="text-xl lg:text-2xl font-display font-bold text-white">Log a Meal</h1>
        <p className="text-slate-500 text-sm mt-1">Snap a photo or speak — AI identifies food and estimates calories</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 max-w-5xl">

        {/* ── Left: input area ───────────────────────────── */}
        <div className="flex-1 space-y-5">

          {/* Meal type selector */}
          <div className="grid grid-cols-4 gap-2">
            {MEAL_TYPES.map(({ type, label, emoji, time }) => (
              <button
                key={type}
                onClick={() => setSelectedMealType(type)}
                className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border text-center transition-all ${
                  selectedMealType === type
                    ? 'bg-primary/10 border-primary/40 text-primary'
                    : 'bg-[#141414] border-white/[0.06] text-slate-400 hover:border-white/[0.14] hover:text-slate-300'
                }`}
              >
                <span className="text-xl">{emoji}</span>
                <span className="text-xs font-semibold">{label}</span>
                <span className={`text-[10px] ${selectedMealType === type ? 'text-primary/70' : 'text-slate-600'}`}>{time}</span>
              </button>
            ))}
          </div>

          {/* Input mode tab */}
          <div className="flex gap-1 p-1 rounded-xl bg-[#141414] border border-white/[0.06]">
            {[
              { mode: 'photo' as InputMode, icon: Camera, label: 'Photo' },
              { mode: 'voice' as InputMode, icon: Mic, label: 'Voice' },
            ].map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => setInputMode(mode)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  inputMode === mode
                    ? 'bg-[#222] text-white shadow-sm border border-white/[0.06]'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/8 border border-red-500/20">
              <AlertCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-red-400 font-medium">Recognition failed</p>
                <p className="text-xs text-red-400/70 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Photo or Voice */}
          {step === 'upload' && inputMode === 'photo' && <PhotoUploader onImageSelected={handleImageSelected} />}
          {step === 'upload' && inputMode === 'voice' && <VoiceLogger onResult={handleVoiceResult} />}

          {/* Analyzing */}
          {step === 'analyzing' && (
            <div className="rounded-2xl bg-[#141414] border border-white/[0.06] flex flex-col items-center justify-center gap-5 py-16">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Loader2 size={28} className="text-primary animate-spin" />
                </div>
                <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
              </div>
              <div className="text-center">
                <p className="text-white font-semibold">Analyzing your meal</p>
                <p className="text-slate-500 text-sm mt-1">Groq Llama Vision is identifying food items and portions</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Zap size={12} className="text-primary/60" />
                Usually takes 2–4 seconds
              </div>
            </div>
          )}

          {/* Result */}
          {step === 'result' && result && (
            <RecognitionResult
              items={result.items}
              totalCalories={result.totalCalories}
              onAddToLog={handleAddToLog}
              onRescan={reset}
            />
          )}
        </div>

        {/* ── Right: context panel (desktop only) ─────────── */}
        <div className="hidden lg:flex flex-col gap-4 w-72 flex-shrink-0">

          {/* How it works */}
          <div className="rounded-2xl bg-[#141414] border border-white/[0.06] overflow-hidden">
            <div className="px-4 py-3.5 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-primary" />
                <h3 className="text-sm font-semibold text-white">How it works</h3>
              </div>
            </div>
            <div className="px-4 py-4 space-y-4">
              {[
                { step: '1', title: 'Select meal type', desc: 'Breakfast, lunch, dinner or snack' },
                { step: '2', title: 'Snap or speak', desc: 'Photo of your plate or describe what you ate' },
                { step: '3', title: 'AI analyses', desc: 'Identifies foods, estimates portions & macros' },
                { step: '4', title: 'Review & log', desc: 'Confirm or edit, then add to your daily log' },
              ].map(({ step, title, desc }) => (
                <div key={step} className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center text-[10px] font-bold text-primary flex-shrink-0 mt-0.5">
                    {step}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white">{title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Foods AI can detect */}
          <div className="rounded-2xl bg-[#141414] border border-white/[0.06] overflow-hidden">
            <div className="px-4 py-3.5 border-b border-white/[0.06]">
              <h3 className="text-sm font-semibold text-white">Can detect</h3>
            </div>
            <div className="px-4 py-4 grid grid-cols-3 gap-2">
              {DETECTABLE_FOODS.map(({ emoji, name }) => (
                <div key={name} className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-[#1a1a1a] border border-white/[0.04]">
                  <span className="text-xl">{emoji}</span>
                  <span className="text-[10px] text-slate-500 text-center">{name}</span>
                </div>
              ))}
            </div>
            <div className="px-4 pb-4">
              <p className="text-[11px] text-slate-600 text-center">+ 1,000s more foods including Indian &amp; Middle Eastern cuisine</p>
            </div>
          </div>

          {/* Tips */}
          <div className="rounded-2xl bg-[#141414] border border-white/[0.06] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Clock size={13} className="text-slate-400" />
              <h3 className="text-xs font-semibold text-slate-300">Tips for best results</h3>
            </div>
            <ul className="space-y-2">
              {[
                'Shoot from directly above the plate',
                'Good lighting improves accuracy',
                'Spread items out so all are visible',
                'Include a hand for scale reference',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-[11px] text-slate-500">
                  <span className="text-primary mt-0.5">·</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
