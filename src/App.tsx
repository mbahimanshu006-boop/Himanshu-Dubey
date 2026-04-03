import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Car, 
  Map as MapIcon, 
  Clock, 
  Ticket, 
  Settings, 
  Zap, 
  Accessibility, 
  ChevronRight, 
  Info,
  Navigation,
  LogOut,
  Activity,
  Search
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { cn } from '@/src/lib/utils';
import { 
  ParkingSlot, 
  ParkingSession, 
  ParkingEvent, 
  VehicleSize 
} from '@/src/lib/types';
import { 
  generateInitialSlots, 
  findOptimalSlot, 
  VEHICLE_CONFIGS,
  calculateFee 
} from '@/src/lib/parkingEngine';

// Components
import ParkingMap from './components/ParkingMap';
import LiveFeed from './components/LiveFeed';
import TicketModal from './components/TicketModal';
import ExitFlow from './components/ExitFlow';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [session, setSession] = useState<ParkingSession | null>(null);
  const [events, setEvents] = useState<ParkingEvent[]>([]);
  const [showTicket, setShowTicket] = useState(false);
  const [showExit, setShowExit] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Entry Flow State
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('Sedan / SUV');
  const [licensePlate, setLicensePlate] = useState('');
  const [needsAccessibility, setNeedsAccessibility] = useState(false);
  const [isEV, setIsEV] = useState(false);

  // Initialize
  useEffect(() => {
    const savedSession = localStorage.getItem('parkSense_session');
    if (savedSession) {
      setSession(JSON.parse(savedSession));
    }

    setSlots(generateInitialSlots());

    const timer = setTimeout(() => setIsLoading(false), 1500);
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);

    return () => {
      clearTimeout(timer);
      clearInterval(clock);
    };
  }, []);

  // Real-time Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setSlots(prev => prev.map(slot => {
        if (slot.status === 'your-slot') return slot;
        if (Math.random() > 0.95) {
          const newStatus = slot.status === 'available' ? 'occupied' : 'available';
          
          // Add event
          const newEvent: ParkingEvent = {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date(),
            message: `Slot ${slot.id} just became ${newStatus.toUpperCase()}`,
            type: newStatus === 'available' ? 'available' : 'occupied'
          };
          setEvents(e => [newEvent, ...e].slice(0, 20));
          
          return { ...slot, status: newStatus };
        }
        return slot;
      }));
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    return {
      total: slots.length,
      available: slots.filter(s => s.status === 'available').length,
      occupied: slots.filter(s => s.status === 'occupied').length,
      reserved: slots.filter(s => s.status === 'reserved').length,
      ev: slots.filter(s => s.type === 'ev-charging').length,
      handicap: slots.filter(s => s.type === 'handicap').length,
      percent: Math.round((slots.filter(s => s.status === 'occupied').length / slots.length) * 100)
    };
  }, [slots]);

  const handleCheckIn = () => {
    const config = VEHICLE_CONFIGS[selectedVehicle];
    const optimalSlot = findOptimalSlot(slots, config.size, isEV, needsAccessibility);

    if (!optimalSlot) {
      alert("No suitable slots available for your vehicle size/requirements.");
      return;
    }

    const newSession: ParkingSession = {
      ticketId: `PS-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      licensePlate: licensePlate || `ABC-${Math.floor(Math.random() * 9000) + 1000}`,
      vehicleType: selectedVehicle,
      vehicleSize: config.size,
      assignedSlot: { ...optimalSlot, status: 'your-slot' },
      entryTime: new Date().toISOString(),
      exitTime: null,
      totalFee: null
    };

    setSession(newSession);
    localStorage.setItem('parkSense_session', JSON.stringify(newSession));
    
    setSlots(prev => prev.map(s => s.id === optimalSlot.id ? { ...s, status: 'your-slot' } : s));
    
    const newEvent: ParkingEvent = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      message: `${newSession.licensePlate} entered - assigned ${optimalSlot.id}`,
      type: 'occupied'
    };
    setEvents(e => [newEvent, ...e].slice(0, 20));
    
    setIsCheckingIn(false);
    setShowTicket(true);
  };

  const handleExit = () => {
    if (!session) return;
    const fee = calculateFee(session.entryTime, VEHICLE_CONFIGS[session.vehicleType].rate);
    setSession(prev => prev ? { ...prev, exitTime: new Date().toISOString(), totalFee: fee } : null);
    setShowExit(true);
  };

  const confirmExit = () => {
    if (session) {
      setSlots(prev => prev.map(s => s.id === session.assignedSlot.id ? { ...s, status: 'available' } : s));
      const newEvent: ParkingEvent = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        message: `${session.licensePlate} exited from ${session.assignedSlot.id}`,
        type: 'exit'
      };
      setEvents(e => [newEvent, ...e].slice(0, 20));
    }
    setSession(null);
    localStorage.removeItem('parkSense_session');
    setShowExit(false);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-[#0A0F1E] flex flex-col items-center justify-center text-white font-['Sora']">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-[#00D4FF] border-t-transparent rounded-full mb-4"
        />
        <motion.h1 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-2xl font-bold tracking-widest text-[#00D4FF]"
        >
          PARKSENSE AI
        </motion.h1>
        <p className="text-gray-400 mt-2 animate-pulse">Initializing AI Camera Systems...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F1E] text-white font-['Sora'] selection:bg-[#00D4FF]/30">
      {/* Top Nav */}
      <nav className="sticky top-0 z-40 bg-[#0A0F1E]/80 backdrop-blur-md border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#00D4FF]/10 rounded-lg">
            <Car className="text-[#00D4FF] w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight hidden sm:block">
            ParkSense <span className="text-[#00D4FF]">AI</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
            <Activity className="w-4 h-4 text-green-400" />
            <span className="text-xs font-['Space_Mono']">{stats.percent}% Occupied</span>
          </div>
          
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
            <Clock className="w-4 h-4 text-[#00D4FF]" />
            <span className="text-xs font-['Space_Mono']">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {session && (
            <button 
              onClick={() => setShowTicket(true)}
              className="flex items-center gap-2 px-4 py-1.5 bg-[#00D4FF] text-[#0A0F1E] rounded-full font-bold text-sm hover:bg-[#00D4FF]/90 transition-colors"
            >
              <Ticket className="w-4 h-4" />
              My Ticket
            </button>
          )}

          <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <Settings className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Dashboard & Map */}
        <div className="lg:col-span-9 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Slots', value: stats.total, color: 'text-white' },
              { label: 'Available', value: stats.available, color: 'text-green-400' },
              { label: 'Occupied', value: stats.occupied, color: 'text-red-400' },
              { label: 'Reserved', value: stats.reserved, color: 'text-yellow-400' },
              { label: 'EV Slots', value: stats.ev, color: 'text-purple-400' },
              { label: 'Handicap', value: stats.handicap, color: 'text-orange-400' },
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">{stat.label}</p>
                <p className={cn("text-2xl font-['Space_Mono'] font-bold", stat.color)}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Main Map Area */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative min-h-[600px] overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <MapIcon className="text-[#00D4FF] w-5 h-5" />
                <h2 className="text-lg font-semibold">Real-Time Facility Map</h2>
              </div>
              <div className="flex gap-2">
                {['Floor 1', 'Floor 2', 'Floor 3'].map((f, i) => (
                  <button key={i} className={cn(
                    "px-3 py-1 rounded-md text-xs font-medium transition-colors",
                    i === 0 ? "bg-[#00D4FF] text-[#0A0F1E]" : "bg-white/5 text-gray-400 hover:bg-white/10"
                  )}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <ParkingMap slots={slots} assignedSlotId={session?.assignedSlot.id} />

            {/* Map Legend */}
            <div className="absolute bottom-6 left-6 flex flex-wrap gap-4 bg-[#0A0F1E]/90 backdrop-blur-md p-3 rounded-xl border border-white/10">
              {[
                { label: 'Available', color: 'bg-green-500' },
                { label: 'Occupied', color: 'bg-red-500' },
                { label: 'Reserved', color: 'bg-yellow-500' },
                { label: 'Your Slot', color: 'bg-[#00D4FF]' },
                { label: 'EV', color: 'bg-purple-500' },
                { label: 'Handicap', color: 'bg-orange-500' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={cn("w-3 h-3 rounded-full", item.color)} />
                  <span className="text-[10px] text-gray-300 uppercase tracking-wider">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Actions & Feed */}
        <div className="lg:col-span-3 space-y-6">
          {/* Action Card */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            {!session ? (
              <div className="space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Navigation className="w-5 h-5 text-[#00D4FF]" />
                  Check-In
                </h3>
                <p className="text-sm text-gray-400">Welcome to ParkSense. Let our AI find the best spot for you.</p>
                
                <button 
                  onClick={() => setIsCheckingIn(true)}
                  className="w-full py-4 bg-[#00D4FF] text-[#0A0F1E] rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Search className="w-5 h-5" />
                  Find My Optimal Slot
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-[#00D4FF]/10 rounded-xl border border-[#00D4FF]/20">
                  <p className="text-xs text-[#00D4FF] uppercase font-bold mb-1">Active Session</p>
                  <h4 className="text-xl font-['Space_Mono'] font-bold">{session.assignedSlot.id}</h4>
                  <p className="text-xs text-gray-400 mt-1">Floor {session.assignedSlot.floor} • Zone {session.assignedSlot.zone}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setShowTicket(true)}
                    className="py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors flex flex-col items-center gap-1"
                  >
                    <Ticket className="w-4 h-4" />
                    Ticket
                  </button>
                  <button 
                    onClick={() => {
                      const audio = new (window.AudioContext || (window as any).webkitAudioContext)();
                      const osc = audio.createOscillator();
                      osc.connect(audio.destination);
                      osc.start();
                      osc.stop(audio.currentTime + 0.1);
                    }}
                    className="py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors flex flex-col items-center gap-1"
                  >
                    <Navigation className="w-4 h-4" />
                    Locate
                  </button>
                </div>

                <button 
                  onClick={handleExit}
                  className="w-full py-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  Start Exit Flow
                </button>
              </div>
            )}
          </div>

          {/* Live Feed */}
          <LiveFeed events={events} />
        </div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isCheckingIn && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCheckingIn(false)}
              className="absolute inset-0 bg-[#0A0F1E]/90 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-[#161B2E] border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6">AI Vehicle Detection</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="text-xs uppercase tracking-widest text-gray-400 mb-2 block">Detected Vehicle Type</label>
                  <select 
                    value={selectedVehicle}
                    onChange={(e) => setSelectedVehicle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00D4FF] transition-colors appearance-none"
                  >
                    {Object.keys(VEHICLE_CONFIGS).map(type => (
                      <option key={type} value={type} className="bg-[#161B2E]">{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-widest text-gray-400 mb-2 block">License Plate (Optional)</label>
                  <input 
                    type="text"
                    placeholder="e.g. ABC-1234"
                    value={licensePlate}
                    onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00D4FF] transition-colors"
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => setNeedsAccessibility(!needsAccessibility)}
                    className={cn(
                      "flex-1 p-4 rounded-xl border transition-all flex flex-col items-center gap-2",
                      needsAccessibility ? "bg-orange-500/20 border-orange-500 text-orange-500" : "bg-white/5 border-white/10 text-gray-400"
                    )}
                  >
                    <Accessibility className="w-6 h-6" />
                    <span className="text-[10px] font-bold uppercase">Accessibility</span>
                  </button>
                  <button 
                    onClick={() => setIsEV(!isEV)}
                    className={cn(
                      "flex-1 p-4 rounded-xl border transition-all flex flex-col items-center gap-2",
                      isEV ? "bg-purple-500/20 border-purple-500 text-purple-500" : "bg-white/5 border-white/10 text-gray-400"
                    )}
                  >
                    <Zap className="w-6 h-6" />
                    <span className="text-[10px] font-bold uppercase">EV Charging</span>
                  </button>
                </div>

                <div className="p-4 bg-[#00D4FF]/5 rounded-xl border border-[#00D4FF]/10">
                  <div className="flex justify-between text-[10px] font-bold uppercase mb-2">
                    <span className="text-[#00D4FF]">AI Detection Confidence</span>
                    <span>97.4%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '97.4%' }}
                      className="h-full bg-[#00D4FF]"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleCheckIn}
                  className="w-full py-4 bg-[#00D4FF] text-[#0A0F1E] rounded-xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Generate Ticket & Assign Slot
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showTicket && session && (
          <TicketModal 
            session={session} 
            onClose={() => setShowTicket(false)} 
          />
        )}

        {showExit && session && (
          <ExitFlow 
            session={session} 
            onConfirm={confirmExit}
            onCancel={() => setShowExit(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
