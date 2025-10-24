import React, { useState, useRef } from 'react';
import { Upload, X, Wand2, FileVideo } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ToolComponentProps } from '../types';
import { analyzeVideoStream } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

const VideoAnalysisTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
    const [prompt, setPrompt] = useState('');
    const [analysisResult, setAnalysisResult] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const examplePrompts = [
        '請摘要這段影片的內容。',
        '影片中的主要人物是誰？他們在做什麼？',
        '找出影片中所有提到「AI」的時間點。',
        '這段影片的整體氛圍是什麼？',
    ];

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // 50MB limit
            if (file.size > 50 * 1024 * 1024) {
                showNotification('影片檔案大小不能超過 50MB。', 'error');
                return;
            }
            if (videoPreviewUrl) {
                URL.revokeObjectURL(videoPreviewUrl);
            }
            setVideoFile(file);
            setVideoPreviewUrl(URL.createObjectURL(file));
            setAnalysisResult('');
        }
    };

    const handleRemoveFile = () => {
        if (videoPreviewUrl) {
            URL.revokeObjectURL(videoPreviewUrl);
        }
        setVideoFile(null);
        setVideoPreviewUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async () => {
        if (!videoFile) {
            showNotification('請先上傳一個影片檔案。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能分析影片。', 'error');
            return;
        }

        setIsLoading(true);
        setAnalysisResult('');
        
        const finalPrompt = prompt || examplePrompts[0];

        try {
            const stream = await analyzeVideoStream(videoFile, finalPrompt);
            for await (const chunk of stream) {
                setAnalysisResult(prev => prev + chunk.text);
            }
        } catch (error: any) {
            showNotification(error.message, 'error');
            setAnalysisResult(`分析失敗：${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="AI 影片分析" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                {/* Left side: Upload and Prompt */}
                <div className="flex flex-col gap-4">
                    <div className="flex-1 flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                        {videoPreviewUrl ? (
                            <div className="relative w-full h-full">
                                <video src={videoPreviewUrl} controls className="w-full h-full object-contain rounded-md" />
                                <button onClick={handleRemoveFile} className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/75"><X className="w-5 h-5" /></button>
                            </div>
                        ) : (
                            <div className="text-center text-gray-500 dark:text-gray-400">
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" id="video-analysis-upload" accept="video/*" />
                                <label htmlFor="video-analysis-upload" className="cursor-pointer flex flex-col items-center">
                                    <Upload className="w-16 h-16 mb-4" />
                                    <h3 className="text-lg font-semibold">點擊以上傳影片</h3>
                                    <p className="text-sm">支援 MP4, MOV, WEBM 等格式 (最大 50MB)</p>
                                </label>
                            </div>
                        )}
                    </div>
                    <div className="flex flex-col">
                        <label htmlFor="video-prompt" className="mb-2 text-lg font-semibold">您的問題：</label>
                        <textarea
                            id="video-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="w-full h-24 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="例如：「請摘要這段影片的內容。」"
                            disabled={isLoading}
                        />
                         <div className="mt-2 flex flex-wrap gap-2">
                            {examplePrompts.map((p, i) => (
                                <button
                                    key={i}
                                    onClick={() => setPrompt(p)}
                                    disabled={isLoading}
                                    className="px-3 py-1 text-xs bg-gray-200 dark:bg-gray-600 rounded-full hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors disabled:opacity-50"
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right side: Analysis Result */}
                <div className="flex flex-col overflow-hidden">
                    <label htmlFor="analysis-output" className="text-lg font-semibold mb-2">分析結果：</label>
                    <Card id="analysis-output" className="w-full flex-1 overflow-y-auto prose dark:prose-invert max-w-none">
                        {isLoading && !analysisResult && <div className="flex justify-center items-center h-full"><Loader /></div>}
                        {!isLoading && !analysisResult && (
                            <div className="text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center h-full text-center">
                                <FileVideo className="w-12 h-12 mb-4" />
                                <p>影片的 AI 分析結果將顯示在此處。</p>
                            </div>
                        )}
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{analysisResult}</ReactMarkdown>
                    </Card>
                </div>
            </div>
            <button
                onClick={handleSubmit}
                disabled={isLoading || !videoFile || !userProfile}
                className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg w-full md:w-auto self-end flex items-center justify-center gap-2 transition-colors"
            >
                <Wand2 className="w-5 h-5" />
                {isLoading ? '分析中...' : '開始分析'}
            </button>
        </div>
    );
};

export default VideoAnalysisTool;