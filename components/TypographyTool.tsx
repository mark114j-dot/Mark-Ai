import React, { useState } from 'react';
import { Type, Wand2, Copy, Check, Download } from 'lucide-react';
import { ToolComponentProps } from '../types';
import { generateText } from '../services/geminiService';
import Loader from './ui/Loader';
import ToolHeader from './ui/ToolHeader';

const styleOptions = [
    { id: 'professional-report', name: '專業報告' },
    { id: 'social-media-post', name: '社群貼文' },
    { id: 'website-headline', name: '網站標題' },
    { id: 'poem', name: '詩歌' },
    { id: 'email-newsletter', name: '電子報' },
];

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
            showNotification('HTML 已複製！', 'success');
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(() => showNotification('複製失敗。', 'error'));
    };

    const handleDownload = () => {
        const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${baseFilename}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="flex items-center gap-2">
            <button onClick={handleCopy} title="複製 HTML" className="text-gray-500 dark:text-gray-400 p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"><span className="sr-only">複製 HTML</span>{isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}</button>
            <button onClick={handleDownload} title="下載 .html" className="text-gray-500 dark:text-gray-400 p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"><span className="sr-only">下載 .html</span><Download className="w-4 h-4" /></button>
        </div>
    );
};


const TypographyTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [inputText, setInputText] = useState('');
    const [formattedHtml, setFormattedHtml] = useState('');
    const [style, setStyle] = useState('professional-report');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if (!inputText.trim()) {
            showNotification('請輸入要排版的文字。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能使用此功能。', 'error');
            return;
        }

        setIsLoading(true);
        setFormattedHtml('');

        const selectedStyleName = styleOptions.find(s => s.id === style)?.name || 'default';
        const prompt = `您是一位專業的排版設計師。請根據「${selectedStyleName}」的風格，重新排版以下文字。您的目標是提升可讀性和視覺吸引力。

        規則：
        1.  您的回應必須是單一的 HTML 程式碼區塊。
        2.  使用行內 CSS (inline CSS) 進行樣式設定。不要使用外部或內部的 <style> 標籤。
        3.  不要包含 \`<html>\`, \`<body>\`, 或 \`<head>\` 標籤。
        4.  產生的 HTML 應該是自包含的，可以直接嵌入到一個 div 中。
        5.  根據風格，適當地使用標題 (h1, h2...), 段落 (p), 列表 (ul, ol), 粗體 (strong), 斜體 (em) 等標籤。

        要排版的文字如下：
        ---
        ${inputText}
        ---
        `;

        try {
            const { text } = await generateText(prompt);
            setFormattedHtml(text);
        } catch (error: any) {
            showNotification(error.message, 'error');
            setFormattedHtml(`<p class="text-red-500">排版失敗：${error.message}</p>`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="文字排版 AI" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                {/* Input Panel */}
                <div className="flex flex-col">
                    <label htmlFor="typography-input" className="mb-2 text-lg font-semibold">您的文字：</label>
                    <textarea
                        id="typography-input"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        className="w-full flex-1 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="在此貼上您想美化的文字..."
                        disabled={isLoading}
                    />
                     <div className="mt-4">
                        <label htmlFor="style-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">選擇排版風格：</label>
                        <select
                            id="style-select"
                            value={style}
                            onChange={(e) => setStyle(e.target.value)}
                            disabled={isLoading}
                            className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            {styleOptions.map(option => (
                                <option key={option.id} value={option.id}>{option.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Output Panel */}
                <div className="flex flex-col overflow-hidden">
                    <div className="flex justify-between items-center mb-2">
                        <label htmlFor="typography-output" className="text-lg font-semibold">排版預覽：</label>
                         {!isLoading && (
                            <ShareAndExportControls
                                content={formattedHtml}
                                baseFilename="typography_export"
                                showNotification={showNotification}
                            />
                        )}
                    </div>
                    <div id="typography-output" className="w-full flex-1 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-600 rounded-lg p-4 overflow-y-auto">
                        {isLoading && <div className="flex justify-center items-center h-full"><Loader /></div>}
                        {!isLoading && !formattedHtml && <div className="text-gray-500 dark:text-gray-400">AI 排版後的結果將顯示在此。</div>}
                        {!isLoading && formattedHtml && (
                            <div dangerouslySetInnerHTML={{ __html: formattedHtml }} />
                        )}
                    </div>
                </div>
            </div>
            <button
                onClick={handleSubmit}
                disabled={isLoading || !userProfile}
                className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg w-full md:w-auto self-end flex items-center justify-center gap-2 transition-colors"
            >
                <Wand2 className="w-5 h-5" />
                {isLoading ? '排版中...' : '開始排版'}
            </button>
        </div>
    );
};

export default TypographyTool;