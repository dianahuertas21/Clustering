/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BusinessContext {
  sector: string;
  problem: string;
  objective: string;
}

export interface DataColumn {
  name: string;
  type: 'numeric' | 'categorical' | 'date' | 'id' | 'other';
  sampleValues: any[];
  isMissing: boolean;
  uniqueCount: number;
}

export interface DescriptiveStats {
  column: string;
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
  p25: number;
  p75: number;
}

export interface ClusterResult {
  clusterIndex: number;
  size: number;
  centroid: Record<string, number>;
  label?: string;
  description?: string;
  strategy?: {
    definition: string;
    product: string;
    marketing: string;
    pricing: string;
    loyalty: string;
    retention: string;
    communication: string;
    promotions: string;
    recommendations: string[];
  };
}

export interface AnalysisState {
  step: number;
  businessContext: BusinessContext;
  rawData: any[] | null;
  columns: DataColumn[];
  selectedVariables: string[];
  normalizationMethod: 'StandardScaler' | 'MinMaxScaler' | 'RobustScaler';
  clusterCount: number;
  clusteringResults: ClusterResult[] | null;
  assignedClusters: number[] | null;
  pcaData: { x: number; y: number; cluster: number }[] | null;
  report: string | null;
}
