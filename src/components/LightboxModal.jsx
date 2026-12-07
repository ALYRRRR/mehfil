import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, ZoomIn } from 'lucide-react';

export default function LightboxModal({ isOpen, image, title, location, onClose }) {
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

  return (
    <AnimatePresence>
      {isOpen && image && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#252821]/85 backdrop-blur-md transition-opacity"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="relative max-w-5xl max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#252821] flex items-center justify-center shadow-lg transition-transform hover:scale-105"
              aria-label="Close image"
            >
              <X className="w-5 h-5" />
            </button>

            {/* High-res Image */}
            <div className="relative overflow-hidden flex-1 flex items-center justify-center bg-[#FAFAF7]">
              <img
                src={image}
                alt={title || 'Mehfil Luxury Event'}
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
            </div>

            {/* Image Metadata Bar */}
            {(title || location) && (
              <div className="px-6 py-4 bg-white border-t border-[#E9EDE5] flex items-center justify-between">
                <div>
                  {title && (
                    <h4 className="font-serif text-lg sm:text-xl text-[#252821] font-medium">
                      {title}
                    </h4>
                  )}
                  {location && (
                    <p className="text-xs text-[#74786D] flex items-center space-x-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#A5B59E]" />
                      <span>{location}</span>
                    </p>
                  )}
                </div>
                <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-[#52633F] bg-[#FAFAF7] px-3 py-1.5 rounded-full border border-[#E9EDE5]">
                  Mehfil Atelier
                </span>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
