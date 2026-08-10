'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const mockDocData = [
  { category: 'KTP', Lengkap: 110, BelumLengkap: 18 },
  { category: 'Paspor', Lengkap: 85, BelumLengkap: 43 },
  { category: 'Buku Nikah / KK', Lengkap: 92, BelumLengkap: 36 },
];

export default function DocumentStatusChart() {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={mockDocData}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            stroke="#e2e8f0"
          />
          <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} />
          <YAxis
            dataKey="category"
            type="category"
            tick={{ fontSize: 11, fill: '#0f172a' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0f172a',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="Lengkap" fill="#10b981" radius={[0, 4, 4, 0]} />
          <Bar dataKey="BelumLengkap" fill="#ef4444" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
