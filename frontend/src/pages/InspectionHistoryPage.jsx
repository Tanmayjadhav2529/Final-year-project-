import React, { useState, useEffect, useCallback } from 'react';
import InspectionFilters from '../components/history/InspectionFilters';
import InspectionTable from '../components/history/InspectionTable';
import InspectionDetailsModal from '../components/history/InspectionDetailsModal';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { getInspections } from '../services/inspectionService';
import { exportInspectionsToCSV } from '../utils/csvExport';

const INITIAL_FILTERS = {
  search: '',
  result: 'ALL',
  defectType: 'ALL',
  startDate: null,
  endDate: null,
  sortBy: 'timestamp',
  sortOrder: 'desc',
  page: 1,
  pageSize: 10
};

export default function InspectionHistoryPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedInspection, setSelectedInspection] = useState(null);

  const fetchRecords = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getInspections(filters);
      setData({
        items: response.items || [],
        total: response.total || 0,
        totalPages: response.totalPages || 1
      });
    } catch (err) {
      setError(err.message || 'Failed to retrieve inspection records.');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleFilterChange = (partial) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleExport = () => {
    exportInspectionsToCSV(data.items, `metal_inspections_${Date.now()}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Toolbar */}
      <InspectionFilters
        filters={filters}
        onChangeFilters={handleFilterChange}
        onResetFilters={handleResetFilters}
        onExportCSV={handleExport}
        totalResults={data.total}
      />

      {/* Main Table or Loading/Error State */}
      {isLoading ? (
        <LoadingState message="Fetching inspection records..." />
      ) : error ? (
        <ErrorState title="History Load Error" message={error} onRetry={fetchRecords} />
      ) : (
        <InspectionTable
          inspections={data.items}
          page={filters.page}
          totalPages={data.totalPages}
          pageSize={filters.pageSize}
          total={data.total}
          onPageChange={(newPage) => handleFilterChange({ page: newPage })}
          onPageSizeChange={(newSize) => handleFilterChange({ pageSize: newSize, page: 1 })}
          onSelectInspection={setSelectedInspection}
        />
      )}

      {/* Detail Dossier Modal */}
      {selectedInspection && (
        <InspectionDetailsModal
          inspection={selectedInspection}
          onClose={() => setSelectedInspection(null)}
        />
      )}
    </div>
  );
}
