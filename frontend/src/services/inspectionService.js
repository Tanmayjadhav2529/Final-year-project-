import apiClient from './apiClient';

export function normalizeInspection(record) {
  const detections = (record.defects || record.detections || []).map((defect, index) => ({
    id: defect.id || `det-${index}`,
    defect_type: defect.class_name || defect.defect_type || 'Unknown',
    confidence: defect.confidence,
    bbox: defect.bbox
  }));

  let imageUrl = record.image_url || null;
  if (imageUrl) {
    if (imageUrl.startsWith('/')) {
      const baseUrl = apiClient.defaults.baseURL.replace(/\/$/, '');
      imageUrl = `${baseUrl}${imageUrl}`;
    } else if (!/^https?:\/\//i.test(imageUrl)) {
      const baseUrl = apiClient.defaults.baseURL.replace(/\/$/, '');
      imageUrl = `${baseUrl}/${imageUrl.replace(/^\/+/, '')}`;
    }
  }

  return {
    ...record,
    inspection_id: record.id || record.inspection_id,
    product_id: record.product_id || 'N/A',
    result: record.result || record.verdict || (
      record.status === 'NOT_PROCESSED' ? 'NOT_PROCESSED' : detections.length ? 'BAD' : 'GOOD'
    ),
    detections,
    image_url: imageUrl,
    processing_time_ms: record.processing_time_ms ?? null
  };
}

export async function getInspections(params = {}) {
  const {
    page = 1,
    pageSize = 10,
    search = '',
    result = 'ALL',
    defectType = 'ALL',
    sortBy = 'timestamp',
    sortOrder = 'desc'
  } = params;

  const data = await apiClient.get('/inspections', {
    params: {
      page,
      page_size: pageSize,
      search: search || undefined,
      result: result === 'ALL' ? undefined : result,
      defect_type: defectType === 'ALL' ? undefined : defectType,
      sort_by: sortBy,
      sort_order: sortOrder
    }
  });

  const allItems = data.items || data || [];
  const normalizedItems = allItems.map(normalizeInspection);
  const total = data.total ?? normalizedItems.length;

  return {
    source: 'FASTAPI',
    items: normalizedItems,
    total,
    page,
    pageSize,
    totalPages: data.totalPages ?? (Math.ceil(total / pageSize) || 1)
  };
}

export async function getInspectionById(inspectionId) {
  return await apiClient.get(`/reports/${inspectionId}`);
}

export async function uploadInspection(file, confidenceThreshold = 0.5) {
  if (!file) throw new Error('Select an image file to inspect.');

  const formData = new FormData();
  formData.append('file', file);
  const threshold = Math.max(0, Math.min(1, confidenceThreshold));
  const data = await apiClient.post(`/inspect/?confidence_threshold=${threshold}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

  return normalizeInspection(data);
}
