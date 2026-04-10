import React, { useState, useEffect, useMemo } from 'react';
import Card from '../components/Card';
import { AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getTransactions, getCategoryBreakdown } from '../services/api';
import './Analytics.css';

const COLORS = ['#FFFFFF', '#B0B0B0', '#4ADE80', '#3B82F6', '#8B5CF6', '#F87171', '#FCD34D'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip glass-panel">
        <p className="tooltip-label">{label || payload[0].payload.name}</p>
        {payload.map((entry, index) => (
          <p key={index} className="tooltip-item" style={{ color: entry.color || 'var(--text-primary)' }}>
            {entry.name}: <span className="value fw-600">₹{entry.value?.toFixed(0)}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Analytics = () => {
  const [transactions, setTransactions] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [txnsRes, catRes] = await Promise.all([
          getTransactions('limit=1000'),
          getCategoryBreakdown('type=expense') // Get breakdown for expenses only for the pie chart
        ]);

        if (txnsRes.success) setTransactions(txnsRes.transactions);
        if (catRes.success) {
          // Format for Recharts { name, value }
          const formattedCats = catRes.data.map(c => ({
            name: c.category,
            value: c.total
          }));
          setCategoryData(formattedCats);
        }
      } catch (err) {
        console.error('Failed to load analytics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Aggregate monthly data for BarChart (Income vs Expense) and AreaChart (Savings)
  const monthlyData = useMemo(() => {
    if (!transactions.length) return [];
    
    const aggregated = {};
    transactions.forEach(tx => {
      const d = new Date(tx.date);
      const monthYear = `${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
      
      if (!aggregated[monthYear]) {
        aggregated[monthYear] = { name: monthYear, expense: 0, income: 0, rawDate: new Date(d.getFullYear(), d.getMonth(), 1) };
      }
      
      if (tx.type === 'expense') aggregated[monthYear].expense += tx.amount;
      else aggregated[monthYear].income += tx.amount;
    });

    return Object.values(aggregated)
      .sort((a, b) => a.rawDate - b.rawDate)
      .slice(-6); // last 6 months
  }, [transactions]);

  return (
    <div className="analytics-page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Financial Analytics</h1>
          <p className="page-subtitle text-muted">Deep dive into your spending habits.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-muted" style={{ padding: '2rem' }}>Loading analytics...</div>
      ) : (
        <div className="analytics-grid">
          <Card className="analytics-card full-width animate-fade-in" title="Income vs Expenses (6 Months)" style={{ animationDelay: '0.1s' }}>
            <div className="chart-wrapper">
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#B0B0B0" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#B0B0B0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                    <Bar dataKey="income" name="Income" fill="#4ADE80" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="expense" name="Expense" fill="#FFFFFF" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-muted text-center" style={{paddingTop: 100}}>Not enough data to graph</div>
              )}
            </div>
          </Card>

          <Card className="analytics-card animate-fade-in" title="Expenses by Category" style={{ animationDelay: '0.2s' }}>
            <div className="chart-wrapper pie-chart">
              {categoryData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Tooltip content={<CustomTooltip />} />
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="custom-legend">
                    {categoryData.map((entry, index) => (
                      <div key={`legend-${index}`} className="legend-item">
                        <span className="legend-color" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        <span className="legend-name">{entry.name}</span>
                        <span className="legend-value">₹{entry.value.toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                 <div className="text-muted text-center" style={{paddingTop: 100}}>No expenses recorded yet</div>
              )}
            </div>
          </Card>

          <Card className="analytics-card animate-fade-in" title="Savings Trend" style={{ animationDelay: '0.3s' }}>
            <div className="chart-wrapper">
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#B0B0B0" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#B0B0B0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey={(data) => data.income - data.expense} name="Net Savings" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorSavings)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-muted text-center" style={{paddingTop: 100}}>Not enough data to graph</div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Analytics;
