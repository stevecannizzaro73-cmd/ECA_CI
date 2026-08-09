export type HoseDiameter = '55' | '75' | '110';

export type PressureLossRow = {
  flow: number;
  velocity: number;
  losses: Array<number | null>;
};

export type PressureLossTable = {
  diameter: HoseDiameter;
  label: string;
  sourcePage: number;
  lengths: number[];
  rows: PressureLossRow[];
};

export type PressureLossEstimateMethod =
  | 'exact'
  | 'interpolation'
  | 'extrapolation-below'
  | 'extrapolation-above';

export type PressureLossEstimate = {
  flowDelta: number;
  lowerReferenceLength: number;
  lowerReferenceLoss: number;
  loss: number;
  method: PressureLossEstimateMethod;
  referenceLength: number;
  referenceLoss: number;
  tableFlow: number;
  upperReferenceLength: number | null;
  upperReferenceLoss: number | null;
  velocity: number;
};

export const pressureLossTables: Record<HoseDiameter, PressureLossTable> = {
  '55': {
    diameter: '55',
    label: '55 mm',
    sourcePage: 19,
    lengths: [20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260],
    rows: [
      { flow: 100, velocity: 0.7, losses: [0.02, 0.04, 0.07, 0.09, 0.11, 0.13, 0.15, 0.18, 0.2, 0.22, 0.24, 0.26, 0.29] },
      { flow: 120, velocity: 0.84, losses: [0.03, 0.06, 0.1, 0.13, 0.16, 0.19, 0.22, 0.26, 0.29, 0.32, 0.35, 0.38, 0.42] },
      { flow: 140, velocity: 0.98, losses: [0.04, 0.08, 0.13, 0.17, 0.21, 0.25, 0.29, 0.34, 0.38, 0.42, 0.46, 0.5, 0.55] },
      { flow: 160, velocity: 1.12, losses: [0.05, 0.11, 0.16, 0.22, 0.27, 0.32, 0.38, 0.43, 0.49, 0.54, 0.59, 0.65, 0.7] },
      { flow: 180, velocity: 1.26, losses: [0.07, 0.14, 0.2, 0.27, 0.34, 0.41, 0.47, 0.54, 0.61, 0.68, 0.74, 0.81, 0.88] },
      { flow: 200, velocity: 1.4, losses: [0.08, 0.16, 0.25, 0.33, 0.41, 0.49, 0.58, 0.66, 0.74, 0.82, 0.9, 0.99, 1.07] },
      { flow: 220, velocity: 1.54, losses: [0.1, 0.2, 0.29, 0.39, 0.49, 0.59, 0.69, 0.79, 0.88, 0.98, 1.08, 1.18, 1.28] },
      { flow: 240, velocity: 1.68, losses: [0.12, 0.23, 0.35, 0.46, 0.58, 0.69, 0.81, 0.92, 1.04, 1.16, 1.27, 1.39, 1.5] },
      { flow: 260, velocity: 1.82, losses: [0.13, 0.27, 0.4, 0.54, 0.67, 0.81, 0.94, 1.07, 1.21, 1.34, 1.48, 1.61, 1.74] },
      { flow: 280, velocity: 1.96, losses: [0.15, 0.31, 0.46, 0.62, 0.77, 0.93, 1.08, 1.24, 1.39, 1.54, 1.7, 1.85, 2.01] },
      { flow: 300, velocity: 2.1, losses: [0.18, 0.35, 0.53, 0.7, 0.88, 1.05, 1.23, 1.41, 1.58, 1.76, 1.93, 2.11, 2.29] },
      { flow: 320, velocity: 2.24, losses: [0.2, 0.4, 0.6, 0.79, 0.99, 1.19, 1.39, 1.59, 1.79, 1.99, 2.18, 2.38, 2.58] },
      { flow: 340, velocity: 2.39, losses: [0.22, 0.44, 0.67, 0.89, 1.11, 1.33, 1.55, 1.78, 2, 2.22, 2.44, 2.66, 2.89] },
      { flow: 360, velocity: 2.53, losses: [0.25, 0.5, 0.74, 0.99, 1.24, 1.49, 1.74, 1.98, 2.23, 2.48, 2.73, 2.98, 3.22] },
      { flow: 380, velocity: 2.67, losses: [0.28, 0.55, 0.83, 1.1, 1.38, 1.66, 1.93, 2.21, 2.48, 2.76, 3.04, 3.31, 3.59] },
      { flow: 400, velocity: 2.81, losses: [0.3, 0.61, 0.91, 1.22, 1.52, 1.82, 2.13, 2.43, 2.74, 3.04, 3.34, 3.65, 3.95] },
      { flow: 450, velocity: 3.16, losses: [0.38, 0.76, 1.14, 1.52, 1.9, 2.28, 2.66, 3.04, 3.42, 3.8, 4.18, 4.56, 4.94] },
      { flow: 500, velocity: 3.51, losses: [0.46, 0.93, 1.39, 1.86, 2.32, 2.78, 3.25, 3.71, 4.18, 4.64, 5.1, 5.57, 6.03] },
      { flow: 550, velocity: 3.86, losses: [0.56, 1.12, 1.67, 2.23, 2.79, 3.35, 3.91, 4.46, 5.02, 5.58, 6.14, 6.7, 7.25] },
      { flow: 600, velocity: 4.21, losses: [0.66, 1.32, 1.98, 2.64, 3.3, 3.96, 4.62, 5.28, 5.94, 6.6, 7.26, 7.92, 8.58] },
      { flow: 650, velocity: 4.56, losses: [0.77, 1.54, 2.31, 3.08, 3.85, 4.62, 5.39, 6.16, 6.93, 7.7, 8.47, 9.24, 10.01] },
      { flow: 700, velocity: 4.91, losses: [0.89, 1.78, 2.66, 3.55, 4.44, 5.33, 6.22, 7.1, 7.99, 8.88, 9.77, 10.66, 11.54] },
      { flow: 800, velocity: 5.61, losses: [1.15, 2.3, 3.45, 4.6, 5.75, 6.9, 8.05, 9.2, 10.35, 11.5, null, null, null] },
      { flow: 900, velocity: 6.31, losses: [1.44, 2.89, 4.33, 5.78, 7.22, 8.66, 10.11, 11.55, null, null, null, null, null] },
      { flow: 1000, velocity: 7.02, losses: [1.77, 3.55, 5.32, 7.1, 8.87, 10.64, 12.42, null, null, null, null, null, null] },
      { flow: 1100, velocity: 7.72, losses: [2.14, 4.28, 6.42, 8.56, 10.7, 12.84, null, null, null, null, null, null, null] },
      { flow: 1200, velocity: 8.42, losses: [2.54, 5.08, 7.62, 10.16, 12.7, null, null, null, null, null, null, null, null] }
    ]
  },
  '75': {
    diameter: '75',
    label: '75 mm',
    sourcePage: 20,
    lengths: [40, 60, 80, 100, 160, 200, 300, 400, 500, 600, 700, 800, 900, 1000],
    rows: [
      { flow: 200, velocity: 0.8, losses: [0.04, 0.05, 0.07, 0.089, 0.14, 0.18, 0.27, 0.36, 0.45, 0.53, 0.62, 0.71, 0.8, 0.89] },
      { flow: 250, velocity: 0.9, losses: [0.05, 0.08, 0.11, 0.134, 0.21, 0.27, 0.4, 0.54, 0.67, 0.8, 0.94, 1.07, 1.21, 1.34] },
      { flow: 300, velocity: 1.1, losses: [0.08, 0.11, 0.15, 0.188, 0.3, 0.38, 0.56, 0.75, 0.94, 1.13, 1.32, 1.5, 1.69, 1.88] },
      { flow: 350, velocity: 1.3, losses: [0.1, 0.15, 0.2, 0.25, 0.4, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5] },
      { flow: 400, velocity: 1.5, losses: [0.13, 0.19, 0.26, 0.32, 0.51, 0.64, 0.96, 1.28, 1.6, 1.92, 2.24, 2.56, 2.88, 3.2] },
      { flow: 450, velocity: 1.7, losses: [0.16, 0.24, 0.32, 0.4, 0.64, 0.8, 1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4] },
      { flow: 500, velocity: 1.9, losses: [0.19, 0.29, 0.39, 0.487, 0.78, 0.97, 1.46, 1.95, 2.44, 2.92, 3.41, 3.9, 4.38, 4.87] },
      { flow: 600, velocity: 2.3, losses: [0.27, 0.41, 0.55, 0.687, 1.1, 1.37, 2.06, 2.75, 3.44, 4.12, 4.81, 5.5, 6.18, 6.87] },
      { flow: 700, velocity: 2.6, losses: [0.37, 0.55, 0.74, 0.921, 1.47, 1.84, 2.76, 3.68, 4.61, 5.53, 6.45, 7.37, 8.29, 9.21] },
      { flow: 800, velocity: 3, losses: [0.54, 0.82, 1.09, 1.36, 2.18, 2.72, 4.08, 5.44, 6.8, 8.16, 9.52, 10.88, 12.24, null] },
      { flow: 900, velocity: 3.4, losses: [0.69, 1.03, 1.38, 1.72, 2.75, 3.44, 5.16, 6.88, 8.6, 10.32, 12.04, null, null, null] },
      { flow: 1000, velocity: 3.8, losses: [0.73, 1.09, 1.46, 1.82, 2.91, 3.64, 5.46, 7.28, 9.1, 10.92, null, null, null, null] },
      { flow: 1100, velocity: 4.1, losses: [0.88, 1.31, 1.75, 2.19, 3.5, 4.38, 6.57, 8.76, 10.95, null, null, null, null, null] },
      { flow: 1200, velocity: 4.5, losses: [1.04, 1.55, 2.07, 2.59, 4.14, 5.18, 7.77, 10.36, null, null, null, null, null, null] },
      { flow: 1300, velocity: 4.9, losses: [1.21, 1.81, 2.41, 3.018, 4.83, 6.04, 9.05, 12.07, null, null, null, null, null, null] },
      { flow: 1400, velocity: 5.3, losses: [1.39, 2.09, 2.79, 3.483, 5.57, 6.97, 10.45, 13.93, null, null, null, null, null, null] },
      { flow: 1500, velocity: 5.7, losses: [1.59, 2.39, 3.18, 3.981, 6.37, 7.96, 11.94, null, null, null, null, null, null, null] },
      { flow: 1600, velocity: 6, losses: [1.81, 2.71, 3.61, 4.513, 7.22, 9.03, 13.54, null, null, null, null, null, null, null] },
      { flow: 1700, velocity: 6.4, losses: [2.03, 3.05, 4.06, 5.08, 8.13, 10.16, null, null, null, null, null, null, null, null] },
      { flow: 1800, velocity: 6.8, losses: [2.27, 3.41, 4.54, 5.68, 9.09, 11.36, null, null, null, null, null, null, null, null] },
      { flow: 1900, velocity: 7.2, losses: [2.52, 3.79, 5.05, 6.31, 10.1, 12.62, null, null, null, null, null, null, null, null] },
      { flow: 2000, velocity: 7.5, losses: [2.79, 4.18, 5.58, 6.97, 11.15, null, null, null, null, null, null, null, null, null] },
      { flow: 2100, velocity: 7.9, losses: [3.07, 4.6, 6.13, 7.666, 12.27, null, null, null, null, null, null, null, null, null] },
      { flow: 2200, velocity: 8.3, losses: [3.36, 5.04, 6.72, 8.395, 13.43, null, null, null, null, null, null, null, null, null] }
    ]
  },
  '110': {
    diameter: '110',
    label: '110 mm',
    sourcePage: 21,
    lengths: [100, 160, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500],
    rows: [
      { flow: 500, velocity: 0.9, losses: [0.073, 0.12, 0.15, 0.22, 0.29, 0.37, 0.44, 0.51, 0.58, 0.66, 0.73, 0.8, 0.88, 0.95, 1.02, 1.1] },
      { flow: 600, velocity: 1.1, losses: [0.102, 0.16, 0.2, 0.31, 0.41, 0.51, 0.61, 0.71, 0.82, 0.92, 1.02, 1.12, 1.22, 1.33, 1.43, 1.53] },
      { flow: 700, velocity: 1.2, losses: [0.136, 0.22, 0.27, 0.41, 0.54, 0.68, 0.82, 0.95, 1.09, 1.22, 1.36, 1.5, 1.63, 1.77, 1.9, 2.04] },
      { flow: 800, velocity: 1.4, losses: [0.175, 0.28, 0.35, 0.53, 0.7, 0.88, 1.05, 1.23, 1.4, 1.58, 1.75, 1.93, 2.1, 2.28, 2.45, 2.63] },
      { flow: 900, velocity: 1.6, losses: [0.218, 0.35, 0.44, 0.65, 0.87, 1.09, 1.31, 1.53, 1.74, 1.96, 2.18, 2.4, 2.62, 2.83, 3.05, 3.27] },
      { flow: 1000, velocity: 1.8, losses: [0.265, 0.42, 0.53, 0.8, 1.06, 1.33, 1.59, 1.86, 2.12, 2.39, 2.65, 2.92, 3.18, 3.45, 3.71, 3.98] },
      { flow: 1100, velocity: 1.9, losses: [0.317, 0.51, 0.63, 0.95, 1.27, 1.59, 1.9, 2.22, 2.54, 2.85, 3.17, 3.49, 3.8, 4.12, 4.44, 4.76] },
      { flow: 1200, velocity: 2.1, losses: [0.374, 0.6, 0.75, 1.12, 1.5, 1.87, 2.24, 2.62, 2.99, 3.37, 3.74, 4.11, 4.49, 4.86, 5.24, 5.61] },
      { flow: 1300, velocity: 2.3, losses: [0.435, 0.7, 0.87, 1.31, 1.74, 2.18, 2.61, 3.05, 3.48, 3.92, 4.35, 4.79, 5.22, 5.66, 6.09, 6.53] },
      { flow: 1400, velocity: 2.5, losses: [0.501, 0.8, 1, 1.5, 2, 2.51, 3.01, 3.51, 4.01, 4.51, 5.01, 5.51, 6.01, 6.51, 7.01, 7.52] },
      { flow: 1500, velocity: 2.6, losses: [0.571, 0.91, 1.14, 1.71, 2.28, 2.86, 3.43, 4, 4.57, 5.14, 5.71, 6.28, 6.85, 7.42, 7.99, 8.57] },
      { flow: 1600, velocity: 2.8, losses: [0.646, 1.03, 1.29, 1.94, 2.58, 3.23, 3.88, 4.52, 5.17, 5.81, 6.46, 7.11, 7.75, 8.4, 9.04, 9.69] },
      { flow: 1700, velocity: 3, losses: [0.725, 1.16, 1.45, 2.18, 2.9, 3.63, 4.35, 5.08, 5.8, 6.53, 7.25, 7.98, 8.7, 9.43, 10.15, 10.88] },
      { flow: 1800, velocity: 3.2, losses: [0.809, 1.29, 1.62, 2.43, 3.24, 4.05, 4.85, 5.66, 6.47, 7.28, 8.09, 8.9, 9.71, 10.52, 11.33, 12.14] },
      { flow: 1900, velocity: 3.3, losses: [0.897, 1.44, 1.79, 2.69, 3.59, 4.49, 5.38, 6.28, 7.18, 8.07, 8.97, 9.87, 10.76, 11.66, null, null] },
      { flow: 2000, velocity: 3.5, losses: [0.989, 1.58, 1.98, 2.97, 3.96, 4.95, 5.93, 6.92, 7.91, 8.9, 9.89, 10.88, 11.87, null, null, null] },
      { flow: 2100, velocity: 3.7, losses: [1.09, 1.74, 2.18, 3.27, 4.36, 5.45, 6.54, 7.63, 8.72, 9.81, 10.9, 11.9, null, null, null, null] },
      { flow: 2200, velocity: 3.9, losses: [1.19, 1.9, 2.38, 3.57, 4.76, 5.95, 7.14, 8.33, 9.52, 10.71, 11.9, null, null, null, null, null] },
      { flow: 2300, velocity: 4, losses: [1.29, 2.06, 2.58, 3.87, 5.16, 6.45, 7.74, 9.03, 10.32, 11.61, null, null, null, null, null, null] },
      { flow: 2400, velocity: 4.2, losses: [1.404, 2.25, 2.81, 4.21, 5.62, 7.02, 8.42, 9.83, 11.23, null, null, null, null, null, null, null] },
      { flow: 2500, velocity: 4.4, losses: [1.52, 2.43, 3.04, 4.56, 6.08, 7.6, 9.12, 10.64, 12.16, null, null, null, null, null, null, null] },
      { flow: 2600, velocity: 4.6, losses: [1.64, 2.62, 3.28, 4.92, 6.56, 8.2, 9.84, 11.48, null, null, null, null, null, null, null, null] },
      { flow: 2700, velocity: 4.7, losses: [1.76, 2.82, 3.52, 5.28, 7.04, 8.8, 10.56, null, null, null, null, null, null, null, null, null] },
      { flow: 2800, velocity: 4.9, losses: [1.892, 3.03, 3.78, 5.68, 7.57, 9.46, 11.35, null, null, null, null, null, null, null, null, null] },
      { flow: 2900, velocity: 5.1, losses: [2.025, 3.24, 4.05, 6.08, 8.1, 10.13, 12.15, null, null, null, null, null, null, null, null, null] },
      { flow: 3000, velocity: 5.3, losses: [2.162, 3.46, 4.32, 6.49, 8.65, 10.81, null, null, null, null, null, null, null, null, null, null] }
    ]
  }
};

