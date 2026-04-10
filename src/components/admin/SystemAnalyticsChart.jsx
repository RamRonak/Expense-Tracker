import React, { useMemo } from 'react';
import Card from '../Card';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="admin-chart-tooltip glass-panel">
        <p className="tooltip-label">{label}</p>
        <p className="tooltip-item txs">
          Transactions Vol: <span className="value">₹{payload[0].value.toFixed(0)}</span>
        </p>
      </div>
    );
  }
  return null;
};

const SystemAnalyticsChart = ({ transactions = [], loading }) => {
  const chartData = useMemo(() => {
    if (!transactions.length) return [];
    
    const aggregated = {};
    transactions.forEach(tx => {
      const d = new Date(tx.date);
      const monthYear = `${d.toLocaleString('default', { month: 'short' })} '${d.getFullYear().toString().slice(-2)}`;
      
      if (!aggregated[monthYear]) {
        aggregated[monthYear] = { name: monthYear, volume: 0, rawDate: new Date(d.getFullYear(), d.getMonth(), 1) };
      }
      
      aggregated[monthYear].volume += Math.abs(tx.amount);
    });

    return Object.values(aggregated)
      .sort((a, b) => a.rawDate - b.rawDate)
      .slice(-12);
  }, [transactions]);

  return (
    <Card 
      className="admin-chart-card animate-fade-in" 
      title="Transaction Volume Analytics (YTD)"
      style={{ animationDelay: '0.5s', marginBottom: '24px' }}
    >
      <div className="admin-chart-container">
        {loading ? (
           <div className="text-muted text-center" style={{paddingTop: 150}}>Loading chart data...</div>
        ) : chartData.length === 0 ? (
           <div className="text-muted text-center" style={{paddingTop: 150}}>No transaction data available.</div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#B0B0B0" fontSize={12} tickLine={false} />
              <YAxis stroke="#B0B0B0" fontSize={12} tickLine={false} tickFormatter={(val) => `₹${val}`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line 
                type="monotone" 
                dataKey="volume" 
                name="Transaction Volume"
                stroke="#4ADE80" 
                activeDot={{ r: 8 }} 
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};

export default SystemAnalyticsChart;
