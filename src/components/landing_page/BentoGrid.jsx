// src/components/landing_page/BentoGrid.jsx
import React from 'react';
import { 
  FileText, 
  FileCode, 
  GitBranch, 
  MonitorPlay, 
  Send, 
  ShieldCheck,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

const BentoItem = ({ title, description, icon: Icon, className, children, headerAction }) => (
  <div className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] p-6 hover:border-white/20 transition-all duration-300 group ${className}`}>
    <div className="relative z-10 flex flex-col h-full">
      <div className="flex justify-between items-start mb-6">
          <div className="inline-flex items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 group-hover:text-white group-hover:bg-white/10 transition-colors">
            <Icon size={20} className="stroke-[1.5]" />
          </div>
          {headerAction}
      </div>
      
      <h3 className="text-lg font-bold text-white mb-2 tracking-tight">{title}</h3>
      <p className="text-sm text-gray-400 leading-relaxed mb-6">{description}</p>
      
      <div className="mt-auto">
        {children}
      </div>
    </div>
  </div>
);

const BentoGrid = () => {
  return (
    <section className="bg-black py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Scale your team's <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-200">collective intelligence</span>
          </h2>
          <p className="text-xl text-gray-400 font-light">
            Turn messy internal documentation into structured, interactive training programs. 
            Automate onboarding, compliance, and upskilling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Main Feature: Ingestion */}
          <BentoItem 
            title="Docs to Mastery" 
            description="Drag and drop PDFs, Notion pages, or Loom videos. Our engine synthesizes your scattered knowledge into trackable paths."
            icon={FileText}
            className="md:col-span-2 lg:col-span-2 min-h-[320px]"
          >
             <div className="w-full h-full bg-[#111] rounded-xl border border-white/5 p-4 relative overflow-hidden group-hover:border-white/10 transition-colors">
                {/* Mock File List */}
                <div className="space-y-3">
                   <div className="flex items-center gap-3 p-2 rounded bg-white/5 border border-white/5">
                      <div className="w-8 h-8 rounded bg-red-900/20 flex items-center justify-center border border-red-500/20 text-[10px] text-red-400 font-mono">PDF</div>
                      <div className="flex-1 min-w-0">
                          <div className="text-xs text-gray-300 truncate font-medium">Q3_Sales_Playbook_Final.pdf</div>
                          <div className="text-[10px] text-green-400 flex items-center gap-1 mt-0.5"><CheckCircle2 size={10} /> Processed</div>
                      </div>
                   </div>
                   <div className="flex items-center gap-3 p-2 rounded bg-white/5 border border-white/5 opacity-60">
                      <div className="w-8 h-8 rounded bg-blue-900/20 flex items-center justify-center border border-blue-500/20 text-[10px] text-blue-400 font-mono">MD</div>
                      <div className="flex-1 min-w-0">
                          <div className="text-xs text-gray-300 truncate font-medium">Engineering_Onboarding.md</div>
                          <div className="text-[10px] text-gray-500 mt-0.5">Queueing...</div>
                      </div>
                   </div>
                </div>

                {/* Animated Arrow */}
                <div className="absolute right-4 bottom-4 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    <ArrowRight size={16} />
                </div>
             </div>
          </BentoItem>

          {/* Feature 2: Wiki Compatible */}
          <BentoItem 
            title="Wiki Compatible" 
            description="Edit in standard Markdown. Syncs perfectly with your internal wikis."
            icon={FileCode}
            className="md:col-span-1 lg:col-span-1"
          >
             <div className="mt-2 p-3 bg-[#111] rounded border border-white/5 font-mono text-[10px] text-gray-400 leading-relaxed">
                <span className="text-blue-400"># Onboarding</span><br/>
                <span className="text-gray-500">## Week 1</span><br/>
                - [x] <span className="text-white">Setup Env</span><br/>
                - [ ] <span className="text-white">Read Docs</span>
             </div>
          </BentoItem>

          {/* Feature 3: Visual SOPs */}
          <BentoItem 
            title="Visual SOPs" 
            description="Auto-generate flowcharts from text-based process docs."
            icon={GitBranch}
            className="md:col-span-1 lg:col-span-1"
          >
             <div className="mt-2 h-24 relative opacity-60 grayscale group-hover:grayscale-0 transition-all">
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-8 border border-white/20 rounded bg-[#111] flex items-center justify-center text-[8px]">Start</div>
                <div className="absolute top-10 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-white/20"></div>
                <div className="absolute top-14 left-1/4 w-16 h-8 border border-white/20 rounded bg-[#111] flex items-center justify-center text-[8px]">Approve</div>
                <div className="absolute top-14 right-1/4 w-16 h-8 border border-white/20 rounded bg-[#111] flex items-center justify-center text-[8px]">Reject</div>
             </div>
          </BentoItem>

          {/* Feature 4: Focus Mode */}
          <BentoItem 
            title="Focus Mode" 
            description="Distraction-free training that respects employees' time."
            icon={MonitorPlay}
            className="md:col-span-1 lg:col-span-1"
          >
              <div className="mt-2 flex items-center gap-2">
                 <div className="h-1.5 flex-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-orange-500 rounded-full"></div>
                 </div>
                 <span className="text-[10px] font-mono text-gray-400">65%</span>
              </div>
          </BentoItem>
          
          {/* Feature 5: Assignment */}
          <BentoItem 
            title="Instant Assignment" 
            description="Assign via Email or Slack. No complex LMS logins required."
            icon={Send}
            className="md:col-span-1 lg:col-span-1"
          >
             <div className="mt-2 flex -space-x-2">
                {[1,2,3].map(i => (
                    <div key={i} className="w-6 h-6 rounded-full bg-white/10 border border-black ring-2 ring-black flex items-center justify-center text-[8px] text-white">
                        {String.fromCharCode(64+i)}
                    </div>
                ))}
                <div className="w-6 h-6 rounded-full bg-white text-black border border-black ring-2 ring-black flex items-center justify-center text-[8px] font-bold">+</div>
             </div>
          </BentoItem>

           {/* Feature 6: Assessment */}
           <BentoItem 
            title="Skills Verification" 
            description="Custom quizzes and coding sandboxes to verify understanding."
            icon={ShieldCheck}
            className="md:col-span-2 lg:col-span-2"
          >
             <div className="mt-4 flex gap-2">
                 <span className="px-2 py-1 rounded bg-green-500/10 text-green-400 text-[10px] border border-green-500/20 flex items-center gap-1">
                    <CheckCircle2 size={10} /> Verified
                 </span>
                 <span className="px-2 py-1 rounded bg-white/5 text-gray-400 text-[10px] border border-white/10">
                    Pass Rate: 94%
                 </span>
             </div>
          </BentoItem>
        </div>
      </div>
    </section>
  );
};

export default BentoGrid;
