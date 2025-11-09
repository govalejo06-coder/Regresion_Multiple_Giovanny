export type DataPoint = Record<string, string | number>;
export type DataSet = DataPoint[];

export interface ModelResults {
    coefficients: Record<string, number>;
    intercept: number;
    rSquared: number;
    adjustedRSquared: number;
    rmse: number;
    predictionsOnTrainData: { actual: number, predicted: number }[];
    n: number; // Sample size
    k: number; // Number of predictors
}

export interface DescriptiveStats {
    mean: string;
    median: string;
    stdDev: string;
    min: number;
    max: number;
}

export interface BoxPlotStats {
    q1: number;
    median: number;
    q3: number;
    iqr: number;
    lowerWhisker: number;
    upperWhisker: number;
    outliers: { value: number }[];
}

export interface AnalysisInfo {
    headers: string[];
    rowCount: number;
    numericHeaders: string[];
    dataTypes: Record<string, string>;
    descriptiveStats: Record<string, DescriptiveStats>;
    correlationMatrix: Record<string, Record<string, number>>;
    histogramData: Record<string, { x: number, count: number }[]>;
    boxPlotStats: Record<string, BoxPlotStats>;
}