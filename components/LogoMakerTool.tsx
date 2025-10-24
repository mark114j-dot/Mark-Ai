
import React, { useState } from 'react';
import { Sparkles, Download } from 'lucide-react';
import { ToolComponentProps, Tool } from '../types';
import { generateImage } from '../services/geminiService';
import Loader from './ui/Loader';
import ToolHeader from './ui/ToolHeader';

const toolPrompts: Record<string, { prefix: string, placeholder: string }> = {
    'logo-maker': {
        prefix: '一個現代、簡約的向量風格 logo，適用於一家公司，主題是：',
        placeholder: '例如：一隻狐狸形狀的書本，代表知識'
    },
    'interior-designer': {
        prefix: '一張專業的室內設計相片，展示了一個房間，風格是：',
        placeholder: '例如：一個帶有工業風格元素的舒適客廳'
    },
    'character-concept': {
        prefix: '一個詳細的角色概念藝術，角色是：',
        placeholder: '例如：一位穿著賽博龐克盔甲的精靈法師'
    },
};

interface SpecializedImageToolProps extends ToolComponentProps {
    tool: Tool;
}

const SpecializedImageTool: React.FC<SpecializedImageToolProps> = ({ showNotification, userProfile, tool }) => {
    const [prompt, setPrompt] = useState('');
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    const toolConfig = toolPrompts[tool.id] || { prefix: '', placeholder: '請描述您的想法...' };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) {
            showNotification('請輸入您的想法。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能產生圖片。', 'error');
            return;
        }
        setIsLoading(true);
        setImageUrl(null);

        try {
            const fullPrompt = `${toolConfig.prefix} "${prompt}"`;
            const urls = await generateImage(fullPrompt, 1, '1:1');
            setImageUrl(urls[0]);
        } catch (error: any) {
            showNotification(error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownload = () => {
        if (!imageUrl) return;
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `${tool.id}_result.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title={tool.title} />
            <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-full max-w-lg h-auto aspect-square bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center mb-6 overflow-hidden relative">
                    {isLoading && <Loader />}
                    {!isLoading && imageUrl && <img src={imageUrl} alt="產生的圖片" className="w-full h-full object-contain" />}
                     {!isLoading && !imageUrl && (
                        <div className="text-center text-gray-500 dark:text-gray-400">
                            <tool.icon className="w-16 h-16 mx-auto mb-2" />
                            <p>結果將顯示在此處</p>
                        </div>
                    )}
                    {!isLoading && imageUrl && (
                         <button onClick={handleDownload} className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/75" title="下載圖片">
                            <Download className="w-5 h-5" />
                        </button>
                    )}
                </div>
                <form onSubmit={handleSubmit} className="w-full max-w-lg flex flex-col items-center gap-4">
                     <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full h-24 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                        placeholder={toolConfig.placeholder}
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !userProfile || !prompt.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <Sparkles className="w-5 h-5" />
                        <span>{isLoading ? '產生中...' : `開始${tool.title}`}</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SpecializedImageTool;
