
import React, { useState } from 'react';
import { Sparkles, ImageDown, Download } from 'lucide-react';
import { ToolComponentProps } from '../types';
import { generateImage } from '../services/geminiService';
import Loader from './ui/Loader';
import ToolHeader from './ui/ToolHeader';

// --- Style Definitions ---
interface Style {
    id: string;
    name: string;
    promptSuffix: string;
    thumbnailUrl: string;
}

const STYLES: Style[] = [
    { id: 'photorealistic', name: '寫實攝影', promptSuffix: 'photorealistic, 4k, detailed, professional photography, sharp focus', thumbnailUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=200&h=120&fit=crop' },
    { id: 'anime', name: '動畫風格', promptSuffix: 'anime style, key visual, vibrant, detailed, digital art', thumbnailUrl: 'https://images.unsplash.com/photo-1618336753974-a269593f6285?w=200&h=120&fit=crop' },
    { id: 'fantasy', name: '奇幻藝術', promptSuffix: 'fantasy art, detailed, intricate, epic, concept art, matte painting', thumbnailUrl: 'https://images.unsplash.com/photo-1564349910821-39e5513c1b57?w=200&h=120&fit=crop' },
    { id: 'watercolor', name: '水彩畫', promptSuffix: 'watercolor painting, soft, vibrant, artistic, paper texture', thumbnailUrl: 'https://images.unsplash.com/photo-1513360371669-44de2b789b52?w=200&h=120&fit=crop' },
    { id: '3d-model', name: '3D 模型', promptSuffix: '3d model, blender render, octane render, high detail, cinematic lighting', thumbnailUrl: 'https://images.unsplash.com/photo-1628559135332-24320b130d63?w=200&h=120&fit=crop' },
    { id: 'pixel-art', name: '像素藝術', promptSuffix: 'pixel art, 16-bit, retro, detailed, vibrant colors', thumbnailUrl: 'https://images.unsplash.com/photo-1593450379919-49c952a26639?w=200&h=120&fit=crop' },
    { id: 'cyberpunk', name: '賽博龐克', promptSuffix: 'cyberpunk, neon, futuristic, dystopian, cinematic, glowing lights', thumbnailUrl: 'https://images.unsplash.com/photo-1542848141-893d5c56ddd8?w=200&h=120&fit=crop' },
    { id: 'line-art', name: '線條藝術', promptSuffix: 'line art, minimalist, black and white, clean, vector style', thumbnailUrl: 'https://images.unsplash.com/photo-1608678225304-20ac615f3964?w=200&h=120&fit=crop' },
];


const ImageTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [prompt, setPrompt] = useState('一隻可愛的魔法貓咪，坐在書堆上');
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [numberOfImages, setNumberOfImages] = useState(1);
    const [selectedStyle, setSelectedStyle] = useState<string>(STYLES[0].id);

    const OptionButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
        <button
            type="button"
            onClick={onClick}
            disabled={isLoading}
            className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
                isActive ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
            {label}
        </button>
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) {
            showNotification('請輸入圖片描述。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能產生圖片。', 'error');
            return;
        }
        setIsLoading(true);
        setImageUrls([]);

        try {
            const styleObject = STYLES.find(s => s.id === selectedStyle);
            const fullPrompt = `${prompt}${styleObject ? `, ${styleObject.promptSuffix}` : ''}`;
            const urls = await generateImage(fullPrompt, numberOfImages, aspectRatio);
            setImageUrls(urls);
        } catch (error: any) {
            showNotification(error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = (url: string, index: number) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = `ai-generated-image-${index + 1}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 md:p-6 flex-shrink-0">
                <ToolHeader title="AI 繪圖工具" />
            </div>
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden pl-4 md:pl-6">
                {/* Controls Sidebar */}
                <div className="w-full lg:w-96 p-4 md:p-6 pr-8 lg:border-r border-gray-200 dark:border-gray-700 overflow-y-auto flex-shrink-0">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="prompt-input" className="block text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">1. 輸入您的提示</label>
                            <textarea
                                id="prompt-input"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                className="w-full h-24 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="例如：一隻戴著太陽眼鏡的太空貓"
                                disabled={isLoading}
                            />
                        </div>

                        <div>
                            <label className="block text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">2. 選擇風格</label>
                             <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {STYLES.map((style) => (
                                    <button
                                        key={style.id}
                                        type="button"
                                        onClick={() => setSelectedStyle(style.id)}
                                        disabled={isLoading}
                                        className={`relative rounded-lg overflow-hidden border-4 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-900 ${
                                            selectedStyle === style.id ? 'border-indigo-500' : 'border-transparent hover:border-gray-400/50'
                                        }`}
                                        title={style.name}
                                    >
                                        <img src={style.thumbnailUrl} alt={style.name} className="w-full h-16 object-cover" />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-1">
                                            <span className="text-white font-bold text-xs text-center drop-shadow-md">{style.name}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">3. 選擇設定</label>
                            <div className="space-y-4">
                                <div>
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-3">長寬比：</span>
                                    <div className="inline-flex flex-wrap gap-2" role="group">
                                        {['1:1', '16:9', '9:16', '4:3', '3:4'].map(ratio =>
                                            <OptionButton key={ratio} label={ratio} isActive={aspectRatio === ratio} onClick={() => setAspectRatio(ratio)} />
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-3">圖片數量：</span>
                                    <div className="inline-flex flex-wrap gap-2" role="group">
                                        {[1, 2, 4].map(num =>
                                            <OptionButton key={num} label={String(num)} isActive={numberOfImages === num} onClick={() => setNumberOfImages(num)} />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <button
                            type="submit"
                            disabled={isLoading || !prompt.trim() || !userProfile}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg flex items-center justify-center gap-2 transition-colors"
                        >
                            <Sparkles className="w-5 h-5" />
                            <span>{isLoading ? '產生中...' : '產生圖片'}</span>
                        </button>
                    </form>
                </div>

                {/* Results Area */}
                <div className="flex-1 p-4 md:p-6 overflow-y-auto bg-gray-50 dark:bg-gray-900">
                    <div className="w-full h-full">
                        {isLoading && (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center">
                                    <Loader />
                                    <p className="mt-4 text-gray-600 dark:text-gray-400">AI 正在創作中...</p>
                                </div>
                            </div>
                        )}

                        {!isLoading && imageUrls.length === 0 && (
                            <div className="flex items-center justify-center h-full text-center text-gray-500 dark:text-gray-400 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                                 <div>
                                    <ImageDown className="w-16 h-16 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold">圖片將顯示在此處</h3>
                                    <p className="text-sm">{userProfile ? '請在左側填寫提示並點擊產生。' : '請先登入以開始產生圖片。'}</p>
                                </div>
                            </div>
                        )}

                        {!isLoading && imageUrls.length > 0 && (
                            <div className={`grid gap-4 ${imageUrls.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                                {imageUrls.map((url, index) => (
                                    <div key={index} className="group relative bg-black/10 rounded-lg" style={{ aspectRatio: aspectRatio.replace(':', ' / ') }}>
                                        <img src={url} alt={`產生的藝術作品 ${index + 1}`} className="w-full h-full object-contain rounded-lg" />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 flex items-center justify-center transition-opacity duration-300 rounded-lg">
                                            <button
                                                onClick={() => handleDownload(url, index)}
                                                className="opacity-0 group-hover:opacity-100 bg-white/80 text-black p-3 rounded-full transition-all duration-300 hover:scale-110"
                                                title="下載圖片"
                                            >
                                                <Download className="w-6 h-6" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageTool;
