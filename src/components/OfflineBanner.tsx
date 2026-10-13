import React from 'react';
import { Wifi, WifiOff, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Order } from '../types';

interface OfflineBannerProps {
  isOffline: boolean;
  toggleSimulatedOffline: () => void;
  cachedCount: number;
  offlineQueue: Order[];
  onSyncOfflineQueue: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  isOffline,
  toggleSimulatedOffline,
  cachedCount,
  offlineQueue,
  onSyncOfflineQueue,
}) => {
  return (
    <aside aria-label="Connectivity and sync status" className="bg-gradient-to-r from-[#1c0d20] via-[#2f1024] to-[#1c0d20] border-b border-orange-950/70 text-orange-200 text-xs py-2 px-4 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {isOffline ? (
            <span className="flex items-center gap-1.5 text-orange-400 font-semibold">
              <WifiOff className="w-4 h-4 animate-pulse" />
              <span>Offline Mode Active</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-amber-300 font-medium">
              <Wifi className="w-4 h-4 text-orange-400" />
              <span>Connected · Live Sunset Sync</span>
            </span>
          )}

          <span className="text-orange-900 hidden sm:inline" aria-hidden="true">·</span>

          <span className="text-orange-200/70 hidden sm:inline">
            {cachedCount} dishes cached for instant offline browsing
          </span>

          {offlineQueue.length > 0 && (
            <span className="flex items-center gap-1 text-amber-300 font-semibold bg-orange-950/80 px-2 py-0.5 rounded border border-orange-800">
              <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
              <span>{offlineQueue.length} order{offlineQueue.length > 1 ? 's' : ''} queued in offline outbox</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {offlineQueue.length > 0 && !isOffline && (
            <button
              onClick={onSyncOfflineQueue}
              className="flex items-center gap-1.5 bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white font-medium px-2.5 py-1 rounded transition-colors text-xs cursor-pointer shadow-sm"
              title="Sync queued orders with server"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Outbox Now</span>
            </button>
          )}

          <button
            onClick={toggleSimulatedOffline}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-all text-xs font-medium cursor-pointer border ${
              isOffline
                ? 'bg-orange-500/20 text-orange-300 border-orange-500/50 hover:bg-orange-500/30'
                : 'bg-black/40 text-orange-200 border-orange-950 hover:bg-black/60 hover:text-white'
            }`}
            title="Toggle simulated poor campus network"
          >
            {isOffline ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Go Online (Reconnect)</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-orange-400" />
                <span>Simulate Offline Drop</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
