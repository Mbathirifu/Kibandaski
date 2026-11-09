import { Order } from '../types';

/**
 * Builds a formatted message to share order details to WhatsApp.
 * Dynamically includes the order token number, pickup location, items breakdown,
 * total amount, payment method, and pickup status.
 */
export const buildOrderWhatsAppMessage = (order: Order): string => {
  const itemsList = order.items
    .map((item) => `• ${item.quantity}x ${item.menuItem.name}`)
    .join('\n');

  const notesSection =
    order.notes || order.allergyNotes || order.deliveryNotes
      ? `\n📝 *Notes:* ${order.notes || order.allergyNotes || order.deliveryNotes}`
      : '';

  const paymentText =
    order.paymentMethod === 'mpesa'
      ? `M-Pesa Verified${order.mpesaReceipt ? ` (${order.mpesaReceipt})` : ''}`
      : 'Cash on Pickup';

  const statusEmoji: Record<string, string> = {
    received: '⏳ Order Received',
    cooking: '🔥 Sizzling at Jiko',
    packing: '📦 Packing with Kachumbari',
    ready: '✅ Ready for Pickup Now!',
    picked_up: '🎉 Order Completed',
  };

  const statusText = statusEmoji[order.status] || '🔥 In Progress';

  return `🍽️ *KIBANDASKI CAMPUS MEAL ORDER*
----------------------------------
🎫 *Order Token:* #${order.tokenNumber}
📍 *Pickup Counter:* ${order.locationName}
⚡ *Status:* ${statusText}

📋 *Order Summary:*
${itemsList}

💰 *Total Paid/Due:* KES ${order.totalAmount} (${paymentText})${notesSection}

✨ Track your fresh chapos live:
https://ais-pre-wahnraepz5524f63q7y4yl-449493065962.europe-west2.run.app

_Karibu Tukule!_ 🥞🍲`;
};

/**
 * Returns a web-compatible WhatsApp share link with URI-encoded text.
 * Uses https://wa.me/?text=... which seamlessly handles both mobile WhatsApp and WhatsApp Web.
 */
export const getWhatsAppShareUrl = (order: Order): string => {
  const message = buildOrderWhatsAppMessage(order);
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
};

/**
 * Shares an order directly to WhatsApp by opening the link in a secure new tab.
 * Also copies the pre-filled message text to clipboard as a helpful fallback.
 */
export const shareOrderToWhatsApp = (order: Order): void => {
  const shareUrl = getWhatsAppShareUrl(order);
  const message = buildOrderWhatsAppMessage(order);

  // Attempt clipboard copy as a courtesy fallback
  if (navigator?.clipboard?.writeText) {
    navigator.clipboard.writeText(message).catch(() => {});
  }

  // Open WhatsApp in a new tab without window.alert
  if (typeof window !== 'undefined') {
    const link = document.createElement('a');
    link.href = shareUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
