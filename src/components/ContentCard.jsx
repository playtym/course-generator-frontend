import React, { useMemo, useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { getMarkdownComponents } from '../utils/markdownComponents';
import ProcessVisualization from './ui/ProcessVisualization';
import Slideshow from './Slideshow';
import { 
    Eye, EyeOff, Clock, Share2, CheckCircle, MoreHorizontal, Terminal,
    Zap, AlertTriangle, Lightbulb, FileText, Microscope, BrainCircuit, HelpCircle, Info, Quote, Code,
    Network, Image as ImageIcon, Maximize2, BookOpen, Layers, Minimize2, Server, Shield,
    TrendingUp, ArrowLeftRight, MessageCircle, Link as LinkIcon, Calendar, User, ThumbsUp, ThumbsDown, ExternalLink, ArrowRight,
    Play, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';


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
 * "Structured LMS" Design System
 * Focus: Documentation-style legibility, Clear boundaries, Academic Rigor
 */
export const getSectionTheme = (type) => {
  // Base Surface: Defined, structured, distinct from background
  // Light: White with solid tech-border
  // Dark: 'Elevated' gray surface
  const baseCard = "bg-white dark:bg-[#111] border rounded-2xl transition-all duration-300 font-sans relative overflow-hidden group/card hover:shadow-xl dark:hover:shadow-2xl dark:hover:shadow-black/50 hover:-translate-y-0.5";
  
  // Standard hover state
  const hoverEffects = ""; 

  // Universal styles
  const baseNeutral = {
      containerClasses: `${baseCard} border-gray-200 dark:border-white/10`,
      iconBg: 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400',
      textColor: 'text-gray-900 dark:text-gray-100',
      headerBorder: 'border-b border-gray-100 dark:border-white/5',
      accentColor: 'text-indigo-600 dark:text-indigo-400',
      layout: 'standard'
  };

  // Helper for generating Callout-style themes (Stripe/Notion docs style)
  const createCallout = (color, icon, layout = 'standard') => ({
      // Light mode: Colored background tint. Dark mode: Darker surface with colored border left
      containerClasses: `${baseCard} border-${color}-200 dark:border-${color}-500/30 bg-gradient-to-br from-${color}-50/30 to-transparent dark:from-${color}-900/10 dark:to-transparent`,
      iconBg: `bg-${color}-100 dark:bg-${color}-500/20 text-${color}-700 dark:text-${color}-300`,
      icon: icon,
      textColor: `text-gray-900 dark:text-gray-100`,
      headerBorder: `border-b border-${color}-100 dark:border-${color}-500/20`,
      accentColor: `text-${color}-600 dark:text-${color}-400`,
      isCallout: true,
      layout: layout,
      colorName: color
  });

  switch (type) {
    case 'practical': return createCallout('amber', Zap, 'compact');
    case 'warning': return createCallout('red', AlertTriangle, 'compact');
    case 'important': return createCallout('emerald', Lightbulb, 'compact'); // Compact for tips/notices
    case 'tip': return createCallout('sky', Info, 'compact');
    
    case 'example': return createCallout('blue', FileText, 'standard'); // Standard for code/examples
    
    case 'concept': return createCallout('indigo', BookOpen, 'split'); // New Split Layout for core concepts
    case 'structure': return createCallout('cyan', Layers, 'split');
    
    case 'case_study': return createCallout('purple', Microscope, 'featured'); // Featured layout for big updates
    
    case 'presentation': return createCallout('orange', ArrowRight, 'slideshow');
    case 'slideshow': return createCallout('orange', ArrowRight, 'slideshow');
    
    case 'code': return createCallout('slate', Terminal, 'terminal'); // New Terminal/Code layout
    case 'diagram': return createCallout('slate', Network, 'diagram'); // Blueprint/Diagram layout
    
    // Process/Animation Layout (Replaces Gallery)
    case 'process': return createCallout('pink', Layers, 'animation'); 
    case 'animation': return createCallout('violet', Maximize2, 'animation'); 
    case 'sync': return createCallout('cyan', Layers, 'animation');
    case 'security': return createCallout('emerald', Shield, 'animation');
    case 'server-flow': return createCallout('indigo', Server, 'animation'); 

    case 'reflection': return createCallout('teal', BrainCircuit, 'interactive'); // Interactive
    case 'quiz': return createCallout('indigo', HelpCircle, 'interactive');

    // Text Variations
    case 'editorial': 
      return {
          ...baseNeutral,
          containerClasses: `mb-12 border-l-2 border-slate-900 dark:border-slate-100 pl-8 pr-4 py-2 ml-4`,
          textColor: 'text-slate-800 dark:text-slate-200 font-serif text-lg leading-loose',
          layout: 'editorial'
      };
    case 'notebook':
        return {
            ...createCallout('yellow', FileText, 'notebook'),
            containerClasses: `${baseCard} border-gray-200 dark:border-white/10 bg-[#fdfbf6] dark:bg-[#1a1a1a] shadow-sm`,
            textColor: 'text-gray-800 dark:text-gray-200 font-mono text-sm leading-relaxed',
            layout: 'notebook'
        };
    case 'paper':
        return {
            ...baseNeutral,
            containerClasses: `bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 p-8 shadow-sm rounded-none max-w-2xl mx-auto`,
            textColor: 'text-gray-900 dark:text-gray-100',
            layout: 'standard'
        };
            
    case 'quote':
      return {
        ...baseNeutral,
        containerClasses: `border-l-4 border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-white/5 pl-6 py-4 italic rounded-r-xl rounded-l-sm`,
        icon: Quote,
        iconBg: 'bg-transparent text-gray-400',
        textColor: 'text-gray-700 dark:text-gray-300',
        isQuote: true,
        layout: 'minimal'
      };
    default: return baseNeutral;
  }
};

/**
 * Animated Counter Component
 */
const Counter = ({ from, to, duration = 2, prefix = '', suffix = '' }) => {
    const nodeRef = useRef();

    useEffect(() => {
        const node = nodeRef.current;
        if (!node) return;

        // Parse numeric value from "to" (handles "10.5", "10,000")
        // If "to" is "$10M", we need to strip non-numeric
        // Actually, "to" passed here is likely the RAW string like "$10M".
        // Let's implement a simple parser that finds the number and interpolates.
        
        const numericMatch = String(to).match(/(\d+(?:,\d+)*(?:\.\d+)?)/);
        if (!numericMatch) {
            node.textContent = to;
            return;
        }

        const startValue = from || 0;
        const endValue = parseFloat(numericMatch[0].replace(/,/g, ''));
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = (currentTime - startTime) / 1000;
            const t = Math.min(elapsed / duration, 1);
            
            // EaseOutExpo or similar
            const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
            
            const currentVal = startValue + (endValue - startValue) * ease;
            
            // Format back into the original string structure
            // If original was "$10M", and we have 5, we want "$5M"
            // This is tricky. Let's simplfy: Just animate the number part.
            // But we need to keep potential decimals.
            let formattedVal = currentVal.toLocaleString(undefined, { maximumFractionDigits: 1 });
            if (Number.isInteger(endValue)) {
                formattedVal = Math.round(currentVal).toLocaleString();
            }

            // Reconstruct string
            const fullString = String(to).replace(numericMatch[0], formattedVal);
            node.textContent = fullString;

            if (t < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }, [from, to, duration]);

    return <span ref={nodeRef} className="tabular-nums">{to}</span>; // Initial render
};


/**
 * ContentCard - Renders a single card (### section) with structured LMS theme styling
 * Now supports intelligent "Density Archetypes" (Micro, Media, Longform, Checklist, Pullquote)
 */
const ContentCard = ({ title, content, sectionType = 'default', densityLayout = null }) => {
  const theme = getSectionTheme(sectionType);
  
  // Use densityLayout derived from parser if available, otherwise just fall back to standard layout logic
  // However, we want the ability to OVERRIDE the standard logic if a density archetype is detected.
  // Safety Check: If content contains a triple-backtick code block, FORCE terminal layout locally.
  // This catches cases where the parser might have missed it or older data is being used.
  const hasCodeBlock = content && /```[\s\S]*?```/.test(content);
  const effectiveLayout = hasCodeBlock ? 'terminal' : (densityLayout || theme.layout);
  
  const [isRevealed, setIsRevealed] = useState(!['reflection', 'quiz'].includes(sectionType));
  const isInteractive = ['reflection', 'quiz'].includes(sectionType);
  const [isLongformExpanded, setIsLongformExpanded] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'video', 'demo', 'schematic'

  // Memoize markdown components to prevent unnecessary re-renders
  const markdownComponents = useMemo(
    () => getMarkdownComponents(theme.accentColor, { 
      bareDiagrams: effectiveLayout === 'diagram' || densityLayout === 'diagram' || theme.layout === 'diagram'
    }),
    [theme.accentColor, effectiveLayout, theme.layout, densityLayout]
  );

  // Calculate read time (approx 200 words per minute)
  const readTime = useMemo(() => {
    const words = content?.split(/\s+/).length || 0;
    return Math.max(1, Math.ceil(words / 200));
  }, [content]);

  /* --- SLIDESHOW LAYOUT --- */
  if (effectiveLayout === 'slideshow' || theme.layout === 'slideshow') {
      return (
          <div className="mb-12">
               <Slideshow content={content} title={stripMarkdown(title)} />
          </div>
      );
  }

  /* --- MICRO LAYOUT (Tooltip Style) --- */
  if (effectiveLayout === 'micro') {
      return (
          <div className="mb-4 inline-block max-w-sm mr-4 align-top">
               <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 flex items-start gap-3 shadow-sm hover:shadow-md transition-shadow cursor-default">
                    <div className="shrink-0 mt-0.5 text-indigo-500">
                        {theme.icon ? (typeof theme.icon === 'object' ? <theme.icon size={16} /> : theme.icon) : <Info size={16} />}
                    </div>
                    <div>
                        {title && <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-0.5">{stripMarkdown(title)}</span>}
                        <div className="text-sm font-medium text-zinc-700 dark:text-zinc-300 leading-snug">
                            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={{...markdownComponents, p: ({node, ...props}) => <span {...props} />}}>
                                {content}
                            </ReactMarkdown>
                        </div>
                    </div>
               </div>
          </div>
      );
  }

  /* --- TERMINAL / CODE LAYOUT --- */
  if (effectiveLayout === 'terminal') {
      return (
          <div className="mb-10 w-full group/terminal">
               {/* Optional Header outside the terminal window */}
               {title && (
                   <div className="flex items-center gap-2 mb-4 px-2">
                       <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-md text-slate-500 dark:text-slate-400">
                            <Terminal size={14} />
                       </div>
                       <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                           {stripMarkdown(title)}
                       </h3>
                   </div>
               )}
               
               {/* Plain container without the card chrome, relying on the inner code block styling */}
               <div className="w-full">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                        {content}
                    </ReactMarkdown>
               </div>
          </div>
      );
  }

  /* --- MEDIA-FOCUS LAYOUT (Magazine Style) --- */
  if (effectiveLayout === 'media-focus') {
      return (
          <div className="mb-12 group/media">
               <div className="flex flex-col md:flex-row gap-8 items-center bg-white dark:bg-black border border-zinc-100 dark:border-zinc-800 rounded-2xl p-2 shadow-sm hover:shadow-xl transition-all duration-500">
                   {/* Left: Image Container (Simulated via Markdown or Placeholder if parsed) */}
                   <div className="w-full md:w-1/2 aspect-[4/3] bg-zinc-100 dark:bg-zinc-900 rounded-xl overflow-hidden relative">
                       {/* We render the content but hide text, hoping for an image. 
                           In a real optimized version, parser would separate image URL. 
                           Here we rely on css to show image mostly. */}
                       <div className="absolute inset-0 [&_img]:w-full [&_img]:h-full [&_img]:object-cover [&_p]:hidden">
                            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                                {content}
                            </ReactMarkdown>
                       </div>
                       {/* Fallback overlay if image fails to load or text only */}
                       <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 -z-10">
                           <ImageIcon className="text-zinc-300 w-12 h-12" />
                       </div>
                   </div>

                   {/* Right: Caption/Context */}
                   <div className="w-full md:w-1/2 pr-6 py-4">
                       <span className="inline-flex items-center gap-2 px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">
                           <Eye size={12} /> Visual Reference
                       </span>
                       {title && <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3 leading-tight">{stripMarkdown(title)}</h3>}
                       <div className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed [&_img]:hidden">
                            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                                {content}
                            </ReactMarkdown>
                       </div>
                   </div>
               </div>
          </div>
      );
  }

  /* --- LONGFORM LAYOUT (Accordion) --- */
  if (effectiveLayout === 'longform') {
      return (
          <div className="mb-12 bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden relative group/longform">
               <div className="p-8 md:p-10">
                   {title && <h3 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white mb-6 border-b border-zinc-100 dark:border-zinc-800 pb-4">{stripMarkdown(title)}</h3>}
                   
                   <div className={`relative transition-all duration-700 ease-in-out ${isLongformExpanded ? 'max-h-full' : 'max-h-[300px] overflow-hidden'}`}>
                       <div className="prose prose-lg dark:prose-invert max-w-none text-zinc-700 dark:text-zinc-300 font-serif leading-loose">
                           <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                               {content}
                           </ReactMarkdown>
                       </div>
                       
                       {/* Fade Overlay when collapsed */}
                       {!isLongformExpanded && (
                           <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-white dark:from-zinc-900 to-transparent pointer-events-none" />
                       )}
                   </div>
               </div>

               {/* Expand Action */}
               <button 
                  onClick={() => setIsLongformExpanded(!isLongformExpanded)}
                  className="w-full py-4 text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-indigo-600 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-800 transition-colors flex items-center justify-center gap-2"
               >
                   {isLongformExpanded ? (
                       <>Collapse Article <Minimize2 size={14} /></>
                   ) : (
                       <>Continue Reading <Maximize2 size={14} /></>
                   )}
               </button>
          </div>
      );
  }

  /* --- CHECKLIST LAYOUT (Vertical Timeline) --- */
  if (effectiveLayout === 'checklist') {
       // We use a special renderer for lists here to create the timeline effect
       const checklistComponents = {
           ...markdownComponents,
           ul: ({node, ...props}) => <div className="space-y-6 pl-4 border-l-2 border-indigo-100 dark:border-indigo-900/30 ml-2 my-6" {...props} />,
           li: ({node, ...props}) => (
               <div className="relative pl-6">
                   <div className="absolute -left-[25px] top-1.5 w-4 h-4 rounded-full bg-white dark:bg-zinc-900 border-2 border-indigo-500 flex items-center justify-center z-10 shadow-sm">
                       <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                   </div>
                   <div className="text-base text-zinc-800 dark:text-zinc-200" {...props} />
               </div>
           )
       };

       return (
           <div className="mb-10 bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-white/5 rounded-xl p-8">
                {title && (
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 rounded-lg">
                            <CheckCircle size={20} />
                        </div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{stripMarkdown(title)}</h3>
                    </div>
                )}
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={checklistComponents}>
                    {content}
                </ReactMarkdown>
           </div>
       );
  }

  /* --- STAT LAYOUT (Big Number) --- */
  if (effectiveLayout === 'stat') {
       // Extract the number and the rest of the text
       const numberMatch = content.match(/(\d+(?:\.\d+)?%|\$\d+(?:\.\d+)?(?:k|m|b)?|\d+(?:,\d+)*\+?)/i);
       const bigNumber = numberMatch ? numberMatch[0] : '';
       const remainingText = content.replace(bigNumber, '').trim();
       
       return (
           <div className="mb-8 w-full">
               <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-10 shadow-sm hover:shadow-lg transition-all">
                   <div className="shrink-0 flex items-center justify-center w-24 h-24 md:w-32 md:h-32 rounded-full bg-indigo-50 dark:bg-indigo-900/20 border-4 border-indigo-100 dark:border-indigo-500/20">
                       <TrendingUp className="w-8 h-8 md:w-10 md:h-10 text-indigo-600 dark:text-indigo-400 absolute opacity-20" />
                       <span className="text-3xl md:text-4xl lg:text-5xl font-bold text-indigo-600 dark:text-indigo-400 tracking-tight relative z-10">
                           <Counter to={bigNumber} duration={2.5} />
                       </span>
                   </div>
                   <div className="text-center md:text-left">
                       {title && <h3 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wide mb-2 opacity-80">{stripMarkdown(title)}</h3>}
                       <div className="text-xl md:text-2xl font-serif font-medium text-zinc-700 dark:text-zinc-200 leading-snug">
                           <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                               {remainingText || content}
                           </ReactMarkdown>
                       </div>
                   </div>
               </div>
           </div>
       );
  }

  /* --- COMPARISON LAYOUT (Pros Vs Cons) --- */
  if (effectiveLayout === 'comparison') {
       // Attempt to split content based on common separators
       // If no clear separator, just render mostly standard but with split layout styling
       const styles = "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6";
       
       // Simple heuristic: Split by "Cons:" or "Disadvantages:"
       const splitParts = content.split(/(?:\n|^)\s*(?:Cons:|Disadvantages?|Weaknesses?|Negatives?)(?::|\s)(?:\n|$)/i);
       const hasSplit = splitParts.length > 1;
       const part1 = splitParts[0].replace(/^(?:Pros:|Advantages?|Strengths?|Positives?)(?::|\s)\s*/i, '');
       const part2 = hasSplit ? splitParts[1] : '';

       if (hasSplit) {
           return (
               <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mb-12"
               >
                   {title && <h3 className="text-center text-xl font-bold text-zinc-900 dark:text-white mb-8">{stripMarkdown(title)}</h3>}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {/* Left Side (Pros/Positives) */}
                       <motion.div 
                            initial={{ x: -20, opacity: 0 }}
                            whileInView={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                            className={`${styles} border-t-4 border-t-emerald-500`}
                       >
                            <h4 className="flex items-center gap-2 font-bold text-emerald-600 mb-4 uppercase tracking-wider text-sm">
                                <ThumbsUp size={16} /> Pros / Advantages
                            </h4>
                            <div className="prose prose-sm dark:prose-invert">
                                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>{part1}</ReactMarkdown>
                            </div>
                       </motion.div>
                       {/* Right Side (Cons/Negatives) */}
                       <motion.div 
                            initial={{ x: 20, opacity: 0 }}
                            whileInView={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className={`${styles} border-t-4 border-t-rose-500`}
                       >
                            <h4 className="flex items-center gap-2 font-bold text-rose-600 mb-4 uppercase tracking-wider text-sm">
                                <ThumbsDown size={16} /> Cons / Limitations
                            </h4>
                            <div className="prose prose-sm dark:prose-invert">
                                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>{part2}</ReactMarkdown>
                            </div>
                       </motion.div>
                   </div>
               </motion.div>
           );
       }
  }

  /* --- CONVERSATION LAYOUT (Chat) --- */
  if (effectiveLayout === 'conversation') {
       const lines = content.split('\n').filter(l => l.trim().length > 0);
       return (
           <div className="mb-12 max-w-2xl mx-auto bg-zinc-50 dark:bg-zinc-900/50 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
               {title && <div className="text-center text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-2">{stripMarkdown(title)}</div>}
               <div className="space-y-6">
                   {lines.map((line, idx) => {
                       // Parse "Name: Message"
                       const match = line.match(/^[-*]?\s*\*\*?([A-Za-z0-9 ]+)\*\*?:\s*(.+)$/);
                       if (!match) return null;
                       const name = match[1].trim();
                       const msg = match[2].trim();
                       // Simple hashing for alignment/color (Alice left, Bob right)
                       const isPrimary = name.length % 2 === 0; 
                       
                       return (
                           <div key={idx} className={`flex gap-4 ${!isPrimary ? 'flex-row-reverse' : ''}`}>
                               <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${!isPrimary ? 'bg-indigo-600 text-white' : 'bg-zinc-300 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'}`}>
                                   {name[0]}
                               </div>
                               <div className={`max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-relaxed ${!isPrimary ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-tl-sm'}`}>
                                   <div className="text-[10px] opacity-70 mb-1 font-bold uppercase">{name}</div>
                                   <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={{...markdownComponents, p: ({node, ...props}) => <span {...props}/>}}>
                                       {msg}
                                   </ReactMarkdown>
                               </div>
                           </div>
                       );
                   })}
               </div>
           </div>
       );
  }

  /* --- RESOURCE LAYOUT (Link Grid) --- */
  if (effectiveLayout === 'resource') {
      // Helper to extract links
      const linkRegex = /\[(.*?)\]\((.*?)\)/g;
      const links = [];
      let match;
      while ((match = linkRegex.exec(content)) !== null) {
          links.push({ text: match[1], url: match[2] });
      }

      if (links.length > 0) {
          return (
              <div className="mb-10">
                  {title && <h3 className="flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-white mb-6">
                      <LinkIcon size={20} className="text-indigo-500"/> {stripMarkdown(title)}
                  </h3>}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {links.map((link, idx) => (
                          <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" 
                             className="group flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all">
                               <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg text-zinc-400 group-hover:text-indigo-500 transition-colors shrink-0">
                                   <BookOpen size={20} />
                               </div>
                               <div className="flex-1 min-w-0">
                                   <div className="font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-1 truncate">
                                       {link.text}
                                   </div>
                                   <div className="text-xs text-zinc-400 truncate">{link.url}</div>
                               </div>
                               <ExternalLink size={16} className="text-zinc-300 group-hover:text-indigo-400 transition-colors shrink-0" />
                          </a>
                      ))}
                  </div>
              </div>
          );
      }
  }

  /* --- TIMELINE LAYOUT --- */
  if (effectiveLayout === 'timeline') {
      return (
          <div className="mb-12 relative py-4">
               {/* Vertical Line */}
               <motion.div 
                    initial={{ height: 0 }}
                    whileInView={{ height: '100%' }}
                    transition={{ duration: 1.5 }}
                    viewport={{ once: true }}
                    className="absolute left-6 md:left-1/2 top-0 bg-zinc-200 dark:bg-zinc-800 w-px" 
               />
               
               {title && <h3 className="text-center text-xl font-bold text-zinc-900 dark:text-white mb-10 relative z-10 bg-white dark:bg-black inline-block px-4 mx-auto left-0 md:left-0 md:right-0 w-max border rounded-full py-1 border-zinc-100">{stripMarkdown(title)}</h3>}

               <div className="space-y-8">
                   {content.split('\n').map((line, idx) => {
                       const timeMatch = line.match(/^[-*]?\s*(\d{4}|Phase \d+|Step \d+)(?::\s*|\s*[–-]\s*)(.+)$/);
                       if (!timeMatch) return null;
                       const time = timeMatch[1];
                       const text = timeMatch[2];
                       const isRight = idx % 2 === 0;

                       return (
                           <motion.div 
                                key={idx} 
                                initial={{ opacity: 0, x: isRight ? -20 : 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.2 }}
                                viewport={{ once: true, margin: "-50px" }}
                                className={`relative flex items-center md:justify-between gap-8 ${isRight ? 'flex-row' : 'flex-row md:flex-row-reverse'}`}
                           >
                               {/* Timeline Dot */}
                               <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white dark:bg-zinc-900 border-4 border-indigo-500 z-10 shadow-sm" />
                               
                               {/* Content Box */}
                               <div className={`hidden md:block w-[45%] ${isRight ? 'text-right' : 'text-left'}`}>
                                    <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest block mb-1">{time}</span>
                               </div>
                               <div className={`ml-12 md:ml-0 w-full md:w-[45%] bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow relative top-1`}>
                                   {/* Mobile Time Label */}
                                   <span className="md:hidden text-[10px] font-bold text-indigo-500 uppercase tracking-widest block mb-1">{time}</span>
                                   <div className="text-sm text-zinc-700 dark:text-zinc-300">
                                       <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={{...markdownComponents, p: ({node, ...props}) => <span {...props}/>}}>
                                           {text}
                                       </ReactMarkdown>
                                   </div>
                               </div>
                           </motion.div>
                       );
                   })}
               </div>
          </div>
      );
  }

  /* --- PROCESS FLOW LAYOUT (Linear A -> B -> C) --- */
  if (effectiveLayout === 'process-flow') {
      // Extract steps from pattern "A -> B -> C"
      // Basic extraction: find all words connected by arrows
      // We can split by arrow delimiters
      const steps = content.split(/\s*(?:-{1,2}>|={1,2}>|→)\s*/).filter(s => s.trim().length > 0 && s.trim().length < 30);
      
      return (
          <div className="mb-10 w-full overflow-hidden">
               {title && <h3 className="text-center text-lg font-bold text-zinc-900 dark:text-white mb-6 uppercase tracking-wider">{stripMarkdown(title)}</h3>}
               <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-2 md:p-6 py-12">
                   <ProcessVisualization type="process-flow" data={steps} />
               </div>
               {/* Show original text if extraction was messy or too short? No, rely on viz. */}
          </div>
      );
  }

  /* --- PULLQUOTE LAYOUT --- */
  if (effectiveLayout === 'pullquote') {
       return (
           <div className="my-16 relative py-12 px-8 md:px-20 text-center">
               <Quote className="absolute top-0 left-1/2 -translate-x-1/2 text-zinc-200 dark:text-zinc-800 w-24 h-24 opacity-50" />
               <div className="relative z-10">
                   <div className="text-2xl md:text-3xl lg:text-4xl font-serif italic font-medium leading-tight text-zinc-800 dark:text-zinc-100 mb-6 drop-shadow-sm">
                       {/* Render standard markdown but strip the blockquote tag style via css or just render direct */}
                       <ReactMarkdown 
                            remarkPlugins={[remarkGfm]} 
                            rehypePlugins={[rehypeRaw]} 
                            components={{
                                ...markdownComponents,
                                blockquote: ({node, ...props}) => <span {...props} />, // Remove default border
                                p: ({node, ...props}) => <span {...props} /> // Inline P
                            }}
                        >
                            {content.replace(/^>\s?/gm, '')}
                        </ReactMarkdown>
                   </div>
                   {title && <cite className="block text-sm font-bold uppercase tracking-widest text-zinc-400 not-italic">— {stripMarkdown(title)}</cite>}
               </div>
           </div>
       );
  }

  // Default content implies a section break or intro text
  if (sectionType === 'default') {
    return (
        <div className="mb-12 last:mb-0 max-w-none group/text">
             {/* Audio Player for "Narration" Feeling */}
             {title && (
                 <div className="flex items-center justify-between mt-8 mb-6 border-b border-gray-100 dark:border-white/5 pb-4">
                    <div className="flex items-center gap-4 relative">
                        <div className="absolute -left-4 top-1 w-1 h-6 bg-indigo-500 rounded-r-full opactiy-0 group-hover/text:opacity-100 transition-opacity" />
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight m-0">
                            {stripMarkdown(title)}
                        </h3>
                    </div>
                    
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors">
                        <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-current border-b-[4px] border-b-transparent ml-0.5"></div>
                        Listen
                    </button>
                 </div>
             )}
             <div className="text-gray-800 dark:text-gray-200 font-sans leading-relaxed">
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

  /* --- EDITORIAL LAYOUT --- */
  if (theme.layout === 'editorial') {
      return (
          <div className={`${theme.containerClasses}`}>
               {title && (
                   <h2 className="font-serif font-bold text-3xl mb-6 text-slate-900 dark:text-slate-100">{stripMarkdown(title)}</h2>
               )}
               <div className={`${theme.textColor}`}>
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

  /* --- NOTEBOOK LAYOUT --- */
  if (theme.layout === 'notebook') {
      return (
          <div className={`${theme.containerClasses} mb-8 relative group/notebook`}>
              {/* Notebook Holes */}
              <div className="absolute top-0 left-0 bottom-0 w-8 border-r border-[#e5e7eb] dark:border-white/10 flex flex-col items-center pt-4 gap-8 bg-[#f5f5f5] dark:bg-[#252525]">
                  <div className="w-3 h-3 rounded-full bg-white border border-gray-300 dark:border-gray-600 shadow-inner"></div>
                  <div className="w-3 h-3 rounded-full bg-white border border-gray-300 dark:border-gray-600 shadow-inner"></div>
                  <div className="w-3 h-3 rounded-full bg-white border border-gray-300 dark:border-gray-600 shadow-inner"></div>
              </div>
              
              <div className="pl-12 p-6 pt-8">
                   <div className="flex items-center gap-2 mb-4 opacity-50 font-mono text-xs uppercase tracking-widest text-gray-500">
                        <FileText size={12} />
                        <span>Field Notes</span>
                   </div>
                   {title && <h3 className="font-mono font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 underline decoration-yellow-400/50 decoration-2 underline-offset-4">{stripMarkdown(title)}</h3>}
                   
                   <div className={`${theme.textColor} font-mono text-sm`}>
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
  }

  /* --- COMPACT LAYOUT (No Header Bar - Icon Inline) --- */
  if (theme.layout === 'compact') {
      return (
          <div className={`${theme.containerClasses} mb-8 flex overflow-hidden shadow-sm`}>
              {/* Colored Side Strip */}
              <div className={`w-1.5 shrink-0 bg-${theme.colorName || 'gray'}-400 dark:bg-${theme.colorName || 'gray'}-600 opacity-60`} />
              
              <div className="p-5 flex gap-5 w-full">
                  {/* Icon Column */}
                  <div className="shrink-0 pt-0.5">
                      {theme.icon && (
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${theme.iconBg}`}>
                              {typeof theme.icon === 'object' ? <theme.icon size={16} /> : theme.icon}
                          </div>
                      )}
                  </div>
                  
                  {/* Content Column */}
                  <div className="flex-1 min-w-0">
                      {title && (
                          <h4 className={`text-sm font-bold uppercase tracking-wider mb-2 ${theme.accentColor} flex items-center gap-2`}>
                              {stripMarkdown(title)}
                          </h4>
                      )}
                      <div className={`${theme.textColor} text-sm leading-relaxed`}>
                         <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                            {content}
                         </ReactMarkdown>
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  /* --- FEATURED "HERO" LAYOUT (Split or Highlight for Case Studies) --- */
  if (theme.layout === 'featured') {
      return (
          <div className={`${theme.containerClasses} mb-12 shadow-lg group/featured overflow-hidden`}>
              {/* Dark/Accent Background Header */}
              <div className={`p-8 bg-gradient-to-br from-${theme.colorName || 'purple'}-50 to-white dark:from-${theme.colorName || 'purple'}-900/20 dark:to-transparent border-b border-${theme.colorName}-100 dark:border-white/5`}>
                  <div className="flex flex-col md:flex-row md:items-center gap-6">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-sm bg-white dark:bg-white/10 ${theme.accentColor}`}>
                         {theme.icon && (typeof theme.icon === 'object' ? <theme.icon size={32} /> : theme.icon)}
                      </div>
                      <div>
                          <span className="inline-block px-2 py-1 rounded text-xs font-bold uppercase tracking-widest bg-white/50 dark:bg-white/10 mb-2 border border-black/5">
                              {sectionType.replace('_', ' ')}
                          </span>
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">
                              {stripMarkdown(title)}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1"><Clock size={14}/> {readTime} min read</span>
                              <span className="flex items-center gap-1"><CheckCircle size={14}/> Interactive</span>
                          </div>
                      </div>
                  </div>
              </div>
              
              {/* Content Body */}
              <div className="p-8 bg-white/50 dark:bg-transparent">
                    {/* Video Placeholder if embedded */}
                    <div onClick={() => setActiveModal('video')} className="mx-0 mb-8 mt-0 p-1 bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 shadow-sm group-hover/featured:shadow-md transition-all">
                        <div className="aspect-video bg-gray-100 dark:bg-black/40 rounded-lg flex flex-col items-center justify-center cursor-pointer group/play relative overflow-hidden">
                            <div className="absolute inset-0 bg-black/10 group-hover/play:bg-black/0 transition-colors" />
                            <div className="w-14 h-14 bg-white/90 dark:bg-white/20 backdrop-blur rounded-full flex items-center justify-center shadow-lg transform group-hover/play:scale-110 transition-transform z-10">
                                <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-indigo-600 dark:border-l-white border-b-[8px] border-b-transparent ml-1"></div>
                            </div>
                            <span className="mt-3 text-xs font-medium text-gray-500 dark:text-gray-400 bg-white/80 dark:bg-black/50 px-2 py-1 rounded backdrop-blur">Watch Breakdown (3:20)</span>
                        </div>
                    </div>

                   <div className={`${theme.textColor} text-[15px] leading-7 columns-1 md:columns-1 gap-10`}> 
                        {/* Removed columns-2 to avoid markdown break issues, kept flexible */}
                        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                            {content}
                        </ReactMarkdown>
                   </div>
              </div>

              {/* Simple Video Modal Overlay */}
              <AnimatePresence>
                {activeModal && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                        onClick={() => setActiveModal(null)}
                    >
                         <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-2xl w-full max-w-4xl aspect-video relative"
                            onClick={(e) => e.stopPropagation()} // Prevent close on modal click
                         >
                            <button 
                                onClick={() => setActiveModal(null)}
                                className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>
                            
                            <div className="w-full h-full flex items-center justify-center bg-black">
                                 {/* CONTENT SWITCHER */}
                                 {activeModal === 'video' && (
                                     <div className="text-center text-white">
                                        <Play size={48} className="mx-auto mb-4 opacity-50" />
                                        <p className="text-lg font-medium">Video Player Placeholder</p>
                                        <p className="text-sm text-gray-400">Integration with YouTube/Vimeo ID needed</p>
                                     </div>
                                 )}

                                 {activeModal === 'demo' && (
                                     <div className="text-center text-white p-8">
                                        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                                        <p className="text-xl font-bold mb-2">Initializing Sandbox Environment...</p>
                                        <p className="text-gray-400 max-w-md mx-auto">This would launch a Docker container or interactive React component specific to: "{stripMarkdown(title)}"</p>
                                     </div>
                                 )}

                                 {activeModal === 'schematic' && (
                                     <div className="w-full h-full bg-[#0f111a] p-8 flex flex-col items-center justify-center relative overflow-hidden">
                                        {/* Fake Blueprint Background */}
                                        <div className="absolute inset-0 opacity-10" 
                                            style={{ backgroundImage: `linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
                                        </div>
                                        
                                        <div className="relative z-10 border border-indigo-500/30 bg-indigo-500/5 p-8 rounded-xl backdrop-blur-md max-w-2xl w-full">
                                            <div className="flex justify-between items-center mb-8 border-b border-indigo-500/20 pb-4">
                                                <div className="flex gap-2">
                                                    <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                                                    <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                                                    <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                                                </div>
                                                <span className="font-mono text-xs text-indigo-400 uppercase tracking-widest">System Architecture • v1.0.4</span>
                                            </div>
                                            
                                            {/* Fake Diagram Nodes */}
                                            <div className="flex justify-between items-center text-xs font-mono text-indigo-300">
                                                <div className="border border-indigo-500/50 p-4 rounded bg-black/20">Client State</div>
                                                <div className="h-px w-8 bg-indigo-500/50"></div>
                                                <div className="border border-indigo-500/50 p-4 rounded bg-black/20">API Gateway</div>
                                                <div className="h-px w-8 bg-indigo-500/50"></div>
                                                <div className="border border-indigo-500/50 p-4 rounded bg-black/20">Database</div>
                                            </div>
                                        </div>
                                     </div>
                                 )}
                            </div>
                         </motion.div>
                    </motion.div>
                )}
              </AnimatePresence>
          </div>
      );
  }

  /* --- TERMINAL / CODE LAYOUT --- */
  if (theme.layout === 'terminal') {
      return (
          <div className="mb-10 group/terminal">
              {title && (
                   <div className="mb-2 px-1 flex items-center gap-2">
                       <Terminal size={14} className="text-gray-400" />
                       <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                           {stripMarkdown(title)}
                       </h3>
                   </div>
               )}
              <div className="text-sm leading-relaxed">
                 {/* "Box in Box" fix: We removed the outer terminal window wrapper. 
                     The internal 'code' component in markdownComponents already provides a beautiful dark window.
                     This allows mixed content (explanation + code) to look clean. */}
                 <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                    {content}
                 </ReactMarkdown>
              </div>
          </div>
      );
  }

  /* --- DIAGRAM / BLUEPRINT LAYOUT --- */
  if (theme.layout === 'diagram') {
    return (
        <div className="mb-14 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0f111a]/50 shadow-sm overflow-hidden group/diagram relative hover:shadow-md transition-shadow">
            {/* Toolbar - Floating Overlay for Maximum Space */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-3 pointer-events-none">
                 <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur border border-zinc-200 dark:border-zinc-700/50 rounded-lg px-3 py-1.5 shadow-sm flex items-center gap-2">
                    <Network size={14} className="text-indigo-500" />
                    <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wide">
                        {title ? stripMarkdown(title) : 'System Architecture'}
                    </span>
                 </div>
            </div>

            {/* Expand Action - Absolute Position Top Right */}
             <button 
                onClick={() => setActiveModal('diagram_fullscreen')}
                className="absolute top-4 right-4 z-20 bg-white/90 dark:bg-zinc-900/90 backdrop-blur border border-zinc-200 dark:border-zinc-700/50 rounded-lg p-2 text-zinc-400 hover:text-indigo-600 hover:border-indigo-200 dark:hover:text-indigo-400 shadow-sm transition-all"
                title="Expand View"
            >
                <Maximize2 size={16} />
            </button>

            {/* Diagram Content Area - Maximized */}
            <div className="relative bg-[#FDFDFE] dark:bg-[#0b0c15] min-h-[400px] flex items-center justify-center overflow-x-auto">
                 {/* CSS Grid Pattern - Subtle Context */}
                 <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none" 
                      style={{ backgroundImage: `linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
                 </div>
                 
                 {/* The Diagram Itself - Centered, no extra containers */}
                 <div className="relative z-10 p-8 w-full flex justify-center min-w-max">
                     <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                        {content}
                     </ReactMarkdown>
                 </div>
            </div>

            {/* FULLSCREEN MODAL */}
            <AnimatePresence>
                {activeModal === 'diagram_fullscreen' && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
                        onClick={() => setActiveModal(null)}
                    >
                         <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white dark:bg-[#0b0c15] rounded-xl overflow-hidden shadow-2xl w-full max-w-[95vw] h-[90vh] relative flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                         >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#12141c]">
                                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                                    <Network size={20} className="text-indigo-500"/>
                                    {stripMarkdown(title)}
                                </h3>
                                <button 
                                    onClick={() => setActiveModal(null)}
                                    className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-700/50 rounded-full transition-colors"
                                >
                                    <X size={20} className="text-zinc-500" />
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="flex-1 overflow-auto p-8 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-opacity-5 flex items-center justify-center">
                                 <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
                                      style={{ backgroundImage: `linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
                                 </div>
                                 <div className="relative z-10 w-full flex justify-center transform scale-110 origin-top">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                                        {content}
                                    </ReactMarkdown>
                                 </div>
                            </div>
                         </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
  }

  /* --- SPLIT LAYOUT (Text Left, Visual Companion Right) --- */
  if (theme.layout === 'split') {
    return (
        <div className="mb-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-start group/split">
            {/* Main Content Column */}
            <div className="md:col-span-7">
                 <div className="flex items-center gap-3 mb-6">
                    <div className={`w-10 h-10 rounded-lg ${theme.iconBg} flex items-center justify-center`}>
                        {theme.icon && (typeof theme.icon === 'object' ? <theme.icon size={20} /> : theme.icon)}
                    </div>
                    <div>
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${theme.accentColor} mb-0.5 block`}>
                             {sectionType?.replace('_', ' ') || 'Concept'}
                        </span>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 leading-tight">
                            {stripMarkdown(title)}
                        </h3>
                    </div>
                 </div>
                 
                 <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                        {content}
                    </ReactMarkdown>
                 </div>
            </div>
            
            {/* Visual Companion Column (Sticky) */}
            <div className="md:col-span-5 md:sticky md:top-24">
                 <div className="bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl overflow-hidden aspect-[4/5] relative group/visual">
                      {/* Decorative Header */}
                      <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-${theme.colorName || 'indigo'}-500 via-purple-500 to-pink-500`} />
                      
                      <div className="p-6 h-full flex flex-col">
                          <div className="flex justify-between items-center mb-4">
                              <span className="uppercase tracking-widest text-[10px] font-bold text-gray-400">Visual Summary</span>
                              <div className="flex gap-1">
                                  <div className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
                                  <div className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
                              </div>
                          </div>
                          
                          {/* Smart Visual Area */}
                          <div className="flex-1 bg-gray-50 dark:bg-black/20 rounded-xl border border-gray-100 dark:border-white/5 flex flex-col justify-center p-6 mb-6 relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                                
                                {/* 1. Check for Stats (Percentage) */}
                                {content.match(/(\d+(?:,\d+)*(?:\.\d+)?%)/) ? (
                                    <div className="relative z-10 flex flex-col items-center justify-center h-full">
                                         <div className="text-6xl font-bold text-indigo-600 dark:text-indigo-400 mb-2 tracking-tighter">
                                             <Counter to={content.match(/(\d+(?:,\d+)*(?:\.\d+)?%)/)[0]} />
                                         </div>
                                         <p className="text-sm text-gray-500 font-medium uppercase tracking-widest text-center">Key Metric</p>
                                    </div>
                                ) : content.match(/\$\d+(?:,\d+)*(?:[kM]|\.\d+)?/i) ? (
                                     /* 2. Check for Currency ($10M, $500, etc) */
                                     <div className="relative z-10 flex flex-col items-center justify-center h-full">
                                         <div className="text-5xl font-bold text-emerald-600 dark:text-emerald-400 mb-2 tracking-tighter">
                                             {content.match(/\$\d+(?:,\d+)*(?:[kM]|\.\d+)?/i)[0]}
                                         </div>
                                         <p className="text-sm text-gray-500 font-medium uppercase tracking-widest text-center">Financial Impact</p>
                                    </div>
                                ) : (
                                    /* Default Icon Fallback */
                                    <div className="flex flex-col items-center justify-center h-full text-center relative z-10">
                                        <div className={`w-20 h-20 rounded-full bg-${theme.colorName || 'indigo'}-100 dark:bg-${theme.colorName || 'indigo'}-900/20 flex items-center justify-center text-${theme.colorName || 'indigo'}-500 mb-6 group-hover/visual:scale-110 transition-transform duration-500`}>
                                            {theme.icon && (typeof theme.icon === 'object' ? <theme.icon size={36} /> : theme.icon)}
                                            <div className={`absolute inset-0 rounded-full border border-${theme.colorName || 'indigo'}-500/30 scale-125 animate-ping opacity-20`} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900 dark:text-gray-100">Interactive Concept</p>
                                            <p className="text-xs text-gray-400 mt-1">Explore the {sectionType} visually</p>
                                        </div>
                                    </div>
                                )}
                          </div>
                          
                          {/* Actions */}
                          <div className="pt-4 border-t border-gray-100 dark:border-white/5 grid grid-cols-2 gap-3">
                               <button onClick={() => setActiveModal('demo')} className={`py-2 rounded-lg bg-${theme.colorName || 'indigo'}-600 hover:bg-${theme.colorName || 'indigo'}-700 text-white text-xs font-bold shadow-lg shadow-${theme.colorName || 'indigo'}-500/20 transition-all active:scale-95`}>
                                   Launch Demo
                               </button>
                               <button onClick={() => setActiveModal('schematic')} className="py-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 text-xs font-bold transition-all">
                                   View Schematics
                               </button>
                          </div>
                      </div>
                 </div>
            </div>
        </div>
    );
  }

  /* --- ANIMATION / PROCESS LAYOUT --- */
  if (theme.layout === 'animation') {
    return (
        <div className="mb-12 border border-gray-100 dark:border-white/5 rounded-2xl overflow-hidden bg-white dark:bg-[#111] shadow-lg group/animation">
            {/* Header / Caption Bar */}
            <div className="px-6 py-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-gray-50/50 dark:bg-white/5">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${theme.iconBg} text-${theme.colorName}-600 dark:text-${theme.colorName}-400`}>
                        <Layers size={18} />
                    </div>
                    <div>
                         <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 block mb-0.5">Visual Process</span>
                         {title && <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">{stripMarkdown(title)}</h3>}
                    </div>
                </div>
                <div className="flex gap-2">
                     <div className="flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-white/10 rounded-md border border-gray-200 dark:border-white/5 text-[10px] font-bold text-gray-400">
                         <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                         AUTOPLAY
                     </div>
                </div>
            </div>

            {/* Animation Stage */}
            <div className="relative aspect-video bg-gray-100 dark:bg-black/50 flex flex-col items-center justify-center overflow-hidden">
                {/* Background Grid */}
                <div className="absolute inset-0 opacity-[0.05]" 
                      style={{ backgroundImage: `radial-gradient(${theme.colorName === 'pink' ? '#ec4899' : '#8b5cf6'} 1px, transparent 1px)`, backgroundSize: '20px 20px' }}>
                </div>
                
                {/* Content Container (Center Stage) */}
                <div className="relative z-10 w-full h-full p-8 flex flex-col items-center justify-center text-center">
                     {/* Dynamic Process Visualization */}
                     <div className="w-full max-w-md bg-white dark:bg-[#1e1e1e] rounded-xl shadow-2xl border border-gray-100 dark:border-white/10 p-2 transform group-hover/animation:scale-[1.02] transition-transform duration-500">
                         <div className="aspect-[4/3] bg-gray-50 dark:bg-black/20 rounded-lg flex items-center justify-center overflow-hidden relative">
                             {/* Check if content actually has an image/gif (fallback to render old way). If text only, use new visualizer */}
                             {content && (content.includes('![')) ? (
                                <div className="absolute inset-0 opacity-100 mix-blend-normal">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                                        {content}
                                    </ReactMarkdown>
                                </div>
                             ) : (
                                <div className="absolute inset-0 w-full h-full">
                                    <ProcessVisualization type={sectionType === 'sync' ? 'sync' : 'server-flow'} />
                                </div>
                             )}
                             
                             {/* Play Overlay (Only show if image present) */}
                             {content && content.includes('![') && (
                                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                     <div className="w-16 h-16 rounded-full bg-white/90 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center shadow-lg transform translate-y-4 opacity-0 group-hover/animation:translate-y-0 group-hover/animation:opacity-100 transition-all duration-300">
                                         <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-gray-900 dark:border-l-white border-b-[8px] border-b-transparent ml-1"></div>
                                     </div>
                                 </div>
                             )}
                         </div>
                         {/* Timeline Bar */}
                         <div className="px-2 py-2">
                             <div className="h-1 w-full bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                                 <div className="h-full bg-indigo-500 w-1/3 rounded-full"></div>
                             </div>
                             <div className="flex justify-between mt-1.5 text-[9px] font-mono text-gray-400">
                                 <span>00:00</span>
                                 <span>00:15</span>
                             </div>
                         </div>
                     </div>
                </div>
            </div>
            
            {/* Context/Caption Footer */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-white/[0.02] border-t border-gray-100 dark:border-white/5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                 <strong className="text-gray-900 dark:text-gray-200">Figure 1.1:</strong> This animation demonstrates the core workflow defined in the module.
            </div>
        </div>
    );
  }

  /* --- STANDARD LAYOUT (Fallback) --- */
  return (
    <div className={`${theme.containerClasses} mb-10`}>
      
      {/* Dynamic Background Mesh for "Multimedia" feel */}
      <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-soft-light bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-from),transparent_70%)] from-white/10 to-transparent" />

      {/* Standard Header Section - Structured & Explicit */}
      {title && theme.layout !== 'minimal' && (
        <div 
          className={`px-6 py-4 flex justify-between items-center bg-white/60 dark:bg-white/5 backdrop-blur-md ${theme.headerBorder || ''} relative z-10 ${isInteractive ? 'cursor-pointer hover:bg-white/80 dark:hover:bg-white/10 transition-colors' : ''}`}
          onClick={() => isInteractive && setIsRevealed(!isRevealed)}
        >
          <div className="flex items-center gap-4 w-full">
             {/* Technical Icon Box */}
             {theme.icon && (
                 <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.iconBg} shadow-sm ring-1 ring-black/5`}>
                     {typeof theme.icon === 'function' || typeof theme.icon === 'object' ? (
                        <theme.icon size={20} className="stroke-[2]" />
                     ) : (
                        <span className="text-xs font-bold">{theme.icon}</span>
                     )}
                 </div>
             )}
             
             <div className="flex-1 min-w-0">
                 <div className="flex items-center gap-2 mb-0.5">
                    {sectionType && sectionType !== 'default' && (
                        <span className={`inline-block text-[10px] font-bold uppercase tracking-widest ${theme.accentColor}`}>
                            {sectionType.replace('_', ' ')}
                        </span>
                    )}
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-medium flex items-center gap-1">
                        <Clock size={10} /> {readTime} min read
                    </span>
                 </div>
                 <h3 className={`text-[17px] font-bold ${theme.textColor} m-0 truncate tracking-tight`}>
                    {stripMarkdown(title)}
                 </h3>
             </div>

             {/* Action Buttons */}
             <div className="flex items-center gap-2">
                 <button className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors opacity-0 group-hover/card:opacity-100">
                    <Share2 size={16} />
                 </button>
                 {isInteractive && (
                    <div className={`p-2 text-gray-400 group-hover/card:text-gray-600 dark:group-hover/card:text-gray-200 transition-colors`}>
                        {isRevealed ? <EyeOff size={18}/> : <Eye size={18}/>}
                    </div>
                 )}
             </div>
          </div>
        </div>
      )}

      {/* Content Body */}
      <div className={`px-8 py-6 relative transition-all duration-500 bg-white/40 dark:bg-transparent ${!isRevealed ? 'h-40 overflow-hidden' : ''} ${!title ? 'pt-8' : ''}`}>
        
        {/* Cinematic Reveal Overlay */}
        {!isRevealed && isInteractive && (
            <div 
                className="absolute inset-0 bg-gradient-to-b from-white/0 via-white/80 to-white dark:via-[#111]/80 dark:to-[#111] backdrop-blur-[1px] flex flex-col items-center justify-end z-20 cursor-pointer p-8 transition-all hover:backdrop-blur-[0px]"
                onClick={() => setIsRevealed(true)}
            >   
                <div className="animate-bounce">
                    <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-semibold text-sm shadow-lg shadow-indigo-500/30 flex items-center gap-2 transition-all transform hover:scale-105">
                        <Eye size={16} />
                        Reveal Content
                    </button>
                </div>
                <p className="text-xs text-gray-400 mt-3 font-medium uppercase tracking-wider">Tap to unlock answer</p>
            </div>
        )}

        {/* Text Content */}
        <div className={`${theme.textColor} transition-all duration-500 ${isRevealed ? 'opacity-100' : 'opacity-60 blur-[0.5px]'}`}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={markdownComponents}
            >
                {content}
            </ReactMarkdown>
        </div>

        {/* Footer Actions (Only for interactive or major cards) */}
        {isRevealed && title && (
            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/5 flex items-center justify-between opacity-50 hover:opacity-100 transition-opacity">
                <span className="text-xs font-medium text-gray-400">Content ID: {sectionType}-{stripMarkdown(title)?.substring(0,5)}</span>
                <button className="text-xs font-semibold text-indigo-500 hover:text-indigo-600 flex items-center gap-1.5 transition-colors">
                    <CheckCircle size={14} /> Mark as Reviewed
                </button>
            </div>
        )}
      </div>

      {/* Multimedia Placeholder for specific types - Only for standard layout, others include it in body */}
      {['example'].includes(sectionType) && theme.layout === 'standard' && (
        <div className="mx-6 mb-6 mt-0 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-dashed border-gray-200 dark:border-white/10 flex items-center justify-center gap-3 group/media cursor-pointer hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <div className="w-10 h-10 rounded-full bg-white dark:bg-white/10 text-indigo-500 flex items-center justify-center shadow-sm group-hover/media:scale-110 transition-transform">
                <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-current border-b-[6px] border-b-transparent ml-1"></div>
            </div>
            <div className="text-left">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Watch the video breakdown</p>
                <p className="text-xs text-gray-500">2:45 • Detailed walkthrough of this concept</p>
            </div>
        </div>
      )}
    </div>
  );
};

export default ContentCard;
