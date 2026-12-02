import apiClient, { isMockMode } from './apiClient';

export async function getInspectionReport(inspectionId) {
  if (isMockMode) {
    throw new Error('Report details are unavailable in mock mode.');
  }

  return await apiClient.get(`/reports/${inspectionId}`);
}

export async function downloadInspectionPdf(inspectionId) {
  if (isMockMode) {
    throw new Error('PDF reports are unavailable in mock mode.');
  }

  const response = await apiClient.get(`/reports/${inspectionId}/pdf`, {
    responseType: 'blob'
  });

  const blob = response instanceof Blob ? response : new Blob([response], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `inspection_report_${inspectionId}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
