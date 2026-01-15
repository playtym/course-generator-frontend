import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, PlayCircle, Loader2, FileText, CheckCircle2, Rocket } from 'lucide-react';
import EmailLogin from '../EmailLogin';
import { isAuthenticated } from '../../services/auth';

const HeroSection = () => {
  const navigate = useNavigate();
  const [animationStep, setAnimationStep] = useState(0);

  // Animation Sequence
  useEffect(() => {
    const sequence = [
      { step: 0, duration: 2000 }, // Input/Upload
      { step: 1, duration: 3000 }, // Analyzing/Processing
      { step: 2, duration: 5000 }, // Success (Longer hold)
    ];

    let currentTimeout;
    
    const runSequence = (index) => {
      const nextIndex = (index + 1) % sequence.length;
      const delay = sequence[index].duration;
      
      setAnimationStep(index);
      
      currentTimeout = setTimeout(() => {
        runSequence(nextIndex);
      }, delay);
    };

    runSequence(0);

    return () => clearTimeout(currentTimeout);
  }, []);

  const handleLoginSuccess = () => {
    const redirectUrl = sessionStorage.getItem('redirectAfterLogin');
    if (redirectUrl) {
      sessionStorage.removeItem('redirectAfterLogin');
      navigate(redirectUrl);
    } else {
      navigate('/course');
    }
  };

  return (
    <section className="relative min-h-[90vh] bg-black flex flex-col items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8 pt-20">
      
      {/* Background Ambience (Mistral-style subtle glows) */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-orange-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Nav Overlay */}
      <nav className="absolute top-0 w-full max-w-7xl mx-auto flex justify-between items-center py-6 px-4 sm:px-6 lg:px-8 z-50">
        <div className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
           <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
             <span className="text-black font-serif italic font-bold">D</span>
           </div>
           <span>DeepCoach</span>
        </div>
        {isAuthenticated() && (
             <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-white/10 border border-white/10 hover:bg-white/20 text-white rounded-full transition-all text-sm font-medium backdrop-blur-sm"
          >
            Go to Dashboard
          </button>
        )}
      </nav>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-orange-400 text-sm font-medium mb-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <Sparkles size={14} />
          <span>Built for dense learning</span>
        </div>

        {/* Headline */}
        <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tight text-white leading-[1.1] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
          Knowledge, <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-200 to-white">Synthesized.</span>
        </h1>

        {/* Subhead */}
        <p className="text-xl sm:text-2xl text-gray-400 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
          The enterprise engine for automated training.<br />
          Feed it messy internal docs, get back structured, trackable mastery.
        </p>

        {/* Action Area */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          
          {/* Main CTA - Actually focuses on Login/Start */}
          <div className="w-full max-w-sm relative group">
             <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
             <button 
                onClick={() => navigate('/course')}
                className="relative w-full px-8 py-4 bg-white text-black rounded-lg font-bold text-lg flex items-center justify-center gap-3 hover:transform hover:-translate-y-1 transition-all"
             >
                Start Generating
                <ArrowRight size={20} />
             </button>
          </div>

          <button className="px-8 py-4 bg-transparent border border-white/20 text-white rounded-lg font-bold text-lg hover:bg-white/5 transition-all flex items-center gap-3">
             <PlayCircle size={20} />
             Book Demo
          </button>
        </div>

      </div>

      {/* Floating UI Mockup (Animation Demo) */}
      <div className="mt-24 relative w-full max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
         <div className="relative rounded-xl bg-[#0A0A0A] border border-white/10 aspect-[16/9] shadow-2xl overflow-hidden group">
            {/* Browser Toolbar */}
            <div className="absolute top-0 w-full h-10 bg-[#111] border-b border-white/5 flex items-center px-4 gap-2 z-20">
                <div className="w-3 h-3 rounded-full bg-red-500/20 text-transparent">.</div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/20 text-transparent">.</div>
                <div className="w-3 h-3 rounded-full bg-green-500/20 text-transparent">.</div>
                <div className="ml-4 px-3 py-1 bg-black/50 border border-white/5 rounded text-[10px] text-gray-500 font-mono flex items-center gap-2">
                   <span>deepcoach.ai/generate</span>
                </div>
            </div>

            {/* Application Interface */}
            <div className="absolute inset-0 top-10 flex">
                
                {/* Sidebar - Animate items appearing */}
                <div className="w-64 border-r border-white/5 bg-[#0A0A0A] p-4 hidden md:flex flex-col gap-4">
                    <div className="h-4 w-24 bg-white/10 rounded animate-pulse"></div>
                    <div className="space-y-1 mt-4">
                        {/* Simulated Sidebar Items */}
                        {[1, 2, 3, 4].map((i) => (
                           <div key={i} className={`h-8 w-full rounded flex items-center px-3 gap-2 transition-all duration-500 ${animationStep >= 1 ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'}`} style={{ transitionDelay: `${i * 200}ms` }}>
                                <div className={`w-4 h-4 rounded-full ${animationStep === 2 ? 'bg-orange-500' : 'bg-white/10'}`}></div>
                                <div className="h-2 flex-1 bg-white/5 rounded"></div>
                           </div>
                        ))}
                    </div>
                    <div className="mt-auto opacity-30 space-y-2">
                         <div className="h-2 w-full bg-white/5 rounded"></div>
                         <div className="h-2 w-2/3 bg-white/5 rounded"></div>
                    </div>
                </div>

                {/* Main Stage - Animated Content */}
                <div className="flex-1 bg-black relative flex items-center justify-center p-8">
                    
                    {/* Background Grid */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_50%,transparent_100%)]"></div>

                    {/* Step 0: Upload / Input */}
                    <div className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ${animationStep === 0 ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                        <div className="flex flex-col items-center gap-6">
                            <div className="w-24 h-24 rounded-3xl bg-[#111] border border-white/10 flex items-center justify-center shadow-2xl relative overflow-hidden group">
                                <FileText className="text-gray-400 w-10 h-10 group-hover:text-white transition-colors" />
                                <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            </div>
                            <div className="text-center space-y-2">
                                <h3 className="text-xl font-medium text-white">Importing Knowledge Base</h3>
                                <div className="flex items-center gap-2 text-xs font-mono text-gray-500 bg-[#111] px-4 py-2 rounded-full border border-white/5 shadow-lg">
                                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                                    Uploading "Global_Sales_Playbook_2025.pdf"
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 1: Processing - BENTO GRID ANIMATION */}
                    <div className={`absolute inset-0 p-12 transition-all duration-700 ${animationStep === 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                         <div className="grid grid-cols-2 gap-4 h-full w-full max-w-2xl mx-auto">
                            {/* Card 1: Scanning */}
                            <div className="col-span-2 bg-[#111] border border-white/10 rounded-2xl p-4 relative overflow-hidden flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                                   <Loader2 className="w-6 h-6 text-orange-400 animate-spin" />
                                </div>
                                <div className="space-y-1">
                                    <div className="text-sm text-white font-medium">Deep Scanning</div>
                                    <div className="text-xs text-gray-500">Extracting key compliance protocols...</div>
                                </div>
                                <div className="absolute bottom-0 left-0 h-0.5 bg-orange-500 animate-[shimmer_2s_infinite] w-full"></div>
                            </div>

                            {/* Card 2: Structuring */}
                            <div className="bg-[#111] border border-white/10 rounded-2xl p-4 flex flex-col justify-between overflow-hidden relative">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="text-xs text-gray-500">Structure</div>
                                    <div className="text-xs text-white font-mono">OK</div>
                                </div>
                                <div className="space-y-2">
                                    <div className="h-2 w-3/4 bg-white/10 rounded animate-pulse"></div>
                                    <div className="h-2 w-1/2 bg-white/10 rounded animate-pulse delay-75"></div>
                                    <div className="h-2 w-full bg-white/10 rounded animate-pulse delay-150"></div>
                                </div>
                            </div>

                            {/* Card 3: Quiz Gen */}
                            <div className="bg-[#111] border border-white/10 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/10 blur-xl"></div>
                                <div className="text-xs text-gray-500 mb-2">Assessment</div>
                                <div className="text-2xl font-bold text-white font-mono">12<span className="text-sm text-gray-600 font-sans ml-1">Items</span></div>
                                <div className="mt-2 flex gap-1">
                                    {[1,2,3].map(i => <div key={i} className="h-1 flex-1 bg-orange-500/20 rounded-full overflow-hidden"><div className="h-full bg-orange-500 animate-[slideRight_1s_infinite]" style={{animationDelay: `${i*0.2}s`}}></div></div>)}
                                </div>
                            </div>
                         </div>
                    </div>

                    {/* Step 2: Success (Minimalist) */}
                    <div className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ${animationStep === 2 ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                         <div className="relative p-8 rounded-xl bg-[#0A0A0A] border border-white/10 shadow-2xl flex flex-col items-center gap-6 max-w-xs w-full">
                            {/* Minimalist Icon */}
                            <div className="w-12 h-12 rounded-full bg-orange-500 text-black flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.3)]">
                                <CheckCircle2 size={24} strokeWidth={3} />
                            </div>

                            <div className="text-center space-y-1">
                                <h3 className="text-lg font-bold text-white tracking-tight">Course Ready</h3>
                                <div className="flex items-center gap-2 text-xs font-mono text-gray-500 justify-center">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                    54 employees queued
                                </div>
                            </div>
                            
                            <button className="w-full py-2 bg-white text-black text-xs font-bold uppercase tracking-wider rounded hover:bg-gray-200 transition-colors">
                                Deploy Now
                            </button>
                        </div>
                    </div>

                </div>
            </div>
            
            {/* Hover Reveal: The actual Auth/Start prompt */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-30">
                 <div className="bg-black border border-white/10 p-8 rounded-2xl max-w-sm w-full mx-4 shadow-2xl transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <h4 className="text-white text-lg font-bold mb-4 text-center">Start Your Free Trial</h4>
                    <EmailLogin onSuccess={handleLoginSuccess} />
                 </div>
            </div>
         </div>
      </div>
    </section>
  );
};

export default HeroSection;
