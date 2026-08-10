'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const mockDailyData = [
  { date: '01 Aug', total: 4 },
  { date: '02 Aug', total: 6 },
  { date: '03 Aug', total: 8 },
  { date: '04 Aug', total: 3 },
  { date: '05 Aug', total: 9 },
  { date: '06 Aug', total: 12 },
  { date: '07 Aug', total: 7 },
  { date: '08 Aug', total: 10 },
];

export default function DailyRegistrationsChart() {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={mockDailyData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e2e8f0"
          />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: '#64748b' }}
            axisLine={false}
          />
          <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0f172a',
              borderRadius: '12px',
              border: 'none',
              color: '#fff',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="total" fill="#f59e0b" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
