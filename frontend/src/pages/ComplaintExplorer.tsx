import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Building2, 
  MapPin, 
  Clock, 
  Eye, 
  RotateCcw,
  Sparkles,
  SlidersHorizontal
} from 'lucide-react';
import { CivicApi } from '../services/api';
import { ComplaintRecord, PaginatedComplaintsResponse } from '../types';
import { PriorityBadge } from '../components/PriorityBadge';
import { ComplaintModal } from '../components/Modal';

export const ComplaintExplorer: React.FC = () => {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState('complaint_id');
  const [sortOrder, setSortOrder] = useState('asc');

  // Categories and Departments reference
  const [categoriesList, setCategoriesList] = useState<string[]>([]);
  const [departmentsList, setDepartmentsList] = useState<string[]>([]);

  // Selected complaint for modal inspect
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(true);

  // Load reference taxonomies
  useEffect(() => {
    CivicApi.getCategoriesReference().then((data) => {
      const cats = Array.from(new Set(data.map((d: any) => d.category)));
      setCategoriesList(cats);
    }).catch(() => {});

    CivicApi.getDepartmentsReference().then((data) => {
      const depts = Array.from(new Set(data.map((d: any) => d.department_name)));
      setDepartmentsList(depts);
    }).catch(() => {});
  }, []);

  const fetchComplaints = async () => {
    setIsLoading(true);
    try {
      const res = await CivicApi.getComplaints({
        page,
        page_size: pageSize,
        search: searchTerm,
        category: selectedCategory,
        priority: selectedPriority,
        department: selectedDepartment,
        state: selectedState,
        status: selectedStatus,
        sort_by: sortBy,
        sort_order: sortOrder
      });
      setComplaints(res.complaints);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [page, pageSize, selectedCategory, selectedPriority, selectedDepartment, selectedState, selectedStatus, sortBy, sortOrder]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchComplaints();
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedPriority('');
    setSelectedDepartment('');
    setSelectedState('');
    setSelectedStatus('');
    setPage(1);
  };

  const openComplaintModal = (comp: ComplaintRecord) => {
    setSelectedComplaint(comp);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in px-4 max-w-7xl mx-auto pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
            <h1 className="font-display font-black text-2xl sm:text-3xl text-white">
              Civic Grievance Explorer
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Search, filter, and inspect {total.toLocaleString()} synthetic grievances in the national repository.
          </p>
        </div>

        <button
          onClick={resetFilters}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Filters</span>
        </button>
      </div>

      {/* Search & Filter Controls Bar */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search keyword (e.g. 'pothole', 'contaminated water', 'CIVIC-2026-00100', 'Delhi')..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl text-xs text-slate-100 placeholder-slate-500 outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-slate-800/80 text-xs">
          
          {/* Category */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-cyan-400"
            >
              <option value="">All Categories</option>
              {categoriesList.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Priority</label>
            <select
              value={selectedPriority}
              onChange={(e) => { setSelectedPriority(e.target.value); setPage(1); }}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-cyan-400"
            >
              <option value="">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Department */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Department</label>
            <select
              value={selectedDepartment}
              onChange={(e) => { setSelectedDepartment(e.target.value); setPage(1); }}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-cyan-400"
            >
              <option value="">All Departments</option>
              {departmentsList.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); setPage(1); }}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-cyan-400"
            >
              <option value="">All Statuses</option>
              <option value="Resolved">Resolved</option>
              <option value="In Progress">In Progress</option>
              <option value="Under Review">Under Review</option>
              <option value="Pending">Pending</option>
              <option value="Escalated">Escalated</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Sort Field</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-cyan-400"
            >
              <option value="complaint_id">Complaint ID</option>
              <option value="severity_score">Severity Score</option>
              <option value="resolution_days">Resolution Days</option>
              <option value="days_reported">Days Active</option>
              <option value="affected_people_estimate">Impact Population</option>
            </select>
          </div>

          {/* Sort Order */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Sort Order</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-cyan-400"
            >
              <option value="desc">Descending (High to Low)</option>
              <option value="asc">Ascending (Low to High)</option>
            </select>
          </div>

        </div>

      </div>

      {/* Results Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Grievance Description</th>
                <th className="py-3.5 px-4">Category & Subtype</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4 text-center">Severity</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading repository records...</span>
                  </td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-slate-400">
                    No complaints found matching current filter criteria.
                  </td>
                </tr>
              ) : (
                complaints.map((comp) => (
                  <tr 
                    key={comp.complaint_id}
                    onClick={() => openComplaintModal(comp)}
                    className="hover:bg-slate-800/50 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-400 whitespace-nowrap">
                      {comp.complaint_id}
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="line-clamp-2 text-slate-200 group-hover:text-white leading-relaxed">
                        {comp.complaint_text}
                      </p>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {comp.district}, {comp.state}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-semibold text-white block">{comp.category}</span>
                      <span className="text-[11px] text-slate-400">{comp.subcategory}</span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-300">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        {comp.department}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge priority={comp.priority} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="font-display font-black text-sm text-white bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700">
                        {comp.severity_score.toFixed(1)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        comp.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' :
                        comp.status === 'Critical' ? 'bg-red-500/10 text-red-300 border border-red-500/20' :
                        'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {comp.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => { e.stopPropagation(); openComplaintModal(comp); }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
                        title="View Full Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            Showing <strong className="text-white">{(page - 1) * pageSize + 1}</strong> to{' '}
            <strong className="text-white">{Math.min(page * pageSize, total)}</strong> of{' '}
            <strong className="text-white">{total.toLocaleString()}</strong> complaints
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="font-mono px-3 py-1 bg-slate-800 rounded text-slate-200 font-bold">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Complaint Detail Modal */}
      <ComplaintModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        complaint={selectedComplaint}
      />

    </div>
  );
};
