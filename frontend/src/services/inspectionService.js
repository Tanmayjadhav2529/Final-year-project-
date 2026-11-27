import apiClient, { isMockMode } from './apiClient';
import { MOCK_INSPECTIONS } from '../data/mockInspections';

/**
 * Inspection Service managing live runs, history queries, and single inspection metadata
 */

export async function getInspections(params = {}) {
  const {
    page = 1,
    pageSize = 10,
    search = '',
    result = 'ALL',
    defectType = 'ALL',
    startDate = null,
    endDate = null,
    sortBy = 'timestamp',
    sortOrder = 'desc'
  } = params;

  if (isMockMode) {
    let filtered = [...MOCK_INSPECTIONS];

    // Search by inspection_id or product_id
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(item =>
        item.inspection_id.toLowerCase().includes(q) ||
        item.product_id.toLowerCase().includes(q)
      );
    }

    // Filter by GOOD/BAD
    if (result && result !== 'ALL') {
      filtered = filtered.filter(item => item.result === result);
    }

    // Filter by defect type
    if (defectType && defectType !== 'ALL') {
      filtered = filtered.filter(item =>
        item.detections?.some(d => d.defect_type === defectType)
      );
    }

    // Date range filter
    if (startDate) {
      filtered = filtered.filter(item => new Date(item.timestamp) >= new Date(startDate));
    }
    if (endDate) {
      // Include whole end date day
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter(item => new Date(item.timestamp) <= end);
    }

    // Sorting
    filtered.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (sortBy === 'timestamp') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    const total = filtered.length;
    const startIndex = (page - 1) * pageSize;
    const items = filtered.slice(startIndex, startIndex + pageSize);

    return {
      source: 'MOCK',
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1
    };
  }

  // Real FastAPI call: GET /api/inspections
  return await apiClient.get('/inspections', {
    params: {
      page,
      page_size: pageSize,
      search,
      result: result === 'ALL' ? undefined : result,
      defect_type: defectType === 'ALL' ? undefined : defectType,
      start_date: startDate,
      end_date: endDate,
      sort_by: sortBy,
      sort_order: sortOrder
    }
  });
}

export async function getInspectionById(inspectionId) {
  if (isMockMode) {
    const found = MOCK_INSPECTIONS.find(item => item.inspection_id === inspectionId);
    if (!found) {
      throw new Error(`Inspection record '${inspectionId}' not found.`);
    }
    return {
      source: 'MOCK',
      ...found
    };
  }

  // Real FastAPI call: GET /api/inspections/{inspection_id}
  return await apiClient.get(`/inspections/${inspectionId}`);
}

export async function startInspection(config = {}) {
  if (isMockMode) {
    return {
      source: 'MOCK',
      status: 'success',
      message: 'Simulated inspection run started on camera stream.',
      active: true,
      timestamp: new Date().toISOString()
    };
  }

  // Real FastAPI call: POST /api/inspections/start
  return await apiClient.post('/inspections/start', config);
}

export async function stopInspection() {
  if (isMockMode) {
    return {
      source: 'MOCK',
      status: 'success',
      message: 'Simulated inspection stream stopped.',
      active: false,
      timestamp: new Date().toISOString()
    };
  }

  // Real FastAPI call: POST /api/inspections/stop
  return await apiClient.post('/inspections/stop');
}

export async function captureFrame() {
  if (isMockMode) {
    return {
      source: 'MOCK',
      status: 'success',
      message: 'Single frame acquired and processed.',
      inspection_id: `INSP-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
  }

  // Real FastAPI call: POST /api/inspections/capture
  return await apiClient.post('/inspections/capture');
}
