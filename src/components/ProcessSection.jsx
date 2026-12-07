import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquareText, Compass, Wand2, GlassWater, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PROCESS_STEPS } from '../data/mehfilData';

const stepIcons = [MessageSquareText, Compass, Wand2, GlassWater];

export default function ProcessSection() {
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-[#FAFAF7] border-y border-[#E9EDE5] relative overflow-hidden">
      
      {/* Background Subtle Floral Ambient Light */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#E9EDE5]/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#A5B59E]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs tracking-[0.24em] uppercase font-semibold text-[#52633F] block mb-2"
          >
            OUR PROCESS
          </motion.span>
          
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#252821] font-light tracking-tight"
          >
            How We <span className="italic font-normal text-[#52633F]">Work</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm sm:text-base text-[#74786D] font-light leading-relaxed"
          >
            A calm, seamless methodology curated over hundreds of extraordinary celebrations worldwide.
          </motion.p>
        </div>

        {/* 4 Connected Steps Grid with Connecting Line */}
        <div className="relative">
          
          {/* Delicate Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-14 left-[12%] right-[12%] h-[1px] bg-gradient-to-r from-transparent via-[#A5B59E]/60 to-transparent z-0" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 relative z-10">
            {PROCESS_STEPS.map((step, idx) => {
              const Icon = stepIcons[idx] || MessageSquareText;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.15 }}
                  className="flex flex-col items-center text-center group"
                >
                  {/* Step Container with Circular Sage-Colored Icon */}
                  <div className="relative mb-6">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white border-2 border-[#A5B59E] shadow-[0_10px_25px_-5px_rgba(165,181,158,0.35)] flex items-center justify-center text-[#52633F] group-hover:bg-[#52633F] group-hover:text-white group-hover:border-[#52633F] transition-all duration-500">
                      <Icon className="w-7 h-7 sm:w-8 sm:h-8 stroke-[1.4]" />
                    </div>

                    {/* Step Number Badge */}
                    <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#303B32] text-white text-[10px] font-semibold flex items-center justify-center shadow-md">
                      {step.number}
                    </span>
                  </div>

                  {/* Subtitle & Title */}
                  <span className="text-[10px] tracking-[0.22em] uppercase font-semibold text-[#A5B59E] mb-1">
                    {step.subtitle}
                  </span>
                  
                  <h3 className="font-serif text-xl sm:text-2xl text-[#252821] font-medium mb-3 group-hover:text-[#52633F] transition-colors">
                    {step.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#74786D] font-light leading-relaxed max-w-xs">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Process Footer CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-16 text-center"
        >
          <Link
            to="/plan-event"
            className="inline-flex items-center text-xs tracking-[0.16em] uppercase font-semibold text-[#52633F] hover:text-[#303B32] border-b border-[#A5B59E] pb-1 hover:border-[#303B32] transition-colors"
          >
            <span>Experience Our Curation Process</span>
            <ArrowRight className="w-3.5 h-3.5 ml-2" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
