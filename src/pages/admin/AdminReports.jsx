import React, { useState, useEffect, useMemo } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { Download, TrendingUp, TrendingDown, BarChart3, PieChart } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RechartsPie, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import { getAdminStats, getAdminTransactions } from '../../services/api';
import './AdminPages.css';

const COLORS = ['#ffffff', '#a0a0a0', '#606060', '#4ADE80', '#60A5FA', '#F87171'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip glass-panel">
        <p className="tooltip-label">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }} className="tooltip-item">
            {entry.name}: <span className="value">₹{entry.value?.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const AdminReports = () => {
  const [period, setPeriod] = useState('6M');
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, txnsRes] = await Promise.all([
          getAdminStats(),
          getAdminTransactions('limit=1000') // fetch large set for full aggregation
        ]);
        if (statsRes.success) setStats(statsRes.data);
        if (txnsRes.success) setTransactions(txnsRes.transactions);
      } catch (err) {
        console.error('Failed to load reports', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Compute platform revenue and expenses grouped by month dynamically
  const platformData = useMemo(() => {
    if (!transactions.length) return [];
    
    const aggregated = {};
    transactions.forEach(tx => {
      const d = new Date(tx.date);
      const m = `${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
      
      if (!aggregated[m]) {
        aggregated[m] = { month: m, rawDate: new Date(d.getFullYear(), d.getMonth(), 1), expenses: 0, revenue: 0, count: 0 };
      }
      
      if (tx.type === 'expense') {
        aggregated[m].expenses += tx.amount;
      } else {
        aggregated[m].revenue += tx.amount;
      }
      aggregated[m].count++;
    });

    const arr = Object.values(aggregated).sort((a, b) => a.rawDate - b.rawDate);
    // filter by period
    if (period === '1M') return arr.slice(-1);
    if (period === '3M') return arr.slice(-3);
    if (period === '6M') return arr.slice(-6);
    return arr; // 1Y goes here
  }, [transactions, period]);

  // Compute Category breakdown dynamically from all transactions
  const categoryBreakdown = useMemo(() => {
    if (!transactions.length) return [];
    const aggregated = {};
    let total = 0;
    
    transactions.forEach(tx => {
      if (tx.type === 'expense') {
        aggregated[tx.category] = (aggregated[tx.category] || 0) + tx.amount;
        total += tx.amount;
      }
    });

    // Convert to percentage breakdown format
    return Object.entries(aggregated)
      .map(([name, value]) => ({
         name,
         value: Number(((value / total) * 100).toFixed(1))
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6); // Top 6 categories
  }, [transactions]);

  const totalRevenue = stats?.totalIncome || 0;
  const totalExpenses = stats?.totalExpense || 0;
  const netProfit = totalRevenue - totalExpenses;
  const avgPerUser = stats?.totalUsers ? (totalExpenses / stats.totalUsers) : 0;

  return (
    <div className="admin-page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Platform Reports</h1>
          <p className="page-subtitle text-muted">System-wide financial analytics and insights</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {['1M','3M','6M','1Y'].map(p => (
            <button key={p} className={`filter-chip ${period === p ? 'active' : ''}`} onClick={() => setPeriod(p)}>{p}</button>
          ))}
          <Button variant="primary" icon={<Download size={16} />}>Export</Button>
        </div>
      </div>

      {loading ? (
        <div className="text-muted text-center" style={{paddingTop: 100}}>Building reports from database...</div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="admin-mini-stats animate-fade-in">
            {[
              { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: <TrendingUp size={20} />, color: 'green' },
              { label: 'Total Expenses', value: `₹${totalExpenses.toLocaleString()}`, icon: <TrendingDown size={20} />, color: 'red' },
              { label: 'Net Difference', value: `₹${Math.abs(netProfit).toLocaleString()}`, icon: <BarChart3 size={20} />, color: 'blue' },
              { label: 'Avg. Exp. Per User', value: `₹${avgPerUser.toFixed(0).toLocaleString()}`, icon: <PieChart size={20} />, color: 'white' },
            ].map((s, i) => (
              <Card key={i} className="mini-stat-card" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className={`mini-stat-icon ${s.color}`}>{s.icon}</div>
                <span className="mini-stat-value">{s.value}</span>
                <span className="mini-stat-label text-muted">{s.label}</span>
              </Card>
            ))}
          </div>

          {/* Revenue vs Expenses Chart */}
          <Card className="admin-chart-card animate-fade-in">
            <h3 className="chart-title">Income vs Expenses (Platform-wide)</h3>
            {platformData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={platformData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="month" stroke="#B0B0B0" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#B0B0B0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Legend wrapperStyle={{ color: '#B0B0B0', fontSize: 12, paddingTop: 16 }} />
                  <Bar dataKey="revenue" name="Total Income" fill="#4ADE80" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  <Bar dataKey="expenses" name="Total Expenses" fill="#ffffff" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
               <div className="text-muted text-center" style={{paddingTop: 50}}>No data for reports</div>
            )}
          </Card>

          {/* Two charts side-by-side */}
          <div className="admin-charts-row animate-fade-in">
            {/* User Growth */}
            <Card className="admin-chart-card flex-1">
              <h3 className="chart-title">Transaction Rate (Monthly Count)</h3>
              {platformData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={platformData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#60A5FA" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="month" stroke="#B0B0B0" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#B0B0B0" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="count" name="Action Count" stroke="#60A5FA" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                  </AreaChart>
                </ResponsiveContainer>
               ) : (
                <div className="text-muted text-center" style={{paddingTop: 50}}>No data</div>
               )}
            </Card>

            {/* Category Breakdown */}
            <Card className="admin-chart-card flex-1">
              <h3 className="chart-title">Platform Spending Top Categories</h3>
              {categoryBreakdown.length > 0 ? (
                <div className="pie-and-legend">
                  <ResponsiveContainer width="50%" height={220}>
                    <RechartsPie>
                      <Pie data={categoryBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                        {categoryBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}%`} contentStyle={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                    </RechartsPie>
                  </ResponsiveContainer>
                  <div className="pie-legend">
                    {categoryBreakdown.map((entry, index) => (
                      <div key={index} className="legend-item">
                        <span className="legend-color" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        <span className="legend-name">{entry.name}</span>
                        <span className="legend-value">{entry.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-muted text-center" style={{paddingTop: 50}}>No data</div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminReports;
