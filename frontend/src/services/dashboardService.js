import apiClient, { isMockMode } from './apiClient';
import { MOCK_INSPECTIONS } from '../data/mockInspections';
import { calculateQualityRates, calculateDefectDistribution } from '../utils/calculations';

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

  // Real FastAPI call: GET /api/dashboard/summary
  return await apiClient.get('/dashboard/summary');
}

export async function getRecentInspections(limit = 6) {
  if (isMockMode) {
    return {
      source: 'MOCK',
      items: MOCK_INSPECTIONS.slice(0, limit),
      total: MOCK_INSPECTIONS.length
    };
  }

  // Real FastAPI call: GET /api/inspections?limit=6
  return await apiClient.get('/inspections', { params: { limit } });
}
