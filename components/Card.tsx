
import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    title: string;
    step: number;
}

const Card: React.FC<CardProps> = ({ children, className = '', title, step }) => {
    return (
        <div className={`bg-gray-800 shadow-lg rounded-xl overflow-hidden ${className}`}>
            <div className="p-6">
                <div className="flex items-center gap-4 mb-4">
                    <div className="flex-shrink-0 bg-teal-500 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg text-gray-900">
                        {step}
                    </div>
                    <h2 className="text-2xl font-bold text-white">{title}</h2>
                </div>
                <div className="border-t border-gray-700 pt-4">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Card;
