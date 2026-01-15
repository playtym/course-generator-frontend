import React from 'react';
import { motion } from 'framer-motion';
import { Database, Server, Smartphone, Globe, Cloud, Lock, Shield, Zap, User, Bot, FileText, Layers, Code, Search, PenTool } from 'lucide-react';

/* --- SHARED PRIMITIVES --- */

// Helper to map keywords to icons
const getIconForLabel = (label) => {
    const l = label.toLowerCase();
    if (l.includes('user') || l.includes('client') || l.includes('student')) return User;
    if (l.includes('ai') || l.includes('bot') || l.includes('llm') || l.includes('gpt')) return Bot;
    if (l.includes('data') || l.includes('db') || l.includes('store')) return Database;
    if (l.includes('server') || l.includes('api') || l.includes('cloud')) return Cloud;
    if (l.includes('code') || l.includes('dev')) return Code;
    if (l.includes('search') || l.includes('scan')) return Search;
    if (l.includes('write') || l.includes('edit')) return PenTool;
    if (l.includes('file') || l.includes('doc')) return FileText;
    if (l.includes('layout') || l.includes('ui')) return Layers;
    return Zap; // Default
};

const ConnectionLine = ({ angle = 0, length = 120, delay = 0, active = true, color = "bg-indigo-500" }) => {
  return (
    <div 
      className="absolute top-1/2 left-1/2 h-[2px] bg-zinc-200 dark:bg-white/10 origin-left -z-10"
      style={{ 
        width: `${length}px`, 
        transform: `translateY(-50%) rotate(${angle}deg)` 
      }}
    >
      {/* The moving "Data Packet" */}
      {active && (
        <motion.div
          className={`absolute top-0 left-0 h-full w-6 ${color} rounded-full shadow-[0_0_8px_currentColor]`}
          initial={{ left: "0%", opacity: 0 }}
          animate={{ 
            left: ["0%", "100%"],
            opacity: [0, 1, 1, 0]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "linear",
            delay: delay
          }}
        />
      )}
    </div>
  );
};

const Node = ({ icon: Icon, label, status = "active", color = "bg-white dark:bg-zinc-800" }) => (
  <motion.div 
    className={`relative z-10 flex flex-col items-center justify-center w-14 h-14 ${color} rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-700`}
    whileHover={{ scale: 1.05 }}
    initial={{ scale: 0.9, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ duration: 0.5 }}
  >
    <Icon className={`w-6 h-6 ${status === 'active' ? 'text-indigo-500' : 'text-zinc-400'}`} />
    <span className="absolute -bottom-6 text-[10px] font-bold uppercase tracking-wider text-zinc-400 whitespace-nowrap">{label}</span>
    
    {status === 'processing' && (
        <span className="absolute top-0 right-0 w-3 h-3 bg-amber-400 rounded-full border-2 border-white dark:border-zinc-900 animate-pulse" />
    )}
  </motion.div>
);

/* --- SCENES --- */

const GenericSequenceScene = ({ steps = [] }) => {
    // Limit to 4 steps for layout reasons
    const safeSteps = steps.slice(0, 4);

    return (
        <div className="relative w-full h-full flex items-center justify-center gap-4 md:gap-8 px-4">
             {safeSteps.map((step, idx) => (
                 <React.Fragment key={idx}>
                     {/* The Node */}
                     <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: idx * 0.4, type: "spring" }}
                        className="relative z-10"
                     >
                         <div className="flex flex-col items-center justify-center w-20 h-20 bg-white dark:bg-zinc-800 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-700">
                            {/* Auto-select icon based on keyword */}
                            {(() => {
                                const Icon = getIconForLabel(step);
                                return <Icon className="w-8 h-8 text-indigo-500 mb-1" strokeWidth={1.5} />;
                            })()}
                            <span className="text-[10px] text-center font-bold uppercase tracking-wider text-zinc-500 px-1 leading-tight">{step}</span>
                         </div>
                     </motion.div>

                     {/* The Arrow (if not last) */}
                     {idx < safeSteps.length - 1 && (
                         <div className="relative flex-1 h-[2px] bg-zinc-200 dark:bg-zinc-700 min-w-[40px] max-w-[80px]">
                              <motion.div
                                  className="absolute top-0 left-0 h-full w-1/2 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                                  initial={{ x: "-100%", opacity: 0 }}
                                  animate={{ x: "200%", opacity: [0, 1, 0] }}
                                  transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.4 }}
                              />
                         </div>
                     )}
                 </React.Fragment>
             ))}
        </div>
    );
};

