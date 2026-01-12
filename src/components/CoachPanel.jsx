import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Loader2, Sparkles, Eraser } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import { askCoach } from '../services/api';

const CoachPanel = ({
  selectedText,
  courseId,
  blockNumber,
  subBlockIndex,
  onClose,
  onAbort  // Callback to trigger abort from parent
}) => {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState(null);

  // Auto-focus input on mount
  const inputRef = useRef(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleAsk = async (customQuestion = null) => {
    // Signal parent to abort any in-flight requests
    onAbort?.();

    setIsLoading(true);
    setError(null);

    try {
      const response = await askCoach({
        course_id: courseId,
        block_number: blockNumber,
        sub_block_index: subBlockIndex,
        selected_text: selectedText,
        user_question: customQuestion || question || "Explain this"
      });

      setAnswer(response.answer);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to get answer');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  const handleClear = () => {
    setAnswer(null);
    setError(null);
    setQuestion('');
    inputRef.current?.focus();
  };

  return (
    <div className="fixed right-0 top-0 bottom-0 w-96 bg-[#111111] border-l border-gray-800 shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5" />
          <h3 className="font-semibold">The Coach</h3>
        </div>
        <button
          onClick={onClose}
          className="hover:bg-blue-800 rounded p-1 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Selected Text or Welcome Message */}
      {selectedText === "Ask me anything about this section" ? (
        <div className="p-4 bg-gray-800 border-b border-gray-700">
          <p className="text-sm text-gray-300">
            👋 Welcome! You can ask me anything about this section, or select specific text for focused help.
          </p>
        </div>
      ) : (
        <div className="p-4 bg-gray-800 border-b border-gray-700">
          <p className="text-xs text-blue-400 font-medium mb-1">SELECTED TEXT</p>
          <p className="text-sm text-gray-300 italic line-clamp-3">
            "{selectedText}"
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="p-4 border-b border-gray-800 space-y-2">
        <button
          onClick={() => handleAsk("Explain this")}
          disabled={isLoading}
          className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Asking...
            </span>
          ) : (
            'Explain/Ask the Coach'
          )}
        </button>
        {(answer || question.trim()) && (
          <button
            onClick={handleClear}
            disabled={isLoading}
            className="w-full px-4 py-2.5 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
          >
            <Eraser className="w-4 h-4" />
            Clear
          </button>
        )}
      </div>

      {/* Explanation Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-[#111111]">
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        )}

        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 text-red-400 text-sm">
            {error}
          </div>
        )}

        {answer && !isLoading && (
          <div className="prose prose-sm prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag="div"
                      className="rounded-lg text-xs"
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className="bg-gray-800 text-blue-400 px-1.5 py-0.5 rounded text-xs" {...props}>
                      {children}
                    </code>
                  );
                },
                p: ({ children }) => (
                  <p className="text-gray-300 leading-relaxed mb-4">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside space-y-2 mb-4 text-gray-300">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside space-y-2 mb-4 text-gray-300">
                    {children}
                  </ol>
                ),
                h1: ({ children }) => (
                  <h1 className="text-2xl font-bold text-white mt-6 mb-3">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-xl font-bold text-white mt-5 mb-2">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-lg font-semibold text-white mt-4 mb-2">
                    {children}
                  </h3>
                ),
                strong: ({ children }) => (
                  <strong className="text-white font-semibold">
                    {children}
                  </strong>
                ),
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 underline"
                  >
                    {children}
                  </a>
                ),
              }}
            >
              {answer}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {/* Custom Question Input */}
      <div className="p-4 border-t border-gray-800 bg-[#111111]">
        <label className="block text-xs font-medium text-gray-400 mb-2">
          Ask any question on this block:
        </label>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="E.g., How does this work with async functions?"
            disabled={isLoading}
            className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50"
          />
          <button
            onClick={() => handleAsk()}
            disabled={isLoading || !question.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CoachPanel;