import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface SiteFooterProps {
  showMissionBand?: boolean;
}

export function SiteFooter({ showMissionBand = true }: SiteFooterProps): ReactNode {
  return (
    <footer className="mt-auto bg-[#152238] text-[#F8FAFC]">
      {showMissionBand && (
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-14">
            <div>
              <p className="font-arc-display font-bold text-[#B794F4] mb-2">Our Mission</p>
              <p className="text-[14px] leading-[22px] text-[#CBD5E1] m-0">
                To connect the right therapist with the right opportunity for a better tomorrow.
              </p>
            </div>
            <div>
              <p className="font-arc-display font-bold text-[#FF7A66] mb-2">Our Vision</p>
              <p className="text-[14px] leading-[22px] text-[#CBD5E1] m-0">
                To be the global leader in therapy recruitment and talent innovation.
              </p>
            </div>
            <div>
              <p className="font-arc-display font-bold text-[#F5A623] mb-2">Our Promise</p>
              <p className="text-[14px] leading-[22px] text-[#CBD5E1] m-0">
                Quality. Compassion. Integrity. Every connection we make matters.
              </p>
            </div>
            <div>
              <p className="font-arc-display font-bold text-[#1FA2DF] mb-2">Our Legacy</p>
              <p className="text-[14px] leading-[22px] text-[#CBD5E1] m-0">
                Empowering lives. Strengthening communities. Shaping futures.
              </p>
            </div>
          </div>

          <div className="border-t border-[#334155] pt-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="font-arc-display text-[26px] lg:text-[28px] leading-[34px] font-bold text-[#F8FAFC] m-0">
                We don&apos;t just fill roles. We build better futures.
              </h2>
              <p className="text-[14px] leading-[22px] text-[#CBD5E1] mt-1 mb-0">
                RECRUIT · CONNECT · TRANSFORM
              </p>
            </div>
            <Link
              to="/contact"
              className="rounded-full bg-[#F5A623] px-8 py-4 font-arc-label text-[15px] leading-[20px] font-semibold text-[#0E1C31] hover:bg-[#F5A623]/90 hover:text-[#0E1C31] transition-colors shrink-0"
            >
              Connect With TheraLink
            </Link>
          </div>
        </div>
      )}

      <div className="bg-[#0E1C31] py-6 text-center text-[14px] leading-[22px] text-[#CBD5E1] px-6">
        B2B &amp; B2C Hiring Solutions | Therapist Talent Pool | Verified. Trusted. Transformative.
      </div>
    </footer>
  );
}
