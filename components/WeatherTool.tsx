import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { ToolComponentProps } from '../types';
import { generateText } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

const WeatherTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [city, setCity] = useState('');
    const [weatherInfo, setWeatherInfo] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!city.trim()) {
            showNotification('請輸入城市名稱。', 'error');
            return;
        }

        setIsLoading(true);
        setWeatherInfo(null);

        const prompt = `請以純文字提供 ${city} 的目前天氣，包含：天氣狀況、溫度 (攝氏)、體感溫度、濕度與風速。`;

        try {
            const { text } = await generateText(prompt, true);
            setWeatherInfo(text);
        } catch (error: any) {
            showNotification(error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="天氣查詢" />
            <div className="flex-1 flex flex-col items-center justify-center">
                <Card className="w-full max-w-md p-8 text-center mb-6">
                    {isLoading && <Loader />}
                    {!isLoading && !weatherInfo && <p className="text-gray-600 dark:text-gray-400">請輸入城市名稱以取得天氣資訊。</p>}
                    {!isLoading && weatherInfo && (
                        <pre className="text-left whitespace-pre-wrap font-sans">{weatherInfo}</pre>
                    )}
                </Card>
                <form onSubmit={handleSubmit} className="w-full max-w-md flex items-center gap-4">
                    <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        type="text"
                        placeholder="例如：台北"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <Search className="w-5 h-5" />
                        <span className="hidden md:inline">{isLoading ? '搜尋中...' : '搜尋'}</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default WeatherTool;