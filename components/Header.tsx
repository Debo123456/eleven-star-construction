"use client"

import Link from "next/link"
import Image from "next/image"
import { useState, useEffect, forwardRef } from "react"
import { usePathname } from "next/navigation"
import { Menu } from "@/components/ui/navbar-menu"
import { cn } from "@/lib/utils"

const Header = forwardRef<HTMLElement>((props, ref) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      // Make header sticky after scrolling 50px
      setIsScrolled(window.scrollY > 50)
    }

    // Check initial scroll position
    handleScroll()

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header 
      ref={ref}
      data-site-header
      className="relative z-50"
    >
      {/* Hamburger menu button - Mobile Only */}
      <div className="md:hidden fixed top-4 right-4 z-[5000]">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 bg-white shadow-md"
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>
        
      {/* Aceternity UI Floating Navbar - Desktop Only */}
      <div className="hidden md:flex justify-center">
        <div className={cn(
          "fixed inset-x-0 max-w-6xl mx-auto z-[5000] px-4",
          isScrolled ? 'top-4' : 'top-10'
        )}>
          <Menu setActive={() => {}} isScrolled={isScrolled}>
            <Link href="/" className="flex items-center space-x-2 transition-transform duration-300 hover:scale-105 flex-shrink-0 overflow-visible">
              <Image
                src="/images/logo.png"
                alt="Eleven Star Construction"
                className={cn(
                  "w-auto transition-all duration-500 ease-in-out",
                  isScrolled ? "h-12" : "h-16 md:h-20 brightness-0 invert"
                )}
                height={isScrolled ? 48 : 80}
                width={isScrolled ? 180 : 300}
                priority
              />
            </Link>
            <div className="flex items-center space-x-6">
              <Link 
                href="/who-we-are" 
                className={cn(
                  "text-sm font-medium transition-all duration-500 relative inline-block group",
                  pathname === '/who-we-are' 
                    ? 'text-brand-green' 
                    : isScrolled 
                      ? 'text-gray-700 hover:text-brand-green' 
                      : 'text-white hover:text-gray-200'
                )}
              >
                Who We Are
                <span className={cn(
                  "absolute bottom-0 left-0 h-0.5 transition-all duration-300",
                  pathname === '/who-we-are' 
                    ? 'bg-brand-green w-full' 
                    : isScrolled 
                      ? 'bg-brand-green w-0 group-hover:w-full' 
                      : 'bg-white w-0 group-hover:w-full'
                )}></span>
              </Link>
              <Link 
                href="/services" 
                className={cn(
                  "text-sm font-medium transition-all duration-500 relative inline-block group",
                  pathname === '/services' 
                    ? 'text-brand-green' 
                    : isScrolled 
                      ? 'text-gray-700 hover:text-brand-green' 
                      : 'text-white hover:text-gray-200'
                )}
              >
                Services
                <span className={cn(
                  "absolute bottom-0 left-0 h-0.5 transition-all duration-300",
                  pathname === '/services' 
                    ? 'bg-brand-green w-full' 
                    : isScrolled 
                      ? 'bg-brand-green w-0 group-hover:w-full' 
                      : 'bg-white w-0 group-hover:w-full'
                )}></span>
              </Link>
              <Link 
                href="/projects" 
                className={cn(
                  "text-sm font-medium transition-all duration-500 relative inline-block group",
                  pathname === '/projects' 
                    ? 'text-brand-green' 
                    : isScrolled 
                      ? 'text-gray-700 hover:text-brand-green' 
                      : 'text-white hover:text-gray-200'
                )}
              >
                Projects
                <span className={cn(
                  "absolute bottom-0 left-0 h-0.5 transition-all duration-300",
                  pathname === '/projects' 
                    ? 'bg-brand-green w-full' 
                    : isScrolled 
                      ? 'bg-brand-green w-0 group-hover:w-full' 
                      : 'bg-white w-0 group-hover:w-full'
                )}></span>
              </Link>
              <Link 
                href="/contact" 
                className={cn(
                  "text-sm px-3 py-1.5 rounded-lg transition-all duration-500 font-semibold shadow-sm hover:shadow-md whitespace-nowrap",
                  pathname === '/contact'
                    ? 'bg-brand-green-light text-white'
                    : 'bg-brand-green text-white hover:bg-brand-green-light'
                )}
              >
                Contact
              </Link>
            </div>
          </Menu>
        </div>
      </div>

      {/* Mobile navigation */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bg-white border-t border-gray-200 shadow-lg z-[4999]">
          <nav className="flex flex-col px-4 py-2">
            <Link
              href="/who-we-are"
              className={`py-3 rounded-lg px-2 transition-colors duration-200 font-medium border-b border-gray-100 ${
                pathname === '/who-we-are'
                  ? 'text-brand-green bg-gray-50'
                  : 'text-gray-700 hover:text-brand-green hover:bg-gray-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Who We Are
            </Link>
            <Link
              href="/services"
              className={`py-3 rounded-lg px-2 transition-colors duration-200 font-medium border-b border-gray-100 ${
                pathname === '/services'
                  ? 'text-brand-green bg-gray-50'
                  : 'text-gray-700 hover:text-brand-green hover:bg-gray-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Services
            </Link>
            <Link
              href="/projects"
              className={`py-3 rounded-lg px-2 transition-colors duration-200 font-medium border-b border-gray-100 ${
                pathname === '/projects'
                  ? 'text-brand-green bg-gray-50'
                  : 'text-gray-700 hover:text-brand-green hover:bg-gray-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Projects
            </Link>
            <Link
              href="/contact"
              className={`mt-2 mb-2 py-3 text-center rounded-lg transition-all duration-300 font-semibold shadow-sm ${
                pathname === '/contact'
                  ? 'bg-brand-green-light text-white'
                  : 'bg-brand-green text-white hover:bg-brand-green-light'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Contact
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
})

Header.displayName = "Header"

export default Header
