import React, { useState } from 'react';
import { Card, Button } from './ui';
import {
  GraduationCap,
  Clock,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Download,
  Play,
  BookOpen,
  Circle,
  Eye,
  EyeOff,
  Edit,
  Trash2
} from 'lucide-react';
import EditPromptModal from './EditPromptModal';

const CourseOutline = ({
    courseData,
    onStartOver,
    onDownload,
    onStartLearning,
    onEditOutline,
    onEditBlock,
    onDeleteBlock,
    onDeleteSubBlock
}) => {
    const [expandedBlocks, setExpandedBlocks] = useState(new Set([0]));
    const [completedBlocks, setCompletedBlocks] = useState(new Set());
    const [previewVisible, setPreviewVisible] = useState(new Set());
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editingBlock, setEditingBlock] = useState(null);

    const { title, learning_blocks } = courseData;
    
    // Calculate total duration (assuming each block is 10 minutes)
    const totalMinutes = learning_blocks.length * 10;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const toggleBlock = (index) => {
        const newExpanded = new Set(expandedBlocks);
        if (newExpanded.has(index)) {
            newExpanded.delete(index);
        } else {
            newExpanded.add(index);
        }
        setExpandedBlocks(newExpanded);
    };

    const toggleComplete = (index) => {
        const newCompleted = new Set(completedBlocks);
        if (newCompleted.has(index)) {
            newCompleted.delete(index);
        } else {
            newCompleted.add(index);
        }
        setCompletedBlocks(newCompleted);
    };

    const togglePreview = (index) => {
        const newPreview = new Set(previewVisible);
        if (newPreview.has(index)) {
            newPreview.delete(index);
        } else {
            newPreview.add(index);
        }
        setPreviewVisible(newPreview);
    };

    const handleEditOutline = () => {
        setEditingBlock(null);
        setEditModalOpen(true);
    };

    const handleEditBlock = (blockIndex) => {
        setEditingBlock(blockIndex);
        setEditModalOpen(true);
    };

    const handleSubmitEdit = async (prompt) => {
        if (editingBlock !== null) {
            // Editing a specific block
            await onEditBlock(editingBlock, prompt);
        } else {
            // Editing the entire outline
            await onEditOutline(prompt);
        }
    };

    const completionPercentage = (completedBlocks.size / learning_blocks.length) * 100;

    return (
        <div className="w-full p-2">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="flex items-center justify-center mb-6">
                        <div className="bg-gradient-to-r from-sky-500 to-blue-600 p-4 rounded-2xl shadow-lg shadow-sky-500/30 rotate-3 transition-transform hover:rotate-0 duration-300">
                            <GraduationCap className="w-12 h-12 text-white" />
                        </div>
                    </div>
                    <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-200 to-blue-200 mb-3">
                        Your Course is Ready!
                    </h1>
                    <p className="text-xl text-gray-400">
                        Here's your personalized learning journey
                    </p>
                </div>

                {/* Course Overview Card */}
                <Card className="mb-8 relative overflow-hidden backdrop-blur-xl bg-black/40 border-white/10">
                    <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500"></div>
                    
                    <div className="text-center p-2">
                        <div className="flex items-center justify-center gap-4 mb-6">
                            <h2 className="text-3xl font-bold text-gray-100">
                                {title}
                            </h2>
                            <button
                                onClick={handleEditOutline}
                                className="p-2.5 hover:bg-white/10 rounded-xl transition-all duration-200 text-gray-400 hover:text-sky-400"
                                title="Edit course outline"
                            >
                                <Edit className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-400 mb-8">
                            <div className="flex items-center bg-white/5 px-4 py-2 rounded-lg border border-white/5">
                                <BookOpen className="w-4 h-4 mr-2.5 text-sky-400" />
                                {learning_blocks.length} Learning Blocks
                            </div>
                            <div className="flex items-center bg-white/5 px-4 py-2 rounded-lg border border-white/5">
                                <Clock className="w-4 h-4 mr-2.5 text-sky-400" />
                                {hours > 0 ? `${hours}h ${minutes}m` : `${minutes} minutes`}
                            </div>
                            <div className="flex items-center bg-white/5 px-4 py-2 rounded-lg border border-white/5">
                                <CheckCircle className="w-4 h-4 mr-2.5 text-sky-400" />
                                {completedBlocks.size} of {learning_blocks.length} completed
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-8 max-w-2xl mx-auto">
                            <div className="flex justify-between text-sm text-sky-200 mb-2 font-medium">
                                <span>Course Progress</span>
                                <span>{Math.round(completionPercentage)}%</span>
                            </div>
                            <div className="bg-gray-800/50 rounded-full h-3 overflow-hidden border border-white/5">
                                <div
                                    className="bg-gradient-to-r from-sky-500 to-blue-600 h-full transition-all duration-500 ease-out shadow-[0_0_15px_rgba(14,165,233,0.5)]"
                                    style={{ width: `${completionPercentage}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap justify-center gap-4">
                            <Button size="lg" onClick={onStartLearning} className="group px-8">
                                <Play className="w-5 h-5 mr-3 group-hover:animate-pulse fill-white" />
                                Start Learning
                            </Button>
                            <Button 
                                variant="secondary" 
                                size="lg"
                                onClick={onDownload}
                                className="group px-8"
                            >
                                <Download className="w-5 h-5 mr-3 group-hover:translate-y-1 transition-transform" />
                                Export Course
                            </Button>
                        </div>
                    </div>
                </Card>

                {/* Learning Blocks */}
                <div className="space-y-4 mb-8">
                    <h3 className="text-2xl font-semibold text-white mb-6 pl-2">
                        Learning Blocks
                    </h3>
                    
                    {learning_blocks.map((block, index) => {
                        const isExpanded = expandedBlocks.has(index);
                        const isCompleted = completedBlocks.has(index);
                        const showPreview = previewVisible.has(index);

                        return (
                            <Card
                                key={index}
                                className={`transition-all duration-300 backdrop-blur-md border-white/5 ${
                                    isCompleted 
                                        ? 'bg-green-500/5 border-green-500/20 hover:border-green-500/30' 
                                        : 'bg-black/40 hover:bg-black/60 hover:border-sky-500/30'
                                }`}
                            >
                                <div className="flex items-start space-x-5">
                                    {/* Block Number & Completion */}
                                    <div className="flex-shrink-0 flex flex-col items-center space-y-3">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-transform duration-300 ${
                                            isCompleted
                                                ? 'bg-green-500 text-white shadow-lg shadow-green-500/20 scale-100'
                                                : 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/20 group-hover:scale-110'
                                        }`}>
                                            {isCompleted ? (
                                                <CheckCircle className="w-6 h-6" />
                                            ) : (
                                                <span>{block.block_number}</span>
                                            )}
                                        </div>

                                        <button
                                            onClick={() => toggleComplete(index)}
                                            className={`text-xs px-2.5 py-1.5 rounded-full transition-colors font-medium border ${
                                                isCompleted
                                                    ? 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/20'
                                                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                                            }`}
                                        >
                                            {isCompleted ? 'Done' : 'Mark Done'}
                                        </button>
                                    </div>

                                    {/* Block Content */}
                                    <div className="flex-1 min-w-0 pt-1">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex-1">
                                                <h4 className="text-xl font-semibold text-gray-100 mb-2 group-hover:text-white transition-colors">
                                                    {block.title}
                                                </h4>
                                                <div className="flex items-center text-sm text-gray-400 mb-2">
                                                    <Clock className="w-4 h-4 mr-1.5 text-sky-500" />
                                                    10 min
                                                    <span className="mx-3 text-gray-600">•</span>
                                                    <BookOpen className="w-4 h-4 mr-1.5 text-sky-500" />
                                                    {block.sub_blocks.length} topics
                                                </div>
                                            </div>

                                            <div className="flex items-center space-x-1 sm:space-x-2">
                                                {/* Edit Button */}
                                                <button
                                                    onClick={() => handleEditBlock(index)}
                                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-500 hover:text-sky-400"
                                                    title="Edit this block"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>

                                                {/* Delete Button */}
                                                <button
                                                    onClick={() => onDeleteBlock(index)}
                                                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-gray-500 hover:text-red-400"
                                                    title="Delete this block"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>

                                                {/* Preview Button */}
                                                {block.preview && (
                                                    <button
                                                        onClick={() => togglePreview(index)}
                                                        className={`p-2 rounded-lg transition-colors ${
                                                            showPreview
                                                                ? 'bg-sky-500/10 text-sky-400'
                                                                : 'hover:bg-white/10 text-gray-500'
                                                        }`}
                                                        title={showPreview ? 'Hide preview' : 'Show preview'}
                                                    >
                                                        {showPreview ? (
                                                            <EyeOff className="w-5 h-5" />
                                                        ) : (
                                                            <Eye className="w-5 h-5" />
                                                        )}
                                                    </button>
                                                )}

                                                {/* Expand/Collapse Button */}
                                                <button
                                                    onClick={() => toggleBlock(index)}
                                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400"
                                                >
                                                    {isExpanded ? (
                                                        <ChevronDown className="w-5 h-5" />
                                                    ) : (
                                                        <ChevronRight className="w-5 h-5" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Preview Section */}
                                        {showPreview && block.preview && (
                                            <div className="mt-4 mb-3 p-4 bg-sky-900/10 border border-sky-500/10 rounded-xl">
                                                <div className="flex items-start space-x-3">
                                                    <Eye className="w-5 h-5 text-sky-400 mt-0.5 flex-shrink-0" />
                                                    <p className="text-sm text-sky-100 leading-relaxed font-light">
                                                        {block.preview}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Sub-blocks */}
                                        {isExpanded && (
                                            <div className="mt-4 space-y-2">
                                                <div className="pl-4 border-l-2 border-blue-800/50 space-y-3">
                                                    {block.sub_blocks.map((subBlock, subIndex) => (
                                                        <div
                                                            key={subIndex}
                                                            className="flex items-start justify-between space-x-2 text-gray-300 group"
                                                        >
                                                            <div className="flex items-start space-x-2 flex-1">
                                                                <Circle className="w-2 h-2 mt-1.5 flex-shrink-0 fill-blue-400 text-blue-400" />
                                                                <span className="text-sm leading-relaxed">{subBlock}</span>
                                                            </div>
                                                            <button
                                                                onClick={() => onDeleteSubBlock(index, subIndex)}
                                                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-800 rounded transition-all text-gray-500 hover:text-red-400"
                                                                title="Delete this sub-block"
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Collapsed preview */}
                                        {!isExpanded && !showPreview && block.sub_blocks.length > 0 && (
                                            <p className="text-sm text-gray-400 mt-2">
                                                {block.sub_blocks[0]}
                                                {block.sub_blocks.length > 1 && ` +${block.sub_blocks.length - 1} more`}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>

                {/* Footer Actions */}
                <Card className="text-center">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-100">
                            Ready to Start Your Learning Journey?
                        </h3>
                        <p className="text-gray-400">
                            Your personalized course is ready. Begin with Block 1 or create a new course.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            <Button size="lg" onClick={onStartLearning} className="group">
                                <Play className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                                Begin Course
                            </Button>
                            <Button 
                                variant="secondary" 
                                onClick={onStartOver}
                                className="group"
                            >
                                <RefreshCw className="w-4 h-4 mr-2 group-hover:animate-spin" />
                                Create Another Course
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Edit Modal */}
            <EditPromptModal
                isOpen={editModalOpen}
                onClose={() => {
                    setEditModalOpen(false);
                    setEditingBlock(null);
                }}
                onSubmit={handleSubmitEdit}
                title={editingBlock !== null ? `Edit Block ${editingBlock + 1}: ${learning_blocks[editingBlock]?.title}` : 'Edit Course Outline'}
                currentContent={
                    editingBlock !== null
                        ? `${learning_blocks[editingBlock]?.title}\n\nTopics:\n${learning_blocks[editingBlock]?.sub_blocks.join('\n')}`
                        : `${title}\n\nBlocks:\n${learning_blocks.map((b, i) => `${i + 1}. ${b.title}`).join('\n')}`
                }
            />
        </div>
    );
};

export default CourseOutline;