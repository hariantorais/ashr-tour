'use client';

import { AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface AlertItem {
  id: string;
  type: 'PASSPORT_EXPIRING' | 'QUOTA_HIGH' | 'PAYMENT_OVERDUE';
  title: string;
  message: string;
}

export default function AlertSystem() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    // Fetch pemicu alert dan atur auto-refresh setiap 30 detik
    const fetchAlerts = () => {
      setAlerts([
        {
          id: '1',
          type: 'PASSPORT_EXPIRING',
          title: '5 Paspor Kedaluwarsa',
          message:
            'Jamaah di paket Umroh Reguler Oktober membutuhkan perpanjangan paspor segera.',
        },
        {
          id: '2',
          type: 'QUOTA_HIGH',
          title: 'Kuota Paket > 80%',
          message: 'Paket Umroh Plus Turkey tersisa 3 kursi dari 45 kursi.',
        },
      ]);
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000); // 30 detik
    return () => clearInterval(interval);
  }, []);

  if (alerts.length === 0) return null;

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3 shadow-2xs"
        >
          <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <h4 className="font-bold text-amber-900">{alert.title}</h4>
            <p className="text-amber-800 leading-relaxed mt-0.5">
              {alert.message}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
