import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { getMarkdownComponents } from '../utils/markdownComponents';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Strip markdown formatting from title text
 */
const stripMarkdown = (text) => {
  if (!text) return text;
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')  // Remove bold **text**
    .replace(/\*(.*?)\*/g, '$1')      // Remove italic *text*
    .replace(/`(.*?)`/g, '$1')        // Remove code `text`
    .replace(/~~(.*?)~~/g, '$1');     // Remove strikethrough ~~text~~
};

/**
 * Get theme configuration for section types
 * Used by both ContentCard and SubBlockContent for consistent styling
 */
export const getSectionTheme = (type) => {
  switch (type) {
    case 'practical':
      return {
        // Section container (## level)
        containerClasses: 'bg-white border-l-4 border-amber-400 shadow-sm',
        headerClasses: 'bg-white border-b border-gray-100',
        icon: '⚡',
        // Card styling (### level)
        headerBg: 'bg-gray-50',
        textColor: 'text-amber-700',
      };
    case 'warning':
      return {
        containerClasses: 'bg-white border-l-4 border-red-400 shadow-sm',
        headerClasses: 'bg-white border-b border-gray-100',
        icon: '⚠️',
        headerBg: 'bg-gray-50',
        textColor: 'text-red-700',
      };
    case 'important':
      return {
        containerClasses: 'bg-white border-l-4 border-green-500 shadow-sm',
        headerClasses: 'bg-white border-b border-gray-100',
        icon: '💡',
        headerBg: 'bg-gray-50',
        textColor: 'text-green-700',
      };
    case 'example':
      return {
        containerClasses: 'bg-white border-l-4 border-blue-400 shadow-sm',
        headerClasses: 'bg-white border-b border-gray-100',
        icon: '📝',
        headerBg: 'bg-gray-50',
        textColor: 'text-blue-700',
      };
    case 'case_study':
      return {
        containerClasses: 'bg-slate-50 border-l-4 border-purple-500 shadow-sm',
        headerClasses: 'bg-slate-50 border-b border-slate-200',
        icon: '🔬',
        headerBg: 'bg-purple-50',
        textColor: 'text-purple-700',
      };
    case 'reflection':
      return {
        containerClasses: 'bg-teal-50/50 border-l-4 border-teal-500 shadow-sm border-dashed',
        headerClasses: 'bg-teal-50/50 border-b border-teal-100',
        icon: '🤔',
        headerBg: 'bg-teal-50',
        textColor: 'text-teal-700',
      };
    case 'quiz':
      return {
        containerClasses: 'bg-indigo-50 border-l-4 border-indigo-500 shadow-md',
        headerClasses: 'bg-indigo-100 border-b border-indigo-200',
        icon: '❓',
        headerBg: 'bg-indigo-50',
        textColor: 'text-indigo-700',
      };
    case 'tip':
      return {
        containerClasses: 'bg-cyan-50 border-l-4 border-cyan-400 shadow-sm',
        headerClasses: 'bg-cyan-50 border-b border-cyan-100',
        icon: '💡',
        headerBg: 'bg-cyan-50',
        textColor: 'text-cyan-700',
      };
    case 'quote':
      return {
        containerClasses: 'bg-white border-l-4 border-gray-400 shadow-sm italic',
        headerClasses: 'bg-white border-b border-gray-100',
        icon: '❝',
        headerBg: 'bg-gray-50',
        textColor: 'text-gray-600',
      };
    default:
      return {
        containerClasses: 'bg-white border border-gray-200 shadow-sm',
        headerClasses: 'bg-white border-b border-gray-100',
        icon: null,
        headerBg: 'bg-gray-50',
        textColor: 'text-gray-900',
      };
  }
};

/**
 * ContentCard - Renders a single card (### section) with light theme styling
 */
const ContentCard = ({ title, content, sectionType = 'default' }) => {
  const theme = getSectionTheme(sectionType);
  const colors = {
    headerBg: theme.headerBg,
    titleColor: theme.textColor,
    accentColor: theme.textColor
  };
  
  const [isRevealed, setIsRevealed] = useState(!['reflection', 'quiz'].includes(sectionType));
  const isInteractive = ['reflection', 'quiz'].includes(sectionType);

  // Memoize markdown components to prevent MermaidDiagram remounting
  const markdownComponents = useMemo(
    () => getMarkdownComponents(colors.accentColor),
    [colors.accentColor]
  );

  // Default content should look like "Active Text", not a card
  if (sectionType === 'default') {
    return (
        <div className="mb-8 last:mb-0">
             {title && <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">{stripMarkdown(title)}</h3>}
             <div className="text-gray-800 leading-relaxed">
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                    components={markdownComponents}
                >
                    {content}
                </ReactMarkdown>
             </div>
        </div>
    );
  }

  return (
    <div className={`${theme.containerClasses} rounded-lg mb-8 overflow-hidden transition-all duration-300 hover:shadow-md`}>
      {/* Card Header */}
      {title && (
        <div 
          className={`${theme.headerClasses} px-6 py-4 flex justify-between items-center ${isInteractive ? 'cursor-pointer' : ''}`}
          onClick={() => isInteractive && setIsRevealed(!isRevealed)}
        >
          <h3 className={`text-lg font-bold ${colors.titleColor} m-0 flex items-center gap-2 uppercase tracking-wide`}>
            {theme.icon && <span className="text-xl">{theme.icon}</span>}
            {stripMarkdown(title)}
          </h3>
          {isInteractive && (
             <button className={`${colors.textColor} hover:opacity-80 text-sm font-medium flex items-center gap-1 transition-opacity`}>
                {isRevealed ? <EyeOff size={16}/> : <Eye size={16}/>}
                <span className="hidden sm:inline">{isRevealed ? 'Hide' : 'Reveal'}</span>
             </button>
          )}
        </div>
      )}

      {/* Card Content */}
      <div className={`p-6 relative transition-all duration-500 bg-white ${!isRevealed ? 'h-32 overflow-hidden' : ''}`}>
        
        {/* Blur Overlay for Interactive Cards */}
        {!isRevealed && isInteractive && (
            <div 
                className={`absolute inset-0 bg-white/40 backdrop-blur-sm flex items-center justify-center z-10 cursor-pointer hover:backdrop-blur-none transition-all`}
                onClick={() => setIsRevealed(true)}
            >
                <div className={`bg-white p-3 rounded-full shadow-lg border ${colors.textColor.replace('text-', 'border-')} ${colors.textColor} font-medium flex items-center gap-2 transform hover:scale-105 transition-transform`}>
                    <Eye size={18} />
                    <span>Click to Reveal</span>
                </div>
            </div>
        )}

        <div className={`text-gray-800 leading-relaxed ${sectionType === 'quote' ? 'italic text-lg font-serif' : ''}`}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={markdownComponents}
            >
                {content}
            </ReactMarkdown>
        </div>
      </div>
    </div>
  );
};

export default ContentCard;
