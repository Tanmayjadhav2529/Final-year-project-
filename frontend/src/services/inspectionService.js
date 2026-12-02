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

  const data = await apiClient.get('/inspections', {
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

  const allItems = data.items || data || [];
  const normalizedItems = allItems.map(normalizeInspection);
  const total = data.total ?? normalizedItems.length;
  const totalPages = Math.ceil(total / pageSize) || 1;

  return { source: 'FASTAPI', items: normalizedItems, total, page, pageSize, totalPages };
}

export function normalizeInspection(record) {
  const detections = (record.defects || record.detections || []).map((defect, index) => ({
    id: defect.id || `det-${index}`,
    defect_type: defect.class_name || defect.defect_type || 'Unknown',
    confidence: defect.confidence,
    bbox: defect.bbox
  }));

  return {
    ...record,
    inspection_id: record.id || record.inspection_id,
    product_id: record.product_id || 'N/A',
    result: record.result || record.verdict || (detections.length ? 'BAD' : 'GOOD'),
    detections,
    image_url: record.image_url || null,
    processing_time_ms: record.processing_time_ms ?? null
  };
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

export async function uploadInspection(file) {
  if (!file) throw new Error('Select an image file to inspect.');

  const formData = new FormData();
  formData.append('file', file);
  const data = await apiClient.post('/inspect/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

  return normalizeInspection(data);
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
