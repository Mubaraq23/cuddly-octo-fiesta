import { CalibrationPoint } from '../types';

export const calculateStats = (points: CalibrationPoint[]) => {
  return points.map(p => {
    const readings = [p.reading1, p.reading2, p.reading3].filter(r => !isNaN(r));
    if (readings.length === 0) return p;

    const mean = readings.reduce((a, b) => a + b, 0) / readings.length;
    const error = mean - p.setting;
    const correction = -error;

    // Type A Uncertainty (Repeatability)
    const variance = readings.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (readings.length - 1);
    const stdDev = Math.sqrt(variance);
    const uA = stdDev / Math.sqrt(readings.length);

    return {
      ...p,
      mean,
      error,
      correction,
      stdDev,
      uA
    };
  });
};

export const calculateCombinedUncertainty = (
  uA: number,
  uB_Resol: number,
  uB_Standard: number,
  uB_Drift: number
) => {
  // Simple Root Sum Square (RSS) for example
  const uC = Math.sqrt(
    Math.pow(uA, 2) + 
    Math.pow(uB_Resol, 2) + 
    Math.pow(uB_Standard, 2) + 
    Math.pow(uB_Drift, 2)
  );
  
  const k = 2; // Coverage factor for ~95% confidence
  const U = uC * k;

  return {
    combined: uC,
    expanded: U,
    k
  };
};
