import apiClient, { isMockMode } from './apiClient';
import { MOCK_INSPECTIONS } from '../data/mockInspections';
import { MOCK_TREND_DATA, MOCK_SHIFT_DATA, MOCK_DAILY_VOLUME } from '../data/mockAnalytics';
import { calculateQualityRates, calculateDefectDistribution } from '../utils/calculations';

/**
 * Service for Quality Analytics, Defect Distributions, and Shift Trends
 */
export async function getAnalyticsSummary(timeRange = '7d') {
  if (isMockMode) {
    const total = 943;
    const good = 854;
    const defective = 89;
    const rates = calculateQualityRates(good, defective, total);

    return {
      source: 'MOCK',
      timeRange,
      ...rates,
      avgProcessingTimeMs: 31.5,
      inspectedSteelWeightTonnes: 142.8,
      mostPrevalentDefect: 'Scratches'
    };
  }

  // Real FastAPI call: GET /api/analytics/summary
  return await apiClient.get('/analytics/summary', { params: { range: timeRange } });
}

export async function getDefectAnalytics(timeRange = '7d') {
  if (isMockMode) {
    const distribution = calculateDefectDistribution(MOCK_INSPECTIONS);

    return {
      source: 'MOCK',
      distribution,
      trends: MOCK_TREND_DATA,
      shifts: MOCK_SHIFT_DATA,
      dailyVolume: MOCK_DAILY_VOLUME
    };
  }

  // Real FastAPI call: GET /api/analytics/defects
  return await apiClient.get('/analytics/defects', { params: { range: timeRange } });
}