const ServerFlowScene = () => (
    <div className="relative w-full h-full flex items-center justify-center">
        {/* Central Hub */}
        <div className="relative">
             <motion.div 
                 animate={{ boxShadow: ["0 0 0px rgba(99, 102, 241, 0)", "0 0 20px rgba(99, 102, 241, 0.3)", "0 0 0px rgba(99, 102, 241, 0)"] }}
                 transition={{ duration: 2, repeat: Infinity }}
                 className="rounded-xl"
             >
                <Node icon={Server} label="Core API" status="processing" color="bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800" />
             </motion.div>

             {/* Star Topology */}
             <ConnectionLine angle={0} length={100} delay={0} />
             <div className="absolute top-1/2 -right-[115px] -translate-y-1/2"><Node icon={Globe} label="CDN" /></div>

             <ConnectionLine angle={180} length={100} delay={1} color="bg-emerald-500" />
             <div className="absolute top-1/2 -left-[115px] -translate-y-1/2"><Node icon={Database} label="DB" /></div>

             <ConnectionLine angle={90} length={80} delay={0.5} />
             <div className="absolute -bottom-[95px] left-1/2 -translate-x-1/2"><Node icon={Smartphone} label="Client" /></div>
        </div>
    </div>
);

const SyncScene = () => (
    <div className="relative w-full h-full flex items-center justify-center gap-24">
         <Node icon={Smartphone} label="Local" />
         
         {/* Bi-directional Flow */}
         <div className="relative w-24 h-[2px] bg-zinc-200 dark:bg-white/10">
             <motion.div 
                className="absolute top-0 left-0 w-4 h-full bg-indigo-500 rounded-full"
                animate={{ left: ["0%", "100%"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
             />
             <motion.div 
                className="absolute top-0 left-0 w-4 h-full bg-emerald-500 rounded-full"
                animate={{ left: ["100%", "0%"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.75 }}
             />
         </div>

         <Node icon={Cloud} label="Cloud" color="bg-indigo-50 dark:bg-indigo-900/20" />
    </div>
);

const SecurityScene = () => (
    <div className="relative w-full h-full flex items-center justify-center">
         <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute w-48 h-48 border-2 border-dashed border-indigo-200 dark:border-indigo-900/30 rounded-full"
         />
         <div className="relative z-10">
             <Node icon={Shield} label="Firewall" color="bg-emerald-50 dark:bg-emerald-900/20" />
             <motion.div 
                className="absolute -top-6 left-1/2 -translate-x-1/2"
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ repeat: Infinity, duration: 2 }}
             >
                 <Lock size={16} className="text-emerald-500" />
             </motion.div>
         </div>
    </div>
);

/* --- MAIN COMPONENT --- */

const ProcessVisualization = ({ type = 'server-flow', data = [] }) => {
    const renderScene = () => {
        switch(type) {
            case 'sync': return <SyncScene />;
            case 'security': return <SecurityScene />;
            case 'process-flow': return <GenericSequenceScene steps={data} />;
            case 'server-flow':
            default: return <ServerFlowScene />;
        }
    };

    return (
        <div className="w-full h-full min-h-[250px] bg-white/50 dark:bg-black/20 rounded-xl overflow-hidden relative select-none">
            {/* Background Grid */}
            <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.1]" 
                style={{ 
                    backgroundImage: `linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)`, 
                    backgroundSize: '20px 20px' 
                }} 
            />
            
            {renderScene()}
            
            <div className="absolute bottom-3 right-3 text-[10px] font-mono text-zinc-400">
                Generated Visualization
            </div>
        </div>
    );
};

export default ProcessVisualization;