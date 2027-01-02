import React, { useState } from 'react';
import { Star, ThumbsUp, CheckCircle, MessageSquarePlus, ShieldCheck, Sparkles, Filter } from 'lucide-react';
import { Review } from '../types';
import { sounds } from '../services/sound';

interface ReviewsSectionProps {
  reviews: Review[];
  onAddReview: (review: Review) => void;
}

const ReviewAvatar: React.FC<{ src?: string; name: string }> = ({ src, name }) => {
  const [failed, setFailed] = useState(false);
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || '?';

  if (!src || failed) {
    return (
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-stone-950 font-black text-sm flex items-center justify-center ring-2 ring-amber-100">
        {initials}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="w-10 h-10 rounded-full object-cover bg-stone-200 ring-2 ring-amber-100"
    />
  );
};

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ reviews, onAddReview }) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New review form states
  const [name, setName] = useState('');
  const [userType, setUserType] = useState<'Uni Student' | 'Young Professional' | 'Techie'>('Uni Student');
  const [affiliation, setAffiliation] = useState('UoN Main Campus');
  const [dishName, setDishName] = useState('Chapo Madondo Supreme');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [likesState, setLikesState] = useState<Record<string, number>>({});

  const filteredReviews = reviews.filter((r) => {
    if (filterType === 'all') return true;
    if (filterType === 'student') return r.userType === 'Uni Student';
    if (filterType === 'pro') return r.userType === 'Young Professional' || r.userType === 'Techie';
    return true;
  });

  // Ratings are calculated from the reviews actually on this page
  const reviewCount = reviews.length;
  const average = (pick: (r: Review) => number) =>
    reviewCount ? reviews.reduce((sum, r) => sum + pick(r), 0) / reviewCount : 0;
  const stats = {
    overall: average((r) => r.rating),
    portion: average((r) => r.metrics?.portion ?? r.rating),
    value: average((r) => r.metrics?.value ?? r.rating),
    hygiene: average((r) => r.metrics?.hygiene ?? r.rating),
  };
  const fmt = (n: number) => (reviewCount ? n.toFixed(1) : '-');

  const handleLike = (id: string, initialLikes: number) => {
    sounds.playTap();
    setLikesState((prev) => ({
      ...prev,
      [id]: (prev[id] ?? initialLikes) + 1,
    }));
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !comment) return;

    sounds.playSuccess();
    const newRev: Review = {
      id: 'rev-' + Date.now(),
      userName: name,
      userType,
      affiliation,
      avatar: '',
      rating,
      dishName,
      date: 'Just now',
      comment,
      metrics: { taste: rating, portion: rating, value: rating, hygiene: rating },
      likes: 1,
      isVerifiedDiner: false,
      tags: ['Community Review'],
    };

    onAddReview(newRev);
    setIsModalOpen(false);
    setName('');
    setComment('');
  };

  return (
    <section className="py-6 sm:py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Credibility Header & Aggregates */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Diner Reviews</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display text-stone-900 tracking-tight">
              What Diners Are Saying
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              The ratings on this page are calculated from the reviews below. Ordered a meal? Rate it after pickup and your review is marked as coming from a real order.
            </p>
          </div>

          {/* Rating scores, calculated from the reviews below */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50 p-4 rounded-xl border border-stone-200/80">
            <div className="text-center p-2">
              <div className="text-2xl sm:text-3xl font-black text-stone-900 font-display">{fmt(stats.overall)}</div>
              <div className="flex justify-center text-amber-500 my-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={`text-xs ${reviewCount && i < Math.round(stats.overall) ? '' : 'opacity-25'}`}>
                    ★
                  </span>
                ))}
              </div>
              <div className="text-[11px] text-stone-500">
                {reviewCount
                  ? `Overall Rating (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})`
                  : 'No reviews yet'}
              </div>
            </div>

            <div className="text-center p-2 border-l border-stone-200">
              <div className="text-xl sm:text-2xl font-black text-stone-900 font-display">
                {fmt(stats.portion)}{reviewCount ? ' / 5' : ''}
              </div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">Portion Size</div>
              <div className="text-[10px] text-stone-500">From diner ratings</div>
            </div>

            <div className="text-center p-2 border-l border-stone-200">
              <div className="text-xl sm:text-2xl font-black text-stone-900 font-display">
                {fmt(stats.value)}{reviewCount ? ' / 5' : ''}
              </div>
              <div className="text-[11px] text-amber-700 font-semibold mt-1">Value for Money</div>
              <div className="text-[10px] text-stone-500">From diner ratings</div>
            </div>

            <div className="text-center p-2 border-l border-stone-200">
              <div className="text-xl sm:text-2xl font-black text-stone-900 font-display">
                {fmt(stats.hygiene)}{reviewCount ? ' / 5' : ''}
              </div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">Kitchen Hygiene</div>
              <div className="text-[10px] text-stone-500">From diner ratings</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Write Review Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {[
            { id: 'all', label: 'All Reviews' },
            { id: 'student', label: '🎓 Uni Students' },
            { id: 'pro', label: '💼 Young Pros & Techies' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setFilterType(tab.id);
                sounds.playTap();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                filterType === tab.id
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all active:scale-95"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>Write a Diner Review</span>
        </button>
      </div>

      {/* Empty state */}
      {filteredReviews.length === 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center space-y-2">
          <h3 className="font-bold text-stone-900 font-display">No reviews yet</h3>
          <p className="text-xs sm:text-sm text-stone-500">
            Be the first to review your meal. Tap &ldquo;Write a Diner Review&rdquo; above.
          </p>
        </div>
      )}

      {/* Reviews Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredReviews.map((rev) => {
          const currentLikes = likesState[rev.id] ?? rev.likes;

          return (
            <div
              key={rev.id}
              className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                {/* Author row */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <ReviewAvatar src={rev.avatar} name={rev.userName} />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-sm text-stone-900 font-display">{rev.userName}</h3>
                        {rev.isVerifiedDiner && (
                          <span title="Verified Diner">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 font-medium">{rev.affiliation}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex text-amber-400 text-xs">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                    </div>
                    <span className="text-[10px] text-stone-400">{rev.date}</span>
                  </div>
                </div>

                {/* Dish ordered indicator */}
                <div className="text-xs font-semibold text-amber-800 bg-amber-50/70 px-2.5 py-1 rounded-md border border-amber-200/50 mb-3 inline-block">
                  Dish: {rev.dishName}
                </div>

                {/* Review comment */}
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed mb-4">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              {/* Footer: Tags & Like Button */}
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <div className="flex flex-wrap gap-1.5">
                  {rev.tags.map((t) => (
                    <span key={t} className="text-[11px] text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                      #{t}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handleLike(rev.id, rev.likes)}
                  className="flex items-center gap-1.5 text-stone-600 hover:text-stone-900 bg-stone-50 hover:bg-stone-100 px-2.5 py-1 rounded-lg border border-stone-200 cursor-pointer transition-colors"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{currentLikes}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Write a Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
              <div>
                <h3 className="font-bold text-stone-900 text-lg font-display">Share Your Diner Experience</h3>
                <p className="text-xs text-stone-500">Help fellow campus students & young pros choose right.</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Victor Mutua"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1">Who Are You?</label>
                  <select
                    value={userType}
                    onChange={(e) => setUserType(e.target.value as 'Uni Student' | 'Young Professional' | 'Techie')}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm"
                  >
                    <option value="Uni Student">Uni Student</option>
                    <option value="Young Professional">Young Professional</option>
                    <option value="Techie">Techie / Developer</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1">Campus or Workplace</label>
                  <input
                    type="text"
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    placeholder="e.g. JKUAT Gate A, Strathmore, etc."
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">Dish You Ordered</label>
                <input
                  type="text"
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  placeholder="e.g. Chapo Madondo Supreme, Rolex, etc."
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">Rating</label>
                <div className="flex gap-2 text-2xl text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="cursor-pointer focus:outline-none"
                    >
                      {star <= rating ? '★' : '☆'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">Your Review</label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How was the chapo fluffiness? The beef tenderness? Was the pickup fast?..."
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm transition-all"
                >
                  Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
