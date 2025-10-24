import React from 'react';

interface ToolHeaderProps {
    title: string;
    description?: string;
    children?: React.ReactNode;
}

const ToolHeader: React.FC<ToolHeaderProps> = ({ title, description, children }) => (
    <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 flex-wrap gap-2">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
            {description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>}
        </div>
        {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
);

export default ToolHeader;
