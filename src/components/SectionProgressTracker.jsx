import React, { useState, useEffect } from 'react';

/**
 * SectionProgressTracker - Simple dot indicators for course sections
 * Shows which section is currently active with minimal UI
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
    <div className="flex flex-col items-center gap-3 sticky top-24">
      {sections.map((section, idx) => {
        const isActive = activeSection === idx;
        const isCompleted = completedSections.has(idx);

        return (
          <button
            key={idx}
            onClick={() => onSectionClick(idx)}
            className="group relative"
            title={section.title || `Section ${idx + 1}`}
          >
            <div
              className={`
                w-3 h-3 rounded-full transition-all duration-200
                ${isActive
                  ? 'bg-teal-600 scale-125'
                  : isCompleted
                  ? 'bg-gray-400'
                  : 'bg-gray-300'
                }
                hover:scale-125
              `}
            />
          </button>
        );
      })}
    </div>
  );
};

export default SectionProgressTracker;
