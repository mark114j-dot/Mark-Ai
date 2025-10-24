


import React from 'react';
import { Tool } from '../../types';

interface ToolCardProps {
    tool: Tool;
    onSelect: () => void;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, onSelect }) => {
    const categoryColors: { [key: string]: string } = {
        essentials: 'border-t-sky-500',
        content: 'border-t-violet-500',
        image: 'border-t-pink-500',
        video: 'border-t-rose-500',
        developer: 'border-t-amber-500',
        business: 'border-t-emerald-500',
        productivity: 'border-t-indigo-500',
        lifestyle: 'border-t-lime-500',
    };

    const cardBorderColor = categoryColors[tool.category] || 'border-t-gray-500';
    const isEnabled = tool.implemented;
    const isProTool = tool.requiredPlan && ['Pro', 'Enterprise'].includes(tool.requiredPlan);

    return (
        <div
            onClick={isEnabled ? onSelect : undefined}
            className={`
                group relative flex flex-col bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 
                transition-all duration-300 ease-in-out
                ${isEnabled ? 'cursor-pointer hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/20 dark:hover:shadow-indigo-900/50' : 'opacity-60 cursor-default'}
                ${cardBorderColor} border-t-4
            `}
        >
            {!tool.implemented ? (
                <div className="absolute top-2 right-2 bg-amber-500 text-gray-900 text-xs font-bold px-2 py-1 rounded-full z-10">
                    即將推出
                </div>
            ) : isProTool && (
                <div className="absolute top-2 right-2 bg-violet-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                    PRO
                </div>
            )}

            <div className="flex items-center gap-4 mb-3">
                <tool.icon className="w-8 h-8 text-gray-500 dark:text-gray-300" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex-grow">{tool.title}</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm flex-grow">
                {tool.description}
            </p>
            
            <div className="mt-4 h-10 flex items-end">
                {isEnabled && (
                    <span className="text-sm font-semibold text-indigo-500 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        啟動工具 &rarr;
                    </span>
                )}
            </div>
        </div>
    );
};

export default ToolCard;
