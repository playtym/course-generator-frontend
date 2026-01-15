import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Sparkles, BookOpen, Clock, Target, Shield, Zap, FileText, Layers, ChevronRight, Terminal } from 'lucide-react';

const UserInput = ({ onSubmit, loading = false }) => {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [activeMode, setActiveMode] = useState('standard'); // 'standard', 'certification', 'onboarding'
  const [difficulty, setDifficulty] = useState('intermediate');
  const [error, setError] = useState('');
  
  // Auto-resize textarea
  const handleInput = (e) => {
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
    setTopic(e.target.value);
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please provide a topic.');
      return;
    }

    // Append context based on UI selections to the prompt
    // This makes the "App" feel distinct from just a chat wrapper
    let augmentedTopic = topic;
    
    // Add difficulty context
    if (difficulty !== 'intermediate') {
        augmentedTopic += `\n\nContext: Target audience level is ${difficulty}.`;
    }

    // Add Mode context
    if (activeMode === 'certification') {
        augmentedTopic += `\n\nFormat: Create a rigorous certification path with strict learning objectives and comprehensive quizzes.`;
    } else if (activeMode === 'onboarding') {
        augmentedTopic += `\n\nFormat: Create a welcoming, step-by-step onboarding guide. focus on culture and practical first steps.`;
    }

    onSubmit(augmentedTopic.trim(), null);
  };

  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in relative z-10 px-4 md:px-0">
      
      {/* Navigation & Header */}
      <div className="w-full flex justify-between items-center mb-10">
        <button 
          onClick={() => navigate('/dashboard')}
          className="text-gray-500 hover:text-white transition-colors flex items-center gap-2 group"
        >
          <div className="p-2 rounded-full border border-gray-800 bg-gray-900 group-hover:bg-white/10 group-hover:border-white/20 transition-colors">
            <Home className="w-4 h-4 group-hover:text-white" />
          </div>
          <span className="text-sm font-medium opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">Dashboard</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: The "Architect" Interface */}
          <div className="lg:col-span-8 space-y-8">
              <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold tracking-wide uppercase mb-4">
                        <Sparkles className="w-3 h-3" />
                        <span>Course Architect Studio</span>
                  </div>
                  <h1 className="text-5xl md:text-6xl font-bold text-white tracking-tight leading-tight mb-4">
                        Design your <br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-200">curriculum.</span>
                  </h1>
                  <p className="text-gray-400 text-lg max-w-xl font-light leading-relaxed">
                        Transform raw knowledge into a structured learning path. Select a framework and define your objectives.
                  </p>
              </div>

              {/* Input Card */}
              <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-1 shadow-2xl relative group focus-within:ring-1 focus-within:ring-orange-500/30 transition-all">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-3xl pointer-events-none" />
                  
                  <div className="bg-black/50 rounded-[20px] p-6 relative">
                      <div className="mb-4 flex items-center justify-between">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <FileText className="w-3 h-3" /> Project Brief
                            </label>
                             <div className="flex gap-2">
                                <span className="w-2 h-2 rounded-full bg-red-500/20 border border-red-500/50"></span>
                                <span className="w-2 h-2 rounded-full bg-yellow-500/20 border border-yellow-500/50"></span>
                                <span className="w-2 h-2 rounded-full bg-green-500/20 border border-green-500/50"></span>
                             </div>
                      </div>
                      
                      <textarea
                            value={topic}
                            onChange={handleInput}
                            placeholder="Describe the skill, role, or policy you want to teach..."
                            className="w-full bg-transparent text-white text-xl placeholder-gray-700 min-h-[120px] resize-none focus:outline-none scrollbar-thin scrollbar-thumb-gray-800 font-light leading-relaxed"
                            disabled={loading}
                            autoFocus
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    if (topic.trim()) handleSubmit(e);
                                }
                            }}
                        />
                   </div>

                   {/* Controls Bar */}
                   <div className="px-6 pb-4 pt-2 flex items-center justify-between border-t border-white/5 mt-2">
                        <div className="flex items-center gap-4">
                             <button type="button" className="text-gray-500 hover:text-white transition-colors relative group/tooltip">
                                <Layers className="w-5 h-5" />
                                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/tooltip:opacity-100 transition-opacity whitespace-nowrap">Upload Assets</span>
                             </button>
                             <div className="w-px h-4 bg-white/10" />
                             <button type="button" className="text-gray-500 hover:text-white transition-colors relative group/tooltip">
                                <Shield className="w-5 h-5" />
                                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/tooltip:opacity-100 transition-opacity whitespace-nowrap">Add Compliance Rules</span>
                             </button>
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={loading || !topic.trim()}
                            className="flex items-center gap-2 px-6 py-2.5 bg-white text-black rounded-lg font-bold text-sm hover:bg-gray-100 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Generate Blueprint</span>
                                    <ChevronRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                   </div>
              </div>
          </div>

          {/* Right Column: Configuration Panel (The "Not a Chatbot" Signals) */}
          <div className="lg:col-span-4 space-y-6 pt-8">
               
               {/* Mode Selector */}
               <div className="bg-[#111] border border-white/5 rounded-2xl p-5">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Target className="w-4 h-4" /> Learning Framework
                    </h3>
                    <div className="space-y-2">
                        <button 
                            onClick={() => setActiveMode('standard')}
                            className={`w-full text-left p-3 rounded-xl border transition-all ${activeMode === 'standard' ? 'bg-white/10 border-orange-500/50 text-white' : 'bg-transparent border-transparent text-gray-500 hover:bg-white/5'}`}
                        >
                            <div className="font-bold text-sm mb-0.5">Rapid Skill Acquisition</div>
                            <div className="text-xs opacity-70">Optimized for quick, practical learning.</div>
                        </button>
                        <button 
                            onClick={() => setActiveMode('certification')}
                            className={`w-full text-left p-3 rounded-xl border transition-all ${activeMode === 'certification' ? 'bg-white/10 border-orange-500/50 text-white' : 'bg-transparent border-transparent text-gray-500 hover:bg-white/5'}`}
                        >
                            <div className="font-bold text-sm mb-0.5">Professional Certification</div>
                            <div className="text-xs opacity-70">Rigorous structure with extensive testing.</div>
                        </button>
                        <button 
                            onClick={() => setActiveMode('onboarding')}
                            className={`w-full text-left p-3 rounded-xl border transition-all ${activeMode === 'onboarding' ? 'bg-white/10 border-orange-500/50 text-white' : 'bg-transparent border-transparent text-gray-500 hover:bg-white/5'}`}
                        >
                            <div className="font-bold text-sm mb-0.5">Company Onboarding</div>
                            <div className="text-xs opacity-70">Focus on culture, policy, and integration.</div>
                        </button>
                    </div>
               </div>

                {/* Difficulty Selector */}
               <div className="bg-[#111] border border-white/5 rounded-2xl p-5">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Zap className="w-4 h-4" /> Complexity Depth
                    </h3>
                    <div className="flex bg-black rounded-lg p-1 border border-white/5">
                        {['beginner', 'intermediate', 'advanced'].map((level) => (
                             <button
                                key={level}
                                onClick={() => setDifficulty(level)}
                                className={`flex-1 py-2 text-xs font-bold rounded-md capitalize transition-all ${difficulty === level ? 'bg-white/10 text-white shadow-sm' : 'text-gray-600 hover:text-gray-400'}`}
                             >
                                {level}
                             </button>
                        ))}
                    </div>
               </div>

               {/* Recent Templates (Social Proof / Platform feel) */}
               <div>
                   <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-4 ml-1">Popular Templates</h3>
                   <div className="flex flex-wrap gap-2">
                       {['SOC2 Compliance', 'React Hooks', 'SaaS Sales', 'DevOps 101'].map(tag => (
                           <button 
                                key={tag}
                                onClick={() => {
                                    setTopic(tag);
                                    setActiveMode('standard');
                                }}
                                className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
                           >
                               {tag}
                           </button>
                       ))}
                   </div>
               </div>
          </div>
      </div>
    </div>
  );
};

export default UserInput;
