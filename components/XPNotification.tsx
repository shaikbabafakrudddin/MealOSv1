
import React, { useEffect, useState } from 'react';
import { Zap, Trophy } from 'lucide-react';

interface XPNotificationProps {
  xp: number;
  reason: string;
  onComplete: () => void;
}

const XPNotification: React.FC<XPNotificationProps> = ({ xp, reason, onComplete }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onComplete, 300); // Wait for fade out
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={`fixed top-24 left-1/2 -translate-x-1/2 z-[80] pointer-events-none transition-all duration-300 transform ${visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-4 scale-90'}`}>
        <div className="bg-chef-900/90 border border-chef-accent/50 shadow-[0_0_20px_rgba(249,115,22,0.3)] backdrop-blur-md px-6 py-3 rounded-full flex items-center gap-4">
            <div className="relative">
                <div className="absolute inset-0 bg-chef-accent blur-md opacity-50 rounded-full animate-pulse"></div>
                <div className="relative w-10 h-10 bg-gradient-to-br from-chef-accent to-red-500 rounded-full flex items-center justify-center text-white font-black shadow-lg">
                    <Zap size={20} fill="currentColor" />
                </div>
            </div>
            <div>
                <h4 className="text-xl font-black italic text-transparent bg-clip-text bg-gradient-to-r from-chef-accent to-yellow-400">
                    +{xp} XP
                </h4>
                <p className="text-[10px] font-bold text-white uppercase tracking-widest">{reason}</p>
            </div>
        </div>
    </div>
  );
};

export default XPNotification;
