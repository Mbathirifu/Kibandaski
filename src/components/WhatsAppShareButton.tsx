import React, { useState } from 'react';
import { shareOrderToWhatsApp } from '../services/whatsapp';
import { Order } from '../types';
import { sounds } from '../services/sound';

interface WhatsAppShareButtonProps {
  order: Order;
  variant?: 'primary' | 'secondary' | 'compact' | 'light' | 'iconOnly';
  className?: string;
  label?: string;
  onShared?: () => void;
}

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 00-3.48-8.413Z" />
  </svg>
);

export const WhatsAppShareButton: React.FC<WhatsAppShareButtonProps> = ({
  order,
  variant = 'primary',
  className = '',
  label = 'Share to WhatsApp',
  onShared,
}) => {
  const [justShared, setJustShared] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sounds.playTap();
    shareOrderToWhatsApp(order);
    setJustShared(true);
    setTimeout(() => setJustShared(false), 2400);
    if (onShared) onShared();
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-[#25D366] hover:bg-[#20bd5a] text-stone-950 font-black shadow-md shadow-emerald-950/20 active:scale-95';
      case 'secondary':
        return 'bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40 hover:border-emerald-400 font-bold active:scale-95';
      case 'compact':
        return 'bg-[#25D366] hover:bg-[#20bd5a] text-stone-950 font-bold px-3 py-1.5 text-xs rounded-xl shadow-xs active:scale-95';
      case 'light':
        return 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/90 font-bold active:scale-95';
      case 'iconOnly':
        return 'p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors active:scale-95';
      default:
        return 'bg-[#25D366] hover:bg-[#20bd5a] text-stone-950 font-bold';
    }
  };

  if (variant === 'iconOnly') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`${getVariantStyles()} ${className} cursor-pointer flex items-center justify-center transition-all`}
        title={`Share order #${order.tokenNumber} to WhatsApp (${order.locationName})`}
        aria-label={`Share order #${order.tokenNumber} to WhatsApp`}
      >
        <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
      </button>
    );
  }

  return (
    <button
      type="button"
      data-testid="share-whatsapp-btn"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer ${getVariantStyles()} ${className}`}
      title={`Share order #${order.tokenNumber} to WhatsApp with pickup location`}
      aria-label={`Share order #${order.tokenNumber} to WhatsApp`}
    >
      <WhatsAppIcon className="w-4 h-4 shrink-0 text-stone-950 fill-current" />
      <span>{justShared ? 'Opening WhatsApp...' : label}</span>
    </button>
  );
};
