
import React, { useState, useEffect, useMemo } from 'react';
import Card from './Card';
import Button from './Button';
import { ModelResults } from '../types';
import { TrainIcon, PredictIcon, ExportIcon } from './Icons';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, Label, Line } from 'recharts';

interface ModelBuilderProps {
    numericHeaders: string[];
    dependentVar: string;
    setDependentVar: (v: string) => void;
    independentVars: string[];
    setIndependentVars: (v: string[]) => void;
    onTrain: () => void;
    modelResults: ModelResults | null;
    onPredict: (inputs: Record<string, number>) => void;
    prediction: number | null;
    correlationMatrix: Record<string, Record<string, number>>;
}

const getCorrelationColor = (value: number | undefined): string => {
    if (value === undefined) return 'bg-gray-600 text-gray-300';
    if (value > 0.7) return 'bg-green-600 text-green-100';
    if (value > 0.4) return 'bg-green-700 text-green-200';
    if (value < -0.7) return 'bg-red-600 text-red-100';
    if (value < -0.4) return 'bg-red-700 text-red-200';
    return 'bg-gray-600 text-gray-300';
};


const ModelBuilder: React.FC<ModelBuilderProps> = ({
    numericHeaders,
    dependentVar,
    setDependentVar,
    independentVars,
    setIndependentVars,
    onTrain,
    modelResults,
    onPredict,
    prediction,
    correlationMatrix,
}) => {
    const [predictionInputs, setPredictionInputs] = useState<Record<string, number>>({});

    useEffect(() => {
        const newInputs: Record<string, number> = {};
        independentVars.forEach(v => {
            newInputs[v] = predictionInputs[v] || 0;
        });
        setPredictionInputs(newInputs);
    }, [independentVars]);

    const handleIndependentVarChange = (header: string) => {
        setIndependentVars(
            independentVars.includes(header)
                ? independentVars.filter(v => v !== header)
                : [...independentVars, header]
        );
    };

    const handlePredictionInputChange = (header: string, value: string) => {
        setPredictionInputs({ ...predictionInputs, [header]: parseFloat(value) || 0 });
    };

    const handleExport = () => {
        if (!modelResults || !dependentVar) return;

        const { intercept, coefficients, rSquared, adjustedRSquared, rmse, n, k } = modelResults;

        const equation = `${dependentVar} = ${intercept.toFixed(4)} ${Object.entries(coefficients)
            .map(([key, value]) => `${(value as number) >= 0 ? '+' : '-'} ${Math.abs(value as number).toFixed(4)} * ${key}`)
            .join(' ')}`;

        const coeff_section = Object.entries(coefficients).map(([key, value]) => `${key}: ${(value as number).toFixed(4)}`).join('\n');

        const content = `========================================
Modelo de Regresión - Resumen
========================================

Variable Dependiente: ${dependentVar}
Variables Independientes: ${independentVars.join(', ')}

----------------------------------------
Ecuación de Regresión
----------------------------------------
${equation}

----------------------------------------
Coeficientes
----------------------------------------
Intercepto: ${intercept.toFixed(4)}
${coeff_section}

----------------------------------------
Métricas de Rendimiento
----------------------------------------
R-Cuadrado (R²): ${(rSquared * 100).toFixed(2)}%
R-Cuadrado Ajustado (R²_adj): ${(adjustedRSquared * 100).toFixed(2)}%
Error Cuadrático Medio Raíz (RMSE): ${rmse.toFixed(4)}

----------------------------------------
Fórmula del R-Cuadrado Ajustado
----------------------------------------
R²_adj = 1 - [ (1 - R²) * (n - 1) ] / [ n - k - 1 ]
Donde:
- n (tamaño de la muestra) = ${n}
- k (número de predictores) = ${k}
- R² = ${rSquared.toFixed(4)}
`;

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'modelo_regresion.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const regressionEquation = modelResults
        ? `${dependentVar} = ${modelResults.intercept.toFixed(2)} ${Object.entries(modelResults.coefficients)
            .map(([key, value]) => `${(value as number) >= 0 ? '+' : '-'} ${Math.abs(value as number).toFixed(2)} * ${key}`)
            .join(' ')}`
        : '';

    const availableIndependentVars = useMemo(() => numericHeaders.filter(h => h !== dependentVar), [numericHeaders, dependentVar]);

    const sortedIndependentVars = useMemo(() => {
        if (!dependentVar) {
            return availableIndependentVars;
        }
        return [...availableIndependentVars].sort((a, b) => {
            const corrA = Math.abs(correlationMatrix[dependentVar]?.[a] || 0);
            const corrB = Math.abs(correlationMatrix[dependentVar]?.[b] || 0);
            return corrB - corrA;
        });
    }, [dependentVar, availableIndependentVars, correlationMatrix]);


    const formatCoefficient = (value: number) => value.toFixed(4);
    const formatMetric = (value: number) => (value * 100).toFixed(2) + '%';

    return (
        <Card title="Construir Modelo y Predecir" step={3}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Selección de Variables y Entrenamiento */}
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-teal-400 mb-2">1. Selección de Variables</h3>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="dependent-var" className="block text-sm font-medium text-gray-300 mb-1">Variable Dependiente (Y)</label>
                                <select
                                    id="dependent-var"
                                    value={dependentVar}
                                    onChange={(e) => setDependentVar(e.target.value)}
                                    className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white"
                                    aria-label="Seleccionar variable dependiente"
                                >
                                    <option value="">Selecciona una variable</option>
                                    {numericHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Variables Independientes (X)</label>
                                <div className="flex flex-col gap-2 p-3 bg-gray-900/50 rounded-lg max-h-60 overflow-y-auto" role="group" aria-label="Seleccionar variables independientes">
                                    {sortedIndependentVars.map(h => {
                                        const correlation = dependentVar ? correlationMatrix[dependentVar]?.[h] : undefined;
                                        return (
                                        <div key={h} className="flex items-center justify-between bg-gray-800 p-2 rounded-md hover:bg-gray-700/50">
                                            <div className="flex items-center flex-grow min-w-0">
                                                <input
                                                    id={`iv-${h}`}
                                                    type="checkbox"
                                                    checked={independentVars.includes(h)}
                                                    onChange={() => handleIndependentVarChange(h)}
                                                    className="h-4 w-4 rounded border-gray-500 text-teal-600 focus:ring-teal-500 bg-gray-700 cursor-pointer"
                                                />
                                                <label htmlFor={`iv-${h}`} className="ml-3 block text-sm text-gray-300 truncate cursor-pointer">{h}</label>
                                            </div>
                                            {dependentVar && correlation !== undefined && (
                                                <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${getCorrelationColor(correlation)}`}>
                                                    {correlation.toFixed(2)}
                                                </span>
                                            )}
                                        </div>
                                    )})}
                                </div>
                            </div>
                        </div>
                    </div>
                    <Button onClick={onTrain} disabled={!dependentVar || independentVars.length === 0} icon={<TrainIcon />}>
                        Entrenar Modelo
                    </Button>
                </div>

                {/* Resultados y Predicción */}
                <div className="space-y-6">
                    {modelResults && (
                        <>
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="text-lg font-semibold text-teal-400">2. Resultados del Modelo</h3>
                                    <Button onClick={handleExport} variant="secondary" icon={<ExportIcon className="w-5 h-5"/>}>Exportar</Button>
                                </div>
                                <div className="bg-gray-900/50 p-4 rounded-lg space-y-4">
                                    <div>
                                        <h4 className="text-md font-semibold text-gray-300">Métricas de Rendimiento:</h4>
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mt-1">
                                            <span className="text-gray-400">R²:</span><span className="font-mono text-cyan-300">{formatMetric(modelResults.rSquared)}</span>
                                            <span className="text-gray-400">R² Ajustado:</span><span className="font-mono text-cyan-300">{formatMetric(modelResults.adjustedRSquared)}</span>
                                            <span className="text-gray-400">RMSE:</span><span className="font-mono text-cyan-300">{modelResults.rmse.toFixed(4)}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-md font-semibold pt-2 text-gray-300">Ecuación de Regresión:</h4>
                                        <p className="text-xs sm:text-sm font-mono text-cyan-300 bg-gray-800 p-2 rounded break-words mt-1">
                                            {regressionEquation}
                                        </p>
                                    </div>
                                     <div>
                                        <h4 className="text-md font-semibold pt-2 text-gray-300">Coeficientes:</h4>
                                        <div className="text-sm space-y-1 mt-1">
                                            <div className="grid grid-cols-2 gap-x-4"><span className="text-gray-400 truncate">Intercepto:</span><span className="font-mono text-cyan-300">{formatCoefficient(modelResults.intercept)}</span></div>
                                            {Object.entries(modelResults.coefficients).map(([key, value]) => (
                                                <div key={key} className="grid grid-cols-2 gap-x-4"><span className="text-gray-400 truncate">{key}:</span><span className="font-mono text-cyan-300">{formatCoefficient(value as number)}</span></div>
                                            ))}
                                        </div>
                                    </div>
                                    {modelResults.predictionsOnTrainData && (
                                        <div>
                                            <h4 className="text-md font-semibold pt-4 text-gray-300">Rendimiento Visual del Modelo</h4>
                                            <p className="text-xs text-gray-400 mb-2">Valores Predichos vs. Reales (datos de entrenamiento)</p>
                                            <div className="w-full h-64 bg-gray-800 p-2 rounded mt-1">
                                                <ResponsiveContainer>
                                                    <ScatterChart margin={{ top: 20, right: 20, bottom: 25, left: 25 }}>
                                                        <CartesianGrid stroke="#4A5568" strokeDasharray="3 3" />
                                                        <XAxis type="number" dataKey="actual" name="Real" stroke="#A0AEC0" tick={{ fill: '#A0AEC0', fontSize: 10 }} domain={['dataMin', 'dataMax']}>
                                                            <Label value="Valor Real" offset={-20} position="insideBottom" fill="#A0AEC0" fontSize={12} />
                                                        </XAxis>
                                                        <YAxis type="number" dataKey="predicted" name="Predicho" stroke="#A0AEC0" tick={{ fill: '#A0AEC0', fontSize: 10 }} domain={['dataMin', 'dataMax']}>
                                                            <Label value="Valor Predicho" angle={-90} offset={-15} position="insideLeft" fill="#A0AEC0" fontSize={12} style={{ textAnchor: 'middle' }} />
                                                        </YAxis>
                                                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #4A5568' }} formatter={(value: number) => value.toFixed(2)} />
                                                        <Scatter name="Observaciones" data={modelResults.predictionsOnTrainData} fill="#4FD1C5" opacity={0.6} shape="circle" />
                                                        {(() => {
                                                            const allVals = modelResults.predictionsOnTrainData.flatMap(p => [p.actual, p.predicted]);
                                                            const min = Math.min(...allVals);
                                                            const max = Math.max(...allVals);
                                                            const idealLine = [{ actual: min, predicted: min }, { actual: max, predicted: max }];
                                                            return <Line data={idealLine} dataKey="predicted" stroke="#F56565" dot={false} strokeWidth={2} isAnimationActive={false} />;
                                                        })()}
                                                    </ScatterChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-teal-400 mb-2">3. Simulación de Escenarios</h3>
                                <div className="space-y-3">
                                    {independentVars.map(v => (
                                        <div key={v}>
                                            <label htmlFor={`pred-${v}`} className="block text-sm font-medium text-gray-300">{v}</label>
                                            <input
                                                type="number"
                                                id={`pred-${v}`}
                                                value={predictionInputs[v] || ''}
                                                onChange={(e) => handlePredictionInputChange(v, e.target.value)}
                                                className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white"
                                                placeholder="0"
                                            />
                                        </div>
                                    ))}
                                    <Button onClick={() => onPredict(predictionInputs)} icon={<PredictIcon />}>
                                        Predecir
                                    </Button>
                                    {prediction !== null && (
                                        <div className="mt-4 p-4 bg-teal-900/50 border border-teal-700 rounded-lg text-center" aria-live="polite">
                                            <p className="text-gray-300">Predicción de <span className="font-bold">{dependentVar}</span>:</p>
                                            <p className="text-3xl font-bold text-teal-300">{prediction.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </Card>
    );
};

export default ModelBuilder;