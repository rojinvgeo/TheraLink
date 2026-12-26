import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Inbox, ArrowRight } from 'lucide-react';

export function VacanciesEmptyState(): ReactNode {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center text-center p-10 sm:p-12 max-w-2xl mx-auto border border-[#D8DCE3] bg-[#FAF7F2] rounded-3xl">
      <div className="w-16 h-16 rounded-full bg-[#E5F3FF] text-[#00658E] flex items-center justify-center mb-6">
        <Inbox size={30} aria-hidden="true" />
      </div>

      <h3 className="font-['Urbanist'] text-2xl font-extrabold text-[#152238] mb-3 m-0">
        No vacancies are open right now.
      </h3>

      <p className="font-['Mulish'] text-[#44474D] text-sm sm:text-base max-w-md leading-relaxed mb-8 m-0">
        You can still contact TheraLink to express interest in joining our therapist talent pool. We are constantly matching clinicians with new assignments.
      </p>

      <button
        type="button"
        onClick={() => navigate('/contact?type=therapist')}
        className="inline-flex items-center gap-2 rounded-full bg-[#F5A623] hover:bg-[#e59819] px-7 py-3.5 font-['Plus_Jakarta_Sans'] text-[15px] font-bold text-[#0E1C31] transition-colors cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA2DF]"
      >
        Join the Talent Pool
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
export default VacanciesEmptyState;
