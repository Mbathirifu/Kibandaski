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
  notifyOrderStatusChange(
    order: Order,
    nextStatus: OrderStatus,
    options?: { previousStatus?: OrderStatus; forceNotification?: boolean }
  ) {
    if (typeof window === 'undefined') return;

    const prevStatus = options?.previousStatus;
    const isBackground = typeof document !== 'undefined' ? document.hidden : true;
    const isReadyTransition = nextStatus === 'ready';
    const isCookingToReady = isReadyTransition && (prevStatus === 'cooking' || prevStatus === 'packing' || !prevStatus);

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
        title = `🎉 YOUR ORDER IS READY! Token #${order.tokenNumber}`;
        body = `Your hot meal is ready at the counter! Collect at ${order.locationName} with token #${order.tokenNumber}.`;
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
    if (isReadyTransition) {
      sounds.playMpesaPrompt();
    } else {
      sounds.playTap();
    }

    // 2. Flash browser title if tab is hidden / minimized in the background
    if (isBackground) {
      this.startTitleFlash(`🔔 [READY NOW] Order #${order.tokenNumber}!`);
    }

    // 3. Dispatch browser-native desktop notification using the Notification API
    // Especially when the tab is in the background, or when forced (e.g. test button)
    const shouldDispatchDesktopNotification =
      this.isSupported() &&
      Notification.permission === 'granted' &&
      (isBackground || isReadyTransition || options?.forceNotification);

    if (shouldDispatchDesktopNotification) {
      try {
        const notifOptions: NotificationOptions & { renotify?: boolean; vibrate?: number[] } = {
          body,
          icon: '/kibandaski_poster.jpg',
          badge: '/kibandaski_poster.jpg',
          tag: `kibandaksi-order-ready-${order.id}-${nextStatus}`,
          renotify: true,
          requireInteraction: isReadyTransition, // Keeps the notification visible on desktop until the user acts
          silent: false,
        };

        const notif = new Notification(title, notifOptions);

        notif.onclick = () => {
          try {
            window.focus();
            notif.close();
          } catch {}
        };
      } catch (err) {
        console.warn('Native Notification API failed, falling back to audio & title flash:', err);
      }
    }
  }
}

export const notifications = new NotificationService();
