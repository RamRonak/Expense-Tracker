import React, { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import Card from './Card';
import './ExpenseChart.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip glass-panel">
        <p className="tooltip-label">{label}</p>
        <p className="tooltip-item expense">
          Expenses: <span className="value">₹{payload[0]?.value?.toFixed(0) || 0}</span>
        </p>
        <p className="tooltip-item income">
          Income: <span className="value">₹{payload[1]?.value?.toFixed(0) || 0}</span>
        </p>
      </div>
    );
  }
  return null;
};

const ExpenseChart = ({ transactions = [], loading }) => {
  // Aggregate transactions by date for the AreaChart
  const chartData = useMemo(() => {
    if (!transactions.length) return [];
    
    // Group by Date String (e.g., "Oct 24")
    const aggregated = {};
    
    // Process last 7 days of transactions (or dynamically group them)
    // For simplicity, we just take the raw dates and aggregate.
    // Ensure chronological order
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    sorted.forEach(tx => {
      const d = new Date(tx.date);
      // Grouping into months if date range is wide, else days. We'll group by "Day Month"
      const dateKey = `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;
      
      if (!aggregated[dateKey]) {
        aggregated[dateKey] = { name: dateKey, expenses: 0, income: 0, rawDate: d };
      }
      
      if (tx.type === 'expense') {
        aggregated[dateKey].expenses += tx.amount;
      } else {
        aggregated[dateKey].income += tx.amount;
      }
    });

    // Extract the latest 7-14 groups to keep chart readable
    const dataArray = Object.values(aggregated)
      .sort((a, b) => a.rawDate - b.rawDate)
      .slice(-14);

    return dataArray;
  }, [transactions]);

  return (
    <Card 
      className="expense-chart-card animate-fade-in" 
      title="Recent Overview"
      style={{ animationDelay: '0.4s', height: '100%' }}
    >
      <div className="chart-container">
        {loading ? (
          <div className="text-muted" style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Loading chart...</div>
        ) : chartData.length === 0 ? (
          <div className="text-muted" style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>No data available. Add some transactions!</div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FFFFFF" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#FFFFFF" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ADE80" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#4ADE80" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#B0B0B0" 
                fontSize={12} 
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#B0B0B0" 
                fontSize={12} 
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₹${value}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="expenses" 
                stroke="#FFFFFF" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorExpense)" 
              />
              <Area 
                type="monotone" 
                dataKey="income" 
                stroke="#4ADE80" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorIncome)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};

export default ExpenseChart;
