"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    id: 1,
    type: 'soccer',
    title: "WEEKLY FREE BET",
    subtitle: "YOUR CHANCE TO WIN!",
    highlight: "FREE BET",
    buttonText: "PLAY NOW",
    logoMain: "ROYAL",
    logoSub: "JACKPOT",
    ribbon: "SOCCER 13",
    bgImage: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1200&q=80",
    theme: "orange"
  },
  {
    id: 2,
    type: 'bonus',
    title: "WELCOME BONUS",
    subtitle: "ON YOUR FIRST DEPOSIT",
    highlight: "100% MATCH",
    buttonText: "CLAIM NOW",
    logoMain: "MEGA",
    logoSub: "BONUS",
    ribbon: "NEW PLAYERS",
    bgImage: "https://images.unsplash.com/photo-1596838132731-3301c3fd4317?w=1200&q=80",
    theme: "purple"
  },
  {
    id: 3,
    type: 'casino',
    title: "LIVE CASINO",
    subtitle: "REAL DEALERS, REAL WINS",
    highlight: "LIVE ACTION",
    buttonText: "JOIN TABLE",
    logoMain: "ELITE",
    logoSub: "CASINO",
    ribbon: "VIP TABLES",
    bgImage: "https://images.unsplash.com/photo-1511193311914-0346f16efe90?w=1200&q=80",
    theme: "blue"
  }
];

