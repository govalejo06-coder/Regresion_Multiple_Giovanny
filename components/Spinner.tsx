
import React from 'react';

const Spinner: React.FC = () => {
    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50">
            <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-teal-400"></div>
                <p className="text-white text-lg mt-4">Procesando...</p>
            </div>
        </div>
    );
};

export default Spinner;
