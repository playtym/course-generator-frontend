// MarkdownCoursePlayer.jsx
// A standalone component that transforms any Markdown file URL into an immersive, interactive Course Player.
// 
// Usage:
// <MarkdownCoursePlayer src="/path/to/content.md" onClose={() => console.log('closed')} />
// or
// <MarkdownCoursePlayer content="# My Course..." onClose={() => console.log('closed')} />

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Share2, Heart, X, List, Menu, Play, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

// --- 1. THE MAIN COMPONENT ---

export default function MarkdownCoursePlayer({ src, content, onClose }) {
    const [markdown, setMarkdown] = useState(content || '');
    const [loading, setLoading] = useState(!!src);
    const [error, setError] = useState(null);

    // Fetch content if src is provided
    useEffect(() => {
        if (src) {
            setLoading(true);
            fetch(src)
                .then(res => {
                    if (!res.ok) throw new Error('Failed to load course content');
                    return res.text();
                })
                .then(text => {
                    setMarkdown(text);
                    setLoading(false);
                })
                .catch(err => {
                    setError(err.message);
                    setLoading(false);
                });
        }
    }, [src]);

    if (loading) {
        return (
            <div className="fixed inset-0 bg-gray-900 flex items-center justify-center text-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="animate-pulse">Loading Course Experience...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="fixed inset-0 bg-gray-900 flex items-center justify-center text-white">
                <div className="text-center max-w-md p-8 bg-red-900/20 border border-red-500/50 rounded-2xl backdrop-blur-sm">
                    <h3 className="text-xl font-bold mb-2">Error Loading Course</h3>
                    <p className="opacity-70 mb-6">{error}</p>
                    <button onClick={onClose} className="px-6 py-2 bg-white text-black rounded-full font-medium">
                        Close
                    </button>
                </div>
            </div>
        );
    }

    if (!markdown) return null;

    return <ImmersiveFeed content={markdown} onClose={onClose} />;
}

// --- 2. THE UI ENGINE (The View) ---

