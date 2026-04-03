import React from 'react';
import { motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Share2, MapPin, Calendar, Car } from 'lucide-react';
import { ParkingSession } from '../lib/types';

interface TicketModalProps {
  session: ParkingSession;
  onClose: () => void;
}

const TicketModal: React.FC<TicketModalProps> = ({ session, onClose }) => {
  const qrValue = JSON.stringify({
    id: session.ticketId,
    slot: session.assignedSlot.id,
    plate: session.licensePlate,
    entry: session.entryTime
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#0A0F1E]/90 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-sm bg-white text-[#0A0F1E] rounded-[2rem] overflow-hidden shadow-2xl"
      >
        {/* Ticket Header */}
        <div className="bg-[#0A0F1E] p-6 text-white flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold">Entry Ticket</h3>
            <p className="text-xs text-gray-400 font-['Space_Mono']">{session.ticketId}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ticket Body */}
        <div className="p-8 space-y-8">
          <div className="flex justify-center">
            <div className="p-4 bg-white border-2 border-[#0A0F1E]/5 rounded-2xl shadow-inner">
              <QRCodeSVG value={qrValue} size={180} level="H" includeMargin={true} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Assigned Slot</p>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#00D4FF]" />
                <p className="text-xl font-['Space_Mono'] font-bold">{session.assignedSlot.id}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Vehicle</p>
              <div className="flex items-center gap-2">
                <Car className="w-4 h-4 text-[#00D4FF]" />
                <p className="text-sm font-bold">{session.licensePlate}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Floor / Zone</p>
              <p className="text-sm font-bold">Level {session.assignedSlot.floor} • {session.assignedSlot.zone}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Entry Time</p>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#00D4FF]" />
                <p className="text-sm font-bold">{new Date(session.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
          </div>

          {/* Navigation Instructions */}
          <div className="p-4 bg-[#00D4FF]/5 rounded-2xl border border-[#00D4FF]/10">
            <p className="text-[10px] uppercase font-bold text-[#00D4FF] mb-2">Navigation Guide</p>
            <p className="text-xs text-gray-600 leading-relaxed italic">
              "Enter from Gate 2 → Turn LEFT → Take Elevator to Floor {session.assignedSlot.floor} → 
              Walk 30m straight → Your slot is {session.assignedSlot.id} on your RIGHT."
            </p>
          </div>
        </div>

        {/* Ticket Footer */}
        <div className="p-6 border-t border-dashed border-gray-200 flex gap-3">
          <button className="flex-1 py-3 bg-[#0A0F1E] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            Save
          </button>
          <button className="flex-1 py-3 border border-[#0A0F1E]/10 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>

        {/* Decorative Ticket Notches */}
        <div className="absolute top-1/2 -left-4 w-8 h-8 bg-[#0A0F1E] rounded-full -translate-y-1/2" />
        <div className="absolute top-1/2 -right-4 w-8 h-8 bg-[#0A0F1E] rounded-full -translate-y-1/2" />
      </motion.div>
    </div>
  );
};

export default TicketModal;
