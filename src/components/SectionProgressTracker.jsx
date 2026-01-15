import React, { useState, useEffect } from 'react';

/**
 * SectionProgressTracker - Minimal vertical navigation
 * "High-Fidelity" style: Indigo accents, clean geometry
 */
const SectionProgressTracker = ({ sections, activeSection, onSectionClick }) => {
  const [completedSections, setCompletedSections] = useState(new Set());

  // Mark a section as completed when scrolled past
  useEffect(() => {
    if (activeSection !== null && !completedSections.has(activeSection)) {
      setCompletedSections(prev => new Set([...prev, activeSection]));
    }
  }, [activeSection]);

  if (!sections || sections.length === 0) {
    return null;
  }

  return (
    <nav className="flex flex-col items-center gap-1.5 py-4 px-2 relative transition-opacity duration-300">
      {sections.map((section, idx) => {
        const isActive = activeSection === idx;
        const isCompleted = completedSections.has(idx);

        return (
          <button
            key={idx}
            onClick={() => onSectionClick(idx)}
            className="group relative flex items-center justify-center w-6 min-h-[1.5rem] outline-none focus:outline-none z-10"
            aria-label={section.title || `Go to section ${idx + 1}`}
          >
            {/* Tooltip - Appears on Left */}
            <div 
              className={`
                absolute right-full mr-5 px-3 py-1.5 
                bg-gray-900/90 backdrop-blur-sm text-white text-xs font-medium rounded-md shadow-xl 
                transition-all duration-200 whitespace-nowrap pointer-events-none z-20 
                border border-white/10 
                ${isActive 
                  ? 'opacity-100 translate-x-0 scale-100' 
                  : 'opacity-0 -translate-x-2 scale-95 group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100'
                }
                hidden md:block
              `}
            >
              {section.title || `Section ${idx + 1}`}
              {/* Arrow */}
              <div className="absolute top-1/2 -right-1 -mt-1 border-4 border-transparent border-l-gray-900/90" />
            </div>

            {/* The Line Indicator */}
             <div
              className={`
                rounded-full transition-all duration-300 ease-out
                ${isActive
                  ? 'w-1 h-8 bg-indigo-600 shadow-[0_0_10px_rgba(99,102,241,0.4)]'
                  : isCompleted 
                    ? 'w-0.5 h-3 bg-indigo-400/60 group-hover:bg-indigo-500 group-hover:h-5' 
                    : 'w-0.5 h-3 bg-slate-300 dark:bg-slate-700 group-hover:bg-indigo-400 group-hover:h-5'
                }
              `}
            />
          </button>
        );
      })}
    </nav>
  );
};

export default SectionProgressTracker;
