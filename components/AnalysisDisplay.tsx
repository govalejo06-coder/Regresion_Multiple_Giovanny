import React from 'react';
import Card from './Card';
import { DataSet, AnalysisInfo, DescriptiveStats } from '../types';
import { ResponsiveContainer, ComposedChart, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, ReferenceArea, BarChart, Bar } from 'recharts';

interface AnalysisDisplayProps {
    data: DataSet;
    analysisInfo: AnalysisInfo;
    fileName: string;
}

const getCorrelationColor = (value: number): string => {
    if (value > 0.7) return 'bg-green-700 text-green-100';
    if (value > 0.4) return 'bg-green-800 text-green-200';
    if (value < -0.7) return 'bg-red-700 text-red-100';
    if (value < -0.4) return 'bg-red-800 text-red-200';
    if (value === 1) return 'bg-gray-600 text-gray-200';
    return 'bg-gray-700/50 text-gray-300';
};

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-gray-800 border border-gray-600 p-2 rounded shadow-lg text-sm">
                <p className="text-teal-400 font-bold">Outlier</p>
                <p className="text-gray-200">{`Valor: ${payload[0].value.toFixed(2)}`}</p>
            </div>
        );
    }
    return null;
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ data, analysisInfo, fileName }) => {
    const { rowCount, headers, descriptiveStats, correlationMatrix, numericHeaders, boxPlotStats, histogramData } = analysisInfo;

    return (
        <Card title="Análisis Exploratorio del Dataset" step={2}>
            <div className="space-y-6">
                <div className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-teal-400">Resumen del Dataset</h3>
                    <p className="text-gray-400">Archivo: <span className="font-mono text-cyan-300">{fileName}</span></p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-center">
                        <div className="bg-gray-700/50 p-3 rounded">
                            <div className="text-2xl font-bold">{rowCount}</div>
                            <div className="text-sm text-gray-400">Registros</div>
                        </div>
                        <div className="bg-gray-700/50 p-3 rounded">
                            <div className="text-2xl font-bold">{headers.length}</div>
                            <div className="text-sm text-gray-400">Columnas</div>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-teal-400 mb-2">Estadísticas Descriptivas</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-700 text-gray-300 uppercase">
                                <tr>
                                    <th className="px-4 py-2">Variable</th>
                                    <th className="px-4 py-2 text-right">Media</th>
                                    <th className="px-4 py-2 text-right">Mediana</th>
                                    <th className="px-4 py-2 text-right">Desv. Est.</th>
                                    <th className="px-4 py-2 text-right">Mínimo</th>
                                    <th className="px-4 py-2 text-right">Máximo</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {Object.entries(descriptiveStats).map(([header, stats]) => (
                                    <tr key={header} className="hover:bg-gray-700/50">
                                        <td className="px-4 py-2 font-medium">{header}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).mean}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).median}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).stdDev}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).min}</td>
                                        <td className="px-4 py-2 text-right font-mono">{(stats as DescriptiveStats).max}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-teal-400 mb-2">Matriz de Correlación</h3>
                     <div className="overflow-x-auto">
                        <table className="w-full text-xs text-center border-collapse">
                            <thead>
                                <tr>
                                    <th className="sticky left-0 bg-gray-800 p-2"></th>
                                    {numericHeaders.map(h => <th key={h} className="p-1 rotate-[-45deg] h-20 w-10 text-gray-300 font-normal">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {numericHeaders.map(h1 => (
                                    <tr key={h1}>
                                        <th className="sticky left-0 bg-gray-800 p-2 text-gray-300 font-normal text-right">{h1}</th>
                                        {numericHeaders.map(h2 => (
                                            <td key={h2} className={`p-2 font-mono ${getCorrelationColor(correlationMatrix[h1][h2])}`}>
                                                {correlationMatrix[h1][h2].toFixed(2)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                 <div className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-teal-400 mb-4">Distribución de Variables (Histogramas)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {numericHeaders.map(header => (
                            <div key={header} className="bg-gray-800 p-2 rounded-lg">
                                <p className="text-center font-semibold text-gray-300 mb-2">{header}</p>
                                <ResponsiveContainer width="100%" height={150}>
                                    <BarChart data={histogramData[header]} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                                        <XAxis dataKey="x" tickFormatter={(tick) => tick.toFixed(1)} tick={{ fill: '#A0AEC0', fontSize: 10 }} />
                                        <YAxis tick={{ fill: '#A0AEC0', fontSize: 10 }} allowDecimals={false} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #4A5568' }}
                                            labelFormatter={(label) => `Rango: ${parseFloat(label).toFixed(2)}`}
                                            formatter={(value) => [value, 'Frecuencia']}
                                        />
                                        <Bar dataKey="count" fill="#4FD1C5" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-teal-400 mb-4">Detección de Datos Atípicos (Box Plots)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {numericHeaders.map(header => {
                            const stats = boxPlotStats[header];
                            if (!stats) return null;

                            const allValues = [stats.lowerWhisker, stats.upperWhisker, ...stats.outliers.map(o => o.value)];
                            const yMin = Math.min(...allValues);
                            const yMax = Math.max(...allValues);
                            const padding = (yMax - yMin) === 0 ? 1 : (yMax - yMin) * 0.1;
                            const finalPadding = isFinite(padding) ? padding : 1;
                            const yDomain: [number, number] = [yMin - finalPadding, yMax + finalPadding];

                            return (
                                <div key={header} className="bg-gray-800 p-2 rounded-lg">
                                    <p className="text-center font-semibold text-gray-300 mb-2">{header}</p>
                                    <ResponsiveContainer width="100%" height={150}>
                                        <ComposedChart margin={{ top: 20, right: 20, bottom: 5, left: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                                            <XAxis hide />
                                            <YAxis type="number" domain={yDomain} tick={{ fill: '#A0AEC0', fontSize: 10 }} allowDataOverflow />
                                            <Tooltip content={<CustomTooltip />} />
                                            
                                            <ReferenceArea y1={stats.q1} y2={stats.q3} fill="#2D3748" fillOpacity={0.6} stroke="#4A5568" strokeOpacity={0.8} ifOverflow="visible" />
                                            <ReferenceLine y={stats.median} stroke="#4FD1C5" strokeWidth={2} ifOverflow="visible" />
                                            <ReferenceLine y={stats.lowerWhisker} stroke="#A0AEC0" strokeDasharray="2 4" ifOverflow="visible" />
                                            <ReferenceLine y={stats.upperWhisker} stroke="#A0AEC0" strokeDasharray="2 4" ifOverflow="visible" />

                                            <Scatter data={stats.outliers} fill="#F56565" shape="cross" dataKey="value" />
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default AnalysisDisplay;