import React from 'react';
import { motion } from 'motion/react';
import { ParkingSlot } from '../lib/types';
import { cn } from '../lib/utils';

interface ParkingMapProps {
  slots: ParkingSlot[];
  assignedSlotId?: string;
}

const ParkingMap: React.FC<ParkingMapProps> = ({ slots, assignedSlotId }) => {
  const assignedSlot = slots.find(s => s.id === assignedSlotId);

  return (
    <div className="relative w-full h-[500px] bg-white/5 rounded-xl overflow-hidden cursor-grab active:cursor-grabbing">
      <div className="absolute inset-0 grid grid-cols-10 grid-rows-6 gap-2 p-8">
        {slots.filter(s => s.floor === 1).map((slot) => (
          <motion.div
            key={slot.id}
            layoutId={slot.id}
            className={cn(
              "relative group rounded-md border transition-all duration-500 flex flex-col items-center justify-center p-2",
              slot.status === 'available' && "bg-green-500/10 border-green-500/30 hover:bg-green-500/20",
              slot.status === 'occupied' && "bg-red-500/10 border-red-500/30",
              slot.status === 'reserved' && "bg-yellow-500/10 border-yellow-500/30",
              slot.status === 'your-slot' && "bg-[#00D4FF]/20 border-[#00D4FF] shadow-[0_0_15px_rgba(0,212,255,0.3)]",
              slot.type === 'ev-charging' && slot.status === 'available' && "bg-purple-500/10 border-purple-500/30",
              slot.type === 'handicap' && slot.status === 'available' && "bg-orange-500/10 border-orange-500/30"
            )}
          >
            <span className="text-[8px] font-['Space_Mono'] text-gray-500 mb-1">{slot.id}</span>
            <div className={cn(
              "w-full h-1 rounded-full",
              slot.status === 'available' && "bg-green-500",
              slot.status === 'occupied' && "bg-red-500",
              slot.status === 'reserved' && "bg-yellow-500",
              slot.status === 'your-slot' && "bg-[#00D4FF]",
              slot.type === 'ev-charging' && "bg-purple-500",
              slot.type === 'handicap' && "bg-orange-500"
            )} />

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 bg-[#161B2E] border border-white/10 rounded-lg p-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10 shadow-xl">
              <p className="text-[10px] font-bold text-white">{slot.id}</p>
              <div className="flex justify-between mt-1">
                <span className="text-[8px] text-gray-400 uppercase">Size</span>
                <span className="text-[8px] font-bold text-[#00D4FF]">{slot.size}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[8px] text-gray-400 uppercase">Type</span>
                <span className="text-[8px] font-bold text-gray-200">{slot.type}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Navigation Path Animation */}
      {assignedSlot && (
        <svg className="absolute inset-0 pointer-events-none w-full h-full">
          <motion.path
            d="M 50 450 L 50 300 L 200 300 L 200 150 L 400 150"
            fill="none"
            stroke="#00D4FF"
            strokeWidth="3"
            strokeDasharray="8 8"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
          <motion.circle
            r="6"
            fill="#00D4FF"
            initial={{ offset: 0 }}
            animate={{ offset: 1 }}
          >
            <animateMotion
              dur="2s"
              repeatCount="indefinite"
              path="M 50 450 L 50 300 L 200 300 L 200 150 L 400 150"
            />
          </motion.circle>
        </svg>
      )}
    </div>
  );
};

export default ParkingMap;
