import React from 'react';
import { motion } from 'motion/react';
import { X, CreditCard, Receipt, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ParkingSession } from '../lib/types';

interface ExitFlowProps {
  session: ParkingSession;
  onConfirm: () => void;
  onCancel: () => void;
}

const ExitFlow: React.FC<ExitFlowProps> = ({ session, onConfirm, onCancel }) => {
  const duration = Math.max(1, Math.ceil((new Date().getTime() - new Date(session.entryTime).getTime()) / (1000 * 60 * 60)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="absolute inset-0 bg-[#0A0F1E]/90 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-md bg-[#161B2E] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Exit & Billing</h2>
            <button onClick={onCancel} className="p-2 hover:bg-white/5 rounded-full transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Receipt Card */}
          <div className="bg-white text-[#0A0F1E] rounded-2xl p-6 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Receipt className="w-24 h-24" />
            </div>
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">Transaction ID</p>
                <p className="text-xs font-['Space_Mono'] font-bold">TXN-{Math.random().toString(36).substr(2, 6).toUpperCase()}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-gray-400">Date</p>
                <p className="text-xs font-bold">{new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Vehicle</span>
                <span className="font-bold">{session.licensePlate}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Slot</span>
                <span className="font-bold">{session.assignedSlot.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Duration</span>
                <span className="font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {duration} Hour{duration > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-4 flex justify-between items-center">
              <span className="text-lg font-bold">Total Fee</span>
              <span className="text-3xl font-['Space_Mono'] font-bold text-[#00D4FF] drop-shadow-sm">
                ${session.totalFee?.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Exit Navigation */}
          <div className="p-4 bg-[#00D4FF]/5 rounded-2xl border border-[#00D4FF]/10 mb-8">
            <p className="text-[10px] uppercase font-bold text-[#00D4FF] mb-2 flex items-center gap-2">
              <ArrowRight className="w-3 h-3" />
              Fastest Exit Route
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              "Exit from Slot {session.assignedSlot.id} → Follow GREEN arrows to Gate 3 → 
              Estimated 45s to main road."
            </p>
          </div>

          <div className="space-y-3">
            <button 
              onClick={onConfirm}
              className="w-full py-4 bg-[#00D4FF] text-[#0A0F1E] rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <CreditCard className="w-5 h-5" />
              Pay & Confirm Exit
            </button>
            <p className="text-[10px] text-center text-gray-500 uppercase tracking-widest flex items-center justify-center gap-2">
              <CheckCircle2 className="w-3 h-3 text-green-500" />
              Secure Encrypted Payment
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ExitFlow;
