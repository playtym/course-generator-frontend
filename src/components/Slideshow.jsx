import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { ChevronRight, ChevronLeft, Maximize2, X } from 'lucide-react';
import { getMarkdownComponents } from '../utils/markdownComponents';

const Slideshow = ({ content, title, onClose, isFullScreenMode = false }) => {
    // Split content by explicit horizontal rules '---'
    // Filter out empty slides that might result from trailing separators
    const slides = content.split(/\n---\n/).filter(slide => slide.trim().length > 0);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isFullScreen, setIsFullScreen] = useState(isFullScreenMode);

    const nextSlide = (e) => {
        e?.stopPropagation();
        if (currentSlide < slides.length - 1) setCurrentSlide(prev => prev + 1);
    };

    const prevSlide = (e) => {
        e?.stopPropagation();
        if (currentSlide > 0) setCurrentSlide(prev => prev - 1);
    };

    const markdownComponents = getMarkdownComponents('text-white');

    // Custom override for slides to center content typically
    const slideComponents = {
        ...markdownComponents,
        p: ({ children }) => <p className="text-xl md:text-2xl leading-relaxed text-gray-700 dark:text-gray-200 mb-6">{children}</p>,
        h1: ({ children }) => <h1 className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mb-8">{children}</h1>,
        h2: ({ children }) => <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">{children}</h2>,
        h3: ({ children }) => <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">{children}</h3>,
        ul: ({ children }) => <ul className="space-y-4 text-lg text-gray-700 dark:text-gray-300 ml-6 list-disc marker:text-indigo-500">{children}</ul>,
        li: ({ children }) => <li className="pl-2">{children}</li>,
    };

    // If there's only one slide, treat it normally but wrapped
    if (slides.length === 0) return null;

    const Container = isFullScreen ? 'div' : 'div';
    const containerClasses = isFullScreen 
        ? "fixed inset-0 z-50 bg-white dark:bg-gray-900 flex flex-col"
        : "relative w-full aspect-[4/3] bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10 shadow-lg flex flex-col";

    return (
        <Container className={containerClasses}>
            {/* Header / Controls */}
            <div className={`flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/5 ${isFullScreen ? 'bg-gray-50 dark:bg-black/20' : ''}`}>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                        Slide {currentSlide + 1} / {slides.length}
                    </span>
                    {title && <span className="text-gray-300 dark:text-gray-700">|</span>}
                    {title && <span className="text-sm font-medium text-gray-600 dark:text-gray-300 truncate max-w-[200px]">{title}</span>}
                </div>
                <div className="flex items-center gap-2">
                     <button 
                        onClick={() => setIsFullScreen(!isFullScreen)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors text-gray-500"
                        title={isFullScreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                    >
                        {isFullScreen ? <X size={18} /> : <Maximize2 size={18} />}
                    </button>
                    {onClose && isFullScreen && (
                         <button onClick={onClose} className="p-2 hover:bg-red-100 hover:text-red-500 text-gray-400 transition-colors rounded-full">
                             <X size={18}/>
                         </button>
                    )}
                </div>
            </div>

            {/* Slide Content */}
            <div className="flex-1 relative overflow-hidden group">
                 <div className="absolute inset-0 p-8 md:p-12 overflow-y-auto flex flex-col justify-center items-center text-center">
                    <div className="max-w-4xl w-full mx-auto slide-content-wrapper">
                         {/* Key prop ensures React re-mounts/animates content when slide changes */}
                        <ReactMarkdown 
                            key={currentSlide}
                            remarkPlugins={[remarkGfm]} 
                            rehypePlugins={[rehypeRaw]} 
                            components={slideComponents}
                        >
                            {slides[currentSlide]}
                        </ReactMarkdown>
                    </div>
                 </div>

                 {/* Navigation Overlay (Visible on Hover) */}
                 <button 
                    onClick={prevSlide}
                    disabled={currentSlide === 0}
                    className={`absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm shadow-lg text-gray-800 dark:text-white transition-all transform 
                        ${currentSlide === 0 ? 'opacity-0 cursor-not-allowed translate-x-[-20px]' : 'opacity-0 group-hover:opacity-100 group-hover:translate-x-0 hover:scale-110'}
                    `}
                 >
                    <ChevronLeft size={24} />
                 </button>

                 <button 
                    onClick={nextSlide}
                    disabled={currentSlide === slides.length - 1}
                    className={`absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm shadow-lg text-gray-800 dark:text-white transition-all transform 
                        ${currentSlide === slides.length - 1 ? 'opacity-0 cursor-not-allowed translate-x-[20px]' : 'opacity-0 group-hover:opacity-100 group-hover:translate-x-0 hover:scale-110'}
                    `}
                 >
                    <ChevronRight size={24} />
                 </button>
            </div>

            {/* Progress Bar */}
            <div className="h-1 bg-gray-100 dark:bg-white/10 w-full">
                <div 
                    className="h-full bg-indigo-500 transition-all duration-300 ease-out"
                    style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
                />
            </div>
        </Container>
    );
};

export default Slideshow;
