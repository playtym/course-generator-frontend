import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactConfetti from 'react-confetti';
import { Card, Button } from './ui';
import { ChevronLeft, ChevronRight, CheckCircle, Circle, Menu, X, Loader2, ClipboardCheck, Eye, EyeOff, Code, Home, Clock, Maximize2, Minimize2, Smartphone, FileText } from 'lucide-react';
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
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading content...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col md:flex-row h-screen bg-black">
            {/* Mobile Menu Toggle */}
            <button
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-[#111111] border border-gray-800 rounded-lg shadow-xl shadow-black/50"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
                {isMobileMenuOpen ? <X className="w-6 h-6 text-gray-400" /> : <Menu className="w-6 h-6 text-gray-400" />}
            </button>

            {/* Sidebar - DARK THEME */}
            <aside
                className={`${isMobileMenuOpen ? 'block' : 'hidden'
                    } ${isZenMode ? 'hidden' : 'md:block'} w-full md:w-80 bg-[#111111] border-r border-gray-800 overflow-y-auto fixed md:relative inset-0 z-40 md:z-0 transition-all duration-300 ease-in-out`}
            >
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-100">{courseOutline.title}</h2>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all shadow-lg shadow-purple-500/30"
                            title="Go to Dashboard"
                        >
                            <Home className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="space-y-2">
                        {courseOutline.learning_blocks.map((block, blockIdx) => {
                            const isCurrentBlock = block.block_number === currentBlockNumber;
                            const isCompleted = completedQuizzes.has(block.block_number);
                            const blockStatus = blockStatuses[block.block_number.toString()];
                            const isGenerating = blockStatus && blockStatus.status === 'generating';
                            const isReady = blockStatus && blockStatus.status === 'completed';
                            const showPreview = previewVisible.has(block.block_number);

                            return (
                                <div key={blockIdx}>
                                    <div className={`rounded-lg border-2 transition-colors ${isCurrentBlock
                                        ? 'border-blue-500/50 bg-blue-950/30'
                                        : 'border-transparent'
                                        }`}>
                                        <button
                                            onClick={() => navigateToBlock(block.block_number)}
                                            className="w-full text-left p-3 hover:bg-gray-800/50 rounded-lg transition-colors"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                    {isCompleted ? (
                                                        <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                                                    ) : isGenerating ? (
                                                        <Loader2 className="w-5 h-5 text-blue-400 animate-spin flex-shrink-0" />
                                                    ) : isReady ? (
                                                        <Circle className="w-5 h-5 text-blue-400 fill-current flex-shrink-0" />
                                                    ) : (
                                                        <div className="w-5 h-5 rounded-full border-2 border-gray-600 flex items-center justify-center text-xs text-gray-400 flex-shrink-0">
                                                            {block.block_number}
                                                        </div>
                                                    )}
                                                    <span className={`text-sm font-medium truncate ${isCurrentBlock ? 'text-blue-400' : 'text-gray-300'}`}>
                                                        {block.title}
                                                    </span>
                                                </div>
                                                {block.preview && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            togglePreview(block.block_number);
                                                        }}
                                                        className={`p-1 rounded transition-colors flex-shrink-0 ml-2 ${showPreview
                                                            ? 'text-blue-400 bg-blue-900/30'
                                                            : 'text-gray-500 hover:text-gray-400 hover:bg-gray-800'
                                                            }`}
                                                        title={showPreview ? 'Hide preview' : 'Show preview'}
                                                    >
                                                        {showPreview ? (
                                                            <EyeOff className="w-4 h-4" />
                                                        ) : (
                                                            <Eye className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                )}
                                                {isGenerating && !block.preview && (
                                                    <span className="text-xs text-gray-500 flex-shrink-0 ml-2">Generating...</span>
                                                )}
                                            </div>
                                        </button>

                                        {/* Preview Section */}
                                        {showPreview && block.preview && (
                                            <div className="px-3 pb-3">
                                                <div className="p-2 bg-blue-950/20 border border-blue-800/30 rounded text-xs text-gray-400 leading-relaxed">
                                                    {block.preview}
                                                </div>
                                            </div>
                                        )}

                                        {/* Sub-blocks */}
                                        {isCurrentBlock && block.sub_blocks && (
                                            <div className="ml-8 pb-2 px-3 space-y-1">
                                                {block.sub_blocks.map((subBlock, subIdx) => (
                                                    <button
                                                        key={subIdx}
                                                        onClick={() => navigateToSubBlock(block.block_number, subIdx)}
                                                        className={`w-full text-left p-2 rounded text-xs flex items-center space-x-2 ${currentSubBlockIndex === subIdx && !showQuiz
                                                            ? 'bg-blue-950/40 text-blue-300'
                                                            : 'text-gray-400 hover:bg-gray-800'
                                                            }`}
                                                    >
                                                        <Circle className="w-2 h-2 fill-current flex-shrink-0" />
                                                        <span className="truncate">{subBlock}</span>
                                                    </button>
                                                ))}

                                                {/* Quiz Button */}
                                                <button
                                                    onClick={() => {
                                                        setCurrentBlockNumber(block.block_number);
                                                        setShowQuiz(true);
                                                        setShowExercise(false);
                                                    }}
                                                    className={`w-full text-left p-2 rounded text-xs flex items-center space-x-2 ${showQuiz
                                                        ? 'bg-green-950/30 text-green-400 font-medium'
                                                        : 'text-gray-400 hover:bg-gray-800'
                                                        }`}
                                                >
                                                    <ClipboardCheck className="w-3 h-3" />
                                                    <span>Quiz</span>
                                                </button>

                                                {/* Exercise Button - Only for technical courses */}
                                                {isTechnicalCourse && (
                                                    <button
                                                        onClick={() => {
                                                            setCurrentBlockNumber(block.block_number);
                                                            setShowExercise(true);
                                                            setShowQuiz(false);
                                                        }}
                                                        className={`w-full text-left p-2 rounded text-xs flex items-center space-x-2 ${showExercise
                                                            ? 'bg-blue-950/30 text-blue-400 font-medium'
                                                            : 'text-gray-400 hover:bg-gray-800'
                                                            }`}
                                                    >
                                                        <Code className="w-3 h-3" />
                                                        <span>Exercise</span>
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </aside>

            {/* Main Content - LIGHT READING PANE */}
            <main className={`flex-1 overflow-y-auto ${showExercise ? 'p-0' : 'p-4 md:p-12'} bg-white ${coachPanel ? 'md:mr-96' : ''}`}>
                
                {/* Minimal Header */}
                {!showExercise && courseOutline && (
                    <div className="max-w-4xl mx-auto mb-10 border-b border-gray-100 pb-6">
                        <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center space-x-2 text-sm text-gray-400 uppercase tracking-widest">
                                <span>Module {currentBlockNumber}</span>
                                <span>•</span>
                                <span>{currentBlock?.title || 'Loading...'}</span>
                             </div>

                             {/* Header Actions */}
                             <div className="flex items-center space-x-4">
                                <div className="flex items-center text-gray-400 text-sm font-medium">
                                    <Clock className="w-4 h-4 mr-1.5" />
                                    <span>{readingTime} min read</span>
                                </div>
                                <button
                                    onClick={() => setViewMode(viewMode === 'classic' ? 'feed' : 'classic')}
                                    className="p-2 text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors hidden md:block"
                                    title={viewMode === 'classic' ? "Switch to Micro-Learning Mode" : "Switch to Reader Mode"}
                                >
                                    {viewMode === 'classic' ? <Smartphone className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                                </button>
                                <button
                                    onClick={() => setIsZenMode(!isZenMode)}
                                    className="p-2 text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
                                    title={isZenMode ? "Exit Zen Mode" : "Enter Zen Mode"}
                                >
                                    {isZenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                                </button>
                             </div>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 leading-tight">
                            {showQuiz ? 'Knowledge Check' : (currentSubBlock?.title || currentBlock?.title)}
                        </h1>
                    </div>
                )}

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
                <div className="max-w-6xl mx-auto">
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
                            <div className="mb-6">
                                {isBlockGenerating && totalSubBlocks === 0 ? (
                                    <div className="text-center py-12">
                                        <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            Module {currentBlockNumber} is Being Generated
                                        </h3>
                                        <p className="text-gray-600 mb-4">
                                            This module is currently being created by our AI. The first section will appear shortly!
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Feel free to explore other completed modules while you wait.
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
                            <div className="flex justify-between items-center">
                                <Button
                                    variant="outline"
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