export default function HeroBanner({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(timer);
  }, [currentSlide]);

  const nextSlide = () => {
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleSlideAction = (slide: typeof slides[0]) => {
    if (slide.type === 'bonus') {
      onNavigate('promotions');
    } else if (slide.type === 'casino') {
      onNavigate('home'); // Or a specific casino category
    } else {
      onNavigate('home');
    }
  };

  const slide = slides[currentSlide];

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  return (
    <div className="relative w-full aspect-[16/9] md:h-[240px] overflow-hidden bg-black shadow-2xl group">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={currentSlide}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.2 }
          }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-40 scale-110"
            style={{ backgroundImage: `url('${slide.bgImage}')` }}
          />
          
          {/* Atmosphere Overlays */}
          <div className={`absolute inset-0 bg-gradient-to-t from-${slide.theme}-900/40 via-transparent to-black/60 pointer-events-none`} />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent pointer-events-none" />
          
          {/* Animated Glow */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className={`absolute top-1/2 right-1/4 w-64 h-64 bg-${slide.theme}-500/20 blur-[100px] rounded-full animate-pulse`} />
            
            {/* Sparks/Particles for Soccer Slide */}
            {slide.type === 'soccer' && (
              <div className="absolute bottom-0 right-1/4 w-full h-1/2 pointer-events-none">
                {[...Array(10)].map((_, i) => (
                  <div 
                    key={i}
                    className="absolute bottom-0 w-1 h-1 bg-orange-500 rounded-full animate-sparks"
                    style={{
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 3}s`,
                      opacity: Math.random()
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Content Overlay */}
          <div className="relative h-full flex items-center justify-between px-6 py-4 z-10">
            {/* Left Side: Text and Button */}
            <div className="flex flex-col max-w-[55%]">
              <div className="overflow-hidden">
                <motion.h2 
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
                  className="text-white text-2xl md:text-4xl font-black leading-[0.85] tracking-tighter drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]"
                >
                  {slide.title.split(' ').slice(0, -2).join(' ')} <br />
                  <span className="text-[#00ff5e] drop-shadow-[0_0_20px_rgba(0,255,94,0.8)] vivid-text-glow">
                    {slide.highlight}
                  </span>
                </motion.h2>
              </div>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
                className="text-white text-[12px] md:text-lg font-black mt-2 uppercase tracking-tight drop-shadow-md italic"
              >
                {slide.subtitle}
              </motion.p>
              
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.4 }}
              >
                <motion.button
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 0 40px rgba(0,255,94,0.8)",
                    backgroundColor: "#00ff7a"
                  }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSlideAction(slide)}
                  className="mt-6 bg-[#00ff5e] text-black font-black px-10 py-3 rounded-md text-[14px] md:text-lg relative overflow-hidden group shadow-[0_0_25px_rgba(0,255,94,0.5)] border-b-4 border-black/20 transition-all duration-300"
                >
                  <span className="relative z-10 uppercase tracking-widest">{slide.buttonText}</span>
                  <div className="absolute top-0 -left-full w-full h-full bg-white/40 skew-x-[-25deg] group-hover:animate-shine" />
                </motion.button>
              </motion.div>
            </div>

            {/* Right Side: Logo and Icon */}
            <div className="flex flex-col items-center text-center relative">
              <motion.div 
                initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                className="relative"
              >
                <div className="relative z-20">
                  <h3 className="text-4xl md:text-6xl font-black italic leading-none tracking-tighter uppercase">
                    <span className={`block bg-gradient-to-b from-yellow-100 via-yellow-400 to-${slide.theme}-700 bg-clip-text text-transparent drop-shadow-[0_4px_0_rgba(0,0,0,0.5)]`}>
                      {slide.logoMain}
                    </span>
                    <span className={`block bg-gradient-to-b from-yellow-100 via-yellow-400 to-${slide.theme}-700 bg-clip-text text-transparent -mt-2 drop-shadow-[0_4px_0_rgba(0,0,0,0.5)]`}>
                      {slide.logoSub}
                    </span>
                  </h3>
                </div>
                
                {/* Ribbon */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-30 w-[120%]"
                >
                  <div className={`bg-gradient-to-r from-${slide.theme}-800 via-${slide.theme}-600 to-${slide.theme}-800 text-white text-[10px] md:text-sm px-4 py-1 font-black uppercase tracking-widest shadow-xl transform skew-x-[-10deg] border-y border-white/20`}>
                    {slide.ribbon}
                  </div>
                </motion.div>
              </motion.div>

              {/* Icon/Ball */}
              <motion.div 
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.8, type: "spring" }}
                className="mt-10 relative"
              >
                {slide.type === 'soccer' ? (
                  <motion.img 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    src="https://www.freeiconspng.com/uploads/soccer-ball-png-11.png" 
                    className="w-16 h-16 md:w-24 md:h-24 object-contain drop-shadow-[0_0_20px_rgba(255,165,0,0.8)]" 
                    alt="ball" 
                  />
                ) : slide.type === 'bonus' ? (
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="text-6xl md:text-8xl"
                  >
                    🎁
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-6xl md:text-8xl"
                  >
                    🎰
                  </motion.div>
                )}
                <div className={`absolute -inset-4 bg-gradient-to-t from-${slide.theme}-600 via-${slide.theme}-500/40 to-transparent blur-xl rounded-full -z-10 animate-pulse`} />
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Controls */}
      <button 
        onClick={prevSlide}
        className="absolute left-2 top-1/2 -translate-y-1/2 z-30 p-1 rounded-full bg-black/20 text-white/50 hover:bg-black/40 hover:text-white transition-all opacity-0 group-hover:opacity-100"
      >
        <ChevronLeft size={24} />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-2 top-1/2 -translate-y-1/2 z-30 p-1 rounded-full bg-black/20 text-white/50 hover:bg-black/40 hover:text-white transition-all opacity-0 group-hover:opacity-100"
      >
        <ChevronRight size={24} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setDirection(idx > currentSlide ? 1 : -1);
              setCurrentSlide(idx);
            }}
            className={`w-2 h-2 rounded-full transition-all ${
              idx === currentSlide ? "bg-[#00ff5e] w-6" : "bg-white/30"
            }`}
          />
        ))}
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-2 left-6 text-[9px] text-white/40 font-bold uppercase tracking-widest z-20">
        royalgames.com | 21+ | Play Responsibly
      </div>
    </div>
  );
}
