import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Award, Flame, Gift, Check, ArrowRight, Share2, Copy } from 'lucide-react';
import { LoyaltyReward } from '../types';
import { LOYALTY_REWARDS } from '../data/mockData';
import { sounds } from '../services/sound';

interface LoyaltyClubProps {
  loyaltyPoints: number;
  onRedeemReward: (reward: LoyaltyReward) => void;
  onGoToMenu: () => void;
}

export const LoyaltyClub: React.FC<LoyaltyClubProps> = ({
  loyaltyPoints,
  onRedeemReward,
  onGoToMenu,
}) => {
  const [redeemedIds, setRedeemedIds] = useState<string[]>([]);
  const [copiedCode, setCopiedCode] = useState(false);

  // Determine Tier
  const currentTier =
    loyaltyPoints >= 500
      ? { name: 'Bazuu Mkuu (VIP Diner)', next: 'Maximum Tier Reached', progress: 100, color: 'text-amber-500' }
      : loyaltyPoints >= 200
      ? { name: 'Kibandaksi Regular', next: `${500 - loyaltyPoints} pts to Bazuu Mkuu`, progress: ((loyaltyPoints - 200) / 300) * 100, color: 'text-emerald-500' }
      : { name: 'Freshman Diner', next: `${200 - loyaltyPoints} pts to Kibandaksi Regular`, progress: (loyaltyPoints / 200) * 100, color: 'text-stone-700' };

  const handleRedeem = (reward: LoyaltyReward) => {
    if (loyaltyPoints < reward.pointsCost) return;
    
    sounds.playSuccess();
    try {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {}

    setRedeemedIds((prev) => [...prev, reward.id]);
    onRedeemReward(reward);
  };

  const handleCopyReferral = () => {
    navigator.clipboard.writeText('https://kibandaksi.ke/join?ref=CHOMA254');
    setCopiedCode(true);
    sounds.playTap();
    setTimeout(() => setCopiedCode(false), 2500);
  };

  return (
    <section className="py-6 sm:py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Hero Points Card with Sunset Theme */}
      <div className="bg-gradient-to-br from-[#1d0e22] via-[#3f1328] via-[#7c2612] to-[#b43d12] rounded-2xl border border-orange-900/40 text-white p-6 sm:p-8 shadow-lg shadow-orange-950/20 relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10">
          
          <div className="md:col-span-7 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
              <Award className="w-4 h-4 text-orange-400" />
              <span>Sunset Chapo Club Rewards & Perks</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
              Golden-hour rewards. Eat like a king, spend like a student.
            </h1>
            
            <p className="text-orange-100/90 text-xs sm:text-sm leading-relaxed max-w-xl">
              Every meal at Kibandaksi earns you Chapo Points. Earn 10 points for every KES 100 spent. Redeem points for free avocados, extra flaky chapos, or power bowl discounts.
            </p>

            {/* Streak Tracker */}
            <div className="pt-2 flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-black/40 border border-orange-500/40 px-3 py-1.5 rounded-xl text-xs text-amber-300 font-semibold backdrop-blur-md">
                <Flame className="w-4 h-4 text-orange-400 animate-bounce" />
                <span>4-Day Campus Lunch Streak!</span>
              </div>
              <span className="text-xs text-orange-200/80 hidden sm:inline">
                Order tomorrow for +50 bonus points
              </span>
            </div>
          </div>

          {/* Points & Tier Meter */}
          <div className="md:col-span-5 bg-black/50 backdrop-blur-md p-5 rounded-xl border border-orange-500/30 space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-[11px] text-orange-200 uppercase font-semibold">Your Balance</span>
                <div className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-300 to-rose-300 font-display">
                  {loyaltyPoints} <span className="text-xs text-orange-100 font-sans font-medium">Chapo Pts</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-orange-200 uppercase font-semibold">Club Tier</span>
                <div className="text-xs font-bold text-amber-300">{currentTier.name}</div>
              </div>
            </div>

            {/* Progress bar */}
            <div>
              <div className="w-full bg-stone-900/80 h-2 rounded-full overflow-hidden border border-orange-950">
                <div
                  className="bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(10, currentTier.progress))}%` }}
                ></div>
              </div>
              <div className="text-[11px] text-orange-200/80 mt-1.5 flex justify-between">
                <span>{currentTier.next}</span>
                <span className="text-amber-300 font-semibold">10 pts = KES 5 value</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ambient sunset glow orb */}
        <div className="absolute -right-12 -bottom-12 w-60 h-60 rounded-full bg-gradient-to-tr from-rose-600 via-orange-500 to-amber-300 opacity-25 blur-2xl pointer-events-none"></div>
      </div>

      {/* Rewards Catalog */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-stone-900 font-display">
              Redeemable Goodies & Perks
            </h2>
            <p className="text-xs text-stone-500">
              Claim immediately with your accrued Chapo Points.
            </p>
          </div>
          <button
            onClick={onGoToMenu}
            className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
          >
            <span>Earn More on Daily Menu</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {LOYALTY_REWARDS.map((reward) => {
            const canAfford = loyaltyPoints >= reward.pointsCost;
            const isRedeemed = redeemedIds.includes(reward.id);

            return (
              <div
                key={reward.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  canAfford
                    ? 'bg-white border-stone-200/90 shadow-2xs hover:shadow-sm'
                    : 'bg-stone-50/60 border-stone-200 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="text-2xl p-2 bg-stone-100 rounded-xl" role="img" aria-label={reward.title}>
                      {reward.icon}
                    </span>
                    <span className="font-extrabold text-sm text-stone-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 font-display">
                      {reward.pointsCost} Pts
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-stone-900 font-display mb-1">
                    {reward.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed mb-4">
                    {reward.description}
                  </p>
                </div>

                <button
                  onClick={() => handleRedeem(reward)}
                  disabled={!canAfford || isRedeemed}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    isRedeemed
                      ? 'bg-emerald-100 text-emerald-800 cursor-default'
                      : canAfford
                      ? 'bg-stone-900 hover:bg-stone-800 text-white shadow-xs active:scale-98'
                      : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  {isRedeemed ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Redeemed & Added to Bag!</span>
                    </>
                  ) : canAfford ? (
                    <>
                      <Gift className="w-3.5 h-3.5 text-amber-400" />
                      <span>Redeem for {reward.pointsCost} Pts</span>
                    </>
                  ) : (
                    <span>Need {reward.pointsCost - loyaltyPoints} More Pts</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Campus Referral Box */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-bold text-stone-900 text-base font-display">
            Invite Your Hostel Roommate or Office Colleague
          </h3>
          <p className="text-xs text-stone-600 max-w-lg">
            Share your unique referral code. When they order their first Chapo Dondo or Power Bowl, you both get 50 bonus Chapo Points!
          </p>
        </div>

        <button
          onClick={handleCopyReferral}
          className="bg-stone-900 hover:bg-stone-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors shrink-0"
        >
          {copiedCode ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Link Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-amber-400" />
              <span>Copy Campus Link (CHOMA254)</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
};
