import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Calendar,
  MapPin,
  Users,
  DollarSign,
  Palette,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Phone,
  Mail,
  Copy,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchModal from '../components/SearchModal';
import { PACKAGES_DATA, SERVICES_LIST } from '../data/mehfilData';

export default function PlanEvent() {
  const [searchParams] = useSearchParams();
  const [searchOpen, setSearchOpen] = useState(false);

  const initialService = searchParams.get('service') || '';
  const initialPackage = searchParams.get('package') || '';

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    eventType: 'Weddings',
    eventDate: '',
    location: '',
    guestCount: '100 - 250 Guests',
    budget: '$50,000 - $100,000',
    preferredTheme: 'Pearl White & Sage Green (Signature)',
    additionalRequirements: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (initialService) {
      const match = SERVICES_LIST.find((s) => s.slug === initialService);
      if (match) {
        setFormData((prev) => ({ ...prev, eventType: match.title }));
      }
    }
    if (initialPackage) {
      const match = PACKAGES_DATA.find((p) => p.id === initialPackage);
      if (match) {
        setFormData((prev) => ({
          ...prev,
          additionalRequirements: `Interested in ${match.name} (${match.tagline}).`,
        }));
      }
    }
  }, [initialService, initialPackage]);

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) errs.fullName = 'Full name is required';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = 'Please provide a valid email';
    }
    if (!formData.phone.trim()) {
      errs.phone = 'Phone number is required for concierge verification';
    }
    if (!formData.eventDate) {
      errs.eventDate = 'Please select a tentative or confirmed date';
    }
    if (!formData.location.trim()) {
      errs.location = 'Destination city or preferred venue is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      const firstErrorKey = Object.keys(errors)[0];
      const elem = document.getElementsByName(firstErrorKey)[0];
      if (elem) elem.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      // Map form fields to booking schema
      const bookingPayload = {
        clientName: formData.fullName,
        clientEmail: formData.email,
        clientPhone: formData.phone,
        eventType: formData.eventType,
        eventDate: formData.eventDate,
        eventLocation: formData.location,
        guestCount: formData.guestCount,
        estimatedBudget: formData.budget,
        additionalRequirements: formData.additionalRequirements,
        packageName: formData.additionalRequirements?.includes('Interested in')
          ? formData.additionalRequirements.split('(')[0].replace('Interested in ', '').trim()
          : '',
        status: 'Pending',
        paymentStatus: 'Unpaid',
        source: 'Website Form',
      };

      // Submit to Bookings (primary — creates client record automatically)
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      let bookingSuccess = false;
      let referenceId = '';

      try {
        const res = await fetch('/api/bookings/public', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bookingPayload),
          signal: controller.signal,
        });
        clearTimeout(timer);
        const json = await res.json();
        if (res.ok && json.success) {
          bookingSuccess = true;
          referenceId = json.data?.bookingId || json.data?._id?.slice(-6).toUpperCase() || '';
        }
      } catch (bookingErr) {
        clearTimeout(timer);
        console.warn('Booking submission failed, falling back to inquiry:', bookingErr.message);
      }

      if (bookingSuccess) {
        setSubmissionResult({
          success: true,
          message: 'Your event request has been received. Our curatorial team will reach out within 24 hours.',
          referenceId,
        });
      } else {
        // Fallback: submit as inquiry so submission never fails silently
        const inquiryPayload = {
          name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          subject: `Event Inquiry — ${formData.eventType}`,
          message: `Event Date: ${formData.eventDate}\nLocation: ${formData.location}\nGuests: ${formData.guestCount}\nBudget: ${formData.budget}\n\n${formData.additionalRequirements || ''}`,
          inquiryType: 'event-planning',
        };
        const ctrl2 = new AbortController();
        const t2 = setTimeout(() => ctrl2.abort(), 10000);
        const res2 = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inquiryPayload),
          signal: ctrl2.signal,
        });
        clearTimeout(t2);
        const json2 = await res2.json();
        if (res2.ok) {
          setSubmissionResult({
            success: true,
            message: 'Your event request has been received. Our curatorial team will reach out within 24 hours.',
            referenceId: json2.data?._id?.slice(-6).toUpperCase() || '',
          });
        } else {
          throw new Error(json2.message || 'Submission failed. Please try again.');
        }
      }
    } catch (err) {
      setSubmissionResult({
        success: false,
        message: err.message || 'An error occurred during transmission. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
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
            CONFIDENTIAL EVENT INQUIRY
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-serif text-[28px] md:text-[34px] lg:text-[40px] text-[#252821] font-light tracking-tight"
          >
            Plan Your <span className="italic font-normal text-[#52633F]">Mehfil</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm md:text-[15px] text-[#74786D] font-light leading-relaxed"
          >
            Share your grand vision with our curatorial directors. We take on a strictly limited number of bespoke celebrations each season to maintain unparalleled artistic dedication.
          </motion.p>
        </div>
      </section>

      {/* Form Container */}
      <section className="py-10 md:py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16">
          
          {/* Left Column: The 10-Field Form */}
          <div className="lg:col-span-8">
            <div className="bg-[#FAFAF7] rounded-3xl p-8 sm:p-12 border border-[#E9EDE5] shadow-xs">
              
              {submissionResult && submissionResult.success ? (
                /* Success Confirmation State */
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-8 text-center space-y-6"
                >
                  <div className="w-16 h-16 rounded-full bg-[#E9EDE5] text-[#52633F] mx-auto flex items-center justify-center shadow-inner">
                    <Check className="w-8 h-8 stroke-[2.5]" />
                  </div>

                  <span className="text-[11px] tracking-[0.24em] uppercase font-semibold text-[#52633F] block">
                    INQUIRY REGISTERED
                  </span>

                  <h2 className="font-serif text-3xl sm:text-4xl text-[#252821] font-light">
                    Thank You, {formData.fullName}
                  </h2>

                  <p className="text-sm sm:text-base text-[#74786D] font-light max-w-lg mx-auto leading-relaxed">
                    Your bespoke inquiry for a{' '}
                    <strong className="text-[#252821]">{formData.eventType}</strong> on{' '}
                    <strong className="text-[#252821]">{formData.eventDate}</strong> in{' '}
                    <strong className="text-[#252821]">{formData.location}</strong> has been transmitted to our Senior Curatorial Director.
                  </p>

                  {/* Reference ID Pill */}
                  <div className="inline-flex items-center space-x-3 bg-white px-5 py-3 rounded-2xl border border-[#A5B59E] shadow-sm">
                    <span className="text-xs text-[#74786D]">Reference Code:</span>
                    <span className="font-mono text-sm font-bold text-[#303B32]">
                      {submissionResult.referenceId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(submissionResult.referenceId)}
                      className="p-1 text-[#52633F] hover:text-[#303B32]"
                      title="Copy code"
                    >
                      {copiedCode ? (
                        <Check className="w-3.5 h-3.5 text-green-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="pt-6 border-t border-[#E9EDE5] text-xs text-[#74786D] space-y-2">
                    <p>
                      Our concierge will connect with you via <strong className="text-[#252821]">{formData.email}</strong> or telephone within 24 business hours to arrange your private design consultation.
                    </p>
                  </div>

                  <div className="pt-4 flex justify-center space-x-4">
                    <Link
                      to="/portfolio"
                      className="inline-flex items-center text-xs tracking-wider uppercase font-semibold bg-[#52633F] text-white px-6 py-3 rounded-full hover:bg-[#303B32] transition-colors shadow-sm"
                    >
                      <span>Explore Archival Portfolio</span>
                      <ArrowRight className="ml-2 w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              ) : (
                /* The Inquiry Form */
                <form onSubmit={handleSubmit} className="space-y-8">
                  
                  {/* Step 1: Personal Details */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-[#52633F] border-b border-[#E9EDE5] pb-2">
                      <Sparkles className="w-4 h-4 text-[#A5B59E]" />
                      <span className="text-xs tracking-[0.2em] uppercase font-semibold">
                        01. Host Identification & Concierge Contact
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* 1. Full Name */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="e.g. Eleanor & Marcus Vance"
                          className={`w-full bg-white border ${
                            errors.fullName ? 'border-red-400' : 'border-[#E9EDE5]'
                          } rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]`}
                        />
                        {errors.fullName && (
                          <p className="text-[11px] text-red-500 mt-1 flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      {/* 2. Email */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="eleanor@domain.com"
                          className={`w-full bg-white border ${
                            errors.email ? 'border-red-400' : 'border-[#E9EDE5]'
                          } rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]`}
                        />
                        {errors.email && (
                          <p className="text-[11px] text-red-500 mt-1 flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {errors.email}
                          </p>
                        )}
                      </div>

                      {/* 3. Phone Number */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+44 20 7946 0990"
                          className={`w-full bg-white border ${
                            errors.phone ? 'border-red-400' : 'border-[#E9EDE5]'
                          } rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]`}
                        />
                        {errors.phone && (
                          <p className="text-[11px] text-red-500 mt-1 flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Event Scope */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-[#52633F] border-b border-[#E9EDE5] pb-2">
                      <Calendar className="w-4 h-4 text-[#A5B59E]" />
                      <span className="text-xs tracking-[0.2em] uppercase font-semibold">
                        02. Event Scope & Coordinates
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* 4. Event Type */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Event Type *
                        </label>
                        <select
                          name="eventType"
                          value={formData.eventType}
                          onChange={handleChange}
                          className="w-full bg-white border border-[#E9EDE5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                        >
                          <option value="Weddings">Weddings</option>
                          <option value="Birthdays">Birthdays</option>
                          <option value="Anniversaries">Anniversaries</option>
                          <option value="Corporate Events">Corporate Events</option>
                          <option value="Concerts & Shows">Concerts & Shows</option>
                          <option value="Other Bespoke Gala">Other Bespoke Gala</option>
                        </select>
                      </div>

                      {/* 5. Event Date */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Event Date *
                        </label>
                        <input
                          type="date"
                          name="eventDate"
                          value={formData.eventDate}
                          onChange={handleChange}
                          min={new Date().toISOString().split('T')[0]}
                          className={`w-full bg-white border ${
                            errors.eventDate ? 'border-red-400' : 'border-[#E9EDE5]'
                          } rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]`}
                        />
                        {errors.eventDate && (
                          <p className="text-[11px] text-red-500 mt-1 flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {errors.eventDate}
                          </p>
                        )}
                      </div>

                      {/* 6. Location */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Location / Venue *
                        </label>
                        <input
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleChange}
                          placeholder="e.g. Lake Como, Italy or London Estate"
                          className={`w-full bg-white border ${
                            errors.location ? 'border-red-400' : 'border-[#E9EDE5]'
                          } rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]`}
                        />
                        {errors.location && (
                          <p className="text-[11px] text-red-500 mt-1 flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {errors.location}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Aesthetic & Capacity */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-[#52633F] border-b border-[#E9EDE5] pb-2">
                      <Palette className="w-4 h-4 text-[#A5B59E]" />
                      <span className="text-xs tracking-[0.2em] uppercase font-semibold">
                        03. Capacity, Budget & Theme
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* 7. Number of Guests */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Estimated Guests
                        </label>
                        <select
                          name="guestCount"
                          value={formData.guestCount}
                          onChange={handleChange}
                          className="w-full bg-white border border-[#E9EDE5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                        >
                          <option value="Intimate (Under 50 Guests)">Intimate (Under 50 Guests)</option>
                          <option value="50 - 100 Guests">50 - 100 Guests</option>
                          <option value="100 - 250 Guests">100 - 250 Guests</option>
                          <option value="250 - 500 Guests">250 - 500 Guests</option>
                          <option value="500+ Monumental Gala">500+ Monumental Gala</option>
                        </select>
                      </div>

                      {/* 8. Estimated Budget */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Estimated Budget
                        </label>
                        <select
                          name="budget"
                          value={formData.budget}
                          onChange={handleChange}
                          className="w-full bg-white border border-[#E9EDE5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                        >
                          <option value="$25,000 - $50,000">$25,000 - $50,000</option>
                          <option value="$50,000 - $100,000">$50,000 - $100,000</option>
                          <option value="$100,000 - $250,000">$100,000 - $250,000</option>
                          <option value="$250,000 - $500,000">$250,000 - $500,000</option>
                          <option value="$500,000+ Bespoke Sovereign">$500,000+ Bespoke Sovereign</option>
                        </select>
                      </div>

                      {/* 9. Preferred Theme */}
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                          Preferred Aesthetic
                        </label>
                        <select
                          name="preferredTheme"
                          value={formData.preferredTheme}
                          onChange={handleChange}
                          className="w-full bg-white border border-[#E9EDE5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                        >
                          <option value="Pearl White & Sage Green (Signature)">Pearl White & Sage Green (Signature)</option>
                          <option value="Classic French Baroque & Soft Ivory">Classic French Baroque & Soft Ivory</option>
                          <option value="Italian Lakefront Botanical">Italian Lakefront Botanical</option>
                          <option value="Contemporary Minimalist Elegance">Contemporary Minimalist Elegance</option>
                          <option value="Bespoke Multi-Palette Collaboration">Bespoke Multi-Palette Collaboration</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* 10. Additional Requirements */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#252821] mb-1.5">
                      10. Additional Requirements & Vision Notes
                    </label>
                    <textarea
                      name="additionalRequirements"
                      rows={4}
                      value={formData.additionalRequirements}
                      onChange={handleChange}
                      placeholder="Share your personal narrative, desired floral scale, acoustic preferences, multi-day itinerary desires, or VIP guest requirements..."
                      className="w-full bg-white border border-[#E9EDE5] rounded-xl p-4 text-xs sm:text-sm text-[#252821] focus:outline-none focus:border-[#A5B59E]"
                    />
                  </div>

                  {/* Submit Bar */}
                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center space-x-2 text-xs text-[#74786D]">
                      <ShieldCheck className="w-4 h-4 text-[#52633F]" />
                      <span>All inquiries remain strictly private and confidential.</span>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center bg-[#52633F] hover:bg-[#303B32] text-white px-10 py-4 rounded-full text-xs font-semibold tracking-[0.16em] uppercase transition-all shadow-md active:scale-95 disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <span>Transmitting Dossier...</span>
                      ) : (
                        <>
                          <span>Submit Event Inquiry</span>
                          <ArrowRight className="ml-2 w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                </form>
              )}

            </div>
          </div>

          {/* Right Column: Live Inquiry Summary Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E9EDE5] shadow-sm lg:sticky lg:top-20">
              <span className="text-[10px] tracking-[0.22em] uppercase font-semibold text-[#A5B59E] block mb-2">
                CURATION DOSSIER SUMMARY
              </span>
              
              <h3 className="font-serif text-2xl text-[#252821] font-normal mb-4">
                Your Mehfil Brief
              </h3>

              <div className="space-y-4 text-xs text-[#74786D] border-t border-[#E9EDE5] pt-4">
                <div className="flex justify-between items-center py-1">
                  <span>Host:</span>
                  <span className="font-medium text-[#252821] truncate max-w-[160px]">
                    {formData.fullName || '—'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span>Category:</span>
                  <span className="font-medium text-[#52633F]">
                    {formData.eventType}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span>Target Date:</span>
                  <span className="font-medium text-[#252821]">
                    {formData.eventDate || 'To be determined'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span>Coordinates:</span>
                  <span className="font-medium text-[#252821] truncate max-w-[160px]">
                    {formData.location || 'Pending venue'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span>Capacity:</span>
                  <span className="font-medium text-[#252821]">
                    {formData.guestCount}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span>Budget Scope:</span>
                  <span className="font-medium text-[#252821]">
                    {formData.budget}
                  </span>
                </div>

                <div className="pt-2 border-t border-[#E9EDE5]">
                  <span className="block text-[10px] uppercase tracking-wider text-[#A5B59E] mb-1">
                    Theme Selection:
                  </span>
                  <p className="font-serif text-sm text-[#252821] italic">
                    {formData.preferredTheme}
                  </p>
                </div>
              </div>

              {/* Direct Concierge Contact Assistance */}
              <div className="mt-8 pt-6 border-t border-[#E9EDE5] space-y-3">
                <p className="text-xs text-[#74786D]">
                  Prefer an immediate private conversation?
                </p>
                <div className="flex items-center space-x-2 text-xs font-semibold text-[#52633F]">
                  <Phone className="w-3.5 h-3.5 text-[#A5B59E]" />
                  <a href="tel:+442079460892" className="hover:underline">
                    +44 (0) 20 7946 0892
                  </a>
                </div>
                <div className="flex items-center space-x-2 text-xs font-semibold text-[#52633F]">
                  <Mail className="w-3.5 h-3.5 text-[#A5B59E]" />
                  <a href="mailto:concierge@mehfilevents.com" className="hover:underline">
                    concierge@mehfilevents.com
                  </a>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
