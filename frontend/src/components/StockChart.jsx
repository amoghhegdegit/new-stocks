import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function StockChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="h-[300px] flex items-center justify-center text-muted-foreground">No chart data available</div>;
  }

  // Format data for chart
  const chartData = data.map(item => ({
    date: new Date(item.Date).toLocaleDateString(),
    price: item.Close
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis 
            dataKey="date" 
            tick={{fontSize: 12}} 
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            domain={['auto', 'auto']} 
            tick={{fontSize: 12}}
            tickFormatter={(val) => `$${val}`}
          />
          <Tooltip 
            formatter={(value) => [`$${value.toFixed(2)}`, "Price"]}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke="#2563eb" 
            fill="#3b82f6" 
            fillOpacity={0.1} 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
