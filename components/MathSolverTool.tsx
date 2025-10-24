import React, { useState, useRef } from 'react';
import { Calculator, Upload, X, Wand2, Copy, Download, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ToolComponentProps } from '../types';
import { generateTextStream } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
        };
        reader.onerror = error => reject(error);
    });
};

const ShareAndExportControls: React.FC<{
    content: string;
    baseFilename: string;
    showNotification: (message: string, type: 'success' | 'error') => void;
}> = ({ content, baseFilename, showNotification }) => {
    const [isCopied, setIsCopied] = useState(false);
    if (!content) return null;

    const handleCopy = () => {
        navigator.clipboard.writeText(content).then(() => {
            setIsCopied(true);
            showNotification('已複製到剪貼簿！', 'success');
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(() => showNotification('複製失敗。', 'error'));
    };

    const handleDownload = (format: 'txt' | 'md') => {
        const mimeType = format === 'md' ? 'text/markdown' : 'text/plain';
        const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${baseFilename}.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="flex items-center gap-2 mt-2">
            <button onClick={handleCopy} title="複製" className="text-gray-500 dark:text-gray-400 p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"><span className="sr-only">複製</span>{isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}</button>
            <button onClick={() => handleDownload('txt')} title="下載 .txt" className="text-gray-500 dark:text-gray-400 p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"><span className="sr-only">下載 .txt</span><Download className="w-4 h-4" /></button>
            <button onClick={() => handleDownload('md')} title="下載 .md" className="text-gray-500 dark:text-gray-400 p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"><span className="sr-only">下載 .md</span><span className="text-xs font-bold">MD</span></button>
        </div>
    );
};

const MathSolverTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [prompt, setPrompt] = useState('');
    const [solution, setSolution] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
    const [filePreviews, setFilePreviews] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []) as File[];
        if (files.length === 0) return;

        const validFiles = files.filter(file => {
            if (file.size > 10 * 1024 * 1024) {
                showNotification(`檔案 ${file.name} 超過 10MB 大小限制。`, 'error');
                return false;
            }
            return true;
        });

        setAttachedFiles(prev => [...prev, ...validFiles]);
        validFiles.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => setFilePreviews(prev => [...prev, reader.result as string]);
            reader.readAsDataURL(file);
        });
    };

    const handleRemoveFile = (indexToRemove: number) => {
        setAttachedFiles(prev => prev.filter((_, index) => index !== indexToRemove));
        setFilePreviews(prev => prev.filter((_, index) => index !== indexToRemove));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() && attachedFiles.length === 0) {
            showNotification('請輸入問題或上傳圖片。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能解題。', 'error');
            return;
        }

        setIsLoading(true);
        setSolution('');

        try {
            const systemInstruction = `您是一位數學專家。請解決以下數學問題。提供詳細的逐步解說。使用 Markdown 進行格式化，並對數學表達式使用 LaTeX（例如，$$ \\frac{a}{b} $$）。`;
            
            let apiContents: any;

            if (attachedFiles.length > 0) {
                const base64Promises = attachedFiles.map(file => fileToBase64(file));
                const base64DataArray = await Promise.all(base64Promises);
                
                const fileParts = base64DataArray.map((base64Data, index) => ({
                    inlineData: { mimeType: attachedFiles[index].type, data: base64Data }
                }));
                
                const textPart = { text: prompt || "請解出圖片中的數學問題。" };
                apiContents = { parts: [textPart, ...fileParts] };
            } else {
                apiContents = prompt;
            }

            const stream = await generateTextStream(apiContents, false, systemInstruction);

            for await (const chunk of stream) {
                const chunkText = chunk.text;
                setSolution(prev => prev + chunkText);
            }

        } catch (error: any) {
            showNotification(error.message, 'error');
            setSolution(`發生錯誤： ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="AI 數學解題器" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                <div className="flex flex-col">
                    <form onSubmit={handleSubmit} className="flex flex-col h-full">
                        <label htmlFor="math-input" className="mb-2 text-lg font-semibold">問題：</label>
                        <textarea
                            id="math-input"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="w-full flex-1 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="在此輸入您的數學問題，例如：「求解 2x^2 - 5x + 3 = 0」"
                            disabled={isLoading}
                        />
                         <div className="mt-4">
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" id="math-file-upload" accept="image/*" multiple />
                            <label htmlFor="math-file-upload" className="cursor-pointer inline-flex items-center gap-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                                <Upload className="w-5 h-5" />
                                <span>上傳圖片</span>
                            </label>
                         </div>
                         {filePreviews.length > 0 && (
                            <div className="mt-4 grid grid-cols-3 gap-2">
                                {filePreviews.map((preview, index) => (
                                    <div key={index} className="relative w-full aspect-square">
                                        <img src={preview} alt="preview" className="w-full h-full rounded object-cover" />
                                        <button type="button" onClick={() => handleRemoveFile(index)} className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full hover:bg-black/75"><X className="w-4 h-4" /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <button
                            type="submit"
                            disabled={isLoading || !userProfile}
                            className="mt-auto bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg w-full flex items-center justify-center gap-2 transition-colors"
                        >
                            <Wand2 className="w-5 h-5" />
                            {isLoading ? '解題中...' : '開始解題'}
                        </button>
                    </form>
                </div>
                <div className="flex flex-col overflow-hidden">
                    <div className="flex justify-between items-center mb-2">
                        <label htmlFor="math-output" className="text-lg font-semibold">解答：</label>
                    </div>
                    <Card id="math-output" className="w-full flex-1 overflow-y-auto prose dark:prose-invert max-w-none">
                        {isLoading && !solution && <div className="flex justify-center items-center h-full"><Loader /></div>}
                        {!isLoading && !solution && <div className="text-gray-500 dark:text-gray-400">{userProfile ? '解答將會顯示在此處。': '請先登入才能開始解題。'}</div>}
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{solution}</ReactMarkdown>
                    </Card>
                    {!isLoading && solution && (
                        <ShareAndExportControls
                            content={solution}
                            baseFilename="math_solution"
                            showNotification={showNotification}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default MathSolverTool;