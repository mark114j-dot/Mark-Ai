

import React, { useState, useMemo } from 'react';
import { ToolName, ToolCategory } from '../types';
import { ALL_TOOLS, CATEGORIES } from '../constants';
import ToolCard from './ui/ToolCard';
import { Search } from 'lucide-react';

interface ToolLibraryProps {
    setActiveTool: (tool: ToolName) => void;
}

const ToolLibrary: React.FC<ToolLibraryProps> = ({ setActiveTool }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all'>('all');

    const filteredTools = useMemo(() => {
        return ALL_TOOLS.filter(tool => {
            if (tool.id === 'library') return false; // Don't show the library tool in the library
            const matchesCategory = activeCategory === 'all' || tool.category === activeCategory;
            const matchesSearch = tool.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  tool.description.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [searchTerm, activeCategory]);

    return (
        <div className="flex flex-col h-full p-4 md:p-6 overflow-hidden">
            {/* Header */}
            <div className="text-center mb-6">
                <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                    AI 工具庫
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                    探索我們豐富的 AI 工具，為您的工作流程增添動力。
                </p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 sticky top-0 bg-gray-50 dark:bg-gray-900 py-2 z-10">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
                    <input
                        type="text"
                        placeholder="搜尋工具..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="flex-shrink-0 overflow-x-auto">
                     <div className="flex items-center gap-2">
                        <button 
                            onClick={() => setActiveCategory('all')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeCategory === 'all' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600'}`}
                        >
                            全部
                        </button>
                        {CATEGORIES.map(cat => (
                            <button 
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${activeCategory === cat.id ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600'}`}
                            >
                                {cat.title}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Tool Grid */}
            <div className="flex-1 overflow-y-auto pr-2">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredTools.map(tool => (
                        <ToolCard 
                            key={tool.id} 
                            tool={tool} 
                            onSelect={() => setActiveTool(tool.id)}
                        />
                    ))}
                </div>
                 {filteredTools.length === 0 && (
                    <div className="text-center text-gray-500 dark:text-gray-400 mt-20">
                        <h3 className="text-xl font-semibold">找不到工具</h3>
                        <p>請嘗試調整您的搜尋或篩選條件。</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ToolLibrary;
