import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Heart, Award, ShieldCheck, MapPin, Check } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CtaBanner from '../components/CtaBanner';
import SearchModal from '../components/SearchModal';
import { BRAND_INFO } from '../data/mehfilData';

export default function About() {
  const [searchOpen, setSearchOpen] = useState(false);

  const pillars = [
    {
      title: 'Architectural Scenography',
      desc: 'We do not simply place tables in a room; we study the natural daylight, sightlines, acoustics, and ceiling heights to sculpt a cohesive architectural environment.',
      icon: Sparkles,
    },
    {
      title: 'Botanical Purity',
      desc: 'Our devotion to Pearl White florals, olive boughs, and fragrant sage foliage reflects nature’s eternal elegance without the noise of artificial color saturation.',
      icon: Heart,
    },
    {
      title: 'Invisible Mastery',
      desc: 'Our logistical and stage management operates with the discrete grace of private diplomatic protocol, leaving you wholly liberated to immerse in joy.',
      icon: ShieldCheck,
    },
    {
      title: 'Guest Empathy',
      desc: 'True luxury is how your guests feel—from the temperature of welcome infusions to personalized menus inscribed with hand-drawn calligraphy.',
      icon: Award,
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#252821] font-sans selection:bg-[#A5B59E]/30 selection:text-[#303B32]">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />

      {/* Hero Header */}
      <section className="pt-14 md:pt-16 lg:pt-20 pb-10 md:pb-12 bg-[#FAFAF7] border-b border-[#E9EDE5] overflow-hidden">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs tracking-[0.26em] uppercase font-semibold text-[#52633F] block mb-3"
          >
            OUR ETHOS & HERITAGE
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-serif text-[28px] md:text-[34px] lg:text-[40px] text-[#252821] font-light tracking-tight"
          >
            The Soul of <span className="italic font-normal text-[#52633F]">Mehfil</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm md:text-[15px] text-[#74786D] font-light leading-relaxed"
          >
            Rooted in the ancient concept of sacred communal gathering, we reimagine luxury celebration as an art form of quiet poise, sensory beauty, and everlasting memory.
          </motion.p>
        </div>
      </section>

      {/* Editorial Story Section */}
      <section className="py-10 md:py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block">
              THE PHILOSOPHY
            </span>
            <h2 className="font-serif text-[22px] md:text-[26px] lg:text-[30px] text-[#252821] font-light leading-snug">
              Why We Believe in <span className="italic font-normal text-[#52633F]">&ldquo;Beyond the Ordinary&rdquo;</span>
            </h2>
            <p className="text-sm sm:text-base text-[#555a50] font-light leading-relaxed">
              In an era dominated by loud social media trends and disposable party decor, MEHFIL was born from a desire for genuine substance. We looked back to classical European ballrooms, Mughal court gardens, and timeless architectural sanctuaries to distill an aesthetic that never dates.
            </p>
            <p className="text-sm sm:text-base text-[#555a50] font-light leading-relaxed">
              Our color foundation—<strong className="text-[#252821] font-medium">Pearl White and Sage Green</strong>—was deliberate. White reflects pure light, ceremony, and timeless solemnity. Sage green represents tranquility, vitality, and organic equilibrium. Together, they create an atmosphere where conversation flows effortlessly and hearts open.
            </p>

            <div className="p-6 rounded-3xl bg-[#FAFAF7] border border-[#E9EDE5] space-y-2">
              <p className="font-serif text-lg text-[#252821] italic">
                &ldquo;A great celebration does not overwhelm the senses; it elevates the spirit.&rdquo;
              </p>
              <span className="text-[11px] tracking-wider uppercase font-semibold text-[#52633F] block">
                — Mehfil Design Manifesto
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-[#E9EDE5]">
              <img
                src="/images/hero-wedding.png"
                alt="Mehfil Atelier Heritage"
                className="w-full aspect-[4/3] object-cover object-center"
              />
            </div>
          </div>

        </div>
      </section>

      {/* Four Curatorial Pillars */}
      <section className="py-10 md:py-14 lg:py-20 bg-[#FAFAF7] border-y border-[#E9EDE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block mb-2">
              FOUNDATIONAL PILLARS
            </span>
            <h2 className="font-serif text-[22px] md:text-[26px] lg:text-[30px] text-[#252821] font-light">
              Our Design & Service Principles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {pillars.map((pil, idx) => {
              const Icon = pil.icon;
              return (
                <div
                  key={pil.title}
                  className="p-8 rounded-3xl bg-white border border-[#E9EDE5] shadow-xs hover:shadow-xl transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#FAFAF7] border border-[#E9EDE5] flex items-center justify-center text-[#52633F] mb-6">
                      <Icon className="w-5 h-5 stroke-[1.4]" />
                    </div>
                    <span className="text-[10px] tracking-widest uppercase font-semibold text-[#A5B59E] block mb-1">
                      Pillar 0{idx + 1}
                    </span>
                    <h3 className="font-serif text-xl text-[#252821] font-medium mb-3">
                      {pil.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#74786D] font-light leading-relaxed">
                      {pil.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Global Studios */}
      <section className="py-10 md:py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block mb-2">
            GLOBAL ATELIERS
          </span>
          <h2 className="font-serif text-[22px] md:text-[26px] lg:text-[30px] text-[#252821] font-light">
            Our Studio Locations
          </h2>
          <p className="text-sm text-[#74786D] font-light mt-3">
            Private consultation suites welcoming clients across Europe, the Middle East, and North America.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {BRAND_INFO.locations.map((loc) => (
            <div
              key={loc.city}
              className="p-8 rounded-3xl bg-[#FAFAF7] border border-[#E9EDE5] space-y-3"
            >
              <div className="flex items-center space-x-2 text-[#52633F]">
                <MapPin className="w-4 h-4" />
                <span className="text-xs tracking-widest uppercase font-semibold">
                  Studio Atelier
                </span>
              </div>
              <h3 className="font-serif text-2xl text-[#252821] font-medium">
                {loc.city}
              </h3>
              <p className="text-xs text-[#74786D] leading-relaxed">
                {loc.address}
              </p>
              <div className="pt-2 text-[11px] text-[#A5B59E] font-medium">
                {loc.hours}
              </div>
            </div>
          ))}
        </div>
      </section>

      <CtaBanner />
      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
