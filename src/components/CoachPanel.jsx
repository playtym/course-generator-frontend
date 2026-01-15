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
    <div className="fixed right-0 top-0 bottom-0 w-96 bg-white dark:bg-[#0A0A0A] border-l border-gray-200 dark:border-white/10 shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-[#0A0A0A] border-b border-gray-100 dark:border-white/5 text-gray-900 dark:text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-gray-400 dark:text-gray-500" />
          <h3 className="font-semibold text-lg tracking-tight">The <span className="text-gray-900 dark:text-white">Coach</span></h3>
        </div>
        <button
          onClick={onClose}
          className="hover:bg-gray-100 dark:hover:bg-white/10 rounded p-1 transition-colors text-gray-400 hover:text-gray-900 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Selected Text or Welcome Message */}
      {selectedText === "Ask me anything about this section" ? (
        <div className="p-4 bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/5">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            👋 Welcome! You can ask me anything about this section, or select specific text for focused help.
          </p>
        </div>
      ) : (
        <div className="p-4 bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/5">
          <p className="text-xs text-gray-500 dark:text-gray-400 font-mono uppercase tracking-wider mb-2">SELECTED TEXT</p>
          <div className="pl-3 border-l-2 border-gray-300 dark:border-gray-600">
            <p className="text-sm text-gray-600 dark:text-gray-300 italic line-clamp-3">
                "{selectedText}"
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="p-4 border-b border-gray-100 dark:border-white/5 space-y-2">
        <button
          onClick={() => handleAsk("Explain this")}
          disabled={isLoading}
          className="w-full px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-black rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed font-bold text-sm tracking-wide border border-transparent"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-white dark:text-black" />
              Processing...
            </span>
          ) : (
            'Explain / Ask Coach'
          )}
        </button>
        {(answer || question.trim()) && (
          <button
            onClick={handleClear}
            disabled={isLoading}
            className="w-full px-4 py-2.5 bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-200 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2 text-sm border border-transparent"
          >
            <Eraser className="w-4 h-4" />
            Clear Context
          </button>
        )}
      </div>

      {/* Explanation Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-white dark:bg-[#0A0A0A]">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="relative">
                <div className="absolute inset-0 bg-gray-200 dark:bg-white/20 blur-xl opacity-20 animate-pulse"></div>
                <Loader2 className="w-8 h-8 text-gray-400 dark:text-gray-600 animate-spin relative z-10" />
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-600 font-mono animate-pulse">ANALYZING CONTEXT...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-500/30 rounded-lg p-3 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {answer && !isLoading && (
          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:text-gray-600 dark:prose-p:text-gray-300 prose-img:rounded-lg prose-headings:text-gray-900 dark:prose-headings:text-white prose-strong:text-gray-900 dark:prose-strong:text-white prose-code:text-gray-800 dark:prose-code:text-gray-200">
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
                      className="rounded-lg text-xs !bg-gray-900 dark:!bg-[#111] !border !border-gray-800 dark:!border-white/10"
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className="bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 px-1.5 py-0.5 rounded text-xs border border-gray-200 dark:border-white/5" {...props}>
                      {children}
                    </code>
                  );
                },
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 underline underline-offset-2"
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
      <div className="p-4 border-t border-gray-100 dark:border-white/5 bg-white dark:bg-[#0A0A0A]">
        <label className="block text-xs font-mono text-gray-500 mb-2 uppercase tracking-wider">
          Ask a follow-up
        </label>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., Give me an example..."
            disabled={isLoading}
            className="flex-1 px-3 py-2 bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-white/30 focus:ring-1 focus:ring-gray-400 dark:focus:ring-white/30 text-sm disabled:opacity-50 transition-all"
          />
          <button
            onClick={() => handleAsk()}
            disabled={isLoading || !question.trim()}
            className="px-3 py-2 bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-white/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-gray-200 dark:border-white/5"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CoachPanel;