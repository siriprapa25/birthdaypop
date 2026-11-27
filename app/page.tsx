"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, RotateCcw, Sparkles, X } from "lucide-react";

const confettiColors = ["#ff91b6", "#b9a4ff", "#83dcc1", "#ffd280", "#ffffff"];
const balloonColors = ["#ff9fbd", "#a99bff", "#78dabe", "#ffd27e", "#f7a8df", "#9fd7ff"];

// ใส่รูป 10 รูปไว้ในโฟลเดอร์ public ตั้งชื่อ gift-1.png ... gift-10.png
const GIFT_PHOTOS = Array.from({ length: 10 }, (_, i) => `/gift-${i + 1}.png`);


const CARD_LINES = [
  "ขอให้เธอมีความสุขมาก ๆ ในทุกวัน",
  "ได้พบเจอผู้คนและเรื่องราวที่อ่อนโยน",
  "ขอให้ความฝันทุกอย่างค่อย ๆ ผลิบาน",
  "และอย่าลืมว่าเธอเก่งมากแล้วจริง ๆ",
];

const HEART_TEXT = "Happy Birthday P'mon ♥ ";
const FLOATER_COUNT = 7;

type FloatingBalloon = {
  id: number;
  color: string;
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
};

const makeFloatingBalloon = (id: number, initial = false): FloatingBalloon => ({
  id,
  color: balloonColors[Math.floor(Math.random() * balloonColors.length)],
  left: 3 + Math.random() * 85,
  size: 78 + Math.random() * 52,
  duration: 13 + Math.random() * 10,
  delay: initial ? Math.random() * 9 : 0.4,
  sway: 18 + Math.random() * 30,
});

