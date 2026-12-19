import { useState } from 'react';
import { swimAudio } from '../engine/audio';
import { PortraitAvatar } from './PortraitAvatar';

interface IntroSequenceProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    date: 'August 16, 2012',
    badge: 'Chapter 1 • The Beginning',
    title: 'Born Into the Halligan Dynasty',
    body: 'Brothers, aunts, cousins, and an Uncle Tim who raced U.S. Olympic Trials in the 200 Fly. Swimming isn’t just a sport in this house—it’s family folklore.',
    highlights: ['Halligan Bloodline', 'Atlanta, Georgia', 'Road to Gold'],
    bg: 'from-[#062118] via-[#0A3022] to-[#04140E]',
    accent: '#D6E800',
    icon: '🌊',
    portrait: 'dynamo',
  },
  {
    date: 'Age 5',
    badge: 'Chapter 2 • The Branches Gators',
    title: 'First Ribbons & The Alligator Sign',
    body: 'Collecting 25m Free and 25m Back ribbons, pounding bananas on the grass, earning the Swimmer of the Week alligator yard sign—with Toby the dog cheering from the fence.',
    highlights: ['25m Free Ribbon', '25m Back Ribbon', 'Toby Approves 🐾'],
    bg: 'from-[#0E2F1B] via-[#1B4332] to-[#0A1F14]',
    accent: '#FACC15',
    icon: '🐊',
    portrait: 'dynamo',
  },
  {
    date: 'Age 14',
    badge: 'Chapter 3 • Dynamo Swim Club',
    title: '#85 in the USA • Coded For Excellence',
    body: 'Sitting calm in the parka before every race—then locking in when you hit the water. Real verified cuts: 200 Back 1:58.01 (AAA), 100 Back 54.90 (AAA), 400 IM 4:21.91 (AAA).',
    highlights: ['#DynaDNA', '1:58.01 200 BK', '4:21.91 400 IM'],
    bg: 'from-[#004D22] via-[#007A36] to-[#041A10]',
    accent: '#D6E800',
    icon: '⚡',
    portrait: 'dynamo',
  },
  {
    date: 'Next Stop: History',
    badge: 'Chapter 4 • The Goal',
    title: 'From Dynamo to Olympic Gold',
    body: 'Chase the Futures Cut (1:52.79), conquer Dunwoody High School at McAuley Aquatic Center, earn a Top 25 NCAA offer, and stand on top of the Olympic podium.',
    highlights: ['Futures 1:52.79', 'Top 25 NCAA', 'Olympic Gold 🥇'],
    bg: 'from-[#051A36] via-[#0A3161] to-[#3B0A18]',
    accent: '#FFD700',
    icon: '🥇',
    portrait: 'usa',
  },
];

export function IntroSequence({ onComplete }: IntroSequenceProps) {
  const [idx, setIdx] = useState(0);
  const slide = SLIDES[idx];
  const isLast = idx === SLIDES.length - 1;

  const advance = () => {
    swimAudio.unlock();
    swimAudio.playClick();
    if (isLast) {
      onComplete();
    } else {
      setIdx((i) => i + 1);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-gradient-to-br ${slide.bg} p-5 safe-top safe-bottom transition-colors duration-500`}
      onClick={advance}
    >
      {/* Top Bar */}
      <div className="max-w-lg mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === idx ? '26px' : '10px',
                backgroundColor: i === idx ? slide.accent : 'rgba(255,255,255,0.28)',
              }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            swimAudio.unlock();
            onComplete();
          }}
          className="touch-btn px-3 py-1 rounded-full bg-black/40 border border-white/25 text-white/85 text-[11px] font-black uppercase tracking-wider cursor-pointer hover:bg-black/60"
        >
          Skip Intro →
        </button>
      </div>

      {/* Center Story Content */}
      <div className="max-w-md mx-auto w-full text-center flex flex-col items-center gap-4 my-auto py-4">
        <div className="relative">
          <div
            className="absolute -inset-3 rounded-full blur-2xl opacity-35"
            style={{ backgroundColor: slide.accent }}
          />
          <PortraitAvatar
            portraitKey={slide.portrait}
            alt={slide.title}
            borderColor={slide.accent}
            className="relative w-28 h-28 sm:w-32 sm:h-32 shadow-2xl"
          />
          <span className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-black/80 border-2 border-white/30 flex items-center justify-center text-xl shadow-lg">
            {slide.icon}
          </span>
        </div>

        <div className="space-y-1.5">
          <div
            className="text-[11px] font-black uppercase tracking-[0.24em]"
            style={{ color: slide.accent }}
          >
            {slide.badge}
          </div>
          <div className="omega-digits text-sm font-bold text-white/75">
            {slide.date}
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-[1.05]">
            {slide.title}
          </h2>
          <p className="text-sm text-white/85 leading-relaxed pt-1">
            {slide.body}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {slide.highlights.map((h) => (
            <span
              key={h}
              className="px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wide border"
              style={{
                borderColor: `${slide.accent}66`,
                backgroundColor: 'rgba(0,0,0,0.35)',
                color: slide.accent,
              }}
            >
              {h}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Advance Button */}
      <div className="max-w-md mx-auto w-full space-y-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            advance();
          }}
          className="touch-btn w-full py-3.5 rounded-2xl font-black text-base uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform shadow-xl"
          style={{ backgroundColor: slide.accent, color: '#051610' }}
        >
          {isLast ? 'Begin Road to Gold →' : 'Next →'}
        </button>
        <div className="text-center text-[10px] font-semibold text-white/50">
          Tap anywhere to continue
        </div>
      </div>
    </div>
  );
}
