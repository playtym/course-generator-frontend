import React, { useState, useEffect } from 'react';
import { Card } from './ui';
import { Loader2, CheckCircle, Clock, AlertCircle, XCircle } from 'lucide-react';
import { getContentStatus } from '../services/api';

const ContentGenerationProgress = ({ courseId, totalBlocks, onComplete }) => {
    const [status, setStatus] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let interval;
        let hasTransitioned = false;

        const pollContentStatus = async () => {
            try {
                const data = await getContentStatus(courseId);

                setStatus(data);

                // PROGRESSIVE LOADING: Transition when BOTH Block 1 content AND banner are ready
                // This ensures the course displays with its banner image from the start
                const blocks = data.blocks || {};
                const block1 = blocks['1'];
                const isBlock1HasContent = block1 && block1.has_content;
                const isBannerReady = data.bannerReady;
                const bannerUrl = data.bannerUrl;  // Extract banner URL from API response

                if (isBlock1HasContent && isBannerReady && !hasTransitioned) {
                    hasTransitioned = true;
                    clearInterval(interval);
                    // Give user a moment to see Block 1 content is ready
                    setTimeout(() => {
                        onComplete(bannerUrl);  // Pass banner URL to parent
                    }, 500);
                }
            } catch (err) {
                setError(err.message);
                clearInterval(interval);
            }
        };

        // CRITICAL: Stop polling on logout to prevent 401 loops
        const handleLogout = () => {
            if (interval) {
                clearInterval(interval);
                interval = null;
            }
        };

        // Listen for logout event
        window.addEventListener('auth:logout', handleLogout);

        // Initial poll
        pollContentStatus();

        // Poll every 5 seconds
        interval = setInterval(pollContentStatus, 5000);

        // Cleanup on unmount
        return () => {
            if (interval) clearInterval(interval);
            window.removeEventListener('auth:logout', handleLogout);
        };
    }, [courseId, onComplete]);

    if (error) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-4">
                <Card className="max-w-2xl w-full text-center p-8">
                    <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-100 mb-2">
                        Generation Failed
                    </h2>
                    <p className="text-gray-400 mb-4">
                        {error}
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Try Again
                    </button>
                </Card>
            </div>
        );
    }

    if (!status) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-4">
                <Card className="max-w-2xl w-full text-center p-8">
                    <Loader2 className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-spin" />
                    <h2 className="text-2xl font-bold text-gray-100 mb-2">
                        Initializing Content Generation...
                    </h2>
                </Card>
            </div>
        );
    }

    const {
        blocks: blockStatuses = {},
        completed_blocks = 0,
        failed_blocks = 0,
        total_blocks = totalBlocks,
        is_complete = false
    } = status;

    // Convert blocks object to array for rendering
    const blocksArray = Object.entries(blockStatuses).map(([blockNumber, blockData]) => ({
        block_number: parseInt(blockNumber),
        status: blockData.status,
        title: blockData.title,
        error: blockData.error_message
    })).sort((a, b) => a.block_number - b.block_number);

    const progressPercentage = total_blocks > 0 ? (completed_blocks / total_blocks) * 100 : 0;

    const getBlockIcon = (blockStatus) => {
        switch (blockStatus) {
            case 'completed':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'generating':
                return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
            case 'failed':
                return <AlertCircle className="w-5 h-5 text-red-500" />;
            default:
                return <Clock className="w-5 h-5 text-gray-400" />;
        }
    };

    const getBlockStatusText = (blockStatus) => {
        switch (blockStatus) {
            case 'completed':
                return 'Complete';
            case 'generating':
                return 'Generating...';
            case 'failed':
                return 'Failed';
            default:
                return 'Pending';
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto flex items-center justify-center p-4">
            <Card className="w-full p-8 relative overflow-hidden backdrop-blur-xl bg-black/40 border-white/10">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 animate-gradient-x"></div>
                
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="relative inline-flex items-center justify-center mb-4">
                        <div className="absolute inset-0 bg-sky-500/20 blur-xl rounded-full animate-pulse"></div>
                        <Loader2 className="w-12 h-12 text-sky-400 animate-spin relative z-10" />
                    </div>
                    <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-100 to-blue-200 mb-2">
                        Generating Your Course Content
                    </h2>
                    <p className="text-gray-400 mb-4 text-lg">
                        Block 1 is being created first so you can start learning right away!
                    </p>
                    <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse mr-2"></span>
                        <p className="text-sm text-gray-300">
                            Remaining blocks will generate in the background
                        </p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-8">
                    <div className="flex justify-between text-sm text-sky-200 mb-2 font-medium">
                        <span>
                            Block {completed_blocks} of {total_blocks} complete
                        </span>
                        <span>
                            {Math.round(progressPercentage)}%
                        </span>
                    </div>
                    <div className="bg-gray-800/50 rounded-full h-3 overflow-hidden border border-white/5">
                        <div
                            className="bg-gradient-to-r from-sky-500 to-blue-600 h-full transition-all duration-500 ease-out shadow-[0_0_15px_rgba(14,165,233,0.5)]"
                            style={{ width: `${progressPercentage}%` }}
                        ></div>
                    </div>
                </div>

                {/* Block Status List */}
                <div className="space-y-3">
                    {blocksArray.map((block, index) => (
                        <div
                            key={index}
                            className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${block.status === 'completed'
                                    ? 'bg-green-500/10 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]'
                                    : block.status === 'failed'
                                        ? 'bg-red-500/10 border-red-500/20'
                                        : block.status === 'generating'
                                            ? 'bg-sky-500/10 border-sky-500/30 shadow-[0_0_15px_rgba(14,165,233,0.15)] border-l-4 border-l-sky-500'
                                            : 'bg-white/5 border-white/5 opacity-60'
                                }`}
                        >
                            <div className="flex items-center space-x-4 flex-1">
                                <div className={`p-2 rounded-lg ${
                                    block.status === 'completed' ? 'bg-green-500/20' : 
                                    block.status === 'generating' ? 'bg-sky-500/20' : 
                                    block.status === 'failed' ? 'bg-red-500/20' : 'bg-gray-800'
                                }`}>
                                    {getBlockIcon(block.status)}
                                </div>
                                <div className="flex-1">
                                    <h3 className={`font-medium text-lg ${
                                        block.status === 'generating' ? 'text-sky-300' : 'text-gray-200'
                                    }`}>
                                        <span className="text-gray-500 mr-2 text-sm">Block {block.block_number}</span>
                                        {block.title}
                                    </h3>
                                    {block.error && (
                                        <p className="text-sm text-red-400 mt-1">
                                            {block.error}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <span
                                className={`text-sm font-medium ${block.status === 'completed'
                                        ? 'text-green-400'
                                        : block.status === 'failed'
                                            ? 'text-red-400'
                                            : block.status === 'generating'
                                                ? 'text-blue-400'
                                                : 'text-gray-500'
                                    }`}
                            >
                                {getBlockStatusText(block.status)}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Failed Blocks Warning */}
                {failed_blocks > 0 && (
                    <div className="mt-6 p-4 bg-red-950/20 border border-red-800/50 rounded-lg">
                        <div className="flex items-center space-x-2 text-red-400">
                            <AlertCircle className="w-5 h-5" />
                            <span className="font-medium">
                                {failed_blocks} block{failed_blocks > 1 ? 's' : ''} failed to generate
                            </span>
                        </div>
                        <p className="text-sm text-red-400 mt-2">
                            You can still view successfully generated blocks. Failed blocks can be retried later.
                        </p>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default ContentGenerationProgress;
