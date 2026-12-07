import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CtaBanner() {
  return (
    <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-3xl overflow-hidden bg-[#303B32] shadow-[0_25px_60px_-15px_rgba(48,59,50,0.35)]"
      >
        {/* Subtle Floral Photography Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/cta-floral.png"
            alt="Mehfil Floral Scenography"
            className="w-full h-full object-cover object-center opacity-25 mix-blend-luminosity scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#303B32] via-[#303B32]/90 to-[#52633F]/75" />
        </div>

        {/* Content */}
        <div className="relative z-10 p-6 sm:p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-7">
          <div className="max-w-2xl text-center md:text-left space-y-4">
            
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-[#A5B59E]" />
              <span className="text-[10px] tracking-[0.24em] uppercase font-semibold text-[#E9EDE5]">
                Private Concierge Curation
              </span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-white font-light tracking-tight leading-tight">
              Let&apos;s Plan Your Next <span className="italic font-normal text-[#A5B59E]">Mehfil</span>
            </h2>

            <p className="text-sm sm:text-base text-[#E9EDE5]/85 font-light leading-relaxed max-w-xl">
              Get in touch with our team and turn your special moment into an extraordinary experience.
            </p>
          </div>

          {/* Action Button */}
          <div className="flex-shrink-0">
            <Link
              to="/plan-event"
              className="inline-flex items-center justify-center bg-[#A5B59E] hover:bg-white text-[#252821] hover:text-[#303B32] px-8 sm:px-10 py-4 sm:py-4.5 rounded-full text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase transition-all duration-300 shadow-xl hover:shadow-2xl active:scale-95 group"
            >
              <span>Start Planning</span>
              <ArrowRight className="ml-3 w-4 h-4 text-[#252821] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
