import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Phone, MapPin, Clock, Check, Sparkles, Send } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchModal from '../components/SearchModal';
import { BRAND_INFO } from '../data/mehfilData';

export default function Contact() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Concierge Inquiry',
    message: '',
  });
  const [status, setStatus] = useState({ submitting: false, submitted: false, error: null });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus({ submitting: true, submitted: false, error: null });

    setTimeout(() => {
      setStatus({ submitting: false, submitted: true, error: null });
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'General Concierge Inquiry',
        message: '',
      });
    }, 900);
  };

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
            PRIVATE CONCIERGE & ATELIERS
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-serif text-[28px] md:text-[34px] lg:text-[40px] text-[#252821] font-light tracking-tight"
          >
            Connect With Our <span className="italic font-normal text-[#52633F]">Directors</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm md:text-[15px] text-[#74786D] font-light leading-relaxed"
          >
            Whether seeking an initial dialogue, venue availability inquiry, or bespoke destination planning, our private concierge is at your service.
          </motion.p>
        </div>
      </section>

      {/* Main Contact Grid */}
      <section className="py-10 md:py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Left: Contact Info & Studios */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block mb-2">
                DIRECT CHANNELS
              </span>
              <h2 className="font-serif text-3xl text-[#252821] font-light">
                Private Inquiries
              </h2>
              <p className="text-sm text-[#74786D] font-light mt-2">
                All communications are handled with strict discretion and prompt attention.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#FAFAF7] border border-[#E9EDE5] flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E9EDE5] flex items-center justify-center text-[#52633F] flex-shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] tracking-wider uppercase text-[#74786D] font-semibold block">Telephone</span>
                  <a href={`tel:${BRAND_INFO.phone}`} className="text-sm font-medium text-[#252821] hover:text-[#52633F]">
                    {BRAND_INFO.phone} (London)
                  </a>
                  <span className="block text-xs text-[#74786D]">{BRAND_INFO.phoneAlt} (Dubai)</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAFAF7] border border-[#E9EDE5] flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E9EDE5] flex items-center justify-center text-[#52633F] flex-shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] tracking-wider uppercase text-[#74786D] font-semibold block">Email Concierge</span>
                  <a href={`mailto:${BRAND_INFO.email}`} className="text-sm font-medium text-[#252821] hover:text-[#52633F]">
                    {BRAND_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Studios */}
            <div className="pt-4 border-t border-[#E9EDE5] space-y-4">
              <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#303B32] block">
                Flagship Studio Suites
              </span>
              {BRAND_INFO.locations.map((loc) => (
                <div key={loc.city} className="text-xs text-[#74786D]">
                  <p className="font-semibold text-[#252821] text-xs uppercase tracking-wider">{loc.city}</p>
                  <p>{loc.address}</p>
                  <p className="text-[11px] text-[#A5B59E]">{loc.hours}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Message Form */}
          <div className="lg:col-span-7 bg-[#FAFAF7] p-8 sm:p-12 rounded-3xl border border-[#E9EDE5] shadow-xs">
            <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block mb-2">
              MESSAGE THE ATELIER
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#252821] font-light mb-6">
              Send a Private Message
            </h3>

            {status.submitted ? (
              <div className="p-8 bg-white rounded-2xl border border-[#A5B59E] text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#E9EDE5] text-[#52633F] mx-auto flex items-center justify-center">
                  <Check className="w-6 h-6 stroke-[2]" />
                </div>
                <h4 className="font-serif text-2xl text-[#252821]">Message Received</h4>
                <p className="text-xs sm:text-sm text-[#74786D] max-w-md mx-auto">
                  Thank you for reaching out to Mehfil. Our Senior Director will review your note and respond within one business day.
                </p>
                <button
                  onClick={() => setStatus({ submitting: false, submitted: false, error: null })}
                  className="text-xs tracking-wider uppercase font-semibold text-[#52633F] hover:underline"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Lady Vivienne Montgomery"
                      className="w-full bg-white border border-[#E9EDE5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="vivienne@example.com"
                      className="w-full bg-white border border-[#E9EDE5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+44 7911 123456"
                      className="w-full bg-white border border-[#E9EDE5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                      Inquiry Subject
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full bg-white border border-[#E9EDE5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                    >
                      <option value="General Concierge Inquiry">General Concierge Inquiry</option>
                      <option value="Destination Wedding Curation">Destination Wedding Curation</option>
                      <option value="Private Gala or Milestone">Private Gala or Milestone</option>
                      <option value="Corporate Summit">Corporate Summit</option>
                      <option value="Press & Media">Press & Media</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                    Your Message / Desired Date & Location *
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about the celebration you envision, estimated dates, and preferred destinations..."
                    className="w-full bg-white border border-[#E9EDE5] rounded-xl p-4 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={status.submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center bg-[#52633F] hover:bg-[#303B32] text-white px-8 py-3.5 rounded-full text-xs font-semibold tracking-[0.16em] uppercase transition-all shadow-md active:scale-95 disabled:opacity-60"
                  >
                    <span>{status.submitting ? 'Transmitting Note...' : 'Send Private Inquiry'}</span>
                    <Send className="ml-2 w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </section>

      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
