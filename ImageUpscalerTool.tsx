
import React, { useState, useRef } from 'react';
import { Upload, X, Wand2, Download } from 'lucide-react';
import { ToolComponentProps, Tool } from '../types';
import { editImage } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

const fileToBase64 = (file: File): Promise<{base64: string, mimeType: string}> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            resolve({
                base64: result.split(',')[1],
                mimeType: file.type
            });
        };
        reader.onerror = error => reject(error);
    });
};

const toolPrompts: Record<string, string> = {
    'image-upscaler': '將這張圖片放大，提高其解析度並增強細節，同時不改變原始內容。',
    'background-remover': '從這張圖片中精確地移除背景，只保留主要物體。回傳一張背景為透明的 PNG 圖片。',
    'photo-to-sketch': '將這張相片轉換成一張細膩的黑白鉛筆素描藝術作品。',
};

interface GenericImageEditToolProps extends ToolComponentProps {
    tool: Tool;
}

const GenericImageEditTool: React.FC<GenericImageEditToolProps> = ({ showNotification, userProfile, tool }) => {
    const [inputFile, setInputFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [outputUrl, setOutputUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                showNotification('檔案大小不應超過 10MB。', 'error');
                return;
            }
            setInputFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setOutputUrl(null); // Clear previous result
        }
    };

    const handleRemoveFile = () => {
        setInputFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async () => {
        if (!inputFile) {
            showNotification('請先上傳一張圖片。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能使用此功能。', 'error');
            return;
        }

        setIsLoading(true);
        setOutputUrl(null);

        try {
            const { base64, mimeType } = await fileToBase64(inputFile);
            const prompt = toolPrompts[tool.id] || `請編輯這張圖片。`;
            const resultUrl = await editImage(base64, mimeType, prompt);
            setOutputUrl(resultUrl);
        } catch (error: any) {
            showNotification(error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownload = () => {
        if (!outputUrl) return;
        const link = document.createElement('a');
        link.href = outputUrl;
        link.download = `${tool.id}_result.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title={tool.title} />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                {/* Input Area */}
                <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                    {previewUrl ? (
                        <div className="relative w-full h-full">
                            <img src={previewUrl} alt="上傳預覽" className="w-full h-full object-contain rounded-md" />
                            <button onClick={handleRemoveFile} className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/75"><X className="w-5 h-5" /></button>
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 dark:text-gray-400">
                             <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" id="image-edit-upload" accept="image/*" />
                            <label htmlFor="image-edit-upload" className="cursor-pointer flex flex-col items-center">
                                <Upload className="w-16 h-16 mb-4" />
                                <h3 className="text-lg font-semibold">點擊以上傳圖片</h3>
                                <p className="text-sm">支援 PNG, JPG, WEBP 等格式</p>
                            </label>
                        </div>
                    )}
                </div>
                 {/* Output Area */}
                <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg relative">
                    {isLoading && <Loader />}
                    {!isLoading && outputUrl && (
                        <div className="relative w-full h-full">
                            <img src={outputUrl} alt="結果" className="w-full h-full object-contain rounded-md" />
                            <button onClick={handleDownload} className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/75" title="下載圖片">
                                <Download className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                    {!isLoading && !outputUrl && <div className="text-gray-500 dark:text-gray-400 text-center">處理後的圖片將顯示在此處。</div>}
                </div>
            </div>
            <button
                onClick={handleSubmit}
                disabled={isLoading || !inputFile || !userProfile}
                className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg w-full md:w-auto self-center flex items-center justify-center gap-2 transition-colors"
            >
                <Wand2 className="w-5 h-5" />
                {isLoading ? '處理中...' : `開始${tool.title}`}
            </button>
        </div>
    );
};

export default GenericImageEditTool;