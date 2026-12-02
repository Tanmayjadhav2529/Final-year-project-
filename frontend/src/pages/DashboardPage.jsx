import React, { useState, useEffect } from 'react';
import InspectionSummary from '../components/dashboard/InspectionSummary';
import QualityChart from '../components/dashboard/QualityChart';
import DefectChart from '../components/dashboard/DefectChart';
import InspectionTrendChart from '../components/dashboard/InspectionTrendChart';
import RecentInspectionsTable from '../components/dashboard/RecentInspectionsTable';
import SystemStatusSummary from '../components/dashboard/SystemStatusSummary';
import InspectionDetailsModal from '../components/history/InspectionDetailsModal';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { getDashboardSummary, getRecentInspections } from '../services/dashboardService';
import { getAnalyticsTrends, getDefectAnalytics } from '../services/analyticsService';
import { useSystem } from '../context/SystemContext';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [trends, setTrends] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedInspection, setSelectedInspection] = useState(null);

  const { components } = useSystem();

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [sumData, recData, defectData, trendData] = await Promise.all([
        getDashboardSummary(),
        getRecentInspections(6),
        getDefectAnalytics('7d'),
        getAnalyticsTrends()
      ]);

      setSummary(sumData);
      setRecent(recData?.items || []);
      setTrends(trendData?.trends || []);
      setDistribution(sumData?.defectDistribution || defectData?.distribution || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return <LoadingState message="Aggregating surface inspection telemetry..." />;
  }

  if (error) {
    return <ErrorState title="Dashboard Error" message={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* 4 Summary Metric Cards */}
      <InspectionSummary summary={summary} />

      {/* Visual Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <QualityChart
            goodCount={summary?.good || 0}
            defectiveCount={summary?.defective || 0}
          />
        </div>

        <div className="lg:col-span-2">
          <DefectChart distribution={distribution} />
        </div>
      </div>

      {/* Hourly Trend Line/Area Chart */}
      <InspectionTrendChart trends={trends} />

      {/* Recent Inspections Table */}
      <RecentInspectionsTable
        inspections={recent}
        onSelectInspection={setSelectedInspection}
      />

      {/* System Status Summary at bottom */}
      <SystemStatusSummary components={components} />

      {/* Modal for viewing detailed inspection */}
      {selectedInspection && (
        <InspectionDetailsModal
          inspection={selectedInspection}
          onClose={() => setSelectedInspection(null)}
        />
      )}
    </div>
  );
}
