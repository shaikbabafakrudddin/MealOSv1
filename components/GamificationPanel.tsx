
import React from 'react';
import { X, Trophy, Target, Star, Lock, Unlock, Zap, Crown, Flame, ChefHat } from 'lucide-react';
import { UserGamification, Quest, UnlockablePerk } from '../types';

interface GamificationPanelProps {
  onClose: () => void;
  gamification: UserGamification;
  quests: Quest[];
  perks: UnlockablePerk[];
}

const GamificationPanel: React.FC<GamificationPanelProps> = ({ onClose, gamification, quests, perks }) => {
  
  const progressPercent = (gamification.currentXP / gamification.nextLevelXP) * 100;

  return (
    <div className="fixed inset-0 bg-black/90 z-[70] flex justify-end backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#0a0a0b] h-full border-l border-chef-accent/20 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 relative overflow-hidden">
        
        {/* Background FX */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-chef-accent/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between z-10">
          <div className="flex items-center gap-2 text-chef-accent">
              <Trophy size={18} />
              <span className="font-mono font-bold tracking-widest text-sm">PLAYER PROFILE</span>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8 z-10">
            
            {/* Level Card */}
            <div className="text-center relative">
                <div className="inline-block relative">
                     {/* Level Badge */}
                     <div className="w-24 h-24 mx-auto bg-gradient-to-br from-chef-800 to-black rounded-2xl rotate-45 border-2 border-chef-accent flex items-center justify-center shadow-[0_0_30px_rgba(249,115,22,0.3)] mb-4 relative z-10">
                         <div className="-rotate-45 flex flex-col items-center justify-center">
                             <span className="text-[10px] text-gray-400 font-bold uppercase">Level</span>
                             <span className="text-4xl font-black text-white leading-none">{gamification.level}</span>
                         </div>
                     </div>
                     {/* Floating Particles */}
                     <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 border border-chef-accent/30 rounded-full animate-ping opacity-20"></div>
                </div>

                <h2 className="text-2xl font-black text-white tracking-tight uppercase italic">{gamification.title}</h2>
                <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-1 mb-4">
                    <Flame size={12} className="text-orange-500" />
                    <span>{gamification.streakDays} Day Streak</span>
                </div>

                {/* XP Bar */}
                <div className="relative h-4 bg-chef-800 rounded-full overflow-hidden border border-white/5">
                    <div 
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-orange-600 to-yellow-400 transition-all duration-1000"
                        style={{ width: `${progressPercent}%` }}
                    >
                        <div className="absolute inset-0 bg-white/20 animate-[pulse_2s_infinite]"></div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-between px-2 text-[8px] font-bold text-white mix-blend-difference">
                        <span>{gamification.currentXP} XP</span>
                        <span>{gamification.nextLevelXP} XP</span>
                    </div>
                </div>
                <p className="text-[10px] text-gray-500 mt-2 font-mono">
                    {gamification.nextLevelXP - gamification.currentXP} XP to next rank
                </p>
            </div>

            {/* Daily Quests */}
            <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-white/10 pb-2">
                    <Target size={14} className="text-chef-success" />
                    Daily Operations
                </h3>
                <div className="space-y-3">
                    {quests.map(quest => (
                        <div key={quest.id} className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${quest.isCompleted ? 'bg-chef-success/10 border-chef-success/30' : 'bg-chef-800/50 border-white/5'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${quest.isCompleted ? 'bg-chef-success text-black' : 'bg-white/5 text-gray-500'}`}>
                                {quest.isCompleted ? <CheckIcon /> : <Target size={14} />}
                            </div>
                            <div className="flex-1">
                                <h4 className={`text-sm font-bold ${quest.isCompleted ? 'text-white line-through decoration-chef-success decoration-2' : 'text-gray-300'}`}>{quest.label}</h4>
                                <div className="w-full h-1 bg-black/50 rounded-full mt-1.5 overflow-hidden">
                                    <div className={`h-full ${quest.isCompleted ? 'bg-chef-success' : 'bg-blue-500'}`} style={{ width: `${(quest.currentCount/quest.targetCount)*100}%` }}></div>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`text-xs font-bold ${quest.isCompleted ? 'text-chef-success' : 'text-chef-accent'}`}>+{quest.xpReward} XP</span>
                                <p className="text-[10px] text-gray-500">{quest.currentCount}/{quest.targetCount}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Unlockables Tree */}
            <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-white/10 pb-2">
                    <Crown size={14} className="text-purple-500" />
                    Mastery Unlocks
                </h3>
                <div className="grid grid-cols-2 gap-3">
                    {perks.map((perk, i) => (
                        <div key={i} className={`p-3 rounded-xl border flex flex-col gap-2 relative overflow-hidden ${perk.isUnlocked ? 'bg-purple-500/10 border-purple-500/30' : 'bg-black/40 border-white/5 opacity-60'}`}>
                            <div className="flex justify-between items-start">
                                <div className={`p-1.5 rounded-lg ${perk.isUnlocked ? 'bg-purple-500 text-white' : 'bg-gray-800 text-gray-500'}`}>
                                   {perk.isUnlocked ? <Unlock size={14} /> : <Lock size={14} />}
                                </div>
                                <span className="text-[10px] font-mono font-bold text-gray-500">LVL {perk.levelReq}</span>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white">{perk.name}</h4>
                                <p className="text-[10px] text-gray-400 leading-tight mt-1">{perk.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
);

export default GamificationPanel;