export const hoseDiameters = Object.keys(pressureLossTables) as HoseDiameter[];

export const findPressureLossRow = (diameter: HoseDiameter, flow: number) =>
  pressureLossTables[diameter].rows.find((row) => row.flow === flow) ?? null;

export const availableLengthsForFlow = (diameter: HoseDiameter, flow: number) => {
  const table = pressureLossTables[diameter];
  const row = findPressureLossRow(diameter, flow);

  if (!row) {
    return [];
  }

  return table.lengths.filter((_, index) => row.losses[index] !== null);
};

export const getPressureLoss = (diameter: HoseDiameter, flow: number, length: number) => {
  const table = pressureLossTables[diameter];
  const row = findPressureLossRow(diameter, flow);
  const lengthIndex = table.lengths.indexOf(length);

  if (!row || lengthIndex < 0) {
    return null;
  }

  return row.losses[lengthIndex];
};

export const findNearestPressureLossRow = (diameter: HoseDiameter, flow: number) =>
  pressureLossTables[diameter].rows.reduce((nearest, row) =>
    Math.abs(row.flow - flow) < Math.abs(nearest.flow - flow) ? row : nearest
  );

export const estimatePressureLossFromTable = (
  diameter: HoseDiameter,
  flow: number,
  length: number
): PressureLossEstimate | null => {
  if (!Number.isFinite(flow) || flow <= 0 || !Number.isFinite(length) || length < 0) {
    return null;
  }

  const table = pressureLossTables[diameter];
  const row = findNearestPressureLossRow(diameter, flow);
  const usableEntries = table.lengths
    .map((tableLength, index) => ({
      length: tableLength,
      loss: row.losses[index]
    }))
    .filter((entry): entry is { length: number; loss: number } => entry.loss !== null);

  if (!usableEntries.length) {
    return null;
  }

  const makeEstimate = (
    loss: number,
    method: PressureLossEstimateMethod,
    lowerReference: { length: number; loss: number },
    upperReference: { length: number; loss: number } | null = null
  ): PressureLossEstimate => ({
    flowDelta: Math.abs(row.flow - flow),
    lowerReferenceLength: lowerReference.length,
    lowerReferenceLoss: lowerReference.loss,
    loss,
    method,
    referenceLength: lowerReference.length,
    referenceLoss: lowerReference.loss,
    tableFlow: row.flow,
    upperReferenceLength: upperReference?.length ?? null,
    upperReferenceLoss: upperReference?.loss ?? null,
    velocity: row.velocity
  });

  const exactReference = usableEntries.find((entry) => entry.length === length);

  if (exactReference) {
    return makeEstimate(exactReference.loss, 'exact', exactReference, exactReference);
  }

  const firstReference = usableEntries[0];
  const lastReference = usableEntries[usableEntries.length - 1];

  if (length < firstReference.length) {
    return makeEstimate(
      (firstReference.loss / firstReference.length) * length,
      'extrapolation-below',
      firstReference
    );
  }

  if (length > lastReference.length) {
    return makeEstimate(
      (lastReference.loss / lastReference.length) * length,
      'extrapolation-above',
      lastReference
    );
  }

  const upperReferenceIndex = usableEntries.findIndex((entry) => entry.length > length);
  const upperReference = usableEntries[upperReferenceIndex];
  const lowerReference = usableEntries[upperReferenceIndex - 1];

  if (!lowerReference || !upperReference) {
    return null;
  }

  const ratio = (length - lowerReference.length) / (upperReference.length - lowerReference.length);
  const interpolatedLoss = lowerReference.loss + (upperReference.loss - lowerReference.loss) * ratio;

  return makeEstimate(interpolatedLoss, 'interpolation', lowerReference, upperReference);
};
