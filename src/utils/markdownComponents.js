import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import MermaidDiagram from '../components/MermaidDiagram';
import { CheckCircle2, AlertCircle, Info, FileText } from 'lucide-react';

/**
 * Generates consistent ReactMarkdown component definitions with contextual colors
 * "High-Fidelity Editorial" Design System
 */
export function getMarkdownComponents(accentColor = 'text-slate-700', options = {}) {
  const { bareDiagrams = false } = options;
  
  // Helper for dynamic accent colors in headers/UI
  // Extract color name if possible, or default to indigo
  const getAccentClass = () => accentColor || 'text-indigo-600 dark:text-indigo-400';

  return {
    // Pre tag - Pass through children to avoid double wrapping with code component
    pre: ({ children }) => <>{children}</>,

    // Code blocks with syntax highlighting and Mermaid support
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';

      // Handle Mermaid diagrams
      if (!inline && language === 'mermaid') {
        const chartCode = String(children).replace(/\n$/, '');
        console.log('Mermaid code block detected, chart code:', chartCode);
        return <MermaidDiagram chart={chartCode} />;
      }

      // Handle other code blocks with syntax highlighting
      return !inline && match ? (
        <div className="relative group my-6 overflow-hidden rounded-xl bg-[#0d1117] border border-gray-800/50 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 bg-[#161b22] border-b border-gray-800">
                <div className="flex gap-1.5 opacity-100">
                    <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
                    <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
                    <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
                </div>
                <div className="text-xs text-white/40 font-mono font-medium tracking-wide uppercase">
                    {language}

                </div>
            </div>
            <SyntaxHighlighter
                style={oneDark}
                language={language}
                PreTag="div"
                className="!m-0 !rounded-none !bg-[#0d1117] !p-6 text-[14px] leading-7 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10 hover:scrollbar-thumb-white/20"
                customStyle={{ backgroundColor: 'transparent' }}
                {...props}
            >
                {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
        </div>
      ) : (
        <code
          className="bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 px-1.5 py-0.5 rounded text-[13px] font-mono border border-gray-200 dark:border-white/10 align-middle"
          {...props}
        >
          {children}
        </code>
      );
    },

    // Headings - Editorial Hierarchy
    h1: ({ children }) => (
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-10 mb-6 tracking-tight leading-tight border-b border-gray-100 dark:border-white/10 pb-4 first:mt-0">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className={`text-2xl font-bold ${getAccentClass()} mt-10 mb-5 tracking-tight leading-snug flex items-center gap-3`}>
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-3 leading-snug tracking-tight">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 mt-6 mb-2 uppercase tracking-widest opacity-80 border-l-2 border-indigo-500 pl-3">
        {children}
      </h4>
    ),

    // Paragraphs - Optimized for long-form reading
    // Check if children contain block elements (img, figure, div) to avoid nesting errors
    p: ({ children }) => {
      // Check if paragraph contains block-level elements
      const hasBlockElements = React.Children.toArray(children).some(child => {
        if (React.isValidElement(child)) {
          const type = child.type;
          // Check if it's a figure, div, or img that might render as a block element
          return type === 'figure' || type === 'div' || 
                 (typeof type === 'function' && type.name === 'img');
        }
        return false;
      });

      // If it contains block elements, render as div instead of p to avoid nesting errors
      if (hasBlockElements) {
        return (
          <div className="text-slate-900 dark:text-gray-200 leading-7 mb-5 text-[16px] max-w-none text-pretty">
            {children}
          </div>
        );
      }

      return (
        <p className="text-slate-900 dark:text-gray-200 leading-7 mb-5 text-[16px] max-w-none text-pretty">
          {children}
        </p>
      );
    },

    // Lists - Tighter, cleaner spacing with custom markers effectively
    ul: ({ children }) => (
      <ul className="space-y-2 mb-6 text-slate-900 dark:text-gray-200 ml-2 text-[16px]">
        {React.Children.map(children, (child) => {
            if (React.isValidElement(child)) {
                return React.cloneElement(child, { ordered: false });
            }
            return child;
        })}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="space-y-2 mb-6 text-slate-900 dark:text-gray-200 ml-2 text-[16px] counter-reset-ol">
        {React.Children.map(children, (child, index) => {
            if (React.isValidElement(child)) {
                return React.cloneElement(child, { ordered: true, index: index + 1 });
            }
            return child;
        })}
      </ol>
    ),
    li: ({ children, ordered, index }) => (
      <li className="flex items-start gap-3 pl-1 leading-7">
        <span className={`shrink-0 mt-2 w-1.5 h-1.5 rounded-full flex items-center justify-center ${ordered ? 'w-5 h-5 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold mt-[2px]' : 'bg-gray-300 dark:bg-gray-600 mt-[10px]'}`}>
            {ordered ? `${index}.` : null}
        </span>
        <div className="flex-1">{children}</div>
      </li>
    ),

    // Links - High visibility
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-0.5 hover:underline decoration-indigo-200 dark:decoration-indigo-800 underline-offset-4 transition-all"
      >
        {children}
      </a>
    ),

    // Blockquotes - Editorial "Pull Quote" or "Note" style
    blockquote: ({ children }) => (
      <blockquote className="relative p-6 my-8 bg-gradient-to-br from-indigo-50/50 to-white/50 dark:from-indigo-900/10 dark:to-white/5 rounded-2xl border-l-4 border-indigo-400 dark:border-indigo-500 text-slate-800 dark:text-gray-200 italic text-lg leading-relaxed shadow-sm">
        <div className="absolute top-4 left-4 text-4xl text-indigo-200 dark:text-indigo-800 opacity-30 font-serif leading-none h-4">“</div>
        <div className="relative z-10 pl-6">{children}</div>
      </blockquote>
    ),

    // Tables - Distinct data presentation
    table: ({ children }) => (
      <div className="overflow-hidden mb-8 rounded-xl border border-gray-200 dark:border-white/10 shadow-sm ring-1 ring-black/5 dark:ring-white/5">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-white/10">
            {children}
            </table>
        </div>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-gray-50/80 dark:bg-white/5 backdrop-blur-sm">{children}</thead>
    ),
    tbody: ({ children }) => (
      <tbody className="bg-white dark:bg-transparent divide-y divide-gray-200 dark:divide-white/10">
        {children}
      </tbody>
    ),
    th: ({ children }) => (
      <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-3 text-sm text-slate-900 dark:text-gray-200 whitespace-pre-wrap leading-6">
        {children}
      </td>
    ),

    // Separators
    hr: () => (
        <div className="flex items-center gap-4 my-10 opacity-20">
            <div className="h-px bg-current flex-1 text-gray-300 dark:text-gray-600" />
            <div className="text-gray-300 dark:text-gray-600">***</div>
            <div className="h-px bg-current flex-1 text-gray-300 dark:text-gray-600" />
        </div>
    ),

    // Rich Multimedia Image Frame
    img: ({ src, alt }) => (
        <figure className="my-10 group">
            <div className="rounded-xl overflow-hidden shadow-2xl border border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5 relative transform transition-all hover:scale-[1.01] duration-500">
                <div className="absolute inset-0 ring-1 ring-black/5 dark:ring-white/10 rounded-xl z-10 pointer-events-none"></div>
                <img
                    src={src}
                    alt={alt}
                    className="w-full h-auto object-cover relative z-0"
                    loading="lazy"
                />
            </div>
            {alt && <figcaption className="mt-3 text-center text-sm font-medium text-gray-500 dark:text-gray-400 tracking-wide">{alt}</figcaption>}
        </figure>
    ),

    // Strong/Bold
    strong: ({ children }) => (
      <strong className="font-bold text-gray-900 dark:text-white drop-shadow-sm decoration-indigo-200 dark:decoration-indigo-800 decoration-2 underline-offset-2">{children}</strong>
    ),
    
    // Del/Strikethrough
    del: ({ children }) => (
        <span className="line-through opacity-50 decoration-2 decoration-red-400/50">{children}</span>
    )
  };
}
