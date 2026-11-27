import React from 'react';
import StatusBadge from '../common/StatusBadge';
import { formatTimestamp, formatConfidence, formatDuration } from '../../utils/formatters';
import { Eye, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

export default function InspectionTable({
  inspections = [],
  page = 1,
  totalPages = 1,
  pageSize = 10,
  total = 0,
  onPageChange = () => {},
  onPageSizeChange = () => {},
  onSelectInspection = () => {}
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200 text-[11px]">
            <tr>
              <th className="py-3.5 px-4">Inspection ID</th>
              <th className="py-3.5 px-4">Product ID</th>
              <th className="py-3.5 px-4">Date & Time</th>
              <th className="py-3.5 px-4">Result</th>
              <th className="py-3.5 px-4">Detected Defects</th>
              <th className="py-3.5 px-4">Max Confidence</th>
              <th className="py-3.5 px-4">Inference Latency</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {inspections.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-12 text-center text-slate-400">
                  <Inbox className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600">No inspection records found</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Try adjusting your search criteria or date filters.</p>
                </td>
              </tr>
            ) : (
              inspections.map((item) => {
                const defects = item.detections && item.detections.length > 0
                  ? item.detections.map(d => d.defect_type).join(', ')
                  : 'None (Clean)';

                const highestConf = item.detections && item.detections.length > 0
                  ? item.detections[0].confidence
                  : item.highest_confidence;

                return (
                  <tr
                    key={item.inspection_id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {item.inspection_id}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-600">
                      {item.product_id}
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {formatTimestamp(item.timestamp)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={item.result} size="sm" />
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-medium ${item.result === 'BAD' ? 'text-amber-800' : 'text-slate-400'}`}>
                        {defects}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {formatConfidence(highestConf)}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {formatDuration(item.processing_time_ms)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectInspection(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-semibold text-xs transition-colors border border-slate-200 shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 text-slate-500">
          <span>
            Showing <strong className="text-slate-700">{inspections.length}</strong> of{' '}
            <strong className="text-slate-700">{total}</strong> records
          </span>
          <span className="text-slate-300">|</span>
          <div className="flex items-center gap-1.5">
            <span>Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-3 py-1 font-mono text-xs font-semibold text-slate-700">
            Page {page} of {totalPages || 1}
          </span>

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