function ImmersiveFeed({ content, onClose }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0); // -1 for prev, 1 for next
    const [showTOC, setShowTOC] = useState(false);

    // Use the parsed slides
    const slides = useMemo(() => parseMarkdownIntoSlides(content), [content]);

    // Navigation Logic
    const paginate = (newDirection) => {
        const newIndex = currentIndex + newDirection;
        if (newIndex >= 0 && newIndex < slides.length) {
            setDirection(newDirection);
            setCurrentIndex(newIndex);
        }
    };

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') paginate(1);
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') paginate(-1);
            if (e.key === 'Escape' && onClose) onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, slides.length]);

    const currentSlide = slides[currentIndex];
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
    const isSpecialBranch = ['quiz', 'reflection', 'simulation'].includes(currentSlide?.sectionType);

    // Animation Variants
    const variants = {
        enter: (direction) => ({
            y: isDesktop ? 20 : (direction > 0 ? 1000 : -1000),
            x: 0,
            opacity: 0,
            scale: isDesktop ? 0.98 : 0.9
        }),
        center: {
            zIndex: 1,
            x: 0,
            y: 0,
            opacity: 1,
            scale: 1,
        },
        exit: (direction) => ({
            zIndex: 0,
            y: isDesktop ? -20 : (direction < 0 ? 1000 : -1000),
            opacity: 0,
            scale: isDesktop ? 0.98 : 0.9
        })
    };

    return (
        <div className="fixed inset-0 z-[100] bg-gray-900/95 backdrop-blur-sm flex items-center justify-center md:p-8 font-sans antialiased text-slate-800">
            
            {/* --- CORE LAYOUT CARD --- */}
            <div className={`relative w-full max-w-7xl h-full md:h-[85vh] bg-white md:rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border-0 md:border ${isSpecialBranch ? 'border-indigo-500/50' : 'border-gray-800'}`}>
                
                {/* --- LEFT PANEL: META & CONTEXT (35%) --- */}
                <div className={`w-full md:w-[35%] flex-shrink-0 flex flex-col p-6 md:p-10 relative overflow-hidden transition-colors duration-500 ${isSpecialBranch ? 'bg-indigo-950 text-white' : 'bg-slate-900 text-white'}`}>
                    
                    {/* Background Ambience */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

                    {/* Header Controls */}
                    <div className="relative z-10 flex justify-between items-start mb-8 md:mb-12">
                        <div className="flex items-center gap-3">
                            {onClose && (
                                <button onClick={onClose} className="p-2 -ml-2 hover:bg-white/10 rounded-lg transition-colors text-white/50 hover:text-white" title="Close Player">
                                    <X size={20} />
                                </button>
                            )}
                            <div className="h-4 w-[1px] bg-white/20 hidden md:block" />
                            <span className="text-xs font-bold tracking-widest uppercase text-white/50 hidden md:block">
                                {isSpecialBranch ? 'Interactive Activity' : 'Core Lesson'}
                            </span>
                        </div>
                        
                        {/* Mobile Menu Toggle */}
                        <div className="flex md:hidden gap-4">
                             <button onClick={() => setShowTOC(!showTOC)} className="p-2 text-white/70">
                                <List size={24} />
                            </button>
                        </div>
                    </div>

                    {/* Title & Metadata */}
                    <div className="relative z-10 flex-1 flex flex-col justify-center">
                         <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-mono text-blue-200 w-fit backdrop-blur-sm border border-white/5 shadow-lg">
                            <span className="text-sm">{currentSlide.theme.icon || '📄'}</span>
                            <span>Slide {currentIndex + 1} of {slides.length}</span>
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.h1 
                                key={currentSlide.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="text-3xl md:text-5xl font-bold leading-tight tracking-tight mb-4 md:mb-6"
                            >
                                {currentSlide.title || "Untitled Section"}
                            </motion.h1>
                        </AnimatePresence>

                        {/* Session Map / Outline (Replaces generic text) */}
                        <div className="hidden md:block mt-8 flex-1 overflow-y-auto pr-2 min-h-0 space-y-3 mask-image-b">
                             <div className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4 sticky top-0 bg-transparent backdrop-blur-sm py-2 z-10">
                                This Session
                            </div>
                            {slides.map((s, idx) => (
                                <div 
                                    key={s.id}
                                    className={`flex items-start gap-3 transition-colors duration-300 ${
                                        idx === currentIndex ? 'opacity-100' : idx < currentIndex ? 'opacity-40' : 'opacity-30'
                                    }`}
                                >
                                    <div className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                        idx === currentIndex ? 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]' : 'bg-white'
                                    }`} />
                                    <div className="flex-1">
                                        <div className={`text-sm font-medium leading-snug cursor-pointer hover:text-white transition-colors ${idx === currentIndex ? 'text-white' : 'text-white'}`}
                                             onClick={() => {
                                                if(idx !== currentIndex) {
                                                    setDirection(idx > currentIndex ? 1 : -1);
                                                    setCurrentIndex(idx);
                                                }
                                             }}>
                                            {s.title || "Untitled"}
                                        </div>
                                    </div>
                                    {idx < currentIndex && (
                                        <div className="text-blue-400 text-xs">✓</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Desktop Footer Controls */}
                    <div className="mt-auto relative z-10 pt-8 border-t border-white/10 hidden md:flex items-center justify-between">
                         <div className="flex gap-4">
                            <button 
                                onClick={() => paginate(-1)} 
                                disabled={currentIndex === 0}
                                className="p-4 rounded-full border border-white/20 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all group"
                            >
                                <ChevronLeft className="group-hover:-translate-x-1 transition-transform" />
                            </button>
                            <button 
                                onClick={() => paginate(1)} 
                                className="p-4 rounded-full bg-white text-black hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-2 font-bold px-8"
                            >
                                <span>{currentIndex === slides.length - 1 ? 'Finish' : 'Next'}</span>
                                <ChevronRight size={18} />
                            </button>
                         </div>
                         
                         <button onClick={() => setShowTOC(!showTOC)} className="p-4 text-white/40 hover:text-white transition-colors" title="Table of Contents">
                            <List size={24} />
                         </button>
                    </div>
                </div>

                {/* --- RIGHT PANEL: CONTENT SURFACE (65%) --- */}
                <div className={`w-full md:w-[65%] relative bg-gray-50 flex flex-col flex-1 overflow-hidden`}>
                    
                    {/* Segmented Progress Bar */}
                    <div className="flex gap-1 p-4 md:p-6 pb-0 flex-shrink-0">
                        {slides.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                                    idx <= currentIndex ? (isSpecialBranch ? 'bg-indigo-500' : 'bg-blue-600') : 'bg-gray-200'
                                }`} 
                            />
                        ))}
                    </div>

                    {/* Scrollable Content Area */}
                    <div className="flex-1 overflow-y-auto p-6 md:p-12 lg:p-16 scroll-smooth">
                         <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={currentIndex}
                                variants={variants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                className="min-h-full"
                            >
                                <SlideContentRenderer slide={currentSlide} isDesktop={isDesktop} />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                   
                   {/* Mobile Bottom Navigation Bar */}
                    <div className="md:hidden p-4 border-t border-gray-200 bg-white flex justify-between items-center">
                        <button 
                            onClick={() => paginate(-1)} 
                            disabled={currentIndex === 0}
                            className="p-3 rounded-full text-gray-500 disabled:opacity-30 hover:bg-gray-100"
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                            {currentIndex + 1} / {slides.length}
                        </span>
                        <button 
                             onClick={() => paginate(1)} 
                             className="p-3 px-6 rounded-full bg-blue-600 text-white font-bold text-sm shadow-lg active:scale-95"
                        >
                            {currentIndex === slides.length - 1 ? 'Finish' : 'Next'}
                        </button>
                    </div>
                </div>
            </div>

             {/* --- TOC POPOVER --- */}
            <AnimatePresence>
                {showTOC && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowTOC(false)}
                            className="fixed inset-0 bg-black/50 z-[110] backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -50 }}
                            className="fixed left-0 md:left-8 top-1/2 -translate-y-1/2 bg-white rounded-r-2xl md:rounded-xl shadow-2xl p-4 w-72 z-[120] border border-gray-100 max-h-[80vh] flex flex-col"
                        >
                             <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100">
                                 <span className="text-xs font-bold text-gray-400 uppercase">Jump to section</span>
                                 <button onClick={() => setShowTOC(false)}><X size={14} className="text-gray-400" /></button>
                             </div>
                            <div className="overflow-y-auto space-y-1 pr-2">
                                 {slides.map((s, idx) => (
                                    <button 
                                        key={s.id}
                                        onClick={() => {
                                            if (Math.abs(idx - currentIndex) > 0) {
                                                setDirection(idx > currentIndex ? 1 : -1);
                                                setCurrentIndex(idx);
                                            }
                                            setShowTOC(false);
                                        }}
                                        className={`w-full text-left p-3 rounded-lg text-sm font-medium transition-all flex items-center gap-3 ${
                                            idx === currentIndex 
                                            ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                                            : 'hover:bg-gray-50 text-gray-600'
                                        }`}
                                    >
                                        <span className={`text-lg ${idx === currentIndex ? 'opacity-100' : 'opacity-50'}`}>{s.theme.icon}</span>
                                        <span className="truncate">{s.title || 'Untitled'}</span>
                                        {idx === currentIndex && <CheckCircle size={14} className="ml-auto flex-shrink-0" />}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

        </div>
    );
}

// --- 3. SUB-COMPONENTS & HELPERS ---

function SlideContentRenderer({ slide }) {
    if (slide.type === 'completion') {
        return (
            <div className="h-full w-full flex flex-col justify-center items-center text-center py-20">
                <div className="text-8xl mb-8 animate-bounce">🎉</div>
                <h2 className="text-4xl font-bold mb-4 text-slate-800">{slide.title}</h2>
                <p className="text-xl text-slate-500 max-w-lg">{slide.content}</p>
            </div>
        );
    }

    const isSpecial = ['quiz', 'reflection', 'simulation'].includes(slide.sectionType);
    
    // Custom Markdown Components for Rich Rendering
    const components = {
        h1: ({node, ...props}) => <h1 className="text-3xl font-bold text-slate-900 mt-0 mb-6" {...props} />,
        h2: ({node, ...props}) => <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4 border-l-4 border-blue-500 pl-4" {...props} />,
        p: ({node, ...props}) => <p className="text-lg text-slate-600 leading-relaxed mb-6" {...props} />,
        ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-6 space-y-2 text-slate-600 text-lg" {...props} />,
        ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-6 space-y-2 text-slate-600 text-lg" {...props} />,
        blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-indigo-300 bg-indigo-50/50 p-6 my-8 rounded-r-xl italic text-slate-700 font-serif" {...props} />,
        code: ({node, inline, className, children, ...props}) => {
             const match = /language-(\w+)/.exec(className || '');
             return !inline ? (
                <div className="bg-slate-900 rounded-xl p-6 my-6 text-sm text-blue-100 overflow-x-auto shadow-lg border border-slate-700">
                    <code className={className} {...props}>{children}</code>
                </div>
             ) : (
                <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono text-sm border border-slate-200" {...props}>{children}</code>
             )
        }
    };

    return (
        <div className="max-w-prose mx-auto">
            {isSpecial ? (
                <div className="bg-white border border-indigo-100 rounded-2xl p-8 mb-8 shadow-sm">
                    <div className="flex items-center gap-3 mb-6 text-indigo-800 font-bold border-b border-indigo-50 pb-4">
                        <span className="bg-indigo-100 p-2 rounded-lg text-xl">💡</span>
                        <span>Activity Required</span>
                    </div>
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
                        {slide.content}
                    </ReactMarkdown>
                    <div className="mt-8 pt-6 border-t border-dashed border-indigo-100 flex justify-center">
                        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg hover:shadow-indigo-500/30 active:scale-95 flex items-center gap-2">
                           <Play size={18} fill="currentColor" />
                           Start Interactive Session
                        </button>
                    </div>
                </div>
            ) : (
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
                    {slide.content}
                </ReactMarkdown>
            )}
        </div>
    );
}

// --- 4. DATA PARSING ENGINE (Inlined for Portability) ---

function parseMarkdownIntoSlides(markdown) {
    if (!markdown) return [];

    const lines = markdown.split('\n');
    const sections = [];
    let currentSection = null;
    let currentCard = null;
    let buffer = [];

    const getTheme = (type) => {
        switch(type) {
            case 'practical': return { icon: '🛠️', color: 'amber' };
            case 'warning': return { icon: '⚠️', color: 'red' };
            case 'important': return { icon: '⭐', color: 'green' };
            case 'quiz': return { icon: '❓', color: 'indigo' };
            case 'reflection': return { icon: '🤔', color: 'teal' };
            case 'quote': return { icon: '💬', color: 'slate' };
            case 'completion': return { icon: '🎉', color: 'blue' };
            default: return { icon: '📄', color: 'slate' };
        }
    };

    const detectType = (title) => {
        const t = title.toLowerCase();
        if (t.match(/quiz|test|check/)) return 'quiz';
        if (t.match(/reflection|think|pause/)) return 'reflection';
        if (t.match(/practical|steps|how to/)) return 'practical';
        if (t.match(/warning|mistake|avoid/)) return 'warning';
        if (t.match(/important|key|summary/)) return 'important';
        return 'default';
    };

    const flushCard = () => {
        if (currentCard) {
            currentCard.content = buffer.join('\n').trim();
            if (currentSection) currentSection.cards.push(currentCard);
            currentCard = null;
            buffer = [];
        }
    };
    
    const flushSection = () => {
        flushCard();
        // Create title slide for section if it has intro
        if (currentSection) {
            sections.push(currentSection);
            currentSection = null;
        }
    }

    // Simplified Parser Logic
    lines.forEach(line => {
        if (line.startsWith('## ')) {
            flushSection();
            const title = line.replace('## ', '').trim();
            currentSection = {
                title,
                type: detectType(title),
                cards: []
            };
            // Implicit cover card for section
             currentSection.cards.push({
                title: title,
                content: '', // Will fill with intro text
                isIntro: true
            });
            currentCard = currentSection.cards[0];
        } else if (line.startsWith('### ')) {
            flushCard();
            const title = line.replace('### ', '').trim();
            currentCard = {
                title, 
                content: ''
            };
            // Note: In a real parser we'd link this to currentSection
            if (!currentSection) {
                 currentSection = { title: 'Introduction', type: 'default', cards: [] };
            }
        } else {
            buffer.push(line);
        }
    });
    flushSection();

    // Flatten to Slides
    const slides = [];
    sections.forEach((sec, sIdx) => {
        sec.cards.forEach((card, cIdx) => {
            // If it's an intro card with no content, skip unless it's the only one
            if (card.isIntro && !card.content && sec.cards.length > 1) return;
            
            slides.push({
                id: `s-${sIdx}-${cIdx}`,
                title: card.title,
                content: card.content || (card.isIntro ? sec.intro : ''),
                sectionType: sec.type,
                theme: getTheme(sec.type)
            });
        });
    });

    if (slides.length > 0) {
        slides.push({
            id: 'complete',
            type: 'completion',
            title: 'Section Complete',
            content: 'You have finished this module.',
            theme: getTheme('completion'),
            sectionType: 'completion'
        });
    }

    return slides;
}
