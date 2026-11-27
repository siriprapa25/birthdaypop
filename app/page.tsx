"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  Check,
  Gift,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  WandSparkles,
  X,
} from "lucide-react";

const confettiColors = ["#ff91b6", "#b9a4ff", "#83dcc1", "#ffd280", "#ffffff"];
const balloonColors = ["#ff9fbd", "#a99bff", "#78dabe", "#ffd27e", "#f7a8df", "#9fd7ff"];

export default function BirthdayPage() {
  const [candles, setCandles] = useState([true, true, true, true, true]);
  const [celebrated, setCelebrated] = useState(false);
  const [balloons, setBalloons] = useState(balloonColors.map((color, id) => ({ id, color, popped: false })));
  const [giftOpen, setGiftOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [wishMade, setWishMade] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const melodyTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const celebrate = useCallback(() => {
    if (celebrated) return;
    setCelebrated(true);
    confetti({ particleCount: 150, spread: 90, startVelocity: 38, origin: { y: 0.62 }, colors: confettiColors });
    window.setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 55, origin: { x: 0, y: 0.66 }, colors: confettiColors }), 230);
    window.setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 55, origin: { x: 1, y: 0.66 }, colors: confettiColors }), 420);
  }, [celebrated]);

  useEffect(() => {
    if (candles.every((candle) => !candle)) celebrate();
  }, [candles, celebrate]);

  useEffect(() => {
    return () => {
      if (melodyTimerRef.current) clearInterval(melodyTimerRef.current);
      audioContextRef.current?.close();
    };
  }, []);

  const clickCandle = (index: number) => {
    setCandles((previous) => previous.map((lit, candleIndex) => candleIndex === index ? false : lit));
  };

  const resetCelebration = () => {
    setCandles([true, true, true, true, true]);
    setCelebrated(false);
    setBalloons(balloonColors.map((color, id) => ({ id, color, popped: false })));
    setWishMade(false);
    setShowReveal(false);
  };

  const popBalloon = (id: number) => {
    const nextBalloons = balloons.map((balloon) => balloon.id === id ? { ...balloon, popped: true } : balloon);
    setBalloons(nextBalloons);
    confetti({ particleCount: 22, spread: 52, origin: { x: 0.12 + (id % 5) * 0.2, y: 0.5 }, colors: confettiColors });
    if (nextBalloons.every((balloon) => balloon.popped)) {
      window.setTimeout(() => {
        setShowReveal(true);
        confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 }, colors: ["#ff91b6", "#ffffff", "#ffd280"] });
      }, 450);
    }
  };

  const playTinyMelody = () => {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = audioContextRef.current ?? new AudioContextClass();
    audioContextRef.current = context;
    const notes = [523.25, 659.25, 783.99, 659.25, 698.46, 783.99, 880, 783.99];
    let noteIndex = 0;
    const playNote = () => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = notes[noteIndex % notes.length];
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.32);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.34);
      noteIndex += 1;
    };
    void context.resume();
    playNote();
    melodyTimerRef.current = setInterval(playNote, 410);
  };

  const toggleMusic = () => {
    if (musicOn) {
      if (melodyTimerRef.current) clearInterval(melodyTimerRef.current);
      melodyTimerRef.current = null;
      setMusicOn(false);
      return;
    }
    playTinyMelody();
    setMusicOn(true);
  };

  const makeWish = () => {
    setWishMade(true);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.38 }, colors: confettiColors });
  };

  return (
    <main className="noise min-h-screen overflow-hidden bg-[#fffaf3]">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="drift absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#ffc9d9]/60 blur-3xl" />
        <div className="drift absolute right-[-80px] top-[-50px] h-80 w-80 rounded-full bg-[#d8ceff]/65 blur-3xl" style={{ animationDelay: "-2s" }} />
        <div className="drift absolute bottom-[-90px] left-1/3 h-80 w-80 rounded-full bg-[#ccefe1]/55 blur-3xl" style={{ animationDelay: "-4s" }} />
      </div>

      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <a href="#top" className="flex items-center gap-2 text-sm font-black tracking-[.16em] text-[#6d526d]">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-[#ffbad0] text-lg shadow-sm">♡</span>
          BIRTHDAY POP
        </a>
        <div className="hidden items-center gap-6 text-xs font-bold text-[#896f89] sm:flex">
          <a href="#memory" className="transition hover:text-[#d26892]">ความทรงจำ</a>
          <a href="#cake" className="transition hover:text-[#d26892]">เค้กวันเกิด</a>
          <a href="#gift" className="transition hover:text-[#d26892]">ของขวัญ</a>
        </div>
        <button onClick={makeWish} className="rounded-full border border-[#f1c3d3] bg-white/60 px-4 py-2 text-xs font-black text-[#b05b7b] shadow-sm transition hover:-translate-y-0.5 hover:bg-white">
          <Sparkles className="mr-1 inline h-3.5 w-3.5" /> อธิษฐาน
        </button>
      </nav>

      <section id="top" className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-bold text-[#9b6682] shadow-sm backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff8daf]" /> a tiny celebration made for you
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 }} className="max-w-2xl font-display text-5xl font-black leading-[.98] tracking-[-.06em] text-[#513e51] sm:text-7xl">
              วันนี้โลกทั้งใบ<br /><span className="text-[#e9759e]">ยิ้มให้เธอ</span> นะ
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .16 }} className="mt-6 max-w-lg text-base leading-8 text-[#806d80] sm:text-lg">
              สุขสันต์วันเกิดคนพิเศษ ขอให้ปีนี้เต็มไปด้วยเรื่องน่ารัก ความสบายใจ และความฝันที่ค่อย ๆ กลายเป็นจริง ♡
            </motion.p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#memory" className="group inline-flex items-center gap-2 rounded-full bg-[#e9779f] px-5 py-3 text-sm font-black text-white shadow-[0_9px_0_#c85f85] transition hover:-translate-y-1 hover:shadow-[0_12px_0_#c85f85] active:translate-y-1 active:shadow-[0_4px_0_#c85f85]">
                เปิดความทรงจำ <ArrowDown className="h-4 w-4 transition group-hover:translate-y-1" />
              </a>
              <button onClick={makeWish} className="inline-flex items-center gap-2 rounded-full border border-[#eacddd] bg-white/65 px-5 py-3 text-sm font-black text-[#8f6686] shadow-sm transition hover:bg-white">
                <WandSparkles className="h-4 w-4 text-[#d988a7]" /> ขอพรให้ฉันหน่อย
              </button>
            </div>
            <div className="mt-9 flex items-center gap-3 text-xs font-bold text-[#a78ca3]">
              <div className="flex -space-x-2"><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#fffaf3] bg-[#ffd0df] text-[#e77da0]">♥</span><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#fffaf3] bg-[#d9d1ff] text-[#8876d9]">♥</span><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#fffaf3] bg-[#c9efe1] text-[#5bb899]">♥</span></div>
              made with love & a little bit of magic
            </div>
          </div>

          <motion.div initial={{ opacity: 0, scale: .9, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", bounce: .25 }} className="relative mx-auto w-full max-w-md">
            <motion.div animate={{ scale: [1, 1.16, 1] }} transition={{ duration: 2.2, repeat: Infinity }} className="absolute -right-4 -top-6 z-20 grid h-14 w-14 rotate-12 place-items-center rounded-2xl bg-[#fff2a8] text-3xl text-[#e77da0] shadow-md">♥</motion.div>
            <motion.div animate={{ scale: [1, .86, 1] }} transition={{ duration: 1.8, repeat: Infinity }} className="absolute -bottom-6 -left-5 z-20 grid h-14 w-14 -rotate-12 place-items-center rounded-2xl bg-white text-3xl text-[#d993b0] shadow-md">♥</motion.div>
            <div className="glass rounded-[2.4rem] p-3">
              <div className="dot-grid relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-[1.9rem] bg-[#f7eaf1] p-7">
                <div className="absolute left-8 top-8 h-3 w-3 rounded-full bg-[#ffadc9]" /><div className="absolute right-12 top-16 h-2 w-2 rounded-full bg-[#a795fa]" /><div className="absolute bottom-14 left-16 h-2 w-2 rounded-full bg-[#84d9bc]" />
                <motion.div animate={{ y: [0, -10, 0], rotate: [-2, 2, -2] }} transition={{ duration: 4, repeat: Infinity }} className="relative rounded-[1.4rem] bg-white p-4 pb-8 shadow-polaroid">
                  <div className="grid h-52 w-60 place-items-center overflow-hidden rounded-[.8rem] bg-gradient-to-br from-[#ffd8e4] via-[#e9ddff] to-[#ccefe1] sm:h-60 sm:w-72">
                    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#ffd8e4] via-[#e9ddff] to-[#ccefe1]"><div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "18px 18px" }} /><div className="absolute left-1/2 top-1/2 grid h-28 w-28 -translate-x-1/2 -translate-y-1/2 rotate-[-8deg] place-items-center rounded-[2rem] bg-white/70 shadow-lg"><Heart className="h-16 w-16 fill-[#ed8eaf] text-[#ed8eaf]" /></div><div className="absolute bottom-3 left-0 right-0 text-center text-xs font-black text-[#9d6f8d]">a little love for you</div></div>
                  </div>
                  <div className="handwritten mt-3 text-center text-lg text-[#836478]">today is your special day ♡</div>
                  <div className="absolute -right-4 -top-4 grid h-11 w-11 place-items-center rounded-full bg-[#fff2a8] text-xl text-[#e77da0] shadow-md">♥</div>
                </motion.div>
              </div>
            </div>
            <p className="mt-4 text-center text-[11px] font-bold text-[#a98b9e]">หัวใจดวงนี้กำลังซูมเข้าออกเบา ๆ เก็บความรักไว้ให้เธอ</p>
          </motion.div>
        </div>
      </section>

      <section id="memory" className="relative z-10 mx-auto max-w-6xl scroll-mt-8 px-5 py-16 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 text-xs font-black uppercase tracking-[.2em] text-[#d281a2]">little details</div><h2 className="font-display text-4xl font-black tracking-[-.04em] text-[#513e51]">เติมความเป็นเธอลงไป</h2></div><p className="max-w-xs text-sm leading-6 text-[#967f91]">ปล่อยให้หัวใจค่อย ๆ เต้น และดูช่วงเวลานี้ไปด้วยกัน</p></div>
        <div className="grid gap-5 md:grid-cols-3">
          {[{ emoji: "♥", title: "รูปที่ชอบที่สุด", text: "เก็บโมเมนต์น่ารักไว้ในกรอบเดียว" }, { emoji: "♥", title: "ความรู้สึกดี ๆ", text: "ทุกคำอวยพรลอยอยู่รอบตัวเธอ" }, { emoji: "♥", title: "ปีที่แสนพิเศษ", text: "ขอให้ทุกวันหลังจากนี้ใจดีกับเธอ" }].map((item, index) => <motion.div key={item.title} whileHover={{ y: -6, rotate: index === 1 ? 1 : -1 }} className="glass rounded-[1.8rem] p-6"><div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-sm">{item.emoji}</div><h3 className="font-display text-xl font-black text-[#5c465a]">{item.title}</h3><p className="mt-2 text-sm leading-6 text-[#988597]">{item.text}</p></motion.div>)}
        </div>
      </section>

      <section id="cake" className="relative z-10 scroll-mt-8 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-[#63516d] px-6 py-10 text-white shadow-dreamy sm:px-12 sm:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr]">
            <div><div className="mb-3 text-xs font-black uppercase tracking-[.2em] text-[#f8b5cb]">make a wish</div><h2 className="font-display text-4xl font-black leading-tight tracking-[-.05em] sm:text-5xl">ดับเทียน<br /><span className="text-[#ffd68b]">แล้วขอพร</span> กัน</h2><p className="mt-5 max-w-md text-sm leading-7 text-[#e5dce8]">แตะเทียนทีละแท่งให้ดับครบทั้ง 5 เล่ม แล้วลูกโป่งหัวใจจะเด้งขึ้นมา</p><div className="mt-7 flex flex-wrap gap-3"><button onClick={resetCelebration} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-3 text-sm font-black text-[#eee5ef] transition hover:bg-white/10"><RotateCcw className="h-4 w-4" /> เล่นอีกครั้ง</button></div><p className="mt-3 text-xs font-bold text-[#d8cada]">แตะเทียนให้ครบทั้ง 5 เล่ม</p></div>
            <div className="relative flex min-h-[300px] items-end justify-center rounded-[2rem] bg-white/[.08] p-8"><div className="absolute left-8 top-8 text-2xl opacity-80">♥</div><div className="absolute right-10 top-12 text-lg opacity-70">♡</div><div className="absolute bottom-12 left-10 text-sm opacity-50">♥</div>
              <div className="relative w-64"><div className="mb-[-1px] flex items-end justify-center gap-5">{candles.map((lit, index) => <button key={index} aria-label={`แตะเทียนเล่มที่ ${index + 1}`} onClick={() => clickCandle(index)} className="group relative h-24 w-8 cursor-pointer transition hover:-translate-y-1 active:scale-95">{lit && <span className="flicker candle-glow absolute -top-5 left-1/2 h-7 w-4 -translate-x-1/2 rounded-full bg-gradient-to-t from-[#ff8b35] via-[#ffd77d] to-white" />}<span className={`absolute bottom-0 left-1/2 h-20 w-6 -translate-x-1/2 rounded-t-lg ${lit ? "bg-[#ffb8cc]" : "bg-[#aa91a8]/60"}`} /><span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-black text-white/80">{index + 1}</span></button>)}</div><div aria-label="เค้กวันเกิด" className="relative h-24 w-full rounded-[1.2rem] transition hover:scale-[1.03] active:scale-[.98] bg-gradient-to-b from-[#ffb8d0] to-[#e57da5] shadow-[0_14px_0_#b45b82]"><div className="absolute inset-x-5 top-6 h-3 rounded-full bg-[#fff4ee]/70" /><div className="absolute inset-x-8 top-12 h-2 rounded-full bg-[#c9678c]/45" /><div className="absolute -bottom-3 left-1/2 h-7 w-72 -translate-x-1/2 rounded-full bg-[#ffdc9a] shadow-[0_9px_0_#d5a46c]" /></div><div className="absolute bottom-[-58px] left-1/2 -translate-x-1/2 text-4xl text-[#ef91ae]">♥</div></div>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>{celebrated && <section className="relative z-10 mx-auto max-w-6xl px-5 py-8 sm:px-8"><motion.div initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} className="glass relative overflow-hidden rounded-[2rem] px-6 py-7 text-center sm:px-10"><div className="absolute -left-4 top-1 text-5xl text-[#ed9db7] opacity-30">♥</div><div className="absolute -right-5 bottom-0 text-6xl text-[#ed9db7] opacity-30">♥</div><div className="text-xs font-black uppercase tracking-[.2em] text-[#d281a2]">the wish is in the air</div><h3 className="mt-2 font-display text-3xl font-black text-[#59435a]">เย้! เทียนดับครบแล้ว ♥</h3><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#937b91]">ลูกโป่งด้านล่างกำลังรอให้เธอแตะเพื่อปล่อยความสุขออกมา</p><div className="mt-7 flex min-h-28 items-end justify-center gap-3 sm:gap-6">{balloons.map((balloon, index) => balloon.popped ? <div key={balloon.id} className="grid h-16 w-16 place-items-center text-3xl text-[#ef91ae]">♥</div> : <motion.button key={balloon.id} initial={{ y: 20, opacity: 0 }} animate={{ y: [0, -10, 0], opacity: 1 }} transition={{ delay: index * .08, y: { duration: 3 + index * .3, repeat: Infinity } }} onClick={() => popBalloon(balloon.id)} aria-label="กดลูกโป่งให้แตก" className="relative h-20 w-14 transition hover:scale-110"><span className="absolute inset-x-0 top-0 h-16 rounded-[55%_55%_48%_48%]" style={{ backgroundColor: balloon.color, boxShadow: `inset -8px -8px 0 ${balloon.color}99` }}><Heart className="absolute left-1/2 top-5 h-6 w-6 -translate-x-1/2 fill-white/75 text-white/75" /></span><span className="absolute bottom-0 left-1/2 h-7 w-px -translate-x-1/2 bg-[#9f849c]" /><span className="absolute left-1/2 top-[53px] h-2 w-2 -translate-x-1/2 rotate-45" style={{ backgroundColor: balloon.color }} /></motion.button>)}</div></motion.div></section>}</AnimatePresence>

      <AnimatePresence>{showReveal && <motion.section initial={{ opacity: 0, y: 20, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative z-10 mx-auto max-w-6xl px-5 py-8 sm:px-8"><div className="glass rounded-[2rem] p-5 text-center sm:p-8"><div className="mb-4 text-xs font-black uppercase tracking-[.2em] text-[#d281a2]">surprise unlocked</div><h3 className="font-display text-3xl font-black text-[#59435a]">ความรักทั้งหมดนี้เป็นของเธอ ♥</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#937b91]">ลูกโป่งแตกครบแล้ว รูปภาพเซอร์ไพรส์เลยลอยออกมาให้ดู</p><div className="mx-auto mt-6 max-w-sm overflow-hidden rounded-[1.5rem] border-8 border-white bg-gradient-to-br from-[#ffd8e4] to-[#dcd3ff] shadow-polaroid"><div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#ffc8db] via-[#eee1ff] to-[#c8efdf]"><div className="absolute inset-0 opacity-35" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "18px 18px" }} /><Heart className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 fill-[#ed8eaf] text-[#ed8eaf] drop-shadow-lg" /><Heart className="absolute left-[30%] top-[25%] h-8 w-8 fill-white/70 text-white/70" /><Heart className="absolute right-[20%] top-[30%] h-6 w-6 fill-white/70 text-white/70" /></div><div className="handwritten bg-white py-4 text-xl text-[#836478]">you are so loved ♡</div></div></div></motion.section>}</AnimatePresence>

      <section id="gift" className="relative z-10 mx-auto max-w-6xl scroll-mt-8 px-5 py-20 sm:px-8"><div className="grid items-center gap-10 rounded-[2.6rem] bg-[#f6dfeb] p-7 sm:p-12 lg:grid-cols-[1fr_.75fr]"><div><div className="mb-3 text-xs font-black uppercase tracking-[.2em] text-[#bd7094]">one more surprise</div><h2 className="font-display text-4xl font-black tracking-[-.05em] text-[#573f56] sm:text-5xl">มีของขวัญ<br /><span className="text-[#d86e99]">ซ่อนอยู่</span> นะ</h2><p className="mt-4 max-w-md text-sm leading-7 text-[#856a7f]">กดกล่องของขวัญเพื่อเปิดอ่านข้อความเล็ก ๆ จากใจเรา พร้อมเพลงเบา ๆ ให้บรรยากาศน่ารักขึ้น</p><button onClick={() => setGiftOpen(true)} className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#684f6b] px-5 py-3 text-sm font-black text-white shadow-[0_8px_0_#4f3a54] transition hover:-translate-y-1 hover:shadow-[0_11px_0_#4f3a54]"><Gift className="h-4 w-4" /> เปิดของขวัญ</button></div><div className="flex justify-center"><motion.button whileHover={{ rotate: [-2, 2, -2], y: -5 }} animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity }} onClick={() => setGiftOpen(true)} aria-label="เปิดกล่องของขวัญ" className="group relative mt-4 h-44 w-52"><div className="gift-shadow absolute bottom-0 left-1/2 h-24 w-48 -translate-x-1/2 rounded-2xl bg-[#ee8eaa]" /><div className="absolute bottom-0 left-1/2 z-10 h-28 w-8 -translate-x-1/2 bg-[#ffd782]" /><div className="absolute bottom-[104px] left-1/2 z-20 h-10 w-56 -translate-x-1/2 rounded-xl bg-[#f6a4ba] shadow-[0_10px_0_#d27694]" /><div className="absolute left-[calc(50%-3px)] top-0 z-30 h-10 w-12 rounded-full border-[8px] border-[#ffd782] border-b-0" /><Heart className="absolute -right-4 top-1 h-8 w-8 fill-[#ffd782] text-[#ffd782] transition group-hover:rotate-12" /></motion.button></div></div></section>

      <footer className="relative z-10 px-5 pb-10 pt-2 text-center text-xs font-bold text-[#a58c9f] sm:px-8">ทำให้วันนี้น่าจดจำกว่าวันธรรมดา <Heart className="mx-1 inline h-3.5 w-3.5 fill-[#ef91ae] text-[#ef91ae]" /> birthday pop</footer>

      <AnimatePresence>{giftOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 grid place-items-center bg-[#48384d]/45 p-5 backdrop-blur-sm" onClick={() => setGiftOpen(false)}><motion.div initial={{ opacity: 0, y: 20, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: .94 }} onClick={(event) => event.stopPropagation()} className="relative w-full max-w-md rounded-[2rem] bg-[#fffaf3] p-7 text-center shadow-2xl sm:p-10"><button onClick={() => setGiftOpen(false)} aria-label="ปิดหน้าต่าง" className="absolute right-5 top-5 rounded-full p-2 text-[#a88ca1] transition hover:bg-[#f8e7ef]"><X className="h-5 w-5" /></button><div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-[#ffd2df] text-3xl shadow-sm"><Heart className="h-9 w-9 fill-[#e77da0] text-[#e77da0]" /></div><div className="mt-5 text-xs font-black uppercase tracking-[.2em] text-[#d281a2]">a little note for you</div><h3 className="mt-2 font-display text-3xl font-black text-[#573f56]">สุขสันต์วันเกิดนะ ♡</h3><p className="mt-5 text-sm leading-8 text-[#816c7d]">ขอให้เธอมีความสุขมาก ๆ ในทุกวัน ได้พบเจอผู้คนและเรื่องราวที่อ่อนโยน ขอให้ความฝันทุกอย่างค่อย ๆ ผลิบาน และอย่าลืมว่าเธอเก่งมากแล้วจริง ๆ</p><div className="mt-7 flex justify-center gap-3"><button onClick={toggleMusic} className="inline-flex items-center gap-2 rounded-full bg-[#684f6b] px-4 py-3 text-xs font-black text-white transition hover:-translate-y-0.5">{musicOn ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {musicOn ? "ปิดเพลง" : "เปิดเพลงเบา ๆ"}</button><button onClick={makeWish} className="inline-flex items-center gap-2 rounded-full border border-[#efcad8] bg-[#fff4f7] px-4 py-3 text-xs font-black text-[#b35c7d] transition hover:bg-white"><Sparkles className="h-4 w-4" /> {wishMade ? "พรลอยไปแล้ว" : "ขอพร"}</button></div><div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-[#b095a7]"><Check className="h-4 w-4 text-[#75c4a7]" /> made with all the love in the world</div></motion.div></motion.div>}</AnimatePresence>
    </main>
  );
}
