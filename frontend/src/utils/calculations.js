/**
 * Quality rate and metric calculation utilities
 */

export function calculateQualityRates(goodCount = 0, defectiveCount = 0, totalCount = null) {
  const total = totalCount !== null ? totalCount : (goodCount + defectiveCount);
  
  if (!total || total <= 0) {
    return {
      total: 0,
      good: 0,
      defective: 0,
      goodRate: 0,
      defectRate: 0,
      formattedGoodRate: '0.0%',
      formattedDefectRate: '0.0%'
    };
  }

  const good = Math.max(0, goodCount);
  const defective = Math.max(0, defectiveCount);
  
  const goodRate = (good / total) * 100;
  const defectRate = (defective / total) * 100;

  return {
    total,
    good,
    defective,
    goodRate: Number(goodRate.toFixed(2)),
    defectRate: Number(defectRate.toFixed(2)),
    formattedGoodRate: `${goodRate.toFixed(1)}%`,
    formattedDefectRate: `${defectRate.toFixed(1)}%`
  };
}

export function calculateDefectDistribution(inspections = []) {
  const counts = {};
  let totalDefectsCount = 0;

  inspections.forEach(item => {
    if (item.result === 'BAD' && Array.isArray(item.detections)) {
      item.detections.forEach(det => {
        const type = det.defect_type || det.class_name || 'Unknown';
        counts[type] = (counts[type] || 0) + 1;
        totalDefectsCount++;
      });
    }
  });

  return Object.keys(counts).map(type => ({
    name: type,
    count: counts[type],
    percentage: totalDefectsCount > 0 ? Number(((counts[type] / totalDefectsCount) * 100).toFixed(1)) : 0
  })).sort((a, b) => b.count - a.count);
}
