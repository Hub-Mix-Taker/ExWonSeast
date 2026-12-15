import React from 'react';
import { Compass, CheckCircle2 } from 'lucide-react';

interface TutorialGuideBannerProps {
  stepLabel: string;
  title: string;
  description: string;
  isReadyNext?: boolean;
}

export const TutorialGuideBanner: React.FC<TutorialGuideBannerProps> = ({
  stepLabel,
  title,
  description,
  isReadyNext = false,
}) => {
  return (
    <div
      className={`rounded-xl border-2 p-3.5 sm:p-4 shadow-sm transition-colors ${
        isReadyNext
          ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
          : 'bg-sky-50 border-sky-400 text-sky-950'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
            isReadyNext ? 'bg-emerald-600 text-white' : 'bg-[#00256c] text-white'
          }`}
        >
          {isReadyNext ? <CheckCircle2 className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
        </div>

        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider ${
                isReadyNext ? 'bg-emerald-200 text-emerald-900' : 'bg-sky-200 text-sky-900'
              }`}
            >
              {stepLabel}
            </span>
            <h3 className="text-xs sm:text-sm font-extrabold">{title}</h3>
          </div>
          <p className="text-xs leading-relaxed opacity-90">{description}</p>
        </div>
      </div>
    </div>
  );
};
