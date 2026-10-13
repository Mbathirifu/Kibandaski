import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Star, Send, Sparkles, CheckCircle2, MessageSquare, Utensils, Heart } from 'lucide-react';
import { Order } from '../types';
import { sounds } from '../services/sound';

interface PostOrderFeedbackProps {
  order: Order;
  onSubmitFeedback: (
    orderId: string,
    rating: number,
    comment: string,
    tags: string[],
    dishName: string
  ) => void;
  onDismiss?: () => void;
}

export const PostOrderFeedback: React.FC<PostOrderFeedbackProps> = ({
  order,
  onSubmitFeedback,
  onDismiss,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const mainDishName =
    order.items[0]?.menuItem.name || 'Kibandaksi Campus Meal';

  const [chosenDish, setChosenDish] = useState(mainDishName);

  const starLabels: Record<number, string> = {
    1: 'Needs Work',
    2: 'Fair / Okay',
    3: 'Good & Filling',
    4: 'Delicious & Fresh',
    5: 'Bazuu Level! 10/10',
  };

  const quickPraiseTags = [
    '🔥 Flaky Golden Chapo',
    '🥑 Creamy Fresh Avocado',
    '⚡ Lightning Fast Pickup',
    '🍛 Deep Flavor Coconut Gravy',
    'Mama Otis Smiles',
    'Huge Campus Portions',
  ];

  const handleToggleTag = (tag: string) => {
    sounds.playTap();
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;

    sounds.playSuccess();
    try {
      confetti({
        particleCount: 75,
        spread: 65,
        origin: { y: 0.7 },
      });
    } catch {}

    setIsSubmitted(true);
    onSubmitFeedback(order.id, rating, comment, selectedTags, chosenDish);
  };

  if (isSubmitted || order.hasFeedback) {
    return (
      <div className="bg-gradient-to-br from-[#1d0e22] via-[#3a1324] to-[#7c2612] rounded-2xl p-6 text-white border border-orange-900/60 shadow-lg text-center space-y-3 animate-in fade-in zoom-in-95">
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-orange-400 to-rose-500 text-stone-950 flex items-center justify-center mx-auto shadow-md">
          <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
        </div>
        <h4 className="text-lg font-black font-display text-white">
          Asante Sana for the Feedback!
        </h4>
        <p className="text-xs text-orange-200/90 max-w-md mx-auto leading-relaxed">
          Your review for <strong className="text-amber-300">{chosenDish}</strong> has been shared with Mama Otis and the campus community.
        </p>
        <div className="inline-flex items-center gap-1.5 bg-black/40 border border-orange-500/40 px-3 py-1.5 rounded-xl text-xs font-bold text-amber-300">
          <Sparkles className="w-3.5 h-3.5 text-orange-400" />
          <span>+20 Bonus Chapo Points Credited!</span>
        </div>
      </div>
    );
  }

  const activeStarCount = hoverRating ?? rating;

  return (
    <div className="bg-gradient-to-br from-[#1a0c1e] via-[#351222] via-[#651e14] to-[#9c3412] rounded-2xl border border-orange-800/60 p-5 sm:p-6 text-white shadow-xl shadow-orange-950/20 relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Ambient background glow */}
      <div className="absolute -right-8 -top-8 w-48 h-48 rounded-full bg-gradient-to-bl from-orange-500 to-rose-600 opacity-20 blur-xl pointer-events-none"></div>

      <div className="relative z-10 space-y-4">
        {/* Header strip */}
        <div className="flex items-center justify-between pb-3 border-b border-orange-900/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-stone-950 flex items-center justify-center font-bold shadow-xs">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Order #{order.tokenNumber} Ready!
                </span>
                <span className="text-[10px] bg-rose-500/20 border border-rose-500/40 text-rose-200 px-1.5 py-0.2 rounded font-semibold">
                  Hot off Jiko
                </span>
              </div>
              <h3 className="font-extrabold text-base sm:text-lg text-white font-display">
                How is your meal tasting?
              </h3>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <span className="text-[10px] text-orange-200/70 block">Review Reward</span>
            <span className="text-xs font-black text-amber-300 flex items-center gap-1 justify-end">
              <Sparkles className="w-3 h-3 text-orange-400" />
              +20 Chapo Pts
            </span>
          </div>
        </div>

        {/* Multi-item dish selector if more than 1 meal in order */}
        {order.items.length > 1 && (
          <div>
            <label className="text-[11px] text-orange-200/80 font-medium block mb-1.5">
              Select dish to rate:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {order.items.map((i) => (
                <button
                  type="button"
                  key={i.id}
                  onClick={() => {
                    setChosenDish(i.menuItem.name);
                    sounds.playTap();
                  }}
                  className={`text-xs px-2.5 py-1 rounded-lg transition-all cursor-pointer border ${
                    chosenDish === i.menuItem.name
                      ? 'bg-amber-400 text-stone-950 font-bold border-amber-300 shadow-2xs'
                      : 'bg-black/40 text-orange-200 border-orange-900/60 hover:bg-black/60'
                  }`}
                >
                  {i.menuItem.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick Interactive Star Rating */}
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-orange-900/60 text-center space-y-2">
          <div className="text-xs font-semibold text-orange-200">
            Rate your food experience:
          </div>

          <div className="flex justify-center items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const isFilled = star <= activeStarCount;

              return (
                <button
                  type="button"
                  key={star}
                  onClick={() => {
                    setRating(star);
                    sounds.playTap();
                  }}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                      isFilled
                        ? 'fill-amber-400 text-amber-400 drop-shadow-[0_2px_8px_rgba(251,191,36,0.5)]'
                        : 'text-stone-600 hover:text-stone-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="text-xs font-bold text-amber-300 tracking-wide font-display">
            {starLabels[activeStarCount] || 'Select stars'}
          </div>
        </div>

        {/* Quick Praise Tags */}
        <div className="space-y-1.5">
          <label className="text-[11px] text-orange-200/80 font-medium block">
            Tap quick highlights (optional):
          </label>
          <div className="flex flex-wrap gap-1.5">
            {quickPraiseTags.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  type="button"
                  key={tag}
                  onClick={() => handleToggleTag(tag)}
                  className={`text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 font-bold border-amber-300 shadow-2xs'
                      : 'bg-black/40 text-orange-200 border-orange-900/60 hover:bg-black/60'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Text Input for Feedback */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <div>
            <label className="text-[11px] text-orange-200/80 font-medium block mb-1">
              Quick review for Mama Otis & fellow diners:
            </label>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g. Chapo was flaky and hot, beef was tender, and counter pickup was super clean..."
              className="w-full px-3 py-2 bg-black/50 border border-orange-900/70 rounded-xl text-xs sm:text-sm text-white placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
            ></textarea>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-3 pt-1">
            {onDismiss ? (
              <button
                type="button"
                onClick={onDismiss}
                className="text-xs text-orange-300/70 hover:text-white cursor-pointer px-2 py-1"
              >
                Skip for now
              </button>
            ) : (
              <div className="text-[11px] text-orange-300/70">
                ❤️ Verified campus diner review
              </div>
            )}

            <button
              type="submit"
              className="bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:from-amber-300 hover:to-rose-400 text-stone-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-orange-950/40 cursor-pointer transition-all active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Meal Review</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
