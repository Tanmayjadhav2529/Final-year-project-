import React from 'react';
import MetricCard from '../common/MetricCard';
import { Layers, CheckCircle2, AlertOctagon, TrendingDown } from 'lucide-react';
import { calculateQualityRates } from '../../utils/calculations';

export default function InspectionSummary({ summary = {} }) {
  const { total = 0, good = 0, defective = 0 } = summary;
  const rates = calculateQualityRates(good, defective, total);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        title="Total Inspected"
        value={rates.total.toLocaleString()}
        subtext="All surface samples processed"
        icon={Layers}
        variant="accent"
      />

      <MetricCard
        title="Good Products (Passed)"
        value={rates.good.toLocaleString()}
        subtext={`${rates.formattedGoodRate} conformance rate`}
        icon={CheckCircle2}
        variant="good"
      />

      <MetricCard
        title="Defective Products (Rejected)"
        value={rates.defective.toLocaleString()}
        subtext="Surface defect anomalies"
        icon={AlertOctagon}
        variant="bad"
      />

      <MetricCard
        title="Defect Rate"
        value={rates.formattedDefectRate}
        subtext="Threshold target < 12.0%"
        icon={TrendingDown}
        variant={rates.defectRate > 12 ? 'bad' : 'warn'}
      />
    </div>
  );
}
