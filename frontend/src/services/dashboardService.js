import apiClient from './apiClient';
import { normalizeInspection } from './inspectionService';

export async function getDashboardSummary() {
  const [summary, defects] = await Promise.all([
    apiClient.get('/analytics/summary'),
    apiClient.get('/analytics/defects')
  ]);
  const total = summary.total_inspections ?? 0;
  const good = summary.good_count ?? 0;
  const defective = summary.bad_count ?? 0;
  const defectRate = summary.defect_rate ?? (total ? (defective / total) * 100 : 0);
  const totalDefects = summary.total_defects ?? Object.values(defects.defects || {}).reduce((sum, count) => sum + count, 0);
  const defectDistribution = Object.entries(defects.defects || {}).map(([name, count]) => ({
    name,
    count,
    percentage: totalDefects ? Number(((count / totalDefects) * 100).toFixed(1)) : 0
  }));

  return {
    source: 'FASTAPI',
    total,
    good,
    defective,
    defectRate,
    goodRate: total ? (good / total) * 100 : 0,
    formattedGoodRate: `${(total ? (good / total) * 100 : 0).toFixed(1)}%`,
    formattedDefectRate: `${defectRate.toFixed(1)}%`,
    defectDistribution
  };
}

export async function getRecentInspections(limit = 6) {
  const data = await apiClient.get('/inspections', { params: { limit } });
  const items = (data.items || data || []).map(normalizeInspection);
  return { source: 'FASTAPI', items, total: data.total ?? items.length };
}
