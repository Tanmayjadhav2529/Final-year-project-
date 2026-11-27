import React from 'react';
import { Search, RotateCcw, Download, Filter } from 'lucide-react';
import { DEFECT_CLASSES } from '../../data/mockInspections';

export default function InspectionFilters({
  filters,
  onChangeFilters,
  onResetFilters,
  onExportCSV,
  totalResults = 0
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
      {/* Top row: Search input + Actions */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChangeFilters({ search: e.target.value, page: 1 })}
            placeholder="Search by Inspection ID or Product ID (e.g. INSP-... or STL-...)"
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg shadow-sm transition-colors"
            title="Export filtered records to CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium text-xs rounded-lg transition-colors"
            title="Reset all filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Filter controls row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100">
        {/* Classification Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Classification Result
          </label>
          <select
            value={filters.result}
            onChange={(e) => onChangeFilters({ result: e.target.value, page: 1 })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Results (GOOD & BAD)</option>
            <option value="GOOD">GOOD (Passed)</option>
            <option value="BAD">BAD (Defective)</option>
          </select>
        </div>

        {/* Defect Type Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Defect Category
          </label>
          <select
            value={filters.defectType}
            onChange={(e) => onChangeFilters({ defectType: e.target.value, page: 1 })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Defect Classes</option>
            {DEFECT_CLASSES.map((def) => (
              <option key={def} value={def}>
                {def}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            From Date
          </label>
          <input
            type="date"
            value={filters.startDate || ''}
            onChange={(e) => onChangeFilters({ startDate: e.target.value || null, page: 1 })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* End Date */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            To Date
          </label>
          <input
            type="date"
            value={filters.endDate || ''}
            onChange={(e) => onChangeFilters({ endDate: e.target.value || null, page: 1 })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Sort By */}
        <div className="col-span-2 sm:col-span-4 lg:col-span-1">
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Sort Order
          </label>
          <select
            value={`${filters.sortBy}-${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('-');
              onChangeFilters({ sortBy, sortOrder });
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="timestamp-desc">Newest First</option>
            <option value="timestamp-asc">Oldest First</option>
            <option value="highest_confidence-desc">Highest Confidence</option>
            <option value="highest_confidence-asc">Lowest Confidence</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
        <span>Showing records matching criteria</span>
        <span className="font-semibold text-slate-600">{totalResults} matches found</span>
      </div>
    </div>
  );
}
