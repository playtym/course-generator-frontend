import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Share2, MessageCircle, Heart, X, List, Menu } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { getMarkdownComponents } from '../utils/markdownComponents'; // Import the shared components
import { getSectionTheme } from './ContentCard';
import { parseMarkdownIntoSections } from '../utils/markdownParser';
import ContentCard from './ContentCard';
import QuizComponent from './QuizComponent';

export default function MicroLearningFeed({ 
    content, 
    onComplete, 
    onClose,
    courseOutline,
    currentBlockData,
    blockNumber,
    onNavigate, 
    courseId
}) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0);
    const [showModuleMenu, setShowModuleMenu] = useState(false);

    // Flatten content into slides
    const slides = useMemo(() => {
        const sections = parseMarkdownIntoSections(content);
        const flatSlides = [];

        sections.forEach((section, sIdx) => {
            // 1. Section Cover Slide (Title + Intro)
            const hasIntro = section.intro && section.intro.trim().length > 0;
            const hasCards = section.cards && section.cards.length > 0;

            // Only show a specific section slide if there is intro content 
            // OR if there are no cards (to avoid blank "folder" slides)
            if (hasIntro || !hasCards) {
                flatSlides.push({
                    id: `sec-${sIdx}`,
                    type: 'section_intro',
                    title: section.title,
                    content: section.intro,
                    sectionType: section.type,
                    theme: getSectionTheme(section.type)
                });
            }

            // 2. Card Slides
            section.cards.forEach((card, cIdx) => {
                flatSlides.push({
                    id: `card-${sIdx}-${cIdx}`,
                    type: 'content_card',
                    title: card.title,
                    content: card.content,
                    sectionType: card.type || section.type || 'default', // Fallback to section type
                    theme: getSectionTheme(card.type || section.type || 'default')
                });
            });
        });

        // Add Quiz Slide if quiz data exists
        if (currentBlockData?.quiz?.questions?.length > 0) {
            flatSlides.push({
                id: 'module-quiz',
                type: 'quiz_embed',
                title: 'Knowledge Check',
                sectionType: 'quiz',
                theme: getSectionTheme('quiz')
            });
        }

        // Add a "Complete" slide if we have content
        if (flatSlides.length > 0) {
            flatSlides.push({
                id: 'completion-slide',
                type: 'completion',
                title: 'Section Complete!',
                content: 'Swipe up to continue to the next part of the course.',
                theme: getSectionTheme('default')
            });
        }

        return flatSlides;
    }, [content, currentBlockData]);

    // Handle navigation
    const paginate = (newDirection) => {
        const newIndex = currentIndex + newDirection;
        if (newIndex >= 0 && newIndex < slides.length) {
            setDirection(newDirection);
            setCurrentIndex(newIndex);
        } else if (newIndex >= slides.length && onComplete) {
            // If swiping past the end, trigger completion/next block
            onComplete();
        }
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowUp') paginate(-1);
            if (e.key === 'ArrowDown') paginate(1);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, slides.length]);

    // Animation variants - Refined for "Split Card" desktop
    // Mobile keeps the full swipe, Desktop just fades/slides content content
    const isDesktop = window.innerWidth >= 768; 
    
    // Only animate the right content panel on desktop to avoid motion sickness
    // Mobile is full screen swipe
    const variants = {
        enter: (direction) => ({
            y: isDesktop ? 20 : (direction > 0 ? 1000 : -1000),
            x: isDesktop ? 0 : 0, 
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
    
    // ...existing code...

    if (slides.length === 0) return null;

    const currentSlide = slides[currentIndex];
    
    // Mobile View (unchanged - full screen swipe)
    if (!isDesktop) {
        return (
             <div className="fixed inset-0 z-50 bg-black flex flex-col">
                {/* Mobile Header */}
                <div className="absolute top-4 left-0 right-0 z-20 flex justify-between px-6 text-white/50 text-sm font-medium">
                     <span>Micro-Lesson</span>
                      <button 
                        onClick={onClose}
                        className="bg-black/40 text-white rounded-full p-1"
                    >
                        <X size={16} />
                    </button>
                </div>
                 {/* Progress Bar */}
                 <div className="absolute top-0 left-0 h-1 bg-blue-500 z-30 transition-all duration-300" style={{ width: `${((currentIndex + 1) / slides.length) * 100}%` }} />

                <div className="relative w-full h-full">
                     <AnimatePresence initial={false} custom={direction}>
                        <motion.div
                            key={currentIndex}
                            custom={direction}
                            variants={{
                                enter: (d) => ({ y: d > 0 ? 1000 : -1000, opacity: 0 }),
                                center: { y: 0, opacity: 1 },
                                exit: (d) => ({ y: d < 0 ? 1000 : -1000, opacity: 0 })
                            }}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            drag="y"
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={1}
                            onDragEnd={(e, { offset, velocity }) => {
                                const swipe = swipePower(0, velocity.y);
                                if (swipe < -swipeConfidenceThreshold) paginate(1);
                                else if (swipe > swipeConfidenceThreshold) paginate(-1);
                            }}
                            className="absolute w-full h-full flex flex-col"
                        >
                             <SlideRenderer slide={currentSlide} isMobile={true} />
                        </motion.div>
                    </AnimatePresence>
                </div>
                 {/* Mobile Nav Hints & Social */}
                 <div className="absolute right-4 bottom-20 flex flex-col gap-6 z-20 pointer-events-none">
                    <div className="flex flex-col items-center gap-1 text-white pointer-events-auto">
                        <div className="p-3 bg-black/20 rounded-full backdrop-blur-sm hover:bg-red-500/20 cursor-pointer transition-colors group">
                             <Heart className="w-8 h-8 group-hover:text-red-500 transition-colors" />
                        </div>
                   </div>
                 </div>
             </div>
        );
    }

    // DESKTOP: "Pro Dashboard" Layout
    const isSpecialBranch = ['quiz', 'reflection', 'simulation'].includes(currentSlide.sectionType);
    
    return (
        <div className="fixed inset-0 z-50 bg-gray-900/95 backdrop-blur-sm flex items-center justify-center p-8">
            
            {/* The Main Stage Card */}
            <div className={`relative w-full max-w-7xl h-[85vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-row border ${isSpecialBranch ? 'border-indigo-500/50' : 'border-gray-800'}`}>
                
                {/* LEFT COL: Meta/Context (35%) */}
                <div className={`w-[35%] flex flex-col p-10 relative overflow-hidden ${isSpecialBranch ? 'bg-indigo-950 text-white' : 'bg-slate-900 text-white'}`}>
                    
                    {/* Background Elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

                    {/* Top Meta */}
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-8">
                             <button onClick={() => setShowModuleMenu(!showModuleMenu)} className="p-2 -ml-2 hover:bg-white/10 rounded-lg transition-colors text-white hover:text-white">
                                <Menu size={24} />
                                <span className="sr-only">Menu</span>
                            </button>
                            <div className="h-4 w-[1px] bg-white/20" />
                             <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/50 hover:text-white">
                                <X size={20} />
                                <span className="sr-only">Exit</span>
                            </button>
                            <div className="h-4 w-[1px] bg-white/20" />
                            <span className="text-xs font-bold tracking-widest uppercase text-white/50">
                                {isSpecialBranch ? 'Interactive Activity' : 'Core Lesson'}
                            </span>
                        </div>

                         <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-mono text-blue-200 w-fit">
                            {currentSlide.theme.icon && (typeof currentSlide.theme.icon === 'function' || typeof currentSlide.theme.icon === 'object') ? (
                                <currentSlide.theme.icon size={14} />
                            ) : (
                                <span>{currentSlide.theme.icon || '📄'}</span>
                            )}
                            <span>Slide {currentIndex + 1}/{slides.length}</span>
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.h1 
                                key={currentSlide.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="text-4xl lg:text-5xl font-bold leading-tight tracking-tight mb-6"
                            >
                                {currentSlide.title || "Untitled Section"}
                            </motion.h1>
                        </AnimatePresence>
                    </div>

                    {/* Session Map / Outline (Replaces generic text) */}
                    <div className="mt-8 flex-1 overflow-y-auto pr-2 min-h-0 space-y-3 mask-image-b relative z-10">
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
                                        <div className={`text-sm font-medium leading-snug ${idx === currentIndex ? 'text-white' : 'text-white'}`}>
                                            {s.title || "Untitled"}
                                        </div>
                                    </div>
                                    {idx < currentIndex && (
                                        <div className="text-blue-400 text-xs">✓</div>
                                    )}
                                </div>
                            ))}
                        </div>

                    {/* Bottom Nav Controls */}
                    <div className="mt-auto relative z-10 pt-8 border-t border-white/10 flex items-center justify-between">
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
                    </div>
                </div>

                {/* RIGHT COL: Content (65%) */}
                <div className={`w-[65%] relative bg-gray-50 flex flex-col`}>
                    
                    {/* Segmented Progress Bar */}
                    <div className="flex gap-1 p-6 pb-0">
                        {slides.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                                    idx <= currentIndex ? (isSpecialBranch ? 'bg-indigo-500' : 'bg-blue-600') : 'bg-gray-200'
                                }`} 
                            />
                        ))}
                    </div>

                    {/* Desktop Content Title */}
                    <div className="px-12 lg:px-16 pt-8 pb-0">
                         <h2 className="text-3xl font-bold text-slate-900 leading-tight">
                            {currentSlide.title || "Untitled Section"}
                        </h2>
                    </div>

                    {/* Scrollable Content Container */}
                    <div className="flex-1 overflow-y-auto p-12 lg:p-16 pt-8">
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
                                <SlideRenderer 
                                    slide={currentSlide} 
                                    isDesktop={true} 
                                    quizData={currentSlide.type === 'quiz_embed' ? currentBlockData?.quiz : null}
                                    courseId={courseId}
                                    blockNumber={blockNumber}
                                    onQuizComplete={onComplete}
                                />
                            </motion.div>
                        </AnimatePresence>
                    </div>

                     {/* Footer Branding/Context */}
                     <div className="p-6 text-center text-xs font-medium text-gray-300 uppercase tracking-widest">
                        Course Generator • {new Date().getFullYear()}
                     </div>
                </div>
            </div>

            {/* Module Switcher Menu (Left Sidebar) */}
            <AnimatePresence>
                {showModuleMenu && (
                    <motion.div 
                        initial={{ x: -320, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -320, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="fixed left-0 top-0 bottom-0 w-80 bg-slate-900 border-r border-slate-800 p-6 z-[100] shadow-2xl flex flex-col"
                    >
                        <div className="flex justify-between items-center mb-8">
                             <h3 className="text-white font-bold text-xl tracking-tight">Course Modules</h3>
                             <button onClick={() => setShowModuleMenu(false)} className="p-2 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-colors">
                                <X size={20} />
                             </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                             {courseOutline && courseOutline.learning_blocks ? (
                                courseOutline.learning_blocks.map((block, idx) => (
                                    <div key={idx} className="space-y-2">
                                        <button 
                                            onClick={() => {
                                                if (onNavigate) {
                                                    onNavigate(idx + 1, 0);
                                                    setShowModuleMenu(false);
                                                }
                                            }}
                                            className={`w-full text-left p-4 rounded-xl transition-all border ${
                                                (idx + 1) === blockNumber 
                                                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/50' 
                                                : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            <span className="text-xs font-bold uppercase tracking-widest opacity-60 mb-1 block">Module {idx + 1}</span>
                                            <span className="font-bold leading-tight block">{block.title}</span>
                                        </button>
                                    </div>
                                ))
                             ) : (
                                 <div className="text-white/40 italic">No course outline available.</div>
                             )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}

