
import React, { useState, useMemo } from 'react';
import { DataSet, ModelResults, AnalysisInfo } from './types';
import { trainRegressionModel, makePrediction, getDatasetAnalysis } from './services/analysisService';
import FileUpload from './components/FileUpload';
import AnalysisDisplay from './components/AnalysisDisplay';
import ModelBuilder from './components/ModelBuilder';
import { GithubIcon } from './components/Icons';
import Spinner from './components/Spinner';

const App: React.FC = () => {
    const [data, setData] = useState<DataSet | null>(null);
    const [fileName, setFileName] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const [dependentVar, setDependentVar] = useState<string>('');
    const [independentVars, setIndependentVars] = useState<string[]>([]);
    const [modelResults, setModelResults] = useState<ModelResults | null>(null);
    const [prediction, setPrediction] = useState<number | null>(null);

    const analysisInfo: AnalysisInfo | null = useMemo(() => {
        if (!data) return null;
        setIsLoading(true);
        try {
            const analysis = getDatasetAnalysis(data);
            return analysis;
        } catch (e) {
            setError('Error al analizar los datos. Asegúrese de que el formato sea correcto.');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [data]);

    const handleDataLoaded = (parsedData: DataSet, file: File) => {
        setData(parsedData);
        setFileName(file.name);
        setError(null);
        setDependentVar('');
        setIndependentVars([]);
        setModelResults(null);
        setPrediction(null);
    };

    const handleDataError = (errorMessage: string) => {
        setError(errorMessage);
        setData(null);
        setFileName('');
    };

    const handleModelTrain = () => {
        if (!data || !dependentVar || independentVars.length === 0) {
            setError('Por favor, selecciona una variable dependiente y al menos una independiente.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setTimeout(() => {
            try {
                const results = trainRegressionModel(data, dependentVar, independentVars);
                setModelResults(results);
                setPrediction(null); 
            } catch (e) {
                setError('Error al entrenar el modelo. Verifique que las columnas seleccionadas sean numéricas y no contengan valores vacíos.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }, 100);
    };

    const handlePredict = (inputs: Record<string, number>) => {
        if (!modelResults) return;
        setIsLoading(true);
        setError(null);
        setTimeout(() => {
            try {
                const orderedInputs = independentVars.map(v => inputs[v]);
                const result = makePrediction(orderedInputs, modelResults);
                setPrediction(result);
            } catch (e) {
                setError('Error al realizar la predicción.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }, 100);
    };
    
    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-5xl">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400">
                        Predicción de Ventas
                    </h1>
                    <p className="text-gray-400 mt-2">
                        Construye modelos de regresión lineal múltiple de forma interactiva.
                    </p>
                </header>

                <main className="space-y-8">
                    {isLoading && <Spinner />}
                    {error && (
                        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative" role="alert">
                            <strong className="font-bold">Error: </strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}

                    <FileUpload onDataLoaded={handleDataLoaded} onError={handleDataError} setIsLoading={setIsLoading} />

                    {data && analysisInfo && (
                        <>
                            <AnalysisDisplay data={data} analysisInfo={analysisInfo} fileName={fileName} />
                            <ModelBuilder
                                numericHeaders={analysisInfo.numericHeaders}
                                dependentVar={dependentVar}
                                setDependentVar={setDependentVar}
                                independentVars={independentVars}
                                setIndependentVars={setIndependentVars}
                                onTrain={handleModelTrain}
                                modelResults={modelResults}
                                onPredict={handlePredict}
                                prediction={prediction}
                                correlationMatrix={analysisInfo.correlationMatrix}
                            />
                        </>
                    )}
                </main>
                <footer className="text-center mt-12 text-gray-500">
                    <p>Creado con React, Tailwind CSS y Gemini</p>
                    <a href="https://github.com/google/prompt-gallery" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-teal-400 transition-colors">
                        <GithubIcon className="w-5 h-5" />
                        Ver en GitHub
                    </a>
                </footer>
            </div>
        </div>
    );
};

export default App;