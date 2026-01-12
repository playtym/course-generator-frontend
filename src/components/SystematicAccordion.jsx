import React, { useMemo } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown, BookOpen, Layers, GitBranch } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { getMarkdownComponents } from '../utils/markdownComponents';

export default function SystematicAccordion({ content }) {
    // We need to parse the content differently for an accordion.
    // Let's assume the content has standard markdown headers.
    // We will split by Level 2 Headers (##)
    
    const sections = useMemo(() => {
        if(!content) return [];
        const lines = content.split('\n');
        const acc = [];
        let currentSection = null;
        
        lines.forEach(line => {
            if (line.trim().startsWith('## ')) {
                if (currentSection) acc.push(currentSection);
                currentSection = {
                    title: line.replace('## ', '').trim(),
                    content: ''
                };
            } else {
                if(currentSection) {
                    currentSection.content += line + '\n';
                } else if (!line.trim()) {
                    // ignore generic empty lines before first header
                } else {
                    // pre-header content, maybe intro?
                    if(!acc.length && !currentSection) {
                        currentSection = { title: 'Introduction', content: line + '\n' };
                    } else if (currentSection) {
                        currentSection.content += line + '\n';
                    }
                }
            }
        });
        if (currentSection) acc.push(currentSection);
        return acc;
    }, [content]);

    return (
        <div className="w-full max-w-4xl mx-auto my-12 font-sans">
             <div className="flex items-center gap-3 mb-6 text-indigo-900 border-b border-indigo-100 pb-2">
                <Layers className="w-6 h-6" />
                <h3 className="text-lg font-bold uppercase tracking-wider">Deep Dive Modules</h3>
            </div>

            <Accordion.Root type="single" defaultValue="item-0" collapsible className="space-y-4">
                {sections.map((section, idx) => (
                    <Accordion.Item 
                        key={idx} 
                        value={`item-${idx}`} 
                        className="group bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all overflow-hidden data-[state=open]:border-indigo-200 data-[state=open]:ring-1 data-[state=open]:ring-indigo-100"
                    >
                        <Accordion.Header className="flex">
                            <Accordion.Trigger className="flex flex-1 items-center justify-between py-4 px-6 text-left bg-white group-hover:bg-gray-50 transition-colors cursor-pointer outline-none">
                                <div className="flex items-center gap-4">
                                    <div className="bg-indigo-50 text-indigo-600 font-bold font-mono w-8 h-8 flex items-center justify-center rounded-md text-sm border border-indigo-100">
                                        {idx + 1}
                                    </div>
                                    <span className="text-lg font-semibold text-gray-800 font-serif group-data-[state=open]:text-indigo-800">
                                        {section.title}
                                    </span>
                                </div>
                                <ChevronDown className="text-gray-400 group-hover:text-gray-600 transition-transform duration-300 group-data-[state=open]:rotate-180" aria-hidden />
                            </Accordion.Trigger>
                        </Accordion.Header>
                        
                        <Accordion.Content className="overflow-hidden data-[state=open]:animate-slideDown data-[state=closed]:animate-slideUp bg-gray-50/50">
                            <div className="px-8 py-6 text-gray-700 leading-relaxed border-t border-gray-100 prose prose-indigo max-w-none">
                                <ReactMarkdown 
                                    remarkPlugins={[remarkGfm]} 
                                    rehypePlugins={[rehypeRaw]}
                                    components={getMarkdownComponents('text-indigo-700')}
                                >
                                    {section.content}
                                </ReactMarkdown>
                            </div>
                        </Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>
        </div>
    );
}