// Sub-component to render the specific slide content
function SlideRenderer({ slide, isDesktop, isMobile, quizData, onQuizComplete, courseId, blockNumber }) {
    if (slide.type === 'quiz_embed') {
        return (
            <div className="h-full w-full flex flex-col">
                <QuizComponent 
                    courseId={courseId}
                    blockNumber={blockNumber}
                    questions={quizData?.questions || []} 
                    onQuizComplete={onQuizComplete}
                    // Hide header since we have our own chrome
                    hideHeader={true}
                />
            </div>
        );
    }

    if (slide.type === 'completion') {
        return (
            <div className="h-full w-full bg-blue-600 text-white p-8 md:p-24 flex flex-col justify-center items-center text-center">
                <motion.div 
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }} 
                    className="text-8xl md:text-9xl font-black mb-8"
                >
                    🎉
                </motion.div>
                <h2 className="text-3xl md:text-5xl font-bold mb-4">{slide.title}</h2>
                <p className="text-xl md:text-2xl opacity-90 max-w-2xl">{slide.content}</p>
            </div>
        );
    }

    const isSpecialBranch = ['quiz', 'reflection', 'simulation'].includes(slide.sectionType);

    // Determine background style based on theme
    let bgClass = 'bg-white';
    // We can use the theme colors more aggressively here for the "TikTok" vibe
    if (slide.sectionType === 'practical') bgClass = 'bg-amber-50 md:bg-amber-100/30';
    if (slide.sectionType === 'warning') bgClass = 'bg-red-50 md:bg-red-100/30';
    if (slide.sectionType === 'important') bgClass = 'bg-green-50 md:bg-green-100/30';
    
    // Special "Branch" Styling - Deep, Immersive colors
    if (slide.sectionType === 'reflection') bgClass = 'bg-teal-900 text-white'; 
    if (slide.sectionType === 'quote') bgClass = 'bg-slate-900 text-white';
    if (slide.sectionType === 'quiz') bgClass = 'bg-indigo-900 text-white';

    const isDarkMode = bgClass.includes('text-white') || bgClass.includes('bg-slate-900') || bgClass.includes('bg-teal-900') || bgClass.includes('bg-indigo-900');

    // Get markdown components for rich content (Code, Mermaid, Tables)
    // Use the full set of components to ensure consistent styling across mobile and desktop
    const components = useMemo(() => {
        return getMarkdownComponents(isDarkMode ? 'text-white' : 'text-slate-900');
    }, [isDarkMode]);

    // DESKTOP RENDERER (Clean Content Only)
    if (isDesktop) {
        return (
             <div className="text-gray-900">
                {isSpecialBranch ? (
                    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-8 mb-8">
                       <h3 className="text-indigo-900 font-bold mb-4 flex items-center gap-2">
                           <span className="text-xl">⚡</span> Activity Required
                       </h3>
                       <div className="prose prose-indigo max-w-none">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeRaw]}
                                components={components}
                            >
                                {slide.content}
                            </ReactMarkdown>
                       </div>
                        <div className="mt-6 flex justify-end">
                            <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
                                Open Terminal
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-blue-600">
                         <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[rehypeRaw]}
                            components={components}
                        >
                            {slide.content}
                        </ReactMarkdown>
                    </div>
                )}
            </div>
        )
    }

    // LEGACY MOBILE RENDERER
    return (
        <div className={`h-full w-full ${bgClass} p-8 pt-24 pb-32 flex flex-col justify-center overflow-y-auto`}>
            
             <div className="flex items-center gap-2 mb-4 uppercase tracking-widest text-xs font-bold opacity-60">
                {slide.theme.icon && (typeof slide.theme.icon === 'function' || typeof slide.theme.icon === 'object') ? (
                    <slide.theme.icon size={24} />
                ) : (
                    <span className="text-2xl">{slide.theme.icon || '📄'}</span>
                )}
                <span>{isSpecialBranch ? 'Activity Branch' : slide.sectionType}</span>
            </div>

             {slide.title && (
                <h2 className={`text-4xl font-black mb-6 leading-tight ${isDarkMode ? 'text-white' : slide.theme.textColor}`}>
                    {slide.title.replace(/\*\*/g, '')}
                </h2>
            )}

            {/* Main Content Area */}
            <div className={`${isDarkMode ? 'prose-invert' : ''} prose prose-lg max-w-none overflow-y-auto pr-2`}>
                 <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                    components={components}
                >
                    {slide.content}
                </ReactMarkdown>
            </div>
        </div>
    );
}
