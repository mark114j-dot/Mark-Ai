import React, { useState, useEffect } from 'react';
import { Film, Wand2, Download, Link as LinkIcon } from 'lucide-react';
import { ToolComponentProps } from '../types';
import { startVideoGeneration, checkVideoGenerationStatus } from '../services/geminiService';
import Loader from './ui/Loader';
import ToolHeader from './ui/ToolHeader';

const loadingMessages = [
    "正在預熱虛擬攝影機...",
    "正在編寫前幾個場景的腳本...",
    "正在挑選數位演員...",
    "正在渲染開頭畫面...",
    "正在新增特效和音效...",
    "這可能需要幾分鐘，請稍候...",
    "正在進行後期製作...",
    "正在完成您的傑作...",
];

type AspectRatio = '16:9' | '9:16';
type OutputFormat = 'mp4' | 'avi';

const OptionButton: React.FC<{
    label: string;
    isActive: boolean;
    onClick: () => void;
    title?: string;
    disabled?: boolean;
}> = ({ label, isActive, onClick, title, disabled }) => (
    <button
        type="button"
        onClick={onClick}
        title={title}
        disabled={disabled}
        className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900
            ${isActive ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
    >
        {label}
    </button>
);


const VideoTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [prompt, setPrompt] = useState('');
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [outputFormat, setOutputFormat] = useState<OutputFormat>('mp4');
    const [progress, setProgress] = useState(0);
    const [operation, setOperation] = useState<any | null>(null);

    useEffect(() => {
        if (!operation || !isLoading) return;

        const interval = setInterval(async () => {
            try {
                const updatedOperation = await checkVideoGenerationStatus(operation);
                setOperation(updatedOperation);

                setProgress(p => Math.min(p + 8.4, 98)); 
                setLoadingMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });

                if (updatedOperation.done) {
                    clearInterval(interval);
                    setProgress(100);
                    
                    const videoBlob = (updatedOperation as any).videoBlob;

                    if (videoBlob) {
                        const objectUrl = URL.createObjectURL(videoBlob);
                        setVideoUrl(objectUrl);
                    } else {
                        throw new Error("影片產生完成，但 API 未提供影片連結。");
                    }
                    
                    setIsLoading(false);
                    setOperation(null);
                }
            } catch (error: any) {
                showNotification(error.message, 'error');
                setIsLoading(false);
                setOperation(null);
                clearInterval(interval);
            }
        }, 10000);

        return () => clearInterval(interval);
    }, [operation, isLoading, showNotification]);

    const isValidYoutubeUrl = (url: string): boolean => {
        const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
        return youtubeRegex.test(url);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() && !youtubeUrl.trim()) {
            showNotification('請輸入影片描述或 YouTube 連結。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能產生影片。', 'error');
            return;
        }

        if (youtubeUrl.trim() && !isValidYoutubeUrl(youtubeUrl.trim())) {
            showNotification('請輸入有效的 YouTube 連結。', 'error');
            return;
        }

        setIsLoading(true);
        setVideoUrl(null);
        setProgress(5);
        setLoadingMessage(loadingMessages[0]);
        setOperation(null);

        let finalPrompt = prompt;
        if (youtubeUrl.trim()) {
            finalPrompt = `請分析以下 YouTube 影片的風格、主題和內容：${youtubeUrl.trim()}。根據您的分析，生成一段關於「${prompt.trim() || '與原影片類似的主題'}」的新短片。`;
        }


        try {
            const initialOperation = await startVideoGeneration(finalPrompt, aspectRatio);
            setOperation(initialOperation);
        } catch (error: any) {
            showNotification(error.message, 'error');
            setIsLoading(false);
        }
    };

    const handleDownload = () => {
        if (!videoUrl) return;
        const link = document.createElement('a');
        link.href = videoUrl;
        link.download = `ai-generated-video.${outputFormat}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="AI 影片產生器" />
            <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-full max-w-2xl h-auto aspect-video bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center mb-6 overflow-hidden">
                    {isLoading && (
                        <div className="text-center text-gray-700 dark:text-gray-300 p-4 w-full max-w-md">
                            <Loader />
                            <p className="mt-4 text-lg font-semibold">{loadingMessage}</p>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mt-4">
                                <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{Math.round(progress)}% 完成</p>
                        </div>
                    )}
                    {!isLoading && !videoUrl && (
                        <div className="text-center text-gray-500 dark:text-gray-400">
                            <Film className="w-16 h-16 mx-auto mb-2" />
                            <p>{userProfile ? '您產生的影片將顯示在此處' : '請先登入以開始產生影片。'}</p>
                        </div>
                    )}
                    {!isLoading && videoUrl && (
                        <video src={videoUrl} controls autoPlay className="w-full h-full object-contain" />
                    )}
                </div>

                <div className="w-full max-w-2xl flex flex-col md:flex-row justify-center items-center gap-4 md:gap-8 mb-6">
                    <div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-3">長寬比：</span>
                        <div className="inline-flex rounded-md shadow-sm" role="group">
                            {(['16:9', '9:16'] as AspectRatio[]).map(ratio =>
                                <OptionButton key={ratio} label={ratio} isActive={aspectRatio === ratio} onClick={() => setAspectRatio(ratio)} />
                            )}
                        </div>
                    </div>
                     <div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-3">格式：</span>
                         <div className="inline-flex rounded-md shadow-sm" role="group">
                            <OptionButton label="MP4" isActive={outputFormat === 'mp4'} onClick={() => setOutputFormat('mp4')} />
                            <OptionButton label="AVI" isActive={outputFormat === 'avi'} onClick={() => setOutputFormat('avi')} title="AVI 格式即將推出" disabled/>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="w-full max-w-2xl flex flex-col items-center gap-4">
                    <div className="w-full">
                        <label htmlFor="video-prompt" className="sr-only">影片描述</label>
                        <textarea
                            id="video-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            placeholder="例如：一隻貓的霓虹全息影像正在高速駕駛"
                            rows={2}
                            disabled={isLoading}
                        />
                    </div>
                    <div className="w-full relative">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            value={youtubeUrl}
                            onChange={(e) => setYoutubeUrl(e.target.value)}
                            className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            type="url"
                            placeholder="或貼上 YouTube 影片連結以分析風格 (選填)"
                            disabled={isLoading}
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            type="submit"
                            disabled={isLoading || !userProfile || (!prompt.trim() && !youtubeUrl.trim())}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg flex items-center gap-2 transition-colors"
                        >
                            <Wand2 className="w-5 h-5" />
                            <span>{isLoading ? '產生中...' : '產生'}</span>
                        </button>
                        {videoUrl && !isLoading && (
                            <button
                                type="button"
                                onClick={handleDownload}
                                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                <Download className="w-5 h-5" />
                                <span>下載影片</span>
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VideoTool;