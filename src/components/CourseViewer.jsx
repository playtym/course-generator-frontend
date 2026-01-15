import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactConfetti from 'react-confetti';
import { Card, Button } from './ui';
import { ChevronLeft, ChevronRight, CheckCircle, Circle, Menu, X, Loader2, ClipboardCheck, Eye, EyeOff, Code, Home, Clock, Maximize2, Minimize2, Smartphone, FileText, Sun, Moon, Share2, Bookmark, Download, Search, Settings, Zap, BookOpen, GraduationCap } from 'lucide-react';
import SubBlockContent from './SubBlockContent';
import QuizComponent from './QuizComponent';
import ExerciseComponent from './ExerciseComponent';
import CoachPanel from './CoachPanel';
import CourseBanner from './CourseBanner';
import { getBlockContent, getContentStatus } from '../services/api';

const CourseViewer = ({ courseId, courseOutline, isTechnicalCourse = false, isOwner = false, bannerImageUrl = null }) => {
    const navigate = useNavigate();
    const [currentBlockNumber, setCurrentBlockNumber] = useState(1);
    const [currentSubBlockIndex, setCurrentSubBlockIndex] = useState(0);
    const [completedQuizzes, setCompletedQuizzes] = useState(new Set());
    const [quizScores, setQuizScores] = useState({});
    const [blockContentCache, setBlockContentCache] = useState({});
    const [currentBlockData, setCurrentBlockData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showQuiz, setShowQuiz] = useState(false);
    const [showExercise, setShowExercise] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [blockStatuses, setBlockStatuses] = useState({});
    const [isBlockGenerating, setIsBlockGenerating] = useState(false);
    const [coachPanel, setCoachPanel] = useState(null); // { selectedText, blockNumber, subBlockIndex }
    const [previewVisible, setPreviewVisible] = useState(new Set());
    const [editTrigger, setEditTrigger] = useState(0); // Increment to trigger edit modal
    const [showConfetti, setShowConfetti] = useState(false);
    const [viewMode, setViewMode] = useState('classic'); // 'classic' | 'feed'
    
    // Theme State
    const [theme, setTheme] = useState(() => {
        if (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) {
            return localStorage.getItem('theme');
        }
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);
    
    // Bold Idea: Zen Mode
    const [isZenMode, setIsZenMode] = useState(false);

    const currentBlock = courseOutline.learning_blocks.find(b => b.block_number === currentBlockNumber);
    const totalSubBlocks = currentBlock?.sub_blocks?.length || 0;  // Use planned count, not streamed data
    const currentSubBlock = currentBlockData?.sub_blocks[currentSubBlockIndex];

    // Calculate reading time
    const readingTime = useMemo(() => {
        if (!currentSubBlock?.content) return 0;
        const words = currentSubBlock.content.split(/\s+/).length;
        const minutes = Math.ceil(words / 200); // 200 wpm average
        return minutes;
    }, [currentSubBlock]);

    // AbortController at parent level to prevent request leaks
    const coachAbortControllerRef = useRef(null);

    // Load progress from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem(`course_${courseId}_progress`);
        if (saved) {
            try {
                const { currentBlock, currentSubBlock, completedQuizzes, quizScores } = JSON.parse(saved);
                if (currentBlock) setCurrentBlockNumber(currentBlock);
                if (currentSubBlock !== undefined) setCurrentSubBlockIndex(currentSubBlock);
                if (completedQuizzes) setCompletedQuizzes(new Set(completedQuizzes));
                if (quizScores) setQuizScores(quizScores);
            } catch (e) {
                console.error('Failed to load progress:', e);
            }
        }
    }, [courseId]);

    // Save progress to localStorage
    useEffect(() => {
        localStorage.setItem(`course_${courseId}_progress`, JSON.stringify({
            currentBlock: currentBlockNumber,
            currentSubBlock: currentSubBlockIndex,
            completedQuizzes: Array.from(completedQuizzes),
            quizScores: quizScores
        }));
    }, [currentBlockNumber, currentSubBlockIndex, completedQuizzes, quizScores, courseId]);

    // Fetch initial block statuses once (no polling - updated on navigation)
    useEffect(() => {
        const fetchInitialStatuses = async () => {
            try {
                const status = await getContentStatus(courseId);
                setBlockStatuses(status.blocks || {});
            } catch (err) {
                console.error('Failed to fetch initial block statuses:', err);
            }
        };

        fetchInitialStatuses();
    }, [courseId]);

    // Load block content (and poll ONLY if current block is generating)
    useEffect(() => {
        let pollInterval = null;
        let pollTimeout = null;
        const POLL_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes max polling

        const loadBlockContent = async () => {
            setIsLoading(true);
            try {
                const response = await getBlockContent(courseId, currentBlockNumber);
                const blockData = response.block;
                const isGenerating = response.is_generating || false;

                console.log(`[CourseViewer] Block ${currentBlockNumber} - isGenerating: ${isGenerating}`);

                // Update UI state
                setIsBlockGenerating(isGenerating);
                setCurrentBlockData(blockData);
                setBlockContentCache(prev => ({
                    ...prev,
                    [currentBlockNumber]: blockData
                }));

                // Update sidebar status for current block
                setBlockStatuses(prev => ({
                    ...prev,
                    [currentBlockNumber.toString()]: {
                        status: isGenerating ? 'generating' : 'completed',
                        title: blockData.title || '',
                        has_content: true
                    }
                }));

                // Start/stop polling based on generation status
                // NEW LOGIC: Only poll if generating AND no content yet
                // Once first sub-block is available, stop polling (progressive saving handles the rest)
                const hasFirstSubBlock = blockData?.sub_blocks?.[0]?.content;

                if (isGenerating && !hasFirstSubBlock && !pollInterval) {
                    console.log(`[CourseViewer] Starting polling for block ${currentBlockNumber} - waiting for first sub-block`);
                    pollInterval = setInterval(loadBlockContent, 5000);

                    // Set timeout to stop polling after 5 minutes
                    pollTimeout = setTimeout(() => {
                        if (pollInterval) {
                            console.log(`[CourseViewer] Polling timeout for block ${currentBlockNumber}`);
                            clearInterval(pollInterval);
                            pollInterval = null;
                        }
                    }, POLL_TIMEOUT_MS);
                } else if ((hasFirstSubBlock || !isGenerating) && pollInterval) {
                    console.log(`[CourseViewer] Stopping polling for block ${currentBlockNumber} - first sub-block available or generation complete`);
                    clearInterval(pollInterval);
                    pollInterval = null;
                    if (pollTimeout) {
                        clearTimeout(pollTimeout);
                        pollTimeout = null;
                    }
                }
            } catch (error) {
                console.error('Failed to load block content:', error);

                // If 404, block has no content yet - start polling
                if (error.response?.status === 404) {
                    setIsBlockGenerating(true);
                    setCurrentBlockData(null);

                    if (!pollInterval) {
                        console.log(`[CourseViewer] Block ${currentBlockNumber} not ready - starting polling`);
                        pollInterval = setInterval(loadBlockContent, 5000);

                        pollTimeout = setTimeout(() => {
                            if (pollInterval) {
                                console.log(`[CourseViewer] Polling timeout for block ${currentBlockNumber}`);
                                clearInterval(pollInterval);
                                pollInterval = null;
                            }
                        }, POLL_TIMEOUT_MS);
                    }
                } else {
                    // Other errors - stop polling
                    if (pollInterval) {
                        clearInterval(pollInterval);
                        pollInterval = null;
                    }
                    if (pollTimeout) {
                        clearTimeout(pollTimeout);
                        pollTimeout = null;
                    }
                }
            } finally {
                setIsLoading(false);
            }
        };

        // Initial load
        loadBlockContent();

        // Cleanup on unmount or block change
        return () => {
            if (pollInterval) {
                console.log(`[CourseViewer] Cleanup: stopping polling for block ${currentBlockNumber}`);
                clearInterval(pollInterval);
            }
            if (pollTimeout) {
                clearTimeout(pollTimeout);
            }
        };
    }, [currentBlockNumber, courseId]);

    // Coach panel handlers
    const handleCoachRequest = (selectedText) => {
        if (!selectedText) {
            // Empty selection - close panel
            handleCloseCoach();
            return;
        }

        // Abort any in-flight request when new selection is made
        if (coachAbortControllerRef.current) {
            coachAbortControllerRef.current.abort();
            coachAbortControllerRef.current = null;
        }

        setCoachPanel({
            selectedText,
            blockNumber: currentBlockNumber,
            subBlockIndex: currentSubBlockIndex
        });
    };

    const handleCloseCoach = () => {
        // Abort any in-flight request
        if (coachAbortControllerRef.current) {
            coachAbortControllerRef.current.abort();
            coachAbortControllerRef.current = null;
        }

        setCoachPanel(null);
        // Clear text selection
        window.getSelection()?.removeAllRanges();
    };

    const handleCoachAbort = () => {
        if (coachAbortControllerRef.current) {
            coachAbortControllerRef.current.abort();
        }
        coachAbortControllerRef.current = new AbortController();
    };

    // Handle Escape key to close coach panel
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && coachPanel) {
                handleCloseCoach();
            }
        };

        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [coachPanel]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (coachAbortControllerRef.current) {
                coachAbortControllerRef.current.abort();
            }
        };
    }, []);

    const handlePrevious = () => {
        if (currentSubBlockIndex > 0) {
            setCurrentSubBlockIndex(currentSubBlockIndex - 1);
            setShowQuiz(false);
        } else if (currentBlockNumber > 1) {
            setCurrentBlockNumber(currentBlockNumber - 1);
            setCurrentSubBlockIndex(0);
        }
        // Close coach panel when navigating
        handleCloseCoach();
    };

    const handleNext = () => {
        if (showQuiz) {
            // Move to next block after quiz
            if (currentBlockNumber < courseOutline.learning_blocks.length) {
                setCurrentBlockNumber(currentBlockNumber + 1);
                setCurrentSubBlockIndex(0);
                setShowQuiz(false);
            }
        } else if (currentSubBlockIndex < totalSubBlocks - 1) {
            setCurrentSubBlockIndex(currentSubBlockIndex + 1);
        } else {
            // Last sub-block, show quiz
            setShowQuiz(true);
        }
        // Close coach panel when navigating
        handleCloseCoach();
    };

    const handleQuizComplete = (score) => {
        const newCompleted = new Set(completedQuizzes);
        newCompleted.add(currentBlockNumber);
        setCompletedQuizzes(newCompleted);

        setQuizScores(prev => ({
            ...prev,
            [currentBlockNumber]: score
        }));

        // Check for course completion
        if (currentBlockNumber === courseOutline.learning_blocks.length) {
            setShowConfetti(true);
            // Hide confetti after 8 seconds
            setTimeout(() => setShowConfetti(false), 8000);
        }
    };

    const navigateToBlock = (blockNumber) => {
        setCurrentBlockNumber(blockNumber);
        setCurrentSubBlockIndex(0);
        setShowQuiz(false);
        setShowExercise(false);
        setIsMobileMenuOpen(false);
        // Close coach panel when navigating
        handleCloseCoach();
    };

    const navigateToSubBlock = (blockNumber, subBlockIndex) => {
        if (blockNumber !== currentBlockNumber) {
            setCurrentBlockNumber(blockNumber);
        }
        setCurrentSubBlockIndex(subBlockIndex);
        setShowQuiz(false);
        setShowExercise(false);
        setIsMobileMenuOpen(false);
        // Close coach panel when navigating
        handleCloseCoach();
    };

    const togglePreview = (blockNumber) => {
        const newPreview = new Set(previewVisible);
        if (newPreview.has(blockNumber)) {
            newPreview.delete(blockNumber);
        } else {
            newPreview.add(blockNumber);
        }
        setPreviewVisible(newPreview);
    };

    if (isLoading && !currentBlockData) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading content...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col md:flex-row h-screen bg-slate-50 dark:bg-black">
            {/* Mobile Menu Toggle */}
            <button
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-black border border-gray-200 dark:border-white/10 rounded-lg shadow-xl shadow-black/50"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
                {isMobileMenuOpen ? <X className="w-6 h-6 text-gray-500 dark:text-gray-400" /> : <Menu className="w-6 h-6 text-gray-500 dark:text-gray-400" />}
            </button>

            {/* Sidebar - ARCHITECTURAL OUTLINE */}
            <aside
                className={`${isMobileMenuOpen ? 'block' : 'hidden'
                    } ${isZenMode ? 'hidden' : 'md:block'} w-full md:w-80 bg-zinc-50 dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 overflow-y-auto fixed md:relative inset-0 z-40 md:z-0 transition-all duration-300 ease-in-out`}
            >
                <div className="p-6">
                    {/* Brand Header */}
                    <div className="flex items-center gap-3 mb-8 cursor-pointer group" onClick={() => navigate('/dashboard')}>
                         <div className="w-8 h-8 bg-zinc-900 dark:bg-white rounded-lg flex items-center justify-center shadow-lg shadow-zinc-500/20">
                            <span className="text-white dark:text-black font-serif italic text-sm font-bold">D</span>
                         </div>
                         <div className="flex flex-col">
                             <span className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight leading-none group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">DeepCoach</span>
                             <span className="text-[10px] text-zinc-400 font-medium tracking-wider uppercase">Architect</span>
                         </div>
                    </div>

                    <div className="mb-8">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2 block">Course Structure</span>
                        <h2 className="text-lg font-bold text-zinc-900 dark:text-white leading-tight">{courseOutline.title}</h2>
                    </div>

                    <div className="space-y-6 relative ml-1">
                        {/* Timeline Spine */}
                        <div className="absolute left-[15px] top-2 bottom-4 w-px bg-zinc-200 dark:bg-zinc-800 z-0" />

                        {courseOutline.learning_blocks.map((block, blockIdx) => {
                            const isCurrentBlock = block.block_number === currentBlockNumber;
                            const isCompleted = completedQuizzes.has(block.block_number);
                            const blockStatus = blockStatuses[block.block_number.toString()];
                            const isGenerating = blockStatus && blockStatus.status === 'generating';
                            
                            return (
                                <div key={blockIdx} className="relative z-10 pl-10 group/block">
                                    {/* Timeline Node */}
                                    <button 
                                        onClick={() => navigateToBlock(block.block_number)}
                                        className={`absolute left-0 top-1 w-8 h-8 rounded-full border-[3px] flex items-center justify-center transition-all duration-300 z-20 ${
                                        isCompleted ? 'bg-emerald-500 border-emerald-600 text-white' : 
                                        isCurrentBlock ? 'bg-indigo-600 border-indigo-700 text-white shadow-lg shadow-indigo-600/30 scale-110' : 
                                        'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-400 group-hover/block:border-zinc-300 dark:group-hover/block:border-zinc-600'
                                    }`}>
                                        {isCompleted ? <CheckCircle size={14} strokeWidth={3} /> : <span className="text-[10px] font-extrabold font-mono">{block.block_number}</span>}
                                    </button>

                                    <div className={`transition-all duration-300`}>
                                        <button
                                            onClick={() => navigateToBlock(block.block_number)}
                                            className="w-full text-left focus:outline-none"
                                        >
                                            <div className="flex flex-col gap-0.5">
                                                <div className="flex items-center justify-between">
                                                     <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${isCurrentBlock ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400'}`}>
                                                        Module {block.block_number}
                                                    </span>
                                                    {isGenerating && !block.preview && (
                                                        <Loader2 className="w-3 h-3 text-indigo-500 animate-spin" />
                                                    )}
                                                </div>
                                                <span className={`text-sm font-semibold leading-snug transition-colors ${isCurrentBlock ? 'text-zinc-900 dark:text-white' : 'text-zinc-600 dark:text-zinc-400 group-hover/block:text-zinc-900 dark:group-hover/block:text-zinc-200'}`}>
                                                    {block.title}
                                                </span>
                                            </div>
                                        </button>

                                        {/* Preview Section */}
                                        {block.preview && (
                                           <div className={`mt-2 text-xs text-zinc-400 border-l-2 pl-3 ml-0 border-zinc-100 dark:border-white/10 ${isCurrentBlock ? 'block' : 'hidden md:block'}`}>
                                               {block.preview}
                                           </div>
                                        )}

                                        {/* Sub-blocks (Architectural List) */}
                                        {isCurrentBlock && block.sub_blocks && (
                                            <div className="mt-3 space-y-1 relative">
                                                {block.sub_blocks.map((subBlock, subIdx) => (
                                                    <button
                                                        key={subIdx}
                                                        onClick={() => navigateToSubBlock(block.block_number, subIdx)}
                                                        className={`w-full text-left py-2 px-3 rounded-lg text-xs transition-all flex items-center justify-between group/sub ${currentSubBlockIndex === subIdx && !showQuiz
                                                            ? 'bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white font-medium shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                                                            : 'text-zinc-500 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5'
                                                            }`}
                                                    >
                                                        <span className="truncate pr-2">{subBlock}</span>
                                                        {currentSubBlockIndex === subIdx && !showQuiz && (
                                                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                                                        )}
                                                    </button>
                                                ))}

                                                {/* Module Actions */}
                                                <div className="pt-3 mt-2 flex gap-2">
                                                     <button
                                                        onClick={() => {
                                                            setCurrentBlockNumber(block.block_number);
                                                            setShowQuiz(true);
                                                            setShowExercise(false);
                                                        }}
                                                        className={`flex-1 py-1.5 px-2 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md border transition-all ${
                                                            showQuiz 
                                                            ? 'bg-emerald-500 border-emerald-600 text-white shadow-sm' 
                                                            : 'bg-transparent border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                                                        }`}
                                                     >
                                                         <ClipboardCheck size={12} />
                                                         <span>Quiz</span>
                                                     </button>
                                                     
                                                     {isTechnicalCourse && (
                                                         <button
                                                            onClick={() => {
                                                                setCurrentBlockNumber(block.block_number);
                                                                setShowExercise(true);
                                                                setShowQuiz(false);
                                                            }}
                                                            className={`flex-1 py-1.5 px-2 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md border transition-all ${
                                                                showExercise 
                                                                ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm' 
                                                                : 'bg-transparent border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                                                            }`}
                                                         >
                                                             <Code size={12} />
                                                             <span>Lab</span>
                                                         </button>
                                                     )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </aside>

            {/* Main Content - ADAPTIVE READING PANE */}
            <main className={`flex-1 overflow-y-auto bg-zinc-50 dark:bg-[#0A0A0A] ${coachPanel ? 'md:mr-96' : ''} ${isZenMode ? '!p-0 w-full h-full fixed inset-0 z-[100] bg-white dark:bg-[#050505]' : ''}`}>
                
                {/* HUD: Heads-Up Display for Course Status (Sticky) */}
                {!showExercise && (
                     <div className={`sticky top-0 z-30 flex items-center justify-between px-4 md:px-8 py-3 bg-white/80 dark:bg-[#0A0A0A]/80 backdrop-blur-md border-b border-gray-200 dark:border-white/5 ${isZenMode ? 'fixed w-full' : ''}`}>
                        <div className="flex items-center gap-4">
                             <div className="flex flex-col">
                                 <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Current Focus</span>
                                 <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{currentSubBlock?.title || 'Overview'}</span>
                             </div>
                             <div className="h-8 w-px bg-gray-200 dark:bg-white/10 mx-2" />
                             <div className="flex items-center gap-2 text-xs text-gray-500">
                                 <Clock size={12} />
                                 <span>{readingTime} min remaining</span>
                             </div>
                        </div>

                        <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setViewMode(viewMode === 'classic' ? 'feed' : 'classic')}
                                    className={`p-2 rounded-lg transition-colors border ${viewMode === 'feed' ? 'bg-orange-50 border-orange-200 text-orange-600' : 'bg-transparent border-transparent text-gray-400 hover:text-gray-600'}`}
                                    title="Micro-Learning Feed"
                                >
                                   <Smartphone size={16} />
                                </button>
                                <button
                                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                    className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                                >
                                    {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                                </button>
                                <button
                                    onClick={() => setIsZenMode(!isZenMode)}
                                    className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                                    title="Enter Focus Mode"
                                >
                                    <Maximize2 size={16} />
                                </button>
                        </div>
                     </div>
                )}


                {/* Cinematic Header (Hero Banner) - Replaces Standard H1 */}
                {!showExercise && courseOutline && (
                    <div className="relative w-full h-64 md:h-80 bg-black overflow-hidden group">
                        {/* Dynamic Abstract Background based on Block Number */}
                        <div className={`absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-black opacity-60 mix-blend-multiply`} />
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                        
                        {/* Decorative Geometry */}
                        <div className="absolute right-0 top-0 w-1/2 h-full opacity-30">
                             <div className="absolute right-10 top-10 w-64 h-64 rounded-full border border-white/10 blur-xl animate-pulse" />
                             <div className="absolute right-32 top-32 w-32 h-32 rounded-full bg-orange-500/20 blur-3xl" />
                        </div>

                        <div className={`${isZenMode ? 'max-w-4xl' : 'max-w-5xl'} mx-auto h-full flex flex-col justify-end pb-12 px-8 relative z-10`}>
                             <div className="flex items-center gap-3 mb-4 opacity-0 translate-y-4 animate-fade-in" style={{animationDelay: '0.1s', animationFillMode: 'forwards'}}>
                                  <span className="px-2 py-1 rounded border border-white/20 bg-white/10 text-xs font-bold text-white uppercase tracking-widest backdrop-blur-sm">
                                      Module {currentBlockNumber}
                                  </span>
                                  {isTechnicalCourse && (
                                     <span className="flex items-center gap-1.5 px-2 py-1 rounded border border-orange-500/30 bg-orange-500/10 text-xs font-bold text-orange-400 uppercase tracking-widest backdrop-blur-sm">
                                         <Code size={12} /> Technical Lab
                                     </span>
                                  )}
                             </div>
                             
                             <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight leading-tight mb-2 opacity-0 translate-y-4 animate-fade-in" style={{animationDelay: '0.2s', animationFillMode: 'forwards'}}>
                                {showQuiz ? 'Knowledge Check' : (currentSubBlock?.title || currentBlock?.title)}
                             </h1>
                             
                             <p className="text-lg text-gray-300 max-w-2xl font-light leading-relaxed opacity-0 translate-y-4 animate-fade-in" style={{animationDelay: '0.3s', animationFillMode: 'forwards'}}>
                                 {currentBlock?.title && !currentSubBlock?.title ? "Master the core concepts and build your foundation." : "Deep dive into specific implementation details."}
                             </p>
                        </div>
                    </div>
                )}

                {/* Main Reading Area */}
                <div className={`${isZenMode ? 'max-w-3xl' : 'max-w-4xl'} mx-auto p-4 md:p-12 transition-all duration-500`}>

                {/* Course Banner - only show if banner URL exists and not in exercise mode */}
                {bannerImageUrl && !showExercise && (
                    <div className="mb-8">
                        {/* Hidden banner - focusing on typography */}
                    </div>
                )}

                {showExercise && isTechnicalCourse ? (
                    <ExerciseComponent
                        courseId={courseId}
                        blockNumber={currentBlockNumber}
                        onBack={() => setShowExercise(false)}
                    />
                ) : (
                <div className="">
                    {showQuiz ? (
                        <QuizComponent
                            courseId={courseId}
                            blockNumber={currentBlockNumber}
                            questions={currentBlockData?.quiz?.questions || []}
                            onQuizComplete={handleQuizComplete}
                            onNextBlock={currentBlockNumber < courseOutline.learning_blocks.length ? handleNext : null}
                        />
                    ) : (
                        <>
                            {/* Content Area - No outer box */}
                            <div className="mb-6 min-h-[50vh]">
                                {isBlockGenerating && totalSubBlocks === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-20 border border-dashed border-gray-200 dark:border-white/10 rounded-2xl bg-gray-50/50 dark:bg-white/5">
                                        <div className="relative w-16 h-16 mb-6">
                                            <div className="absolute inset-0 border-4 border-gray-200 dark:border-white/10 rounded-full"></div>
                                            <div className="absolute inset-0 border-4 border-t-orange-500 rounded-full animate-spin"></div>
                                            <div className="absolute inset-center flex items-center justify-center">
                                                <Sparkles className="w-6 h-6 text-orange-500 animate-pulse" />
                                            </div>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                            Compiling Knowledge Graph...
                                        </h3>
                                        <p className="text-gray-500 dark:text-gray-400 max-w-sm text-center">
                                            Our AI is synthesizing trusted sources to build Module {currentBlockNumber}. This takes about 30 seconds.
                                        </p>
                                    </div>
                                ) : currentSubBlock ? (
                                    <>
                                        {/* Progressive loading banner */}


                                        <SubBlockContent
                                            content={currentSubBlock.content}
                                            onCoachRequest={handleCoachRequest}
                                            isOwner={isOwner}
                                            courseId={courseId}
                                            blockNumber={currentBlockNumber}
                                            subBlockIndex={currentSubBlockIndex}
                                            courseOutline={courseOutline}
                                            currentBlockData={currentBlockData}
                                            onNavigate={(blk, sub) => {
                                                setCurrentBlockNumber(blk);
                                                setCurrentSubBlockIndex(sub || 0);
                                                setShowQuiz(false);
                                            }}
                                            onEditRequest={editTrigger}
                                            onEditRequestHandled={() => setEditTrigger(0)}
                                            viewMode={viewMode}
                                            onCloseFeed={() => setViewMode('classic')}
                                            onFeedComplete={handleNext}
                                            onContentUpdated={(updatedContent) => {
                                                // Update the content in the cache
                                                setBlockContentCache(prev => {
                                                    const updated = { ...prev };
                                                    if (updated[currentBlockNumber]) {
                                                        updated[currentBlockNumber].sub_blocks[currentSubBlockIndex].content = updatedContent;
                                                    }
                                                    return updated;
                                                });
                                                // Update current block data
                                                setCurrentBlockData(prev => {
                                                    if (!prev) return prev;
                                                    const updated = { ...prev };
                                                    updated.sub_blocks[currentSubBlockIndex].content = updatedContent;
                                                    return updated;
                                                });
                                            }}
                                        />
                                    </>
                                ) : (
                                    <p className="text-gray-500">Loading content...</p>
                                )}
                            </div>

                            {/* Navigation */}
                            <div className="flex justify-between items-center border-t border-gray-100 dark:border-white/10 pt-8 mt-12">
                                <Button
                                    variant="secondary"
                                    onClick={handlePrevious}
                                    disabled={currentBlockNumber === 1 && currentSubBlockIndex === 0}
                                >
                                    <ChevronLeft className="w-4 h-4 mr-2" />
                                    Previous
                                </Button>

                                <Button onClick={handleNext}>
                                    {currentSubBlockIndex === totalSubBlocks - 1 ? 'Take Quiz' : 'Next'}
                                    <ChevronRight className="w-4 h-4 ml-2" />
                                </Button>
                            </div>
                        </>
                    )}
                </div>
                )}
             </div>
            </main>

            {/* Coach Panel */}
            {coachPanel && (
                <CoachPanel
                    selectedText={coachPanel.selectedText}
                    courseId={courseId}
                    blockNumber={coachPanel.blockNumber}
                    subBlockIndex={coachPanel.subBlockIndex}
                    onClose={handleCloseCoach}
                    onAbort={handleCoachAbort}
                />
            )}

            {/* Completion Celebration */}
            {showConfetti && (
                <div className="fixed inset-0 pointer-events-none z-[100]">
                    <ReactConfetti
                        width={window.innerWidth}
                        height={window.innerHeight}
                        recycle={false}
                        numberOfPieces={500}
                    />
                </div>
            )}
        </div>
    );
};

export default CourseViewer;
