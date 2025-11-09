import { DataSet, ModelResults, AnalysisInfo, DescriptiveStats, BoxPlotStats } from '../types';

declare var ss: any;

export const getDatasetAnalysis = (data: DataSet): AnalysisInfo => {
    if (!data || data.length === 0) throw new Error("No data provided to analyze.");

    const headers = Object.keys(data[0]);
    const rowCount = data.length;
    
    const numericHeaders = headers.filter(h => typeof data[0][h] === 'number' && !isNaN(data[0][h] as number));

    const dataTypes = headers.reduce((acc, h) => {
        acc[h] = typeof data[0][h];
        return acc;
    }, {} as Record<string, string>);

    const descriptiveStats: Record<string, DescriptiveStats> = {};
    const boxPlotStats: Record<string, BoxPlotStats> = {};
    const histogramData: Record<string, { x: number; count: number }[]> = {};

    numericHeaders.forEach(header => {
        const values = data.map(row => row[header] as number).filter(v => !isNaN(v)).sort((a, b) => a - b);
        if (values.length > 0) {
            descriptiveStats[header] = {
                mean: ss.mean(values).toFixed(3),
                median: ss.median(values).toFixed(3),
                stdDev: ss.standardDeviation(values).toFixed(3),
                min: ss.min(values),
                max: ss.max(values),
            };

            const q1 = ss.quantile(values, 0.25);
            const median = ss.quantile(values, 0.5);
            const q3 = ss.quantile(values, 0.75);
            const iqr = q3 - q1;
            const lowerWhisker = Math.max(ss.min(values), q1 - 1.5 * iqr);
            const upperWhisker = Math.min(ss.max(values), q3 + 1.5 * iqr);
            const outliers = values
                .filter(v => v < lowerWhisker || v > upperWhisker)
                .map(v => ({ value: v }));
            
            boxPlotStats[header] = { q1, median, q3, iqr, lowerWhisker, upperWhisker, outliers };

            const minVal = descriptiveStats[header].min;
            const maxVal = descriptiveStats[header].max;
            const binCount = Math.max(10, Math.min(30, Math.floor(Math.sqrt(values.length))));
            const binWidth = (maxVal - minVal) / binCount;
            const bins = Array.from({ length: binCount }, (_, i) => ({
                x: minVal + i * binWidth,
                count: 0
            }));

            for (const value of values) {
                if (binWidth > 0) {
                    let binIndex = Math.floor((value - minVal) / binWidth);
                    if (binIndex === binCount) binIndex--;
                    if (bins[binIndex]) {
                        bins[binIndex].count++;
                    }
                } else {
                    bins[0].count = values.length;
                    break;
                }
            }
            histogramData[header] = bins;
        }
    });

    const correlationMatrix: Record<string, Record<string, number>> = {};
    numericHeaders.forEach(h1 => {
        correlationMatrix[h1] = {};
        numericHeaders.forEach(h2 => {
            if (h1 === h2) {
                correlationMatrix[h1][h2] = 1;
            } else {
                const v1 = data.map(d => d[h1] as number);
                const v2 = data.map(d => d[h2] as number);
                correlationMatrix[h1][h2] = ss.sampleCorrelation(v1, v2);
            }
        });
    });

    return { headers, rowCount, numericHeaders, dataTypes, descriptiveStats, correlationMatrix, boxPlotStats, histogramData };
};

export const trainRegressionModel = (data: DataSet, dependentVar: string, independentVars: string[]): ModelResults | null => {
    if (!dependentVar || independentVars.length === 0) return null;

    const n_initial = data.length;
    const k = independentVars.length;

    const regressionData = data.map(row => {
        const independentVals = independentVars.map(v => row[v] as number);
        const dependentVal = row[dependentVar] as number;
        if (independentVals.some(isNaN) || isNaN(dependentVal)) {
            return null;
        }
        return [...independentVals, dependentVal];
    }).filter(row => row !== null) as number[][];
    
    const n = regressionData.length;

    if (n < n_initial) {
      console.warn(`Se filtraron ${n_initial - n} filas con valores no numéricos.`);
    }

    if (n <= k) {
      throw new Error("No hay suficientes datos para entrenar el modelo después de filtrar filas no válidas.");
    }

    const model = ss.linearRegression(regressionData);
    const { m: coefficients, b: intercept } = model;
    
    const predict = (point: number[]) => {
        return point.reduce((sum, val, i) => sum + val * coefficients[i], 0) + intercept;
    };
    
    const yValues = regressionData.map(row => row[k]);
    const yMean = ss.mean(yValues);
    
    const ssTotal = yValues.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0);
    
    const ssResidual = regressionData.reduce((sum, point) => {
        const actualY = point[k];
        const predictedY = predict(point.slice(0, k));
        return sum + Math.pow(actualY - predictedY, 2);
    }, 0);

    const rSquared = 1 - (ssResidual / ssTotal);
    
    const adjustedRSquared = 1 - ((1 - rSquared) * (n - 1)) / (n - k - 1);

    const rmse = Math.sqrt(ssResidual / n);

    const predictionsOnTrainData = regressionData.map(point => {
        const actual = point[k];
        const predictedVal = predict(point.slice(0, k));
        return { actual, predicted: predictedVal };
    });

    return {
        coefficients: independentVars.reduce((obj, varName, index) => {
            obj[varName] = coefficients[index];
            return obj;
        }, {} as Record<string, number>),
        intercept,
        rSquared,
        adjustedRSquared,
        rmse,
        predictionsOnTrainData,
        n,
        k,
    };
};

export const makePrediction = (inputs: number[], model: ModelResults): number => {
    const { coefficients, intercept } = model;
    const coeffValues = Object.values(coefficients);
    let prediction = intercept;
    for (let i = 0; i < inputs.length; i++) {
        prediction += (inputs[i] || 0) * coeffValues[i];
    }
    return prediction;
};