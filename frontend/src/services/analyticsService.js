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

  const data = await apiClient.get('/analytics/summary');
  const total = data.total_inspections ?? 0;
  const good = data.good_count ?? 0;
  const defective = data.bad_count ?? 0;
  const defectRate = data.defect_rate ?? 0;

  return {
    source: 'FASTAPI',
    timeRange,
    total,
    good,
    defective,
    goodRate: total ? (good / total) * 100 : 0,
    defectRate,
    formattedGoodRate: `${(total ? (good / total) * 100 : 0).toFixed(1)}%`,
    formattedDefectRate: `${defectRate.toFixed(1)}%`,
    totalDefects: data.total_defects ?? 0
  };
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

  const data = await apiClient.get('/analytics/defects');
  const total = Object.values(data.defects || {}).reduce((sum, count) => sum + count, 0);
  const distribution = Object.entries(data.defects || {}).map(([name, count]) => ({
    name,
    count,
    percentage: total ? Number(((count / total) * 100).toFixed(1)) : 0
  }));

  return { source: 'FASTAPI', distribution, shifts: [], dailyVolume: [] };
}

export async function getAnalyticsTrends() {
  if (isMockMode) {
    return { source: 'MOCK', trends: MOCK_TREND_DATA };
  }

  const data = await apiClient.get('/analytics/trends');
  const trends = (data.daily_inspections || []).map(item => ({
    date: item.date,
    time: item.date,
    total: item.total,
    good: item.good,
    bad: item.bad,
    defective: item.bad
  }));

  return { source: 'FASTAPI', trends };
}
