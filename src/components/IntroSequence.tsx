import { useState } from 'react';
import { swimAudio } from '../engine/audio';

interface IntroSequenceProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    date: 'Age 5 • The Branches Gators',
    badge: 'Chapter 1 • The Roots',
    title: 'First Ribbons & The Alligator Sign',
    caption: 'Age-5 ribbons, Toby barking by the fence, and Thomas holding his Swimmer of the Week alligator yard sign.',
    photo: './assets/intro/intro-sign.jpg',
    bg: 'from-[#0E2F1B] via-[#1B4332] to-[#071810]',
    accent: '#FACC15',
    highlights: ['25m Free Ribbon', '25m Back Ribbon', 'Toby Approves 🐾'],
  },
  {
    date: 'Halligan Family Tradition',
    badge: 'Chapter 2 • The Dynasty',
    title: 'Born Into the Halligan Pool',
    caption: 'Poolside with Aunt Amy and all the Halligan brothers—where swimming is family folklore.',
    photo: './assets/intro/intro-family-pool.jpg',
    bg: 'from-[#062118] via-[#0B3226] to-[#04140E]',
    accent: '#D6E800',
    highlights: ['Halligan Bloodline', 'Aunt Amy (Duke)', 'The Brothers'],
  },
  {
    date: 'UGA & Olympic Dreams',
    badge: 'Chapter 3 • Inspiration',
    title: 'Dreaming of the Olympics',
    caption: 'The Halligan brothers in Georgia gear alongside the Litherland triplets—dreaming of the Olympic stage.',
    photo: './assets/intro/intro-litherlands.jpg',
    bg: 'from-[#2A0912] via-[#4A0E1B] to-[#110408]',
    accent: '#FDE047',
    highlights: ['Litherland Triplets', 'Olympic Inspiration', 'Future Goals'],
  },
  {
    date: '1996 Olympic Pool',
    badge: 'Chapter 4 • McAuley Aquatic Center',
    title: 'Under the Olympic Rings',
    caption: 'Thomas at Georgia Tech’s McAuley Aquatic Center with the Branches Gators crew, Max, and Ryan.',
    photo: './assets/intro/intro-mcauley.jpg',
    bg: 'from-[#081F3A] via-[#0F325C] to-[#040E1C]',
    accent: '#FFD700',
    highlights: ['McAuley Pool', '1996 Olympic Legacy', 'Branches Crew'],
  },
  {
    date: 'Age 14 • Dynamo Swim Club',
    badge: 'Chapter 5 • Brisbane 2032 Awaits',
    title: 'Coded For Excellence (#DynaDNA)',
    caption: 'Woodie B Malone Meet Day — #85 USA in the 200 Back (1:58.01 AAA). You kept the ribbons. Now go get that cut.',
    photo: './assets/intro/intro-dynamo.jpg',
    bg: 'from-[#004D22] via-[#007A36] to-[#041A10]',
    accent: '#D6E800',
    highlights: ['AAAA 1:55.99', 'Futures 1:52.79', 'Brisbane 2032 🥇'],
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
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-gradient-to-br ${slide.bg} p-4 sm:p-6 safe-top safe-bottom transition-colors duration-500`}
      onClick={advance}
    >
      {/* Top Progress Dots & Skip */}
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
          className="touch-btn min-h-[44px] px-4 py-2 rounded-full bg-black/45 border border-white/25 text-white/90 text-[11px] font-black uppercase tracking-wider cursor-pointer hover:bg-black/65"
        >
          Skip Intro →
        </button>
      </div>

      {/* Polaroid / Sports-Documentary Photo Frame */}
      <div className="max-w-md mx-auto w-full my-auto flex flex-col items-center gap-3.5 py-2">
        <div
          className="w-full rounded-3xl bg-white/95 p-2.5 sm:p-3 shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-transform duration-500"
          style={{ transform: idx % 2 === 0 ? 'rotate(-1deg)' : 'rotate(1deg)' }}
        >
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-950">
            <img
              key={slide.photo}
              src={slide.photo}
              alt={slide.title}
              className={
                idx === 0
                  ? 'w-full h-full object-contain bg-slate-950'
                  : 'w-full h-full object-cover object-[50%_25%] animate-ken-burns'
              }
            />
            <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/70 border border-white/25 text-[10px] font-black uppercase tracking-wider text-white">
              {slide.badge}
            </div>
          </div>
          <div className="pt-2.5 pb-1 px-1 flex items-center justify-between text-slate-900">
            <span className="font-black text-xs sm:text-sm tracking-tight">
              {slide.date}
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              {idx + 1} / {SLIDES.length}
            </span>
          </div>
        </div>

        <div className="text-center space-y-1.5 px-1">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
            {slide.title}
          </h2>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            {slide.caption}
          </p>
          <div className="flex flex-wrap justify-center gap-1.5 pt-1">
            {slide.highlights.map((h) => (
              <span
                key={h}
                className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide border"
                style={{
                  borderColor: `${slide.accent}66`,
                  backgroundColor: 'rgba(0,0,0,0.38)',
                  color: slide.accent,
                }}
              >
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Next Button */}
      <div className="max-w-md mx-auto w-full space-y-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            advance();
          }}
          className="touch-btn w-full py-3.5 rounded-2xl font-black text-base uppercase tracking-wider cursor-pointer active:scale-[0.98] transition-transform shadow-xl"
          style={{ backgroundColor: slide.accent, color: '#051610' }}
        >
          {isLast ? 'Begin Road to Brisbane 2032 →' : 'Next →'}
        </button>
        <div className="text-center text-[10px] font-semibold text-white/50">
          Tap anywhere to continue
        </div>
      </div>
    </div>
  );
}
