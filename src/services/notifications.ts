import { Order, OrderStatus } from '../types';
import { sounds } from './sound';

class NotificationService {
  private titleFlashInterval: number | null = null;
  private originalTitle = 'Kibandaksi - Stylish & Affordable Campus & Pro Dining';

  constructor() {
    if (typeof window !== 'undefined') {
      this.originalTitle = document.title || this.originalTitle;

      // Reset document title once user returns/refocuses tab
      window.addEventListener('focus', () => {
        this.stopTitleFlash();
      });
    }
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  getPermission(): NotificationPermission | 'unsupported' {
    if (!this.isSupported()) return 'unsupported';
    try {
      return Notification.permission;
    } catch {
      return 'unsupported';
    }
  }

  async requestPermission(): Promise<NotificationPermission | 'unsupported'> {
    if (!this.isSupported()) return 'unsupported';
    try {
      const permission = await Notification.requestPermission();
      return permission;
    } catch {
      return 'denied';
    }
  }

  // Flash the document title so minimized/background tabs clearly signal to user
  private startTitleFlash(alertText: string) {
    if (typeof window === 'undefined') return;
    this.stopTitleFlash();

    let toggle = false;
    this.titleFlashInterval = window.setInterval(() => {
      document.title = toggle ? alertText : this.originalTitle;
      toggle = !toggle;
    }, 1000);
  }

  private stopTitleFlash() {
    if (this.titleFlashInterval !== null) {
      clearInterval(this.titleFlashInterval);
      this.titleFlashInterval = null;
      if (typeof window !== 'undefined') {
        document.title = this.originalTitle;
      }
    }
  }

  // Trigger alert on order status transition
  notifyOrderStatusChange(order: Order, nextStatus: OrderStatus) {
    if (typeof window === 'undefined') return;

    let title = `Order #${order.tokenNumber} Update`;
    let body = `Your order status changed to ${nextStatus}.`;

    switch (nextStatus) {
      case 'cooking':
        title = `🔥 Jiko Sizzling: Order #${order.tokenNumber}`;
        body = `Pan on fire! The chef has started preparing your hot meals at ${order.locationName}.`;
        sounds.playTap();
        break;
      case 'packing':
        title = `📦 Packing Order #${order.tokenNumber}`;
        body = `Your meal is being sealed in an eco-craft box with fresh kachumbari at ${order.locationName}.`;
        sounds.playTap();
        break;
      case 'ready':
        title = `🎉 FOOD READY! Order #${order.tokenNumber}`;
        body = `Your order is hot and ready at the counter! Collect at ${order.locationName} with token #${order.tokenNumber}.`;
        sounds.playMpesaPrompt();
        break;
      case 'picked_up':
        title = `✨ Order #${order.tokenNumber} Collected`;
        body = `Enjoy your meal! You earned +${order.pointsEarned} Chapo Points today.`;
        sounds.playSuccess();
        break;
      default:
        break;
    }

    // 1. Play audio chime to guarantee acoustic alert even if screen is locked or window is minimized
    if (nextStatus === 'ready') {
      sounds.playMpesaPrompt();
    } else {
      sounds.playTap();
    }

    // 2. Flash browser title if tab is hidden / minimized
    if (document.hidden) {
      this.startTitleFlash(`🔔 [READY] Order #${order.tokenNumber}!`);
    }

    // 3. Dispatch Web Notification if permitted
    if (this.isSupported() && Notification.permission === 'granted') {
      try {
        const options: NotificationOptions & { renotify?: boolean } = {
          body,
          icon: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=192&q=80',
          badge: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=96&q=80',
          tag: `kibandaksi-order-${order.id}`,
          renotify: true,
        };
        const notif = new Notification(title, options);

        notif.onclick = () => {
          try {
            window.focus();
            notif.close();
          } catch {}
        };
      } catch (err) {
        console.warn('Native notification failed, tab title & audio active:', err);
      }
    }
  }
}

export const notifications = new NotificationService();
