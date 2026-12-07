import React, { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Check,
  Calendar,
  Users,
  Clock,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CtaBanner from '../components/CtaBanner';
import SearchModal from '../components/SearchModal';
import LightboxModal from '../components/LightboxModal';
import { SERVICES_LIST } from '../data/mehfilData';

export default function ServiceDetail() {
  const { slug } = useParams();
  const [searchOpen, setSearchOpen] = useState(false);
  const [lightboxData, setLightboxData] = useState({
    isOpen: false,
    image: '',
    title: '',
    location: '',
  });

  const service = SERVICES_LIST.find((s) => s.slug === slug);

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  const otherServices = SERVICES_LIST.filter((s) => s.slug !== slug).slice(0, 3);

  const openLightbox = (image, title) => {
    setLightboxData({
      isOpen: true,
      image,
      title: title || service.title,
      location: 'Mehfil Atelier Curation',
    });
  };

  return (
    <div className="min-h-screen bg-white text-[#252821] font-sans selection:bg-[#A5B59E]/30 selection:text-[#303B32]">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />

      {/* Hero Banner */}
      <section className="relative pt-14 md:pt-16 lg:pt-20 pb-10 md:pb-12 bg-[#FAFAF7] border-b border-[#E9EDE5] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Back breadcrumb */}
          <Link
            to="/services"
            className="inline-flex items-center text-xs tracking-wider uppercase font-semibold text-[#74786D] hover:text-[#52633F] mb-8 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-2" />
            <span>Back to All Services</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs tracking-[0.26em] uppercase font-semibold text-[#52633F] block">
                EXPERIENCE SPECIFICATION
              </span>

              <h1 className="font-serif text-[28px] md:text-[34px] lg:text-[40px] text-[#252821] font-light tracking-tight">
                {service.title}
              </h1>

              <p className="font-serif text-[16px] md:text-[18px] text-[#52633F] italic font-normal">
                {service.subtitle}
              </p>

              <p className="text-sm text-[#555a50] font-light leading-relaxed max-w-xl">
                {service.overview}
              </p>

              {/* Quick Specs Pill Box */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E9EDE5]">
                <div className="p-3.5 rounded-2xl bg-white border border-[#E9EDE5]">
                  <Users className="w-4 h-4 text-[#52633F] mb-1" />
                  <span className="text-[10px] uppercase tracking-wider text-[#74786D] block">Capacity</span>
                  <span className="text-xs font-semibold text-[#252821]">{service.guestCapacity}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#E9EDE5]">
                  <Clock className="w-4 h-4 text-[#52633F] mb-1" />
                  <span className="text-[10px] uppercase tracking-wider text-[#74786D] block">Timeline</span>
                  <span className="text-xs font-semibold text-[#252821]">{service.typicalTimeline}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#E9EDE5] col-span-2 sm:col-span-1">
                  <ShieldCheck className="w-4 h-4 text-[#52633F] mb-1" />
                  <span className="text-[10px] uppercase tracking-wider text-[#74786D] block">Standard</span>
                  <span className="text-xs font-semibold text-[#252821]">Bespoke Scenography</span>
                </div>
              </div>

              {/* Direct Inquiry CTA */}
              <div className="pt-2">
                <Link
                  to={`/plan-event?service=${service.slug}`}
                  className="inline-flex items-center justify-center bg-[#52633F] hover:bg-[#303B32] text-white px-8 py-3.5 rounded-full text-xs font-semibold tracking-[0.16em] uppercase transition-all shadow-md active:scale-95 group"
                >
                  <span>Inquire for {service.title}</span>
                  <ArrowRight className="ml-2.5 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Main Featured Photo */}
            <div className="lg:col-span-5">
              <div
                onClick={() => openLightbox(service.image, service.title)}
                className="relative rounded-3xl overflow-hidden shadow-2xl border border-[#E9EDE5] group cursor-pointer"
              >
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full aspect-[4/5] object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-xs font-semibold text-[#252821] flex items-center space-x-2 shadow-lg">
                    <Eye className="w-4 h-4 text-[#52633F]" />
                    <span>View Fullscreen</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Inclusions & Scenography Details */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block">
              CURATORIAL SCOPE
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252821] font-light">
              What We Orchestrate for Your {service.title}
            </h2>
            <p className="text-sm sm:text-base text-[#555a50] font-light leading-relaxed">
              Every detail is treated as an architectural layer. We liaise directly with private estates, botanical purveyors, sommelier leagues, and lighting technicians to maintain our signature standard of effortless refinement.
            </p>

            <div className="space-y-4 pt-4">
              {service.features.map((feat) => (
                <div
                  key={feat}
                  className="p-4 rounded-2xl bg-[#FAFAF7] border border-[#E9EDE5] flex items-start space-x-3.5"
                >
                  <div className="w-5 h-5 rounded-full bg-[#E9EDE5] text-[#52633F] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg text-[#252821] font-medium">{feat}</h4>
                    <p className="text-xs text-[#74786D] mt-0.5 font-light">
                      Managed with absolute confidentiality, precision timelines, and our dedicated on-site team.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Photo Gallery Grid */}
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block">
              VISUAL REPERTOIRE
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252821] font-light">
              Atmospheric Impressions
            </h2>
            <p className="text-sm text-[#74786D] font-light">
              A curated look at recent table scapes, floral pergolas, and ambient lighting compositions created for this category.
            </p>

            <div className="grid grid-cols-2 gap-4">
              {service.gallery.map((img, i) => (
                <div
                  key={i}
                  onClick={() => openLightbox(img, `${service.title} Impression 0${i + 1}`)}
                  className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#F5F5EF] border border-[#E9EDE5] group cursor-pointer shadow-xs"
                >
                  <img
                    src={img}
                    alt={`${service.title} Gallery Impression`}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Eye className="w-4 h-4 text-white" />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Related Services */}
      <section className="py-16 sm:py-24 bg-[#FAFAF7] border-t border-[#E9EDE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block">
                OTHER DISCIPLINES
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#252821] font-light">
                Explore Additional Offerings
              </h3>
            </div>
            <Link
              to="/services"
              className="text-xs tracking-wider uppercase font-semibold text-[#52633F] hover:underline hidden sm:block"
            >
              All Services →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {otherServices.map((other) => (
              <Link
                key={other.slug}
                to={`/services/${other.slug}`}
                className="group block rounded-3xl overflow-hidden bg-white border border-[#E9EDE5] shadow-xs hover:shadow-xl transition-all"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={other.image}
                    alt={other.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <span className="text-[10px] tracking-wider uppercase text-[#A5B59E] font-semibold block mb-1">
                    Mehfil Curation
                  </span>
                  <h4 className="font-serif text-xl text-[#252821] group-hover:text-[#52633F] transition-colors">
                    {other.title}
                  </h4>
                  <p className="text-xs text-[#74786D] line-clamp-2 mt-1 font-light">
                    {other.shortDesc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <LightboxModal
        isOpen={lightboxData.isOpen}
        image={lightboxData.image}
        title={lightboxData.title}
        location={lightboxData.location}
        onClose={() => setLightboxData((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
