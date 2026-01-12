import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUp, Clock, Sparkles, Home, Zap, Terminal } from 'lucide-react';

const UserInput = ({ onSubmit, loading = false }) => {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [timeConstraint, setTimeConstraint] = useState('');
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
    
    // Parse time if manual entry was used
    let timeInMinutes = null;
    if (timeConstraint) {
       timeInMinutes = parseInt(timeConstraint, 10);
    }

    onSubmit(topic.trim(), timeInMinutes);
  };

  const exampleTopics = [
    { text: "Advanced Microservices with K8s", time: 60, icon: "🚀" },
    { text: "GenAI & Transformer Architecture", time: 120, icon: "🧠" },
    { text: "React Performance Patterns", time: 45, icon: "⚡" },
  ];

  const handleExampleClick = (ex) => {
      setTopic(ex.text);
      setTimeConstraint(ex.time);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center animate-fade-in relative z-10 px-4">
      
      {/* Navigation & Header */}
      <div className="w-full flex justify-between items-center mb-12">
        <button 
          onClick={() => navigate('/dashboard')}
          className="text-gray-500 hover:text-white transition-colors flex items-center gap-2 group"
        >
          <div className="p-2 rounded-full border border-gray-800 bg-gray-900 group-hover:bg-primary-900/40 group-hover:border-primary-700/50 transition-colors">
            <Home className="w-4 h-4 group-hover:text-primary-400" />
          </div>
          <span className="text-sm font-medium opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">Dashboard</span>
        </button>
      </div>

      {/* Main Hero Text */}
      <div className="text-center mb-10 space-y-4">
         <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-semibold tracking-wide uppercase backdrop-blur-md">
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span>AI Learning Engine v2.0</span>
         </div>
         <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-b from-white via-white to-gray-500 bg-clip-text text-transparent tracking-tight pb-2">
            What do you want to master?
         </h1>
         <p className="text-gray-400 text-lg max-w-xl mx-auto font-light leading-relaxed">
            I will build a personalized curriculum, generate deep-dive content, and quiz your knowledge.
         </p>
      </div>

      {/* Input Area */}
      <div className="w-full relative group z-10">
        {/* Glow Effects */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-500 rounded-2xl opacity-20 group-hover:opacity-50 blur-lg transition duration-500 animate-border-beam group-focus-within:opacity-75"></div>
        
        <form onSubmit={handleSubmit} className="relative bg-dark-bg/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden transition-colors">
            
            <textarea
                value={topic}
                onChange={handleInput}
                placeholder="Describe your learning goal..."
                className="w-full bg-transparent text-white text-lg placeholder-gray-600 p-6 pr-4 min-h-[80px] max-h-[300px] resize-none focus:outline-none scrollbar-thin scrollbar-thumb-gray-700 font-light"
                style={{ height: '80px' }}
                disabled={loading}
                autoFocus
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (topic.trim()) handleSubmit(e);
                    }
                }}
            />

            {/* Bottom Controls Bar */}
            <div className="flex items-center justify-between px-4 pb-4 pt-2">
                <div className="flex items-center gap-2">
                    <div className="relative group/time">
                        <button type="button" className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${timeConstraint ? 'bg-primary-500/10 border-primary-500/30 text-primary-300' : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'}`}>
                            <Clock className="w-3 h-3" />
                            {timeConstraint ? `${timeConstraint} mins` : 'Set Duration'}
                        </button>
                        
                        {/* Popup Time Picker */}
                        <div className="absolute top-full left-0 mt-2 p-3 bg-dark-card border border-white/10 rounded-xl shadow-xl opacity-0 invisible group-hover/time:opacity-100 group-hover/time:visible transition-all duration-200 w-56 z-20 backdrop-blur-xl">
                             <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-2">Select Duration</p>
                             <div className="grid grid-cols-3 gap-2">
                                 {[15, 30, 45, 60, 90, 120].map(t => (
                                     <button 
                                        key={t} 
                                        type="button"
                                        onClick={() => setTimeConstraint(t)}
                                        className={`text-xs py-1.5 rounded-md transition-colors ${timeConstraint === t ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
                                     >
                                         {t}m
                                     </button>
                                 ))}
                             </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                     {error && <span className="text-red-400 text-xs animate-pulse font-medium">{error}</span>}
                    <button
                        type="submit"
                        disabled={loading || !topic.trim()}
                        className={`p-2 rounded-xl flex items-center justify-center transition-all duration-300 shadow-lg ${
                            topic.trim() ? 'bg-white text-black scale-100 hover:bg-gray-100' : 'bg-white/5 text-gray-600 scale-90'
                        }`}
                    >
                       {loading ? (
                           <Sparkles className="w-5 h-5 animate-spin text-primary-500" />
                       ) : (
                           <ArrowUp className="w-5 h-5" />
                       )}
                    </button>
                </div>
            </div>
        </form>
      </div>

      {/* Suggested Chips */}
      <div className="mt-8 flex flex-wrap justify-center gap-3 animate-slide-up">
        {exampleTopics.map((ex, idx) => (
          <button
            key={idx}
            onClick={() => handleExampleClick(ex)}
            className="group flex items-center gap-2 px-4 py-2 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all duration-300 text-sm text-gray-400 hover:text-gray-200"
          >
            <span className="grayscale group-hover:grayscale-0 transition-all opacity-70 group-hover:opacity-100">{ex.icon}</span>
            <span>{ex.text}</span>
          </button>
        ))}
      </div>
      
       <div className="mt-12 text-center">
        <p className="text-xs text-gray-600 font-mono flex items-center justify-center gap-2 opacity-50">
          <Terminal className="w-3 h-3" />
          Powered by DeepCoach Intelligence
        </p>
      </div>
    </div>
  );
};

export default UserInput;
