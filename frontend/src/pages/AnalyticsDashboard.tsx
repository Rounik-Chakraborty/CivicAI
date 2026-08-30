import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Building2, 
  MapPin, 
  Users, 
  RotateCcw,
  Zap,
  Activity
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { MetricCard } from '../components/MetricCard';
import { CivicApi } from '../services/api';
import { 
  AnalyticsSummary, 
  CategoryDistributionItem, 
  PriorityDistributionItem, 
  DepartmentWorkloadItem, 
  ResolutionByCategoryItem 
} from '../types';

const PRIORITY_COLORS: Record<string, string> = {
  'Critical': '#EF4444',
  'High': '#F59E0B',
  'Medium': '#3B82F6',
  'Low': '#10B981',
};

const STATUS_COLORS: Record<string, string> = {
  'Resolved': '#10B981',
  'In Progress': '#3B82F6',
  'Under Review': '#8B5CF6',
  'Pending': '#F59E0B',
  'Escalated': '#EF4444'
};

const PALETTE = ['#3B82F6', '#06B6D4', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#6366F1', '#14B8A6', '#F97316'];

export const AnalyticsDashboard: React.FC = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [categories, setCategories] = useState<CategoryDistributionItem[]>([]);
  const [priorities, setPriorities] = useState<PriorityDistributionItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentWorkloadItem[]>([]);
  const [resolutionTimes, setResolutionTimes] = useState<ResolutionByCategoryItem[]>([]);
  const [statusDist, setStatusDist] = useState<{ status: string; count: number; percentage: number }[]>([]);
  const [geoDist, setGeoDist] = useState<{ state: string; count: number; critical_count: number; avg_severity: number }[]>([]);
  const [urbanRuralDist, setUrbanRuralDist] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [
        sumData,
        catData,
        prioData,
        deptData,
        resData,
        statData,
        geoData,
        urData
      ] = await Promise.all([
        CivicApi.getAnalyticsSummary(),
        CivicApi.getCategoriesDistribution(),
        CivicApi.getPrioritiesDistribution(),
        CivicApi.getDepartmentWorkload(),
        CivicApi.getResolutionByCategory(),
        CivicApi.getStatusDistribution(),
        CivicApi.getGeoDistribution(),
        CivicApi.getUrbanRuralBreakdown()
      ]);

      setSummary(sumData);
      setCategories(catData);
      setPriorities(prioData);
      setDepartments(deptData);
      setResolutionTimes(resData);
      setStatusDist(statData);
      setGeoDist(geoData);
      setUrbanRuralDist(urData);
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase">
          Aggregating 30,000 Civic Grievance Analytics...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-800 text-xs text-red-300">
          {error}
        </div>
        <button
          onClick={fetchAnalytics}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in px-4 max-w-7xl mx-auto pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h1 className="font-display font-black text-2xl sm:text-3xl text-white">
              Civic Intelligence & Analytics Dashboard
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time multi-dimensional operational metrics across 30,000 complaints, 16 categories, and 10 departments.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 5 KPI Metric Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          <MetricCard
            title="Total Complaints"
            value={summary.total_complaints.toLocaleString()}
            subtitle="Full synthetic corpus"
            icon={BarChart3}
            trend="Active Database"
            trendType="positive"
            accentColor="blue"
          />

          <MetricCard
            title="High Priority Issues"
            value={summary.high_priority_count.toLocaleString()}
            subtitle={`${Math.round(summary.high_priority_count / summary.total_complaints * 100)}% of total volume`}
            icon={AlertTriangle}
            trend="High Attention"
            trendType="warning"
            accentColor="amber"
          />

          <MetricCard
            title="Critical Hazards"
            value={summary.critical_priority_count.toLocaleString()}
            subtitle="Life safety / emergency"
            icon={ShieldAlert}
            trend="Emergency Queue"
            trendType="negative"
            accentColor="red"
          />

          <MetricCard
            title="Resolved Complaints"
            value={`${summary.resolution_rate}%`}
            subtitle={`${summary.resolved_count.toLocaleString()} cases closed`}
            icon={CheckCircle2}
            trend="Resolution Rate"
            trendType="positive"
            accentColor="emerald"
          />

          <MetricCard
            title="Avg Resolution Time"
            value={`${summary.average_resolution_days} Days`}
            subtitle="Cross-department SLA"
            icon={Clock}
            trend="Target: <10d"
            trendType="neutral"
            accentColor="purple"
          />

        </div>
      )}

      {/* Row 1 Charts: Category Volume & Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Breakdown (2 Cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-base text-white">
                Complaint Volume by Major Category
              </h3>
              <p className="text-xs text-slate-400">Total grievances reported across 16 civic domains</p>
            </div>
            <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/60 px-2.5 py-1 rounded border border-cyan-800/60">
              16 Categories
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories.slice(0, 10)} layout="vertical" margin={{ left: 80, right: 20, top: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                <XAxis type="number" stroke="#64748B" fontSize={11} />
                <YAxis dataKey="category" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} width={120} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(val: any) => [`${val.toLocaleString()} complaints`, 'Volume']}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Breakdown (1 Col) */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div>
            <h3 className="font-display font-bold text-base text-white">
              Priority Triage Distribution
            </h3>
            <p className="text-xs text-slate-400">Classification breakdown across urgency tiers</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorities}
                  dataKey="count"
                  nameKey="priority"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {priorities.map((entry) => (
                    <Cell key={entry.priority} fill={PRIORITY_COLORS[entry.priority] || '#3B82F6'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(val: any) => [`${val.toLocaleString()} (${((val / 30000) * 100).toFixed(1)}%)`, 'Count']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
            {priorities.map((p) => (
              <div key={p.priority} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PRIORITY_COLORS[p.priority] }} />
                <span className="text-slate-300 font-semibold">{p.priority}:</span>
                <span className="text-slate-400 ml-auto font-mono">{p.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Row 2 Charts: Department Workload & Average Resolution Days */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Department Workload */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div>
            <h3 className="font-display font-bold text-base text-white">
              Civic Department Workload & Backlog
            </h3>
            <p className="text-xs text-slate-400">Total assigned complaints per civic agency</p>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departments} margin={{ top: 10, right: 10, left: -10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis 
                  dataKey="department" 
                  stroke="#94A3B8" 
                  fontSize={10} 
                  angle={-30} 
                  textAnchor="end"
                  interval={0}
                />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="total_complaints" name="Total Complaints" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved_complaints" name="Resolved" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resolution Time by Category */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div>
            <h3 className="font-display font-bold text-base text-white">
              Average Resolution Days by Category
            </h3>
            <p className="text-xs text-slate-400">Mean days to resolution based on historical workflow</p>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resolutionTimes.slice(0, 8)} margin={{ top: 10, right: 10, left: -10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis 
                  dataKey="category" 
                  stroke="#94A3B8" 
                  fontSize={10} 
                  angle={-30} 
                  textAnchor="end"
                  interval={0}
                />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(val: any) => [`${val} days`, 'Avg Resolution']}
                />
                <Bar dataKey="avg_resolution_days" name="Avg Days" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Row 3: Status Distribution & Urban vs Rural & Geographic Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Status Distribution */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="font-display font-bold text-base text-white">
            Complaint Lifecycle Status
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDist}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={65}
                >
                  {statusDist.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#3B82F6'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1 text-xs">
            {statusDist.map((s) => (
              <div key={s.status} className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] }} />
                  {s.status}
                </span>
                <span className="font-mono text-slate-400">{s.count.toLocaleString()} ({s.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Urban vs Rural Split */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="font-display font-bold text-base text-white">
            Urban vs Rural Demographics
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={urbanRuralDist}
                  dataKey="count"
                  nameKey="urban_rural"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={65}
                >
                  {urbanRuralDist.map((entry, idx) => (
                    <Cell key={entry.urban_rural} fill={PALETTE[idx % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {urbanRuralDist.map((u, i) => (
              <div key={u.urban_rural} className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between text-slate-300">
                <span className="font-semibold">{u.urban_rural}</span>
                <span className="font-mono text-cyan-400">{u.count.toLocaleString()} ({u.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top States Distribution */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="font-display font-bold text-base text-white">
            Top Reporting States / Regions
          </h3>
          <p className="text-xs text-slate-400">Grievance load across regional administrations</p>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {geoDist.slice(0, 6).map((g) => (
              <div key={g.state} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-white block">{g.state}</span>
                  <span className="text-[10px] text-red-400 font-semibold">{g.critical_count} critical issues</span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-cyan-400">{g.count.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-400 block">Avg Sev: {g.avg_severity}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
