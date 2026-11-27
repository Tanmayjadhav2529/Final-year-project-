import React from 'react';
import StatusBadge from '../common/StatusBadge';
import { formatTimestamp, formatConfidence } from '../../utils/formatters';
import { Eye, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RecentInspectionsTable({
  inspections = [],
  onSelectInspection = () => {}
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Recent Quality Inspections</h3>
          <p className="text-xs text-slate-400">Latest Surface Defect Classifications</p>
        </div>
        <Link
          to="/history"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <span>View All History</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200 text-[11px]">
            <tr>
              <th className="py-3 px-4">Inspection ID</th>
              <th className="py-3 px-4">Product ID</th>
              <th className="py-3 px-4">Date & Time</th>
              <th className="py-3 px-4">Classification</th>
              <th className="py-3 px-4">Defect Type</th>
              <th className="py-3 px-4">Confidence</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {inspections.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-slate-400">
                  No recent inspections recorded.
                </td>
              </tr>
            ) : (
              inspections.map((item) => {
                const primaryDefect = item.detections && item.detections.length > 0
                  ? item.detections[0].defect_type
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
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {item.product_id}
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {formatTimestamp(item.timestamp)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={item.result} size="sm" />
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-medium ${item.result === 'BAD' ? 'text-amber-800' : 'text-slate-500'}`}>
                        {primaryDefect}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {formatConfidence(highestConf)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectInspection(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-medium transition-colors border border-slate-200"
                        title="View inspection details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
