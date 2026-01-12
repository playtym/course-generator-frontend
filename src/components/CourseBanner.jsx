import React from 'react';
import { Edit, Sparkles } from 'lucide-react';

/**
 * CourseBanner - Hero banner for course with title, description, and actions
 * Displays with dark background and banner image overlay
 * Shows hierarchical content: Module (context) → Sub-block (hero/focus)
 */
const CourseBanner = ({
  title,
  bannerImageUrl,
  isOwner = false,
  onEditClick,
  onCoachClick,
  // Current learning position
  currentModuleNumber = null,
  currentModuleTitle = null,
  currentBlockTitle = null,
  // Progress tracking
  currentBlockNumber = null,
  totalBlocks = null
}) => {
  return (
    <div className="relative w-full overflow-hidden rounded-xl mb-8">
      {/* Background Image with Dark Gradient Overlay */}
      <div className="absolute inset-0">
        {bannerImageUrl ? (
          <>
            {/* AI-generated educational image */}
            <img
              src={bannerImageUrl}
              alt={title}
              className="w-full h-full object-cover"
            />
            {/* Programmatic dark gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900/85 via-gray-800/75 to-black/85" />
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-800 via-gray-700 to-gray-900" />
        )}
      </div>

      {/* Content */}
      <div className="relative px-8 py-12 md:py-16">
        {/* Action Buttons - Bottom Right */}
        <div className="absolute bottom-6 right-6 flex items-center gap-3">
          {onCoachClick && (
            <button
              onClick={onCoachClick}
              className="flex items-center gap-2 px-4 py-2 bg-teal-600/90 hover:bg-teal-600 text-white text-sm font-medium rounded-lg transition-all shadow-lg backdrop-blur-sm"
              title="Open AI Coach"
            >
              <Sparkles className="h-4 w-4" />
              AI Coach
            </button>
          )}

          {isOwner && onEditClick && (
            <button
              onClick={onEditClick}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700/90 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-all shadow-lg backdrop-blur-sm"
              title="Edit course"
            >
              <Edit className="h-4 w-4" />
              Edit
            </button>
          )}
        </div>

        <div className="max-w-4xl">
          {/* Supertext: Module Context (70% opacity with number) */}
          {currentModuleNumber && currentModuleTitle && (
            <div className="mb-4">
              <p className="text-sm md:text-base text-white/70 font-semibold uppercase tracking-wide">
                Module {currentModuleNumber}: {currentModuleTitle}
              </p>
              {/* Decorative separator line */}
              <div className="w-24 h-0.5 bg-white/30 mt-2"></div>
            </div>
          )}

          {/* Hero: Current Sub-block Title (Focus) - max 2 lines with ellipsis */}
          <h1 className="text-2xl md:text-3xl font-bold text-white leading-snug line-clamp-2">
            {currentBlockTitle || currentModuleTitle || title}
          </h1>
        </div>

        {/* Progress Tracker - Bottom Left (above buttons layer) */}
        {currentBlockNumber && totalBlocks && (
          <div className="absolute bottom-6 left-8 right-64 max-w-2xl">
            <div className="text-xs text-white/80 mb-2">
              <span>Module {currentBlockNumber} / {totalBlocks}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-full h-2 ring-1 ring-white/30 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-400 to-emerald-400 h-full rounded-full transition-all duration-500 shadow-lg"
                style={{ width: `${(currentBlockNumber / totalBlocks) * 100}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseBanner;
