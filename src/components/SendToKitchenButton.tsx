import React, { useState } from 'react';
import { Order } from '../types';
import { sounds } from '../services/sound';
import { VENDOR_LINES, kitchenWhatsAppUrl } from '../data/vendor';
import { WhatsAppIcon } from './WhatsAppShareButton';

interface SendToKitchenButtonProps {
  order: Order;
  className?: string;
}

export const SendToKitchenButton: React.FC<SendToKitchenButtonProps> = ({ order, className = '' }) => {
  const [sentLines, setSentLines] = useState<Record<number, boolean>>({});

  const handleSend = (index: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    sounds.playTap();
    window.open(kitchenWhatsAppUrl(VENDOR_LINES[index].number, order), '_blank', 'noopener');
    setSentLines((prev) => ({ ...prev, [index]: true }));
  };

  return (
    <div className="space-y-2">
      {VENDOR_LINES.map((line, index) => {
        const isMain = index === 0;
        const sent = !!sentLines[index];
        return (
          <button
            key={line.number}
            type="button"
            data-testid={isMain ? 'send-to-kitchen-btn' : 'send-to-followup-btn'}
            onClick={handleSend(index)}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer active:scale-95 ${
              isMain
                ? 'bg-[#25D366] hover:bg-[#20bd5a] text-stone-950 font-black shadow-md'
                : 'bg-transparent hover:bg-emerald-500/10 text-emerald-400 border border-emerald-500/50 font-bold'
            } ${className}`}
            aria-label={`${line.buttonText} (order ${order.tokenNumber})`}
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0 fill-current" />
            <span>{sent ? `${line.label}: sent? Tap to resend` : line.buttonText}</span>
          </button>
        );
      })}
    </div>
  );
};
