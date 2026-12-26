import type { ReactNode } from 'react';
import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavDropdownItem {
  name: string;
  path: string;
}

const SOLUTIONS_ITEMS: NavDropdownItem[] = [
  { name: 'Services', path: '/services' },
  { name: 'For Organizations', path: '/for-organizations' },
  { name: 'For Families', path: '/for-families' },
  { name: 'For Therapists', path: '/for-therapists' },
  { name: 'For Referral Partners', path: '/recruitment-partner-plan' },
];

const COMPANY_ITEMS: NavDropdownItem[] = [
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

const ALL_NAV_ITEMS: NavDropdownItem[] = [
  { name: 'Home', path: '/' },
  ...SOLUTIONS_ITEMS,
  { name: 'Vacancies', path: '/vacancies' },
  ...COMPANY_ITEMS,
];

export function SiteHeader(): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'solutions' | 'company' | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    setOpenDropdown(null);
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isSolutionsActive = SOLUTIONS_ITEMS.some((item) => pathname === item.path);
  const isCompanyActive = COMPANY_ITEMS.some((item) => pathname === item.path);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[#D8DCE3]"
      style={{ fontFamily: "'Mulish', sans-serif" }}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-4 flex items-center justify-between gap-4">
        {/* Brand-Arc Wordmark */}
        <Link to="/" className="flex items-center gap-3 no-underline shrink-0">
          <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M20 5A15 15 0 0 1 35 20" stroke="#F5A623" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M35 20A15 15 0 0 1 20 35" stroke="#845EC2" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M20 35A15 15 0 0 1 5 20" stroke="#F2543D" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M5 20A15 15 0 0 1 20 5" stroke="#1FA2DF" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="20" cy="15" r="3" fill="#152238" />
            <path d="M14.5 26C14.5 22.5 17 20 20 20C23 20 25.5 22.5 25.5 26" stroke="#152238" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div>
            <span
              className="text-[20px] leading-[28px] font-extrabold text-[#152238] block"
              style={{ fontFamily: "'Urbanist', sans-serif" }}
            >
              Thera<span className="text-[#845EC2]">Link</span>
            </span>
            <span
              className="block text-[10px] tracking-wider uppercase text-[#44474D]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Talent Connects Care
            </span>
          </div>
        </Link>

        {/* Desktop Navigation with Dropdowns */}
        <nav className="hidden lg:flex items-center gap-7 text-[14px] leading-[22px] font-semibold">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `transition-colors no-underline ${
                isActive ? 'text-[#00658E] font-bold' : 'text-[#44474D] hover:text-[#00658E]'
              }`
            }
          >
            Home
          </NavLink>

          {/* Solutions Dropdown */}
          <div
            className="relative group"
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown((prev) => (prev === 'solutions' ? null : 'solutions'))}
              aria-expanded={openDropdown === 'solutions'}
              className={`flex items-center gap-1 py-1.5 cursor-pointer bg-transparent border-0 transition-colors ${
                isSolutionsActive ? 'text-[#00658E] font-bold' : 'text-[#44474D] hover:text-[#00658E]'
              }`}
            >
              <span>Solutions</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-150 group-hover:rotate-180 ${
                  openDropdown === 'solutions' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div
              className={`absolute left-0 top-full pt-1.5 w-56 z-50 ${
                openDropdown === 'solutions' ? 'block' : 'hidden group-hover:block'
              }`}
            >
              <div className="rounded-xl border border-[#D8DCE3] bg-white shadow-lg py-2 flex flex-col">
                {SOLUTIONS_ITEMS.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setOpenDropdown(null)}
                    className={({ isActive }) =>
                      `px-4 py-2 text-[14px] no-underline transition-colors ${
                        isActive
                          ? 'bg-[#E5F3FF]/60 text-[#00658E] font-semibold'
                          : 'text-[#44474D] hover:bg-[#FAF7F2] hover:text-[#152238] font-medium'
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>

          <NavLink
            to="/vacancies"
            className={({ isActive }) =>
              `transition-colors no-underline ${
                isActive ? 'text-[#845EC2] font-bold' : 'text-[#44474D] hover:text-[#845EC2]'
              }`
            }
          >
            Vacancies
          </NavLink>

          {/* Company Dropdown */}
          <div
            className="relative group"
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown((prev) => (prev === 'company' ? null : 'company'))}
              aria-expanded={openDropdown === 'company'}
              className={`flex items-center gap-1 py-1.5 cursor-pointer bg-transparent border-0 transition-colors ${
                isCompanyActive ? 'text-[#152238] font-bold' : 'text-[#44474D] hover:text-[#152238]'
              }`}
            >
              <span>Company</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-150 group-hover:rotate-180 ${
                  openDropdown === 'company' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div
              className={`absolute left-0 top-full pt-1.5 w-48 z-50 ${
                openDropdown === 'company' ? 'block' : 'hidden group-hover:block'
              }`}
            >
              <div className="rounded-xl border border-[#D8DCE3] bg-white shadow-lg py-2 flex flex-col">
                {COMPANY_ITEMS.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setOpenDropdown(null)}
                    className={({ isActive }) =>
                      `px-4 py-2 text-[14px] no-underline transition-colors ${
                        isActive
                          ? 'bg-[#E5F3FF]/60 text-[#00658E] font-semibold'
                          : 'text-[#44474D] hover:bg-[#FAF7F2] hover:text-[#152238] font-medium'
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#152238] px-6 py-2.5 text-[15px] leading-[20px] font-semibold text-[#F8FAFC] hover:bg-[#0E1C31] hover:text-[#F8FAFC] no-underline transition-colors"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Connect Today
          </Link>

          <button
            type="button"
            className="lg:hidden flex items-center justify-center p-1.5 rounded-lg border-0 bg-transparent cursor-pointer text-[#152238]"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-t border-[#D8DCE3] bg-white overflow-hidden"
          >
            <nav className="px-6 py-5 flex flex-col gap-1">
              {ALL_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-lg text-[15px] no-underline transition-colors ${
                      isActive
                        ? 'bg-[#E5F3FF]/60 text-[#00658E] font-semibold'
                        : 'text-[#44474D] hover:bg-[#FAF7F2] hover:text-[#152238] font-medium'
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}
              <Link
                to="/contact"
                onClick={closeMenu}
                className="mt-3 rounded-full bg-[#152238] px-6 py-3 text-center text-[15px] font-semibold text-[#F8FAFC] hover:bg-[#0E1C31] hover:text-[#F8FAFC] no-underline"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Connect Today
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
