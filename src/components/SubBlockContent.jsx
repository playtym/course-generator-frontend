import React, { useRef, useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { motion, AnimatePresence } from 'framer-motion';
import EditContentModal from './EditContentModal';
import ContentCard, { getSectionTheme } from './ContentCard';
import SectionProgressTracker from './SectionProgressTracker';
import MicroLearningFeed from './MicroLearningFeed';
import { parseMarkdownIntoSections, cleanSections } from '../utils/markdownParser';
import { getMarkdownComponents } from '../utils/markdownComponents';
import './CourseContent.css';

/**
 * Helper component to render section intro with memoized markdown components
 * Prevents MermaidDiagram from remounting on parent re-renders
 */
const SectionIntro = ({ intro, textColor }) => {
    const markdownComponents = useMemo(
        () => getMarkdownComponents(textColor),
        [textColor]
    );

    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={markdownComponents}
        >
            {intro}
        </ReactMarkdown>
    );
};

const SubBlockContent = ({
    content,
    onCoachRequest,
    isOwner = false,
    courseId,
    blockNumber,
    subBlockIndex,
    courseOutline,
    currentBlockData,
    onNavigate,
    onContentUpdated,
    onEditRequest,
    onEditRequestHandled,
    viewMode = 'classic', // 'classic' | 'feed'
    onFeedComplete,
    onCloseFeed
}) => {
    const contentRef = useRef(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [activeSection, setActiveSection] = useState(0);
    const sectionRefs = useRef([]);

    // Sections parsing runs in both modes now, or we just render things differently
    // Actually, to fix the hook error, we must NOT return early before hooks.
    
    // Handle edit request from parent
    useEffect(() => {
        if (onEditRequest) {
            setIsEditModalOpen(true);
            onEditRequestHandled?.();  // Reset trigger in parent
        }
    }, [onEditRequest, onEditRequestHandled]);

    const handleMouseUp = () => {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();

        // Only trigger if:
        // 1. Text is selected (not empty after trim)
        // 2. Selection is within our content area
        // 3. Selection is meaningful (>5 chars)
        if (
            selectedText &&
            selectedText.length > 5 &&
            contentRef.current?.contains(selection.anchorNode)
        ) {
            onCoachRequest?.(selectedText);
        } else if (!selectedText) {
            // If selection is cleared (empty), notify parent to close panel
            onCoachRequest?.(null);
        }
    };

    const handleSave = (updatedContent) => {
        onContentUpdated?.(updatedContent);
        setIsEditModalOpen(false);
    };

    // Parse markdown into sections and cards
    const sections = cleanSections(parseMarkdownIntoSections(content));

    // Intersection Observer to track active section
    useEffect(() => {
        const observers = sectionRefs.current.map((ref, idx) => {
            if (!ref) return null;

            const observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) {
                        setActiveSection(idx);
                    }
                },
                {
                    // Adjusted margin to better detect the last section
                    // '-10% 0px -40% 0px' creates a trigger zone slightly above the middle
                    // This ensures the last item triggers even if it doesn't reach the top
                    rootMargin: '-10% 0px -40% 0px',
                    threshold: 0
                }
            );

            observer.observe(ref);
            return observer;
        });

        return () => {
            observers.forEach((observer, idx) => {
                if (observer && sectionRefs.current[idx]) {
                    observer.unobserve(sectionRefs.current[idx]);
                }
            });
        };
    }, [sections]);

    // Scroll to section handler
    const handleSectionClick = (sectionIdx) => {
        sectionRefs.current[sectionIdx]?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    if (viewMode === 'feed') {
        return (
            <MicroLearningFeed 
                content={content} 
                onComplete={onFeedComplete} 
                onClose={onCloseFeed} 
                courseOutline={courseOutline}
                currentBlockData={currentBlockData}
                blockNumber={blockNumber}
                onNavigate={onNavigate}
                courseId={courseId}
            />
        );
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: {
                type: "spring",
                stiffness: 50,
                damping: 20
            }
        }
    };

    return (
        <>
            {/* Main layout with progress tracker */}
            <div className="flex gap-6">
                {/* Course Content Wrapper - Adaptive Light/Dark themed container */}
                <div className="flex-1 min-w-0 bg-transparent">
                    <motion.div
                        ref={contentRef}
                        className="course-content-wrapper max-w-none mx-auto prose prose-lg dark:prose-invert prose-slate prose-headings:font-sans prose-headings:font-bold prose-headings:tracking-tight prose-p:leading-relaxed prose-img:rounded-xl prose-pre:p-0 prose-pre:bg-transparent prose-pre:m-0"
                        onMouseUp={handleMouseUp}
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                    >
                        {sections.map((section, sectionIdx) => {
                            const theme = getSectionTheme(section.type);
                            
                            // NEVER apply container classes to the outer section wrapper.
                            // All content (intro or cards) renders directly on the page background.
                            // This completely eliminates the "Box in Box" issue.
                            const isMultiCardSection = section.cards.length > 0;

                            return (
                                <motion.div
                                    key={sectionIdx}
                                    ref={el => sectionRefs.current[sectionIdx] = el}
                                    className="mb-10 last:mb-0 transition-all"
                                    variants={itemVariants}
                                >
                                    {/* Section Header (## header) */}
                                    {section.title && (
                                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3 px-1">
                                            {theme.icon && (typeof theme.icon === 'object' ? <theme.icon size={28} className="text-indigo-500" /> : null)}
                                            {section.title}
                                        </h2>
                                    )}

                                    {/* Section Content - No padding wrapper, content flows directly */}
                                    <div>
                                        {/* Section Intro (content before first ### ) */}
                                        {section.intro && (
                                            <div className="mb-6">
                                                <SectionIntro intro={section.intro} textColor={theme.textColor} />
                                            </div>
                                        )}

                                        {/* Cards (### sections) */}
                                        {section.cards.map((card, cardIdx) => (
                                            <ContentCard
                                                key={`${sectionIdx}-${cardIdx}`}
                                                title={card.title}
                                                content={card.content}
                                                sectionType={card.type && card.type !== 'default' ? card.type : section.type}
                                                densityLayout={card.densityLayout}
                                            />
                                        ))}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </div>

                {/* Progress Tracker - Simple dots (Visible in desktop and zen mode) */}
                <div className={`w-8 flex-shrink-0 mt-[50vh] ${viewMode === 'feed' ? 'hidden' : 'block'}`}>
                    <div className="sticky top-1/2 -translate-y-1/2">
                        <SectionProgressTracker
                            sections={sections}
                            activeSection={activeSection}
                            onSectionClick={handleSectionClick}
                        />
                    </div>
                </div>
            </div>

            {/* Edit Content Modal */}
            {isOwner && (
                <EditContentModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    content={content}
                    courseId={courseId}
                    blockNumber={blockNumber}
                    subBlockIndex={subBlockIndex}
                    onSave={handleSave}
                />
            )}
        </>
    );
};

export default SubBlockContent;
