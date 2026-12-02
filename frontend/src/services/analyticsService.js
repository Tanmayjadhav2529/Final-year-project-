import apiClient from './apiClient';

export async function getAnalyticsSummary(timeRange = '7d') {
  const data = await apiClient.get('/analytics/summary');
  const total = data.total_inspections ?? 0;
  const good = data.good_count ?? 0;
  const defective = data.bad_count ?? 0;
  const goodRate = total ? (good / total) * 100 : 0;
  const defectRate = data.defect_rate ?? (total ? (defective / total) * 100 : 0);

  return {
    source: 'FASTAPI',
    timeRange,
    total,
    good,
    defective,
    goodRate,
    defectRate,
    formattedGoodRate: `${goodRate.toFixed(1)}%`,
    formattedDefectRate: `${defectRate.toFixed(1)}%`,
    totalDefects: data.total_defects ?? 0
  };
}

export async function getDefectAnalytics() {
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
