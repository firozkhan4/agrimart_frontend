import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useUIStore } from '../store/useUIStore';
import { Bell, Info, CheckCircle, AlertTriangle, X } from 'lucide-react';

export default function NotificationsFeed() {
  const { notifications, removeNotification } = useUIStore();

  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 w-80 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            layout
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            className={`pointer-events-auto p-4 rounded-2xl shadow-2xl border flex items-start gap-3 ${
              n.type === 'success' 
                ? 'bg-emerald-50 border-emerald-100' 
                : n.type === 'warning'
                ? 'bg-orange-50 border-orange-100'
                : 'bg-white border-slate-100'
            }`}
          >
            <div className={`p-2 rounded-lg ${
              n.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 
              n.type === 'warning' ? 'bg-orange-100 text-orange-600' : 
              'bg-blue-50 text-blue-600'
            }`}>
              {n.type === 'success' && <CheckCircle className="w-4 h-4" />}
              {n.type === 'warning' && <AlertTriangle className="w-4 h-4" />}
              {n.type === 'info' && <Bell className="w-4 h-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-bold ${
                n.type === 'success' ? 'text-emerald-900' :
                n.type === 'warning' ? 'text-orange-900' :
                'text-slate-900'
              }`}>
                {n.type === 'success' ? 'Order Update' : 'Live Alert'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
            </div>
            <button 
              onClick={() => removeNotification(n.id)}
              className="p-1 hover:bg-black/5 rounded-full transition-colors self-start"
            >
              <X className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
