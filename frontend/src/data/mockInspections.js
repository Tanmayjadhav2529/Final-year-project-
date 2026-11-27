import { METAL_SURFACES } from './mockSurfaces';

export const DEFECT_CLASSES = [
  'Rolled-in Scale',
  'Scratches',
  'Patches',
  'Crazing',
  'Pitted Surface',
  'Inclusion'
];

export const MOCK_INSPECTIONS = [
  {
    inspection_id: 'INSP-20261011-0101',
    product_id: 'STL-COIL-9941',
    timestamp: '2026-10-11T14:48:22Z',
    result: 'BAD',
    highest_confidence: 0.942,
    processing_time_ms: 32.4,
    image_url: METAL_SURFACES.SCRATCH_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 2 - Finishing Mill',
    operator: 'Vision-Station-02',
    detections: [
      {
        id: 'det-101-1',
        defect_type: 'Scratches',
        confidence: 0.942,
        bbox: { x_min: 0.20, y_min: 0.22, x_max: 0.46, y_max: 0.70 }
      },
      {
        id: 'det-101-2',
        defect_type: 'Scratches',
        confidence: 0.887,
        bbox: { x_min: 0.54, y_min: 0.28, x_max: 0.66, y_max: 0.56 }
      }
    ],
    notes: 'Longitudinal mechanical gouge on surface along roll direction.'
  },
  {
    inspection_id: 'INSP-20261011-0100',
    product_id: 'STL-COIL-9940',
    timestamp: '2026-10-11T14:46:11Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 28.1,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 2 - Finishing Mill',
    operator: 'Vision-Station-02',
    detections: [],
    notes: 'Surface roughness Ra within tolerance. No structural defects.'
  },
  {
    inspection_id: 'INSP-20261011-0099',
    product_id: 'STL-PLT-8820',
    timestamp: '2026-10-11T14:42:05Z',
    result: 'BAD',
    highest_confidence: 0.915,
    processing_time_ms: 36.8,
    image_url: METAL_SURFACES.SCALE_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 1 - Hot Mill',
    operator: 'Vision-Station-01',
    detections: [
      {
        id: 'det-99-1',
        defect_type: 'Rolled-in Scale',
        confidence: 0.915,
        bbox: { x_min: 0.22, y_min: 0.28, x_max: 0.40, y_max: 0.54 }
      }
    ],
    notes: 'Secondary descaling failure during hot rolling pass.'
  },
  {
    inspection_id: 'INSP-20261011-0098',
    product_id: 'STL-PLT-8819',
    timestamp: '2026-10-11T14:38:40Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 27.5,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 1 - Hot Mill',
    operator: 'Vision-Station-01',
    detections: [],
    notes: 'Clean surface profile, zero defects.'
  },
  {
    inspection_id: 'INSP-20261011-0097',
    product_id: 'STL-SHT-7412',
    timestamp: '2026-10-11T14:32:19Z',
    result: 'BAD',
    highest_confidence: 0.963,
    processing_time_ms: 41.2,
    image_url: METAL_SURFACES.PATCH_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 3 - Annealing',
    operator: 'Vision-Station-03',
    detections: [
      {
        id: 'det-97-1',
        defect_type: 'Patches',
        confidence: 0.963,
        bbox: { x_min: 0.40, y_min: 0.32, x_max: 0.76, y_max: 0.65 }
      }
    ],
    notes: 'Local surface oxidation film due to atmosphere leakage in furnace.'
  },
  {
    inspection_id: 'INSP-20261011-0096',
    product_id: 'STL-SHT-7411',
    timestamp: '2026-10-11T14:27:02Z',
    result: 'BAD',
    highest_confidence: 0.879,
    processing_time_ms: 34.0,
    image_url: METAL_SURFACES.PITTED_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 2 - Finishing Mill',
    operator: 'Vision-Station-02',
    detections: [
      {
        id: 'det-96-1',
        defect_type: 'Pitted Surface',
        confidence: 0.879,
        bbox: { x_min: 0.35, y_min: 0.35, x_max: 0.52, y_max: 0.52 }
      }
    ],
    notes: 'Periodic acid-wash localized pitting micro-cavities.'
  },
  {
    inspection_id: 'INSP-20261011-0095',
    product_id: 'STL-COIL-9938',
    timestamp: '2026-10-11T14:21:44Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 29.3,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 2 - Finishing Mill',
    operator: 'Vision-Station-02',
    detections: [],
    notes: 'Optimal surface quality.'
  },
  {
    inspection_id: 'INSP-20261011-0094',
    product_id: 'STL-COIL-9937',
    timestamp: '2026-10-11T14:15:30Z',
    result: 'BAD',
    highest_confidence: 0.902,
    processing_time_ms: 38.6,
    image_url: METAL_SURFACES.CRAZING_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 1 - Hot Mill',
    operator: 'Vision-Station-01',
    detections: [
      {
        id: 'det-94-1',
        defect_type: 'Crazing',
        confidence: 0.902,
        bbox: { x_min: 0.44, y_min: 0.30, x_max: 0.62, y_max: 0.62 }
      }
    ],
    notes: 'Thermal fatigue surface crazing microcracks detected.'
  },
  {
    inspection_id: 'INSP-20261011-0093',
    product_id: 'STL-PLT-8815',
    timestamp: '2026-10-11T14:09:55Z',
    result: 'BAD',
    highest_confidence: 0.928,
    processing_time_ms: 35.1,
    image_url: METAL_SURFACES.INCLUSION_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 1 - Hot Mill',
    operator: 'Vision-Station-01',
    detections: [
      {
        id: 'det-93-1',
        defect_type: 'Inclusion',
        confidence: 0.928,
        bbox: { x_min: 0.58, y_min: 0.34, x_max: 0.70, y_max: 0.50 }
      },
      {
        id: 'det-93-2',
        defect_type: 'Inclusion',
        confidence: 0.841,
        bbox: { x_min: 0.32, y_min: 0.58, x_max: 0.41, y_max: 0.70 }
      }
    ],
    notes: 'Embedded metallurgical slag inclusions.'
  },
  {
    inspection_id: 'INSP-20261011-0092',
    product_id: 'STL-PLT-8814',
    timestamp: '2026-10-11T14:02:18Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 26.9,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 1 - Hot Mill',
    operator: 'Vision-Station-01',
    detections: [],
    notes: 'Clean plate pass.'
  },
  {
    inspection_id: 'INSP-20261011-0091',
    product_id: 'STL-SHT-7409',
    timestamp: '2026-10-11T13:55:00Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 28.4,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 3 - Annealing',
    operator: 'Vision-Station-03',
    detections: [],
    notes: 'Clean inspection pass.'
  },
  {
    inspection_id: 'INSP-20261011-0090',
    product_id: 'STL-SHT-7408',
    timestamp: '2026-10-11T13:48:12Z',
    result: 'BAD',
    highest_confidence: 0.891,
    processing_time_ms: 33.7,
    image_url: METAL_SURFACES.SCRATCH_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 3 - Annealing',
    operator: 'Vision-Station-03',
    detections: [
      {
        id: 'det-90-1',
        defect_type: 'Scratches',
        confidence: 0.891,
        bbox: { x_min: 0.21, y_min: 0.22, x_max: 0.47, y_max: 0.71 }
      }
    ],
    notes: 'Roll guide mechanical abrasion.'
  },
  {
    inspection_id: 'INSP-20261011-0089',
    product_id: 'STL-COIL-9934',
    timestamp: '2026-10-11T13:40:29Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 27.2,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 2 - Finishing Mill',
    operator: 'Vision-Station-02',
    detections: [],
    notes: 'Passed automated quality threshold.'
  },
  {
    inspection_id: 'INSP-20261011-0088',
    product_id: 'STL-COIL-9933',
    timestamp: '2026-10-11T13:31:45Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 29.8,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 2 - Finishing Mill',
    operator: 'Vision-Station-02',
    detections: [],
    notes: 'Grade A surface finish.'
  },
  {
    inspection_id: 'INSP-20261011-0087',
    product_id: 'STL-PLT-8811',
    timestamp: '2026-10-11T13:20:10Z',
    result: 'BAD',
    highest_confidence: 0.934,
    processing_time_ms: 37.1,
    image_url: METAL_SURFACES.SCALE_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 1 - Hot Mill',
    operator: 'Vision-Station-01',
    detections: [
      {
        id: 'det-87-1',
        defect_type: 'Rolled-in Scale',
        confidence: 0.934,
        bbox: { x_min: 0.23, y_min: 0.29, x_max: 0.41, y_max: 0.55 }
      }
    ],
    notes: 'Scale entrapment at edge boundary.'
  },
  {
    inspection_id: 'INSP-20261011-0086',
    product_id: 'STL-PLT-8810',
    timestamp: '2026-10-11T13:12:04Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 28.0,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 1 - Hot Mill',
    operator: 'Vision-Station-01',
    detections: [],
    notes: 'Passed quality check.'
  },
  {
    inspection_id: 'INSP-20261011-0085',
    product_id: 'STL-SHT-7405',
    timestamp: '2026-10-11T13:01:50Z',
    result: 'BAD',
    highest_confidence: 0.884,
    processing_time_ms: 35.5,
    image_url: METAL_SURFACES.PITTED_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 3 - Annealing',
    operator: 'Vision-Station-03',
    detections: [
      {
        id: 'det-85-1',
        defect_type: 'Pitted Surface',
        confidence: 0.884,
        bbox: { x_min: 0.36, y_min: 0.36, x_max: 0.51, y_max: 0.51 }
      }
    ],
    notes: 'Surface roughness deviation with pitting cluster.'
  },
  {
    inspection_id: 'INSP-20261011-0084',
    product_id: 'STL-SHT-7404',
    timestamp: '2026-10-11T12:50:18Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 27.9,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 3 - Annealing',
    operator: 'Vision-Station-03',
    detections: [],
    notes: 'Passed inspection.'
  },
  {
    inspection_id: 'INSP-20261011-0083',
    product_id: 'STL-COIL-9929',
    timestamp: '2026-10-11T12:40:02Z',
    result: 'GOOD',
    highest_confidence: 0.0,
    processing_time_ms: 31.0,
    image_url: METAL_SURFACES.GOOD_SURFACE_1,
    annotated_image_url: null,
    line_id: 'Line 2 - Finishing Mill',
    operator: 'Vision-Station-02',
    detections: [],
    notes: 'No defects found.'
  },
  {
    inspection_id: 'INSP-20261011-0082',
    product_id: 'STL-COIL-9928',
    timestamp: '2026-10-11T12:28:44Z',
    result: 'BAD',
    highest_confidence: 0.951,
    processing_time_ms: 39.2,
    image_url: METAL_SURFACES.PATCH_SURFACE,
    annotated_image_url: null,
    line_id: 'Line 2 - Finishing Mill',
    operator: 'Vision-Station-02',
    detections: [
      {
        id: 'det-82-1',
        defect_type: 'Patches',
        confidence: 0.951,
        bbox: { x_min: 0.39, y_min: 0.31, x_max: 0.77, y_max: 0.66 }
      }
    ],
    notes: 'Oxidized patch streak.'
  }
];

// Helper to provide live mock inspection items for the simulator
export const LIVE_SIMULATION_POOL = [
  MOCK_INSPECTIONS[0], // Scratch
  MOCK_INSPECTIONS[1], // Good
  MOCK_INSPECTIONS[2], // Scale
  MOCK_INSPECTIONS[3], // Good
  MOCK_INSPECTIONS[4], // Patch
  MOCK_INSPECTIONS[5], // Pitted
  MOCK_INSPECTIONS[6], // Good
  MOCK_INSPECTIONS[7], // Crazing
  MOCK_INSPECTIONS[8], // Inclusion
  MOCK_INSPECTIONS[9]  // Good
];
