import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity } from 'lucide-react';
import { ParkingEvent } from '../lib/types';
import { cn } from '../lib/utils';

interface LiveFeedProps {
  events: ParkingEvent[];
}

const LiveFeed: React.FC<LiveFeedProps> = ({ events }) => {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl flex flex-col h-[400px] backdrop-blur-sm">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#00D4FF]" />
          <h3 className="text-sm font-bold uppercase tracking-wider">Live System Feed</h3>
        </div>
        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <AnimatePresence initial={false}>
          {events.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex items-start gap-3 group"
            >
              <div className={cn(
                "w-1.5 h-1.5 rounded-full mt-1.5 shrink-0",
                event.type === 'available' && "bg-green-500",
                event.type === 'occupied' && "bg-red-500",
                event.type === 'exit' && "bg-gray-400"
              )} />
              <div>
                <p className="text-xs text-gray-300 leading-relaxed group-hover:text-white transition-colors">
                  {event.message}
                </p>
                <span className="text-[9px] font-['Space_Mono'] text-gray-500">
                  {event.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {events.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-2">
            <Activity className="w-8 h-8 opacity-20" />
            <p className="text-xs italic">Waiting for system events...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveFeed;
