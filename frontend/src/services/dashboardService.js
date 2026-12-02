import apiClient, { isMockMode } from './apiClient';
import { MOCK_INSPECTIONS } from '../data/mockInspections';
import { calculateQualityRates, calculateDefectDistribution } from '../utils/calculations';
import { normalizeInspection } from './inspectionService';

/**
 * Service for Dashboard summary and live metrics
 */
export async function getDashboardSummary() {
  if (isMockMode) {
    // Return calculated summary from mock inspections
    const total = MOCK_INSPECTIONS.length;
    const good = MOCK_INSPECTIONS.filter(i => i.result === 'GOOD').length;
    const defective = MOCK_INSPECTIONS.filter(i => i.result === 'BAD').length;
    const rates = calculateQualityRates(good, defective, total);
    const defectDistribution = calculateDefectDistribution(MOCK_INSPECTIONS);

    return {
      source: 'MOCK',
      ...rates,
      defectDistribution,
      activeInspectionLine: 'Line 2 - Finishing Mill',
      avgLatencyMs: 32.4
    };
  }

  const [summary, defects] = await Promise.all([
    apiClient.get('/analytics/summary'),
    apiClient.get('/analytics/defects')
  ]);
  const total = summary.total_inspections ?? 0;
  const good = summary.good_count ?? 0;
  const defective = summary.bad_count ?? 0;
  const defectRate = summary.defect_rate ?? 0;
  const defectDistribution = Object.entries(defects.defects || {}).map(([name, count]) => ({
    name,
    count,
    percentage: defectRate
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
  if (isMockMode) {
    return {
      source: 'MOCK',
      items: MOCK_INSPECTIONS.slice(0, limit),
      total: MOCK_INSPECTIONS.length
    };
  }

  const data = await apiClient.get('/inspections', { params: { limit } });
  const items = (data.items || data || []).map(normalizeInspection);
  return { source: 'FASTAPI', items, total: data.total ?? items.length };
}
