import React, { useState, useEffect } from 'react';
import { Card } from './ui';
import { Brain, Search, Lightbulb, Cog, Terminal, CheckCircle2 } from 'lucide-react';
import { getAgentProgress } from '../services/api';

const ThinkingIndicator = ({
  stage = 'initial',
  topic = '',
  courseId = null,
  moduleId = null,
  onComplete
}) => {
  const [logs, setLogs] = useState([]);
  
  // Fake "thinking" logs for the demo effect
  const initialLogs = [
      "Initializing search agents...",
      `Parsing context for "${topic.slice(0, 20)}..."`,
      "Identifying core concepts...",
      "Mapping knowledge graph...",
      "Synthesizing learning path..."
  ];

  useEffect(() => {
    if (stage === 'initial') {
        let delay = 0;
        initialLogs.forEach((log, i) => {
            delay += Math.random() * 800 + 400;
            setTimeout(() => {
                setLogs(prev => [...prev, { text: log, id: Date.now(), status: 'done' }]);
                // Last log triggers completion
                if (i === initialLogs.length - 1) {
                    setTimeout(onComplete, 1000);
                }
            }, delay);
        });
    }
  }, [stage]);

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[50vh] animate-fade-in relative z-10">
        
        {/* Visual Pulse */}
        <div className="relative mb-8">
            <div className="absolute inset-0 bg-orange-500 blur-3xl opacity-20 animate-pulse"></div>
            <div className="w-24 h-24 rounded-full border border-orange-500/30 bg-black/50 backdrop-blur-xl flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(249,115,22,0.3)]">
                 <div className="absolute inset-2 border border-amber-500/30 rounded-full animate-spin-slow"></div>
                 <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-orange-500/10 to-transparent animate-spin"></div>
                 <Brain className="w-10 h-10 text-orange-400 animate-pulse" />
            </div>
            
            {/* Orbiting particles */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 animate-spin-slow opacity-30">
                <div className="absolute top-0 left-1/2 w-2 h-2 bg-amber-400 rounded-full blur-[1px]"></div>
            </div>
        </div>

        {/* Status Text */}
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">
            Developing Curriculum
        </h2>
        <p className="text-gray-500 text-sm mb-8">AI Agents are collaborating on your course structure</p>

        {/* Terminal Logs */}
        <div className="w-full bg-black/40 backdrop-blur-md rounded-xl border border-white/10 p-6 font-mono text-xs shadow-2xl overflow-hidden relative group">
            <div className="absolute top-0 left-0 right-0 h-8 bg-white/5 border-b border-white/5 flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                </div>
                <div className="ml-auto text-gray-600 text-[10px] flex items-center gap-1">
                    <Terminal className="w-3 h-3" />
                    agent-executor — zsh
                </div>
            </div>
            
            <div className="mt-6 space-y-2 h-48 overflow-y-auto flex flex-col-reverse scrollbar-thin scrollbar-thumb-gray-800">
                 {logs.length === 0 && (
                     <div className="text-orange-400 animate-pulse">Waiting for tasks...</div>
                 )}
                 {/* Reverse mapping for terminal feel (newest at bottom depending on CSS, but here using flex-col-reverse) */}
                 {[...logs].reverse().map((log) => (
                    <div key={log.id} className="flex items-start gap-2 animate-slide-in">
                        <span className="text-green-500 shrink-0">➜</span>
                        <div className="flex-1">
                            <span className="text-gray-300">{log.text}</span>
                        </div>
                        <CheckCircle2 className="w-3 h-3 text-orange-500 shrink-0 mt-0.5" />
                    </div>
                 ))}
            </div>
            
            {/* Typing cursor at bottom */}
            <div className="mt-2 text-gray-500 flex items-center gap-2 border-t border-white/5 pt-2 opacity-50">
                 <span className="animate-pulse">_</span>
            </div>
        </div>
    </div>
  );
};

export default ThinkingIndicator;