
import React, { useState } from 'react';
import { Wand2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ToolComponentProps } from '../types';
import { generateTextStream } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

export interface GenericTextToolProps extends ToolComponentProps {
    toolTitle: string;
    toolDescription: string;
    systemInstruction: string;
    inputLabel: string;
    inputPlaceholder: string;
    buttonText: string;
}

const GenericTextTool: React.FC<GenericTextToolProps> = ({
    showNotification,
    userProfile,
    toolTitle,
    toolDescription,
    systemInstruction,
    inputLabel,
    inputPlaceholder,
    buttonText,
}) => {
    const [prompt, setPrompt] = useState('');
    const [result, setResult] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if (!prompt.trim()) {
            showNotification('請輸入您的需求。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能使用此功能。', 'error');
            return;
        }

        setIsLoading(true);
        setResult('');

        try {
            const stream = await generateTextStream(prompt, false, systemInstruction);

            for await (const chunk of stream) {
                setResult(prev => prev + chunk.text);
            }
        } catch (error: any) {
            showNotification(error.message, 'error');
            setResult(`發生錯誤： ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title={toolTitle} description={toolDescription} />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                <div className="flex flex-col">
                    <label htmlFor="generic-input" className="mb-2 text-lg font-semibold">{inputLabel}</label>
                    <textarea
                        id="generic-input"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full flex-1 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder={inputPlaceholder}
                        disabled={isLoading}
                    />
                </div>
                <div className="flex flex-col overflow-hidden">
                    <label htmlFor="generic-output" className="text-lg font-semibold mb-2">結果：</label>
                    <Card id="generic-output" className="w-full flex-1 overflow-y-auto prose dark:prose-invert max-w-none">
                        {isLoading && !result && <div className="flex justify-center items-center h-full"><Loader /></div>}
                        {!isLoading && !result && <div className="text-gray-500 dark:text-gray-400">{userProfile ? 'AI 產生的內容將會顯示在此處。' : '請先登入才能開始。'}</div>}
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
                    </Card>
                </div>
            </div>
            <button
                onClick={handleSubmit}
                disabled={isLoading || !userProfile}
                className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg w-full md:w-auto self-end flex items-center justify-center gap-2 transition-colors"
            >
                <Wand2 className="w-5 h-5" />
                {isLoading ? '產生中...' : buttonText}
            </button>
        </div>
    );
};

export default GenericTextTool;
