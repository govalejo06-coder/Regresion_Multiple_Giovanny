import React, { useCallback } from 'react';
import Card from './Card';
import { DataSet } from '../types';
import { UploadIcon } from './Icons';

declare var Papa: any;
declare var XLSX: any;

interface FileUploadProps {
    onDataLoaded: (data: DataSet, file: File) => void;
    onError: (error: string) => void;
    setIsLoading: (isLoading: boolean) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, onError, setIsLoading }) => {
    
    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        setIsLoading(true);

        if (fileExtension === 'csv') {
            Papa.parse(file, {
                header: true,
                dynamicTyping: true,
                skipEmptyLines: true,
                complete: (results: any) => {
                    if (results.errors.length > 0) {
                        onError(`Error al parsear el archivo CSV: ${results.errors[0].message}`);
                        setIsLoading(false);
                        return;
                    }
                    const cleanData = results.data.filter((row: any) => Object.values(row).some(val => val !== null && val !== ''));
                    onDataLoaded(cleanData, file);
                    setIsLoading(false);
                },
                error: (error: any) => {
                    onError(`Error al leer el archivo CSV: ${error.message}`);
                    setIsLoading(false);
                }
            });
        } else if (fileExtension === 'xlsx') {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = e.target?.result;
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: null });
                    
                    const cleanData = jsonData.filter((row: any) => 
                        Object.values(row).some(val => val !== null && val !== '')
                    );

                    onDataLoaded(cleanData as DataSet, file);
                } catch (err) {
                    console.error(err);
                    onError('Error al parsear el archivo XLSX. Asegúrese de que el formato sea válido.');
                } finally {
                    setIsLoading(false);
                }
            };
            reader.onerror = () => {
                onError('Error al leer el archivo XLSX.');
                setIsLoading(false);
            };
            reader.readAsArrayBuffer(file);
        } else {
            onError('Por favor, sube un archivo en formato .csv o .xlsx');
            setIsLoading(false);
        }
    }, [onDataLoaded, onError, setIsLoading]);

    return (
        <Card title="Cargar Datos" step={1}>
            <p className="text-gray-400 mb-4">
                Sube un archivo CSV o XLSX para comenzar el análisis. El archivo debe tener una fila de encabezado.
            </p>
            <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center bg-gray-900/50 hover:border-teal-400 transition-colors duration-300">
                 <label htmlFor="file-upload" className="cursor-pointer">
                    <div className="flex flex-col items-center text-gray-400">
                        <UploadIcon className="w-12 h-12 mb-2" />
                        <span className="font-semibold text-teal-400">Haz clic para subir un archivo</span>
                        <span>o arrástralo aquí</span>
                        <p className="text-xs mt-2">Solo archivos .csv o .xlsx</p>
                    </div>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".csv,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={handleFileChange} />
                </label>
            </div>
        </Card>
    );
};

export default FileUpload;