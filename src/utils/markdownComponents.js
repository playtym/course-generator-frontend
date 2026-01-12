import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import MermaidDiagram from '../components/MermaidDiagram';

/**
 * Generates consistent ReactMarkdown component definitions with contextual colors
 * @param {string} accentColor - Tailwind color class for headings and bold text
 * @returns {object} ReactMarkdown components configuration
 */
export function getMarkdownComponents(accentColor = 'text-slate-700') {
  return {
    // Code blocks with syntax highlighting and Mermaid support
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';

      // Handle Mermaid diagrams
      if (!inline && language === 'mermaid') {
        return <MermaidDiagram chart={String(children).replace(/\n$/, '')} />;
      }

      // Handle other code blocks with syntax highlighting
      return !inline && match ? (
        <SyntaxHighlighter
          style={oneDark}
          language={language}
          PreTag="div"
          className="rounded-lg border border-gray-700 my-4 shadow-lg"
          {...props}
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      ) : (
        <code
          className="bg-gray-800 text-blue-300 px-1.5 py-0.5 rounded text-sm font-mono"
          {...props}
        >
          {children}
        </code>
      );
    },

    // Headings - Contextual colors
    h1: ({ children }) => (
      <h1 className={`text-3xl font-bold ${accentColor} mt-6 mb-4`}>
        {children}
      </h1>
    ),
    h3: ({ children }) => (
      <h3 className={`text-xl font-semibold ${accentColor} mt-5 mb-3`}>
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className={`text-lg font-semibold ${accentColor} mt-4 mb-3`}>
        {children}
      </h4>
    ),
    h5: ({ children }) => (
      <h5 className={`text-base font-semibold ${accentColor} mt-3 mb-2`}>
        {children}
      </h5>
    ),
    h6: ({ children }) => (
      <h6 className={`text-sm font-semibold ${accentColor} mt-2 mb-2`}>
        {children}
      </h6>
    ),

    // Paragraphs
    p: ({ children }) => (
      <p className="text-gray-700 leading-relaxed mb-4">
        {children}
      </p>
    ),

    // Lists - Enhanced styling
    ul: ({ children }) => (
      <ul className="list-disc marker:text-gray-400 list-outside space-y-2 mb-6 text-gray-700 ml-6 pl-2">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal marker:text-blue-600 marker:font-bold list-outside space-y-3 mb-6 text-gray-700 ml-6 pl-2">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="pl-2 leading-relaxed">{children}</li>
    ),

    // Links
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:text-blue-800 underline decoration-blue-300 hover:decoration-blue-800 transition-all font-medium"
      >
        {children}
      </a>
    ),

    // Blockquotes - More elegant serif styling
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-blue-200 pl-6 py-4 my-8 bg-blue-50/50 rounded-r-lg italic text-lg text-gray-700 font-serif leading-relaxed shadow-sm">
        {children}
      </blockquote>
    ),

    // Tables
    table: ({ children }) => (
      <div className="overflow-x-auto mb-4 rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-gray-50">{children}</thead>
    ),
    tbody: ({ children }) => (
      <tbody className="bg-white divide-y divide-gray-200">
        {children}
      </tbody>
    ),
    tr: ({ children }) => <tr>{children}</tr>,
    th: ({ children }) => (
      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-3 text-sm text-gray-700">
        {children}
      </td>
    ),

    // Horizontal rule
    hr: () => <hr className="my-6 border-gray-300" />,

    // Images
    img: ({ src, alt }) => (
      <img
        src={src}
        alt={alt}
        className="rounded-lg my-4 max-w-full h-auto border border-gray-200 shadow-sm"
      />
    ),

    // Strong/Bold - Use contextual color for emphasis
    strong: ({ children }) => (
      <strong className={`font-semibold ${accentColor}`}>{children}</strong>
    ),

    // Emphasis/Italic
    em: ({ children }) => (
      <em className="italic text-gray-700">{children}</em>
    ),
  };
}
