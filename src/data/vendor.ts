import { Order, ChefBooking } from '../types';

// WhatsApp lines for orders: country code + number, digits only (no + or spaces).
// The first line is the main kitchen line; the others are shown as extra buttons.
export interface VendorLine {
  label: string;
  buttonText: string;
  number: string;
}

export const VENDOR_LINES: VendorLine[] = [
  {
    label: 'Kitchen',
    buttonText: 'Send Order to Kitchen on WhatsApp',
    number: '254793511075',
  },
  {
    label: 'Follow-up',
    buttonText: 'Also send to Follow-up Line',
    number: '254719608887',
  },
];

export const buildKitchenOrderMessage = (order: Order): string => {
  const lines: string[] = [];
  lines.push('🔥 *NEW ORDER*');
  lines.push(`Token: *${order.tokenNumber}*`);
  lines.push(`Pickup: ${order.locationName}`);
  lines.push('');
  lines.push('*Items:*');

  order.items.forEach((it) => {
    const extras = it.customizations && it.customizations.length
      ? ` (+${it.customizations.map((c) => c.name).join(', ')})`
      : '';
    lines.push(`• ${it.quantity}x ${it.menuItem.name}${extras} – KES ${it.unitPrice * it.quantity}`);
    if (it.specialInstructions) lines.push(`   Note: ${it.specialInstructions}`);
  });

  lines.push('');
  const discount = order.discountAmount && order.discountAmount > 0
    ? ` (after KES ${order.discountAmount} discount)`
    : '';
  lines.push(`*Total: KES ${order.totalAmount}*${discount}`);

  if (order.paymentMethod === 'mpesa') {
    lines.push(`Payment: M-Pesa${order.mpesaReceipt ? ` (ref ${order.mpesaReceipt})` : ''} - please confirm on the till`);
  } else {
    lines.push('Payment: Cash on pickup');
  }

  if (order.mpesaPhone) lines.push(`Customer phone: ${order.mpesaPhone}`);

  const notes = order.notes || order.allergyNotes || order.deliveryNotes;
  if (notes) {
    lines.push('');
    lines.push(`⚠️ Allergy / delivery notes: ${notes}`);
  }

  if (order.isOfflineQueued) lines.push('(Placed while customer was offline)');

  return lines.join('\n');
};

export const kitchenWhatsAppUrl = (number: string, order: Order): string =>
  `https://wa.me/${number}?text=${encodeURIComponent(buildKitchenOrderMessage(order))}`;

// M-Pesa Till (Buy Goods) number customers pay to. Make sure this is your real till!
export const MPESA_TILL_NUMBER = '589201';

// 254793511075 -> +254 793 511 075
export const formatPhoneDisplay = (digits: string): string => {
  const m = digits.match(/^(\d{3})(\d{3})(\d{3})(\d{3})$/);
  return m ? `+${m[1]} ${m[2]} ${m[3]} ${m[4]}` : `+${digits}`;
};

// Chef enquiries and booking requests go to the last (follow-up) line
const enquiryNumber = () => VENDOR_LINES[VENDOR_LINES.length - 1].number;

export const chefEnquiryWhatsAppUrl = (chefName: string): string => {
  const text = `Hello Kibandaski! I'd like to ask about booking private chef ${chefName}.`;
  return `https://wa.me/${enquiryNumber()}?text=${encodeURIComponent(text)}`;
};

export const chefBookingWhatsAppUrl = (b: ChefBooking): string => {
  const lines = [
    '📅 *CHEF BOOKING REQUEST*',
    `Chef: ${b.chefName}`,
    `Package: ${b.packageName}`,
    `Date: ${b.date} (${b.timeSlot})`,
    `Guests: ${b.guestCount}`,
    `Estimated total: KES ${b.totalPrice.toLocaleString()}`,
    '',
    `Name: ${b.customerName}`,
    `Phone: ${b.customerPhone}`,
  ];
  if (b.notes) lines.push(`Notes: ${b.notes}`);
  lines.push('', `Ref: ${b.id}`, 'Please confirm availability. Thank you!');
  return `https://wa.me/${enquiryNumber()}?text=${encodeURIComponent(lines.join('\n'))}`;
};
