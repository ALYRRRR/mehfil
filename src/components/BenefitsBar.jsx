import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Palette, ShieldCheck, Clock } from 'lucide-react';
import { BENEFITS } from '../data/mehfilData';

const iconMap = {
  Sparkles: Sparkles,
  Palette: Palette,
  ShieldCheck: ShieldCheck,
  Clock: Clock,
};

export default function BenefitsBar() {
  return (
    <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-10 md:-mt-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 shadow-[0_20px_50px_-15px_rgba(48,59,50,0.08)] border border-[#E9EDE5]/80"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-0 lg:divide-x lg:divide-[#E9EDE5]">
          {BENEFITS.map((item, index) => {
            const Icon = iconMap[item.icon] || Sparkles;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex items-start space-x-3.5 sm:space-x-4 lg:px-5 first:lg:pl-2 last:lg:pr-2 group"
              >
                {/* Thin-line circular sage icon */}
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#FAFAF7] border border-[#E9EDE5] flex items-center justify-center flex-shrink-0 text-[#52633F] group-hover:bg-[#A5B59E] group-hover:text-white group-hover:border-[#A5B59E] transition-all duration-300 shadow-xs">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.4]" />
                </div>

                {/* Content */}
                <div className="space-y-0.5">
                  <span className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase font-semibold text-[#A5B59E] block">
                    0{index + 1} • {item.subtitle}
                  </span>
                  <h3 className="font-serif text-base sm:text-lg font-medium text-[#252821] group-hover:text-[#52633F] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#74786D] leading-relaxed font-light">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
