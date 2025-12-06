"use client"

import CloudinaryImage from "@/components/CloudinaryImage"
import { motion } from "framer-motion"

export default function Hero() {
  return (
    <section className="relative h-[500px] sm:h-[600px] md:h-[650px] lg:h-[700px] w-full flex items-center justify-center overflow-hidden">
      {/* Background image with priority loading */}
      <CloudinaryImage
        src="eleven-star/hero/hero-construction-1"
        alt="Aerial view of a major infrastructure construction site with cranes and steel framework, showcasing Eleven Star Construction's expertise in large-scale projects"
        fill
        priority
        className="object-cover z-0"
        sizes="100vw"
        quality="auto:good"
        crop="fill"
        gravity="center"
      />
      
      {/* Darker overlay for razor-sharp text - increased opacity to 0.5+ */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/70 to-black/50 z-[8]" />
      
      {/* Subtle side gradient for depth */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent z-[9]" />
      
      {/* Content - razor-sharp text, no shadows or glows */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-20 text-center text-white px-6 sm:px-8 md:px-4 max-w-4xl mx-auto pt-16 sm:pt-20 md:pt-24 lg:pt-28"
      >
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-xs sm:text-sm uppercase tracking-[0.15em] text-white/70 mb-3 sm:mb-4 font-medium drop-shadow-[0_1px_4px_rgba(0,0,0,0.2)]"
        >
          Jamaica&apos;s Trusted Construction Experts
        </motion.p>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="font-barlow text-3xl xs:text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight sm:leading-[1.05] md:leading-[1.1] mb-2 sm:mb-3"
          style={{
            textShadow: '0 2px 10px rgba(0,0,0,0.5), 0 4px 20px rgba(0,0,0,0.3), 0 0 40px rgba(0,0,0,0.2)'
          }}
        >
          <span className="text-white">Your Vision. Built with</span>
          <br />
          <span className="text-brand-green" style={{
            textShadow: '0 2px 10px rgba(0,0,0,0.5), 0 4px 20px rgba(0,166,81,0.2), 0 0 40px rgba(0,166,81,0.1)'
          }}>Precision.</span>
        </motion.h1>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center mt-4 sm:mt-6 md:mt-8 items-center"
        >
          <a 
            href="/projects"
            className="bg-brand-green text-white hover:bg-brand-green-light text-sm sm:text-base px-6 sm:px-8 py-2.5 sm:py-3 
            rounded-lg font-semibold transition-all duration-300 w-full sm:w-auto text-center
            hover:scale-105 hover:-translate-y-0.5 shadow-[0_4px_14px_0_rgba(0,166,81,0.39)] hover:shadow-[0_6px_20px_0_rgba(0,166,81,0.45)]"
          >
            View Our Projects
          </a>
          <a
            href="/contact"
            className="border-2 border-white bg-white/5 backdrop-blur-sm text-white hover:bg-white hover:text-gray-900 text-sm sm:text-base px-6 sm:px-8 py-2.5 sm:py-3
            rounded-lg font-semibold transition-all duration-300 w-full sm:w-auto text-center
            hover:scale-105 hover:-translate-y-0.5"
          >
            Contact Us
          </a>
        </motion.div>
        <p className="text-white/80 mt-6 sm:mt-8 text-sm sm:text-base font-light px-4">
          Get started with a consultation today
        </p>
      </motion.div>
    </section>
  )
}
