import React, { useState, useEffect } from 'react';
import AnalyticsSummary from '../components/analytics/AnalyticsSummary';
import QualityChart from '../components/dashboard/QualityChart';
import DefectChart from '../components/dashboard/DefectChart';
import VolumeShiftChart from '../components/analytics/VolumeShiftChart';
import DailyVolumeChart from '../components/analytics/DailyVolumeChart';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { getAnalyticsSummary, getAnalyticsTrends, getDefectAnalytics } from '../services/analyticsService';
import { exportAnalyticsToCSV } from '../utils/csvExport';

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('7d');
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async (range) => {
    setIsLoading(true);
    setError(null);
    try {
      const [sumData, analData, trendData] = await Promise.all([
        getAnalyticsSummary(range),
        getDefectAnalytics(range),
        getAnalyticsTrends()
      ]);
      setSummary(sumData);
      setAnalytics({
        ...analData,
        trends: trendData.trends,
        dailyVolume: trendData.trends.map(item => ({
          date: item.date,
          good: item.good,
          defective: item.bad
        }))
      });
    } catch (err) {
      setError(err.message || 'Failed to load quality analytics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(timeRange);
  }, [timeRange]);

  const handleExport = () => {
    if (summary && analytics) {
      exportAnalyticsToCSV(
        summary,
        analytics.distribution || [],
        `metal_quality_report_${timeRange}_${Date.now()}.csv`
      );
    }
  };

  if (isLoading) {
    return <LoadingState message="Processing quality analytics & distributions..." />;
  }

  if (error) {
    return <ErrorState title="Analytics Error" message={error} onRetry={() => loadData(timeRange)} />;
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards & Range Filter Toolbar */}
      <AnalyticsSummary
        summary={summary}
        timeRange={timeRange}
        onChangeTimeRange={setTimeRange}
        onExportCSV={handleExport}
      />

      {/* Row 1: Ratio Donut + Defect Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <QualityChart
            goodCount={summary?.good || 0}
            defectiveCount={summary?.defective || 0}
          />
        </div>

        <div className="lg:col-span-2">
          <DefectChart distribution={analytics?.distribution || []} />
        </div>
      </div>

      {/* Row 2: Shift Volume & Daily Volume */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <VolumeShiftChart shifts={analytics?.shifts || []} />
        <DailyVolumeChart dailyData={analytics?.dailyVolume || []} />
      </div>
    </div>
  );
}
