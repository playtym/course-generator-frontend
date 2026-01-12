import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vsDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import { Loader2, Code, CheckCircle, ArrowLeft, X, AlertCircle } from 'lucide-react';
import { generateExercise, evaluateCode } from '../services/api';

/**
 * ExerciseComponent - VS Code-style split-screen coding exercise interface
 * Left panel: Problem description (light mode)
 * Middle panel: Monaco code editor (dark mode)
 * Right panel: Sliding feedback panel (light mode)
 */
const ExerciseComponent = ({ courseId, blockNumber, onBack }) => {
  const [exercise, setExercise] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [error, setError] = useState(null);

  // Editor ref for triggering layout updates
  const editorRef = useRef(null);

  // Load or generate exercise on mount
  useEffect(() => {
    loadExercise();
  }, [courseId, blockNumber]);

  // Trigger Monaco layout update when feedback panel opens/closes
  useEffect(() => {
    if (editorRef.current) {
      // Small delay to let the CSS transition start
      const timeoutId = setTimeout(() => {
        editorRef.current.layout();
      }, 50);
      return () => clearTimeout(timeoutId);
    }
  }, [showFeedback]);

  const loadExercise = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await generateExercise(courseId, blockNumber);

      if (response.success && response.exercise) {
        setExercise(response.exercise);
        setCode(response.exercise.starter_code || '// Write your code here\n');
      } else {
        setError('Failed to load exercise');
      }
    } catch (err) {
      console.error('Error loading exercise:', err);
      setError(err.response?.data?.detail || 'Failed to load exercise. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await evaluateCode(courseId, blockNumber, code);

      if (response.success && response.evaluation) {
        setEvaluation(response.evaluation);
        setShowFeedback(true);
      } else {
        setError('Failed to evaluate code');
      }
    } catch (err) {
      console.error('Error evaluating code:', err);
      setError(err.response?.data?.detail || 'Failed to evaluate code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTryAgain = () => {
    setShowFeedback(false);
    setEvaluation(null);
    // Keep the code so user can edit and resubmit
  };

  const handleEditorMount = (editor) => {
    editorRef.current = editor;
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-white">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
        <p className="text-lg text-gray-700">Generating exercise...</p>
        <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
      </div>
    );
  }

  // Error state (no exercise loaded)
  if (error && !exercise) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-white p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="font-bold text-red-700 mb-2">Error</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={loadExercise}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={onBack}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Back to Content
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main split-screen layout
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="px-4 py-2 border-b border-gray-200 flex-shrink-0">
        <h1 className="text-sm font-medium text-gray-700">Exercise</h1>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Problem Description (25% width, light mode) */}
        <div className="w-1/4 bg-white border-r border-gray-200 overflow-auto flex-shrink-0">
          <div className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Problem Description</h2>
            <div className="prose prose-sm max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={vsDark}
                        language={match[1]}
                        PreTag="div"
                        className="rounded-lg text-sm my-3"
                        {...props}
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    ) : (
                      <code
                        className="bg-gray-100 text-pink-600 px-1.5 py-0.5 rounded text-sm font-mono"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                  h1: ({ children }) => (
                    <h1 className="text-xl font-bold text-gray-900 mt-4 mb-2">{children}</h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="text-lg font-bold text-gray-800 mt-3 mb-2">{children}</h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-base font-semibold text-gray-800 mt-2 mb-1">{children}</h3>
                  ),
                  p: ({ children }) => (
                    <p className="text-gray-700 leading-relaxed mb-3 text-sm">{children}</p>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-outside ml-4 space-y-1 mb-3 text-gray-700 text-sm">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-outside ml-4 space-y-1 mb-3 text-gray-700 text-sm">{children}</ol>
                  ),
                  li: ({ children }) => (
                    <li className="pl-1">{children}</li>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-gray-900">{children}</strong>
                  ),
                }}
              >
                {exercise?.problem_description || ''}
              </ReactMarkdown>
            </div>
          </div>
        </div>

        {/* Middle Panel - Code Editor (75% or 50% width, dark mode) */}
        <div
          className={`bg-[#1e1e1e] flex flex-col transition-all duration-300 ease-out ${
            showFeedback ? 'w-1/2' : 'w-3/4'
          }`}
        >
          {/* Editor Tab Bar */}
          <div className="bg-[#252526] border-b border-[#3c3c3c] px-4 py-2 flex items-center justify-end flex-shrink-0">
            {submitting && (
              <div className="flex items-center gap-2 text-blue-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-xs">Reviewing...</span>
              </div>
            )}
          </div>

          {/* Monaco Editor */}
          <div className="flex-1 min-h-0">
            <Editor
              height="100%"
              defaultLanguage={exercise?.language || 'python'}
              value={code}
              onChange={(value) => setCode(value || '')}
              theme="vs-dark"
              onMount={handleEditorMount}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 4,
                wordWrap: 'on',
                padding: { top: 16 },
              }}
            />
          </div>
        </div>

        {/* Right Panel - Feedback Sidebar (25% width, slides in) */}
        {showFeedback && evaluation && (
          <div className="w-1/4 bg-white border-l border-gray-200 flex flex-col shadow-2xl animate-slide-in flex-shrink-0">
            {/* Header with close button */}
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
              <h2 className="text-lg font-semibold text-gray-900">Code Review</h2>
              <button
                onClick={handleTryAgain}
                className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded hover:bg-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status Badge */}
            <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
              {evaluation.is_correct ? (
                <div className="flex items-center gap-2 text-green-700 bg-green-50 px-4 py-2 rounded-lg">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Success!</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-amber-700 bg-amber-50 px-4 py-2 rounded-lg">
                  <AlertCircle className="w-5 h-5" />
                  <span className="font-medium">Needs Work</span>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto px-6 py-4">
              {/* Guidance */}
              {evaluation.guidance && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Guidance
                  </h3>
                  <div className="prose prose-sm max-w-none text-gray-700">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => (
                          <p className="text-gray-700 leading-relaxed mb-2 text-sm">{children}</p>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold text-gray-900">{children}</strong>
                        ),
                        code: ({ children }) => (
                          <code className="bg-gray-100 text-pink-600 px-1 py-0.5 rounded text-xs font-mono">{children}</code>
                        ),
                        ul: ({ children }) => (
                          <ul className="list-disc list-outside ml-4 space-y-1 mb-2 text-sm">{children}</ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal list-outside ml-4 space-y-1 mb-2 text-sm">{children}</ol>
                        ),
                        li: ({ children }) => (
                          <li className="text-gray-700">{children}</li>
                        ),
                      }}
                    >
                      {evaluation.guidance}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 px-6 py-4 flex-shrink-0">
              <button
                onClick={handleTryAgain}
                className="w-full bg-blue-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer with action buttons */}
      <div className="bg-gray-50 border-t border-gray-200 px-4 py-2 flex items-center justify-between flex-shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Content</span>
        </button>

        {error && <div className="text-red-600 text-sm">{error}</div>}

        <button
          onClick={handleSubmit}
          disabled={submitting || !code.trim()}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            submitting || !code.trim()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {submitting ? 'Reviewing...' : 'Submit Code'}
        </button>
      </div>
    </div>
  );
};

export default ExerciseComponent;
