import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Sparkles, Heart, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StoryModal({ isOpen, onClose }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      setScrolled(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Track scroll inside the modal card
  const handleScroll = (e) => {
    setScrolled(e.currentTarget.scrollTop > 30);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 md:p-10">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#303B32]/75 backdrop-blur-md transition-opacity"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            onScroll={handleScroll}
            className={`relative w-full max-w-4xl rounded-3xl shadow-2xl border border-[#A5B59E]/30 overflow-y-auto z-10 flex flex-col ${
              isPlaying ? 'bg-black' : 'bg-[#FAFAF7] max-h-[90vh]'
            }`}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#252821] flex items-center justify-center shadow-md transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Video / Visual Header — shrinks when scrolled down */}
            <motion.div
              animate={scrolled ? { height: '160px' } : { height: 'auto' }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
              className={`relative w-full bg-[#1b221d] overflow-hidden group flex-shrink-0 ${
                isPlaying ? 'flex-1' : ''
              }`}
              style={!scrolled && !isPlaying ? { aspectRatio: '16/9' } : {}}
            >
              {isPlaying ? (
                <video
                  src="/images/Story.mp4"
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover block"
                />
              ) : (
                <>
                  <img
                    src="/images/hero-wedding.png"
                    alt="Mehfil Story - Artisans of Extraordinary Events"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-1000"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#252821] via-black/30 to-black/40 flex flex-col items-center justify-center text-center p-6">

                    {/* Play Button Pulsing */}
                    <button
                      type="button"
                      onClick={() => setIsPlaying(true)}
                      aria-label="Play Mehfil Story Video"
                      className="relative mb-4 bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <div className="absolute -inset-3 rounded-full bg-[#A5B59E]/30 animate-ping" />
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/95 text-[#52633F] flex items-center justify-center shadow-xl hover:scale-110 transition-transform cursor-pointer">
                        <Play className="w-6 h-6 sm:w-8 sm:h-8 ml-1 fill-current" />
                      </div>
                    </button>

                    <motion.div
                      animate={scrolled ? { opacity: 0, y: -10, pointerEvents: 'none' } : { opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="text-[10px] tracking-[0.3em] font-semibold text-[#A5B59E] uppercase mb-1.5 block">
                        Cinematic Document
                      </span>
                      <h3 className="font-serif text-2xl sm:text-4xl text-white font-light tracking-wide">
                        The Genesis of <span className="italic font-normal text-[#E9EDE5]">Mehfil</span>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#FAFAF7]/80 max-w-lg mt-2 font-light">
                        A glimpse into our Mayfair design studio, Dutch flower sourcing, and the architectural passion behind every celebration.
                      </p>
                    </motion.div>
                  </div>
                </>
              )}
            </motion.div>

            {/* Story Editorial Body (hidden while video is playing so video fits the entire box) */}
            {!isPlaying && (
            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center border-b border-[#E9EDE5] pb-6">
                <div className="p-4 rounded-2xl bg-white border border-[#E9EDE5]">
                  <Sparkles className="w-5 h-5 text-[#52633F] mx-auto mb-2" />
                  <p className="font-serif text-xl text-[#252821]">Bespoke Vision</p>
                  <p className="text-xs text-[#74786D] mt-1">Every element hand-sketched and tailored from zero.</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#E9EDE5]">
                  <Heart className="w-5 h-5 text-[#52633F] mx-auto mb-2" />
                  <p className="font-serif text-xl text-[#252821]">Pure Serenity</p>
                  <p className="text-xs text-[#74786D] mt-1">Clients experience their events as tranquil honored guests.</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#E9EDE5]">
                  <Award className="w-5 h-5 text-[#52633F] mx-auto mb-2" />
                  <p className="font-serif text-xl text-[#252821]">Master Artisans</p>
                  <p className="text-xs text-[#74786D] mt-1">European florists, Michelin chefs, and lighting sculptors.</p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-[#74786D] leading-relaxed">
                <p>
                  Founded on the conviction that life&apos;s most meaningful milestones deserve more than standard conventions, <strong className="text-[#252821]">MEHFIL</strong> exists to bring classical grandeur and modern serenity into sacred balance. The word &lsquo;Mehfil&rsquo; itself evokes a gathering of spirits bound by poetry, music, joy, and celebration.
                </p>
                <p>
                  Our commitment to the subtle palette of <span className="text-[#52633F] font-medium">Pearl White and Sage Green</span> reflects nature&apos;s most restful and enduring elegance. No loud gimmicks, no fleeting trends—only pure, architectural beauty that resonates for decades.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-[#74786D] italic">
                  &ldquo;To curate an event is to sculpt an indelible memory in the hearts of those you love.&rdquo;
                </span>
                <Link
                  to="/plan-event"
                  onClick={onClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center bg-[#52633F] hover:bg-[#303B32] text-white px-7 py-3 rounded-full text-xs font-semibold tracking-wider uppercase transition-all shadow-md"
                >
                  <span>Begin Your Journey</span>
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </div>
            </div>
            )}

            {/* Bottom Action Bar — hidden when at top, visible & expanded when scrolled */}
            {!isPlaying && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={
                  scrolled
                    ? { opacity: 1, y: 0, height: 'auto' }
                    : { opacity: 0, y: 40, height: 0 }
                }
                transition={{ duration: 0.4, ease: 'easeInOut' }}
                className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-[#E9EDE5] overflow-hidden"
              >
                <div className="flex items-center justify-around py-4 px-6 gap-2">
                  <button className="flex flex-col items-center gap-1.5 flex-1 py-2 rounded-2xl hover:bg-[#F0F4EE] transition-colors group cursor-pointer">
                    <Sparkles className="w-6 h-6 text-[#52633F] group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] text-[#52633F] font-semibold tracking-wide uppercase">Vision</span>
                  </button>
                  <div className="w-px h-10 bg-[#E9EDE5]" />
                  <button className="flex flex-col items-center gap-1.5 flex-1 py-2 rounded-2xl hover:bg-[#F0F4EE] transition-colors group cursor-pointer">
                    <Heart className="w-6 h-6 text-[#52633F] group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] text-[#52633F] font-semibold tracking-wide uppercase">Serenity</span>
                  </button>
                  <div className="w-px h-10 bg-[#E9EDE5]" />
                  <button className="flex flex-col items-center gap-1.5 flex-1 py-2 rounded-2xl hover:bg-[#F0F4EE] transition-colors group cursor-pointer">
                    <Award className="w-6 h-6 text-[#52633F] group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] text-[#52633F] font-semibold tracking-wide uppercase">Artisans</span>
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