/* ---------- ตัวอักษรวิ่งวนเป็นรูปหัวใจ ---------- */
function HeartLetters() {
  const letters = useMemo(() => HEART_TEXT.repeat(2).split(""), []);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const SCALE = 8.5;

  const heartPath = useMemo(() => {
    const steps = 600;
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const t = (i / steps) * Math.PI * 2;
      points.push({
        x: 16 * Math.sin(t) ** 3,
        y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
      });
    }
    const lengths = [0];
    for (let i = 1; i < points.length; i += 1) {
      lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
    }
    return { points, lengths, total: lengths[lengths.length - 1] };
  }, []);

  useEffect(() => {
    const { points, lengths, total } = heartPath;
    const pointAt = (distance: number) => {
      let low = 0;
      let high = lengths.length - 1;
      while (low < high) {
        const mid = (low + high) >> 1;
        if (lengths[mid] < distance) low = mid + 1;
        else high = mid;
      }
      const index = Math.max(1, low);
      const segment = lengths[index] - lengths[index - 1] || 1;
      const ratio = (distance - lengths[index - 1]) / segment;
      const a = points[index - 1];
      const b = points[index];
      return { x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio };
    };

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const phase = ((now - start) / 1000) * 0.04;
      letters.forEach((_, i) => {
        const element = letterRefs.current[i];
        if (!element) return;
        const fraction = (i / letters.length + phase) % 1;
        const point = pointAt(fraction * total);
        element.style.transform = `translate(${point.x * SCALE}px, ${point.y * SCALE}px) translate(-50%, -50%)`;
        element.style.opacity = "1";
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [heartPath, letters]);

  const letterColors = ["#e9759e", "#a98bff", "#5bb899", "#f0a860"];

  // รูปหัวใจขนาดจริง (ยังไม่ขยาย) ใช้วาดหัวใจซ้อนกันหลายชั้นด้านหลัง
  const rawHeart = useMemo(
    () =>
      heartPath.points
        .filter((_, i) => i % 4 === 0)
        .map((point, i) => `${i === 0 ? "M" : "L"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
        .join(" ") + " Z",
    [heartPath],
  );

  // สีวนเป็นชั้น ๆ: ชมพูอ่อน / ขาว / ฟ้า / ขาว / ม่วง / ขาว
  const ringColors = ["#ffdce8", "#ffffff", "#e2f0ff", "#ffffff", "#ece5ff", "#ffffff"];
  const RINGS = 14;

  const sparkles = [
    { left: "12%", top: "18%", size: 14, delay: 0 },
    { left: "84%", top: "14%", size: 11, delay: 0.8 },
    { left: "90%", top: "58%", size: 9, delay: 1.6 },
    { left: "8%", top: "62%", size: 10, delay: 2.2 },
    { left: "50%", top: "4%", size: 8, delay: 1.1 },
    { left: "48%", top: "92%", size: 12, delay: 2.8 },
  ];

  return (
    <div className="relative h-[300px] w-[320px] shrink-0 scale-90 sm:scale-110">
      {/* หัวใจซ้อนกันหลายชั้นแบบอุโมงค์ ชมพู/ขาว/ฟ้า/ม่วง ขยับเป็นคลื่นเบา ๆ */}
      <svg className="absolute inset-0 overflow-visible" viewBox="0 0 320 300">
        <defs>
          <filter id="heart-ring-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <g transform="translate(160 139)" filter="url(#heart-ring-blur)" opacity="0.75">
          {Array.from({ length: RINGS }).map((_, i) => {
            const scale = SCALE * 1.4 * (1 - i / (RINGS + 0.6));
            const color = i === RINGS - 1 ? "#ffcfdf" : ringColors[i % ringColors.length];
            return (
              <motion.g key={i} animate={{ scale: [1, 1.035, 1] }} transition={{ duration: 2.4, delay: i * 0.12, repeat: Infinity, ease: "easeInOut" }}>
                <path d={rawHeart} fill={color} transform={`scale(${scale.toFixed(3)}) translate(0 -2.5)`} />
              </motion.g>
            );
          })}
        </g>
      </svg>
      {/* วิ้ง ๆ เล็กน้อย */}
      {sparkles.map((spark) => (
        <motion.span
          key={`${spark.left}-${spark.top}`}
          className="pointer-events-none absolute text-white"
          style={{ left: spark.left, top: spark.top, fontSize: spark.size, textShadow: "0 0 6px #ffb3cc, 0 0 12px #cde5ff" }}
          animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5], rotate: [0, 45, 90] }}
          transition={{ duration: 2.2, delay: spark.delay, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
        >
          ✦
        </motion.span>
      ))}
      <div className="absolute left-1/2 top-[118px]">
        {letters.map((char, i) => (
          <span
            key={i}
            ref={(element) => {
              letterRefs.current[i] = element;
            }}
            className="absolute left-0 top-0 whitespace-pre font-display text-[15px] font-black opacity-0"
            style={{ color: letterColors[i % letterColors.length], textShadow: "0 0 4px #ffffff, 0 0 8px #ffffff" }}
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function BirthdayPage() {
  const [candles, setCandles] = useState([true, true, true, true, true]);
  const [celebrated, setCelebrated] = useState(false);
  const [balloons, setBalloons] = useState(balloonColors.map((color, id) => ({ id, color, popped: false })));
  const [showCandlePopup, setShowCandlePopup] = useState(false);

  // การ์ดอวยพร (หลังแตะลูกโป่งครบ)
  const [showCard, setShowCard] = useState(false);
  const [flapOpen, setFlapOpen] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  // กล่องของขวัญ (สไลด์รูป)
  const [giftOpen, setGiftOpen] = useState(false);

  // ลูกโป่งลอยทั้งหน้าเว็บ
  const [floaters, setFloaters] = useState<FloatingBalloon[]>([]);
  const [pops, setPops] = useState<{ id: number; x: number; y: number }[]>([]);
  const floaterIdRef = useRef(0);

  const spawnFloaters = useCallback(() => {
    setFloaters(Array.from({ length: FLOATER_COUNT }, () => makeFloatingBalloon(floaterIdRef.current++, true)));
  }, []);

  useEffect(() => {
    spawnFloaters();
  }, [spawnFloaters]);

  const celebrate = useCallback(() => {
    if (celebrated) return;
    setCelebrated(true);
    setShowCandlePopup(true);
    confetti({ particleCount: 150, spread: 90, startVelocity: 38, origin: { y: 0.62 }, colors: confettiColors });
    window.setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 55, origin: { x: 0, y: 0.66 }, colors: confettiColors }), 230);
    window.setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 55, origin: { x: 1, y: 0.66 }, colors: confettiColors }), 420);
  }, [celebrated]);

  useEffect(() => {
    if (candles.every((candle) => !candle)) celebrate();
  }, [candles, celebrate]);

  const clickCandle = (index: number) => {
    setCandles((previous) => previous.map((lit, candleIndex) => (candleIndex === index ? false : lit)));
  };

  const resetCelebration = () => {
    setCandles([true, true, true, true, true]);
    setCelebrated(false);
    setBalloons(balloonColors.map((color, id) => ({ id, color, popped: false })));
    setShowCandlePopup(false);
    setShowCard(false);
    setFlapOpen(false);
    setEnvelopeOpen(false);
    setGiftOpen(false);
    spawnFloaters();
  };

  const popBalloon = (id: number) => {
    const nextBalloons = balloons.map((balloon) => (balloon.id === id ? { ...balloon, popped: true } : balloon));
    setBalloons(nextBalloons);
    confetti({ particleCount: 22, spread: 52, origin: { x: 0.12 + (id % 5) * 0.2, y: 0.5 }, colors: confettiColors });
    if (nextBalloons.every((balloon) => balloon.popped)) {
      window.setTimeout(() => {
        setShowCandlePopup(false);
        setFlapOpen(false);
        setEnvelopeOpen(false);
        setShowCard(true);
        confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 }, colors: ["#ff91b6", "#ffffff", "#ffd280"] });
      }, 450);
    }
  };

  const openEnvelope = () => {
    if (flapOpen) return;
    setFlapOpen(true);
    window.setTimeout(() => {
      setEnvelopeOpen(true);
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.45 }, colors: confettiColors });
    }, 900);
  };

  const heartBurst = () => {
    confetti({ particleCount: 45, spread: 70, startVelocity: 30, origin: { y: 0.35 }, colors: ["#ff91b6", "#ffd2df", "#ffffff"] });
  };

  const popFloater = (id: number, event: ReactMouseEvent<HTMLButtonElement>) => {
    const { clientX, clientY } = event;
    confetti({
      particleCount: 34,
      spread: 65,
      startVelocity: 24,
      origin: { x: clientX / window.innerWidth, y: clientY / window.innerHeight },
      colors: confettiColors,
    });
    const popId = Date.now() + Math.random();
    setPops((previous) => [...previous, { id: popId, x: clientX, y: clientY }]);
    window.setTimeout(() => setPops((previous) => previous.filter((pop) => pop.id !== popId)), 700);
    setFloaters((previous) => previous.filter((balloon) => balloon.id !== id));
    window.setTimeout(() => {
      setFloaters((previous) => (previous.length >= FLOATER_COUNT ? previous : [...previous, makeFloatingBalloon(floaterIdRef.current++)]));
    }, 1300);
  };

  const openGift = () => {
    setGiftOpen(true);
    confetti({ particleCount: 110, spread: 90, origin: { y: 0.6 }, colors: confettiColors });
  };

  const poppedCount = balloons.filter((balloon) => balloon.popped).length;

  return (
    <main className="noise min-h-screen overflow-hidden bg-[#fffaf3]">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="drift absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#ffc9d9]/60 blur-3xl" />
        <div className="drift absolute right-[-80px] top-[-50px] h-80 w-80 rounded-full bg-[#d8ceff]/65 blur-3xl" style={{ animationDelay: "-2s" }} />
        <div className="drift absolute bottom-[-90px] left-1/3 h-80 w-80 rounded-full bg-[#ccefe1]/55 blur-3xl" style={{ animationDelay: "-4s" }} />
      </div>

      {/* ลูกโป่งลอยทั้งหน้าเว็บ (ลอยตลอด) */}
          <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
            {floaters.map((balloon) => (
              <motion.button
                key={balloon.id}
                type="button"
                aria-label="แตะลูกโป่งให้แตก"
                onClick={(event) => popFloater(balloon.id, event)}
                className="pointer-events-auto absolute top-0 cursor-pointer"
                style={{ left: `${balloon.left}%`, width: balloon.size, height: balloon.size * 1.65 }}
                initial={{ y: "110vh" }}
                animate={{ y: "-45vh", x: [0, balloon.sway, -balloon.sway, 0], rotate: [-5, 5, -5] }}
                transition={{
                  y: { duration: balloon.duration, delay: balloon.delay, repeat: Infinity, ease: "linear" },
                  x: { duration: 5 + balloon.sway / 15, repeat: Infinity, ease: "easeInOut" },
                  rotate: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.8 }}
              >
                <span
                  className="absolute inset-x-0 top-0 h-[68%] rounded-[50%_50%_46%_46%/55%_55%_45%_45%]"
                  style={{
                    background: `radial-gradient(circle at 30% 26%, rgba(255,255,255,.7), transparent 24%), ${balloon.color}`,
                    boxShadow: "inset -10px -12px 0 rgba(0,0,0,.07), 0 10px 25px rgba(120,80,110,.15)",
                  }}
                >
                  <Heart className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 fill-white/60 text-white/60" />
                </span>
                <span className="absolute left-1/2 top-[66%] h-2.5 w-2.5 -translate-x-1/2 rotate-45" style={{ backgroundColor: balloon.color }} />
                <svg className="absolute left-1/2 top-[69%] h-[31%] w-4 -translate-x-1/2" viewBox="0 0 10 50" preserveAspectRatio="none">
                  <path d="M5 0 C 0 10, 10 20, 5 30 S 0 45, 5 50" stroke="#9f849c" strokeWidth="1" fill="none" />
                </svg>
              </motion.button>
            ))}
          </div>

      {/* คำว่า LOVE ♥ ตอนแตะลูกโป่งลอย */}
      <div className="pointer-events-none fixed inset-0 z-30">
        <AnimatePresence>
          {pops.map((pop) => (
            <motion.span
              key={pop.id}
              initial={{ opacity: 1, scale: 0.4, y: 0 }}
              animate={{ opacity: 0, scale: 1.5, y: -30 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65 }}
              className="absolute whitespace-nowrap font-display text-xl font-black text-[#e9759e]"
              style={{ left: pop.x - 34, top: pop.y - 16 }}
            >
              LOVE ♥
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <a href="#top" className="flex items-center gap-2 text-sm font-black tracking-[.16em] text-[#6d526d]">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-[#ffbad0] text-lg shadow-sm">♡</span>
          HAPPY BIRTHDAY P'TOMON
        </a>
        <div className="flex items-center gap-6 text-xs font-bold text-[#896f89]">
          <a href="#cake" className="transition hover:text-[#d26892]">เค้กวันเกิด</a>
          <a href="#gift" className="transition hover:text-[#d26892]">ของขวัญ</a>
        </div>
      </nav>

      <section id="top" className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-bold text-[#9b6682] shadow-sm backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff8daf]" /> a tiny celebration made for you
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="max-w-2xl font-display text-5xl font-black leading-[.98] tracking-[-.06em] text-[#513e51] sm:text-7xl">
              วันนี้โลกทั้งใบ<br /><span className="text-[#e9759e]">ยิ้มให้เธอ</span> นะ
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="mt-6 max-w-lg text-base leading-8 text-[#806d80] sm:text-lg">
              สุขสันต์วันเกิดคนพิเศษ ขอให้ปีนี้เต็มไปด้วยเรื่องน่ารัก ความสบายใจ และความฝันที่ค่อย ๆ กลายเป็นจริง ♡
            </motion.p>
            <div className="mt-9 flex items-center gap-3 text-xs font-bold text-[#a78ca3]">
              <div className="flex -space-x-2"><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#fffaf3] bg-[#ffd0df] text-[#e77da0]">♥</span><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#fffaf3] bg-[#d9d1ff] text-[#8876d9]">♥</span><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#fffaf3] bg-[#c9efe1] text-[#5bb899]">♥</span></div>
              made with love & a little bit of magic
            </div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.9, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", bounce: 0.25 }} className="relative mx-auto w-full max-w-md">
            <div className="glass rounded-[2.4rem] p-3">
              <div className="dot-grid relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-[1.9rem] bg-[#f7eaf1] p-7">
                <div className="absolute left-8 top-8 h-3 w-3 rounded-full bg-[#ffadc9]" /><div className="absolute right-12 top-16 h-2 w-2 rounded-full bg-[#a795fa]" /><div className="absolute bottom-14 left-16 h-2 w-2 rounded-full bg-[#84d9bc]" />
                <motion.div animate={{ y: [0, -10, 0], rotate: [-2, 2, -2] }} transition={{ duration: 4, repeat: Infinity }} className="relative rounded-[1.4rem] bg-white p-4 pb-8 shadow-polaroid">
                  <div className="grid h-52 w-60 place-items-center overflow-hidden rounded-[.8rem] bg-gradient-to-br from-[#ffd8e4] via-[#e9ddff] to-[#ccefe1] sm:h-60 sm:w-72">
                    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#ffd8e4] via-[#e9ddff] to-[#ccefe1]"><div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "18px 18px" }} /><div className="absolute left-1/2 top-1/2 grid h-28 w-28 -translate-x-1/2 -translate-y-1/2 rotate-[-8deg] place-items-center rounded-[2rem] bg-white/70 shadow-lg"><Heart className="h-16 w-16 fill-[#ed8eaf] text-[#ed8eaf]" /></div><div className="absolute bottom-3 left-0 right-0 text-center text-xs font-black text-[#9d6f8d]">a little love for you</div><img src="/hero.png" alt="รูปวันเกิด" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} /></div>
                  </div>
                  <div className="handwritten mt-3 text-center text-lg text-[#836478]">today is your special day ♡</div>
                </motion.div>
              </div>
            </div>
            <p className="mt-4 text-center text-[11px] font-bold text-[#a98b9e]">หัวใจดวงนี้กำลังซูมเข้าออกเบา ๆ เก็บความรักไว้ให้เธอ</p>
          </motion.div>
        </div>
      </section>

      <section id="cake" className="relative z-10 scroll-mt-8 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-[#63516d] px-6 py-10 text-white shadow-dreamy sm:px-12 sm:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr]">
            <div><div className="mb-3 text-xs font-black uppercase tracking-[.2em] text-[#f8b5cb]">make a wish</div><h2 className="font-display text-4xl font-black leading-tight tracking-[-.05em] sm:text-5xl">ดับเทียน<br /><span className="text-[#ffd68b]">แล้วขอพร</span> กัน</h2><p className="mt-5 max-w-md text-sm leading-7 text-[#e5dce8]">แตะเทียนทีละแท่งให้ดับครบทั้ง 5 เล่ม แล้วลูกโป่งหัวใจจะเด้งขึ้นมา</p><div className="mt-7 flex flex-wrap gap-3"><button onClick={resetCelebration} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-3 text-sm font-black text-[#eee5ef] transition hover:bg-white/10"><RotateCcw className="h-4 w-4" /> เล่นอีกครั้ง</button></div><p className="mt-3 text-xs font-bold text-[#d8cada]">แตะเทียนให้ครบทั้ง 5 เล่ม</p></div>
            <div className="relative flex min-h-[300px] items-end justify-center rounded-[2rem] bg-white/[.08] p-8"><div className="absolute left-8 top-8 text-2xl opacity-80">♥</div><div className="absolute right-10 top-12 text-lg opacity-70">♡</div><div className="absolute bottom-12 left-10 text-sm opacity-50">♥</div>
              <div className="relative w-64"><div className="mb-[-1px] flex items-end justify-center gap-5">{candles.map((lit, index) => <button key={index} aria-label={`แตะเทียนเล่มที่ ${index + 1}`} onClick={() => clickCandle(index)} className="group relative h-24 w-8 cursor-pointer transition hover:-translate-y-1 active:scale-95">{lit && <span className="flicker candle-glow absolute -top-5 left-1/2 h-7 w-4 -translate-x-1/2 rounded-full bg-gradient-to-t from-[#ff8b35] via-[#ffd77d] to-white" />}<span className={`absolute bottom-0 left-1/2 h-20 w-6 -translate-x-1/2 rounded-t-lg ${lit ? "bg-[#ffb8cc]" : "bg-[#aa91a8]/60"}`} /><span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-black text-white/80">{index + 1}</span></button>)}</div><div aria-label="เค้กวันเกิด" className="relative h-24 w-full rounded-[1.2rem] bg-gradient-to-b from-[#ffb8d0] to-[#e57da5] shadow-[0_14px_0_#b45b82] transition hover:scale-[1.03] active:scale-[.98]"><div className="absolute inset-x-5 top-6 h-3 rounded-full bg-[#fff4ee]/70" /><div className="absolute inset-x-8 top-12 h-2 rounded-full bg-[#c9678c]/45" /><div className="absolute -bottom-3 left-1/2 h-7 w-72 -translate-x-1/2 rounded-full bg-[#ffdc9a] shadow-[0_9px_0_#d5a46c]" /></div></div>
            </div>
          </div>
        </div>
      </section>

      {/* กล่องของขวัญ */}
      <section id="gift" className="relative z-10 mx-auto max-w-6xl scroll-mt-8 px-5 py-20 sm:px-8">
        <div className="flex flex-col items-center rounded-[2.6rem] bg-[#f6dfeb] p-7 sm:p-12">
          <div className="mb-6 text-xs font-black uppercase tracking-[.2em] text-[#bd7094]">one more surprise</div>
          <motion.button
            whileHover={{ rotate: [-2, 2, -2], y: -5 }}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            onClick={openGift}
            aria-label="เปิดกล่องของขวัญ"
            className="group relative mt-4 h-44 w-52"
          >
            <div className="gift-shadow absolute bottom-0 left-1/2 h-24 w-48 -translate-x-1/2 rounded-2xl bg-[#ee8eaa]" />
            <div className="absolute bottom-0 left-1/2 z-10 h-28 w-8 -translate-x-1/2 bg-[#ffd782]" />
            <motion.div
              className="absolute bottom-[104px] left-[calc(50%-112px)] z-20 h-10 w-56"
              animate={giftOpen ? { y: -38, rotate: -14 } : { y: 0, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.4 }}
            >
              <div className="h-full w-full rounded-xl bg-[#f6a4ba] shadow-[0_10px_0_#d27694]" />
              <div className="absolute bottom-full left-[calc(50%-3px)] h-10 w-12 rounded-full border-[8px] border-b-0 border-[#ffd782]" />
            </motion.div>
            <Heart className="absolute -right-4 top-1 h-8 w-8 fill-[#ffd782] text-[#ffd782] transition group-hover:rotate-12" />
          </motion.button>
        </div>
      </section>

      {/* ส่วนท้าย: ตัวอักษรวนเป็นรูปหัวใจ + ข้อความด้านขวา */}
      <section className="relative z-10 px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-20">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-16 sm:flex-row sm:gap-28">
          <HeartLetters />
          <motion.div
            animate={{ scale: [1, 1.06, 1, 1.04, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="text-center sm:text-left"
          >
            <div className="handwritten text-5xl leading-tight text-[#836478] sm:text-6xl">Happy Birthday</div>
            <div className="handwritten text-5xl leading-tight text-[#e9759e] sm:text-6xl">P&apos;mon ♥</div>
          </motion.div>
        </div>
      </section>

      <footer className="relative z-10 px-5 pb-10 pt-2 text-center text-xs font-bold text-[#a58c9f] sm:px-8">ทำให้วันนี้น่าจดจำกว่าวันธรรมดา <Heart className="mx-1 inline h-3.5 w-3.5 fill-[#ef91ae] text-[#ef91ae]" /> birthday pop</footer>

      {/* ป๊อปอัปแตะลูกโป่ง (หลังดับเทียนครบ) */}
      <AnimatePresence>
        {showCandlePopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-[#48384d]/45 p-5 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, y: 24, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.9 }} className="glass w-full max-w-lg rounded-[2rem] p-8 text-center shadow-2xl sm:p-10">
              <div className="text-xs font-black uppercase tracking-[.2em] text-[#d281a2]"><Sparkles className="mr-1 inline h-3.5 w-3.5" /> pop the balloons</div>
              <h3 className="mt-2 font-display text-2xl font-black text-[#573f56] sm:text-3xl">แตะลูกโป่งให้แตกทุกลูกนะ ♡</h3>
              <p className="mt-2 text-sm font-bold text-[#967f91]">ข้างในมีการ์ดซ่อนอยู่ · แตกแล้ว {poppedCount}/{balloons.length} ลูก</p>
              <div className="mt-4 flex min-h-48 items-end justify-center gap-3 sm:gap-6">{balloons.map((balloon, index) => balloon.popped ? <motion.div key={balloon.id} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid h-16 w-16 place-items-center text-3xl text-[#ef91ae]">♥</motion.div> : <motion.button key={balloon.id} initial={{ y: 20, opacity: 0 }} animate={{ y: [0, -10, 0], opacity: 1 }} transition={{ delay: index * 0.08, y: { duration: 3 + index * 0.3, repeat: Infinity } }} onClick={() => popBalloon(balloon.id)} aria-label="กดลูกโป่งให้แตก" className="relative h-24 w-16 transition hover:scale-110"><span className="absolute inset-x-0 top-0 h-20 rounded-[55%_55%_48%_48%]" style={{ backgroundColor: balloon.color, boxShadow: `inset -8px -8px 0 ${balloon.color}99` }}><Heart className="absolute left-1/2 top-6 h-7 w-7 -translate-x-1/2 fill-white/75 text-white/75" /></span><span className="absolute bottom-0 left-1/2 h-8 w-px -translate-x-1/2 bg-[#9f849c]" /><span className="absolute left-1/2 top-[67px] h-2 w-2 -translate-x-1/2 rotate-45" style={{ backgroundColor: balloon.color }} /></motion.button>)}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* การ์ดสุขสันต์วันเกิด (ซองจดหมาย → การ์ด) */}
      <AnimatePresence>
        {showCard && (
          <motion.div key="card-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-[#48384d]/50 p-5 backdrop-blur-sm">
            {envelopeOpen && Array.from({ length: 14 }).map((_, i) => (
              <motion.span
                key={i}
                className="pointer-events-none absolute bottom-[-40px] text-[#ffb3cb]"
                style={{ left: `${(i * 7.3 + 4) % 95}%`, fontSize: 14 + (i % 4) * 8 }}
                initial={{ y: 0, opacity: 0 }}
                animate={{ y: "-115vh", opacity: [0, 1, 1, 0], x: [0, i % 2 ? 18 : -18, 0] }}
                transition={{ duration: 6 + (i % 5), delay: i * 0.35, repeat: Infinity, ease: "easeOut" }}
              >
                ♥
              </motion.span>
            ))}

            <AnimatePresence mode="wait">
              {!envelopeOpen ? (
                <motion.div key="envelope" initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: 0.85 }} className="flex flex-col items-center">
                  <motion.button
                    type="button"
                    onClick={openEnvelope}
                    aria-label="แตะเพื่อเปิดการ์ด"
                    animate={flapOpen ? { rotate: 0 } : { rotate: [-2, 2, -2] }}
                    transition={{ duration: 1.6, repeat: flapOpen ? 0 : Infinity }}
                    className="relative h-48 w-72 sm:h-56 sm:w-80"
                    style={{ perspective: 800 }}
                  >
                    <div className="absolute inset-0 z-0 rounded-2xl bg-[#e984a3] shadow-2xl" />
                    <motion.div
                      className="absolute inset-x-5 top-4 z-10 h-[85%] rounded-xl bg-[#fffaf3] p-4"
                      animate={{ y: flapOpen ? -70 : 0 }}
                      transition={{ delay: 0.3, duration: 0.45 }}
                    >
                      <div className="handwritten text-center text-lg text-[#836478]">for you ♡</div>
                    </motion.div>
                    <div className="absolute inset-0 z-20 rounded-2xl bg-[#f8b3c6]" style={{ clipPath: "polygon(0 38%, 50% 72%, 100% 38%, 100% 100%, 0 100%)" }} />
                    <motion.div
                      className={`absolute inset-x-0 top-0 h-[62%] origin-top rounded-t-2xl bg-[#ee8eaa] ${flapOpen ? "z-[5]" : "z-30"}`}
                      style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
                      animate={{ rotateX: flapOpen ? 180 : 0 }}
                      transition={{ duration: 0.45 }}
                    />
                    {!flapOpen && (
                      <div className="absolute left-1/2 top-[56%] z-40 -translate-x-1/2 -translate-y-1/2">
                        <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity }} className="grid h-14 w-14 place-items-center rounded-full bg-[#d86e99] shadow-lg">
                          <Heart className="h-7 w-7 fill-white text-white" />
                        </motion.span>
                      </div>
                    )}
                  </motion.button>
                  <p className="mt-8 text-sm font-black text-white">แตะซองจดหมายเพื่อเปิดการ์ดนะ ♡</p>
                </motion.div>
              ) : (
                <motion.div
                  key="letter"
                  initial={{ opacity: 0, y: 80, scale: 0.8, rotate: -4 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  transition={{ type: "spring", bounce: 0.4 }}
                  className="relative w-full max-w-md rounded-[2rem] bg-[#fffaf3] p-7 text-center shadow-2xl sm:p-10"
                >
                  <button onClick={() => setShowCard(false)} aria-label="ปิดการ์ด" className="absolute right-5 top-5 rounded-full p-2 text-[#a88ca1] transition hover:bg-[#f8e7ef]"><X className="h-5 w-5" /></button>
                  {[{ c: "left-5 top-6", d: 0 }, { c: "right-14 bottom-8", d: 0.6 }, { c: "left-10 bottom-14", d: 1.2 }].map((spark) => (
                    <motion.span key={spark.c} className={`pointer-events-none absolute text-[#ffd280] ${spark.c}`} animate={{ scale: [0.6, 1.2, 0.6], opacity: [0.4, 1, 0.4], rotate: [0, 90, 0] }} transition={{ duration: 2, delay: spark.d, repeat: Infinity }}>✦</motion.span>
                  ))}
                  <motion.button
                    type="button"
                    onClick={heartBurst}
                    whileTap={{ scale: 0.8 }}
                    animate={{ scale: [1, 1.12, 1, 1.08, 1] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                    aria-label="แตะหัวใจ"
                    className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-[#ffd2df] shadow-sm"
                  >
                    <Heart className="h-9 w-9 fill-[#e77da0] text-[#e77da0]" />
                  </motion.button>
                  <p className="mt-2 text-[11px] font-bold text-[#c79bb3]">แตะหัวใจได้นะ</p>
                  <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.35, delayChildren: 0.3 } } }}>
                    <motion.div variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }} className="mt-4 text-xs font-black uppercase tracking-[.2em] text-[#d281a2]">a little note for you</motion.div>
                    <motion.h3 variants={{ hidden: { opacity: 0, scale: 0.7 }, show: { opacity: 1, scale: 1, transition: { type: "spring", bounce: 0.5 } } }} className="mt-2 font-display text-3xl font-black text-[#573f56]">สุขสันต์วันเกิดนะ ♡</motion.h3>
                    <div className="mt-5 text-sm leading-8 text-[#816c7d]">
                      {CARD_LINES.map((line) => (
                        <motion.p key={line} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}>{line}</motion.p>
                      ))}
                    </div>
                    <motion.div variants={{ hidden: { opacity: 0, rotate: -6 }, show: { opacity: 1, rotate: 0 } }} className="handwritten mt-5 text-xl text-[#836478]">you are so loved</motion.div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ของขวัญ: รูปเลื่อนเหมือนม้วนฟิล์ม วนซ้ายไม่หยุด */}
      <AnimatePresence>
        {giftOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 grid place-items-center bg-[#48384d]/55 p-5 backdrop-blur-sm" onClick={() => setGiftOpen(false)}>
            <motion.div initial={{ opacity: 0, y: 24, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.92 }} onClick={(event) => event.stopPropagation()} className="relative w-full max-w-3xl rounded-[2rem] bg-[#fffaf3] p-4 shadow-2xl sm:p-6">
              <button onClick={() => setGiftOpen(false)} aria-label="ปิดของขวัญ" className="absolute right-4 top-4 z-20 rounded-full bg-white/85 p-2 text-[#a88ca1] shadow-sm transition hover:bg-white"><X className="h-5 w-5" /></button>
              <div className="mb-4 pr-10 text-left">
                <div className="text-xs font-black uppercase tracking-[.2em] text-[#d281a2]">your gift</div>
                <h3 className="font-display text-2xl font-black text-[#573f56]">ความทรงจำของเรา ♡</h3>
              </div>
              <div className="relative -mx-4 overflow-hidden bg-[#2f2530] py-7 sm:-mx-6">
                {/* รูหนามเตยด้านบน/ล่างของฟิล์ม */}
                <div className="pointer-events-none absolute inset-x-0 top-2 h-3" style={{ backgroundImage: "repeating-linear-gradient(90deg, #fffaf3 0 12px, transparent 12px 26px)", borderRadius: 3, opacity: 0.9 }} />
                <div className="pointer-events-none absolute inset-x-0 bottom-2 h-3" style={{ backgroundImage: "repeating-linear-gradient(90deg, #fffaf3 0 12px, transparent 12px 26px)", borderRadius: 3, opacity: 0.9 }} />
                <motion.div
                  className="flex w-max gap-3 px-1.5"
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ duration: GIFT_PHOTOS.length * 5, ease: "linear", repeat: Infinity }}
                >
                  {[...GIFT_PHOTOS, ...GIFT_PHOTOS].map((src, i) => (
                    <div key={`${src}-${i}`} className="relative aspect-[4/3] w-48 shrink-0 overflow-hidden rounded-[4px] bg-gradient-to-br from-[#ffd8e4] via-[#eee1ff] to-[#c8efdf] sm:w-60">
                      <div className="absolute inset-0 grid place-items-center text-center">
                        <div><Heart className="mx-auto h-8 w-8 fill-[#ed8eaf] text-[#ed8eaf]" /><div className="mt-1 text-xs font-black text-[#9d6f8d]">รูปที่ {(i % GIFT_PHOTOS.length) + 1}</div></div>
                      </div>
                      <img src={src} alt={`รูปความทรงจำที่ ${(i % GIFT_PHOTOS.length) + 1}`} draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                      <span className="absolute bottom-1 right-1.5 font-mono text-[9px] font-bold text-white/70">{String((i % GIFT_PHOTOS.length) + 1).padStart(2, "0")}A</span>
                    </div>
                  ))}
                </motion.div>
              </div>
              <div className="h-2" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}