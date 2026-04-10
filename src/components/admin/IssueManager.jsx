import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CheckCircle2 } from 'lucide-react';

const IssueManager = ({ issues, resolveIssue }) => {
  const activeIssues = issues.filter(i => i.status === 'active');

  return (
    <div className="flex flex-col h-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Transport & Utilities</h1>
        <p className="text-gray-400 font-light text-sm">Manage open anomalies reported by civic probes.</p>
      </div>

      <div className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden flex-1 shadow-[0_0_20px_rgba(255,255,255,0.02)] flex flex-col">
        <div className="grid grid-cols-5 p-4 border-b border-white/10 bg-white/5 text-xs font-bold text-gray-400 uppercase tracking-widest">
           <div>TICKET ID</div>
           <div>SECTOR</div>
           <div>LOCATION</div>
           <div>TIME</div>
           <div className="text-right">ACTION</div>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto custom-scrollbar flex-1">
          <AnimatePresence>
            {activeIssues.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 text-gray-500 flex flex-col items-center justify-center font-light border border-dashed border-white/10 rounded-2xl"
              >
                 <CheckCircle2 size={48} className="text-green-500/30 mb-4" />
                 All open issues resolved. The grid is stable.
              </motion.div>
            ) : (
              activeIssues.map((issue) => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="grid grid-cols-5 p-4 border border-white/10 rounded-xl bg-white/5 items-center text-sm"
                >
                  <div className="font-mono text-brand-blue font-bold tracking-tight">{issue.id}</div>
                  <div>
                    <span className="font-bold">{issue.type}</span>
                    <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wide">{issue.mode || issue.category}</p>
                  </div>
                  <div className="text-gray-300 font-medium">
                    {issue.location}
                    <p className="text-xs text-gray-500 mt-1 font-light italic truncate max-w-[200px]">"{issue.desc}"</p>
                  </div>
                  <div className="font-mono text-gray-400 text-xs">{issue.time}</div>
                  <div className="text-right">
                    <button 
                      onClick={() => resolveIssue(issue.id)}
                      className="px-4 py-2 bg-green-500/10 hover:bg-green-500 hover:text-black border border-green-500/50 text-green-400 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-2 group"
                    >
                      <Check size={14} className="group-hover:scale-125 transition-transform" />
                      MARK SOLVED
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default IssueManager;
