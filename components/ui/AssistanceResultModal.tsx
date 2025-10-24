import React, { useState } from 'react';
import { X, Copy, Check, Wand2 } from 'lucide-react';
import Loader from './Loader';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface AssistanceResultModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    isLoading: boolean;
    assistanceResult: string | string[] | null;
    onApply: (newText: string) => void;
}

const AssistanceResultModal: React.FC<AssistanceResultModalProps> = ({ isOpen, onClose, title, isLoading, assistanceResult, onApply }) => {
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    if (!isOpen) return null;

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedIndex(index);
            setTimeout(() => setCopiedIndex(null), 2000);
        });
    };

    const handleApply = (text: string) => {
        onApply(text);
        onClose();
    };

    const renderContent = () => {
        if (isLoading) {
            return <div className="flex justify-center items-center h-48"><Loader /></div>;
        }

        if (!assistanceResult || (Array.isArray(assistanceResult) && assistanceResult.length === 0)) {
            return <p className="text-center text-gray-400 py-10">AI 沒有提供建議。請嘗試不同的文字或操作。</p>;
        }

        if (Array.isArray(assistanceResult)) {
            return (
                <div className="space-y-4">
                    {assistanceResult.map((suggestion, index) => (
                        <div key={index} className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
                            <p className="text-gray-800 dark:text-gray-200 mb-3">{suggestion}</p>
                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => handleCopy(suggestion, index)}
                                    className="text-gray-500 dark:text-gray-400 hover:text-white p-2 rounded-md hover:bg-gray-600 transition-colors"
                                    title="複製"
                                >
                                    {copiedIndex === index ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                                </button>
                                <button
                                    onClick={() => handleApply(suggestion)}
                                    className="text-white bg-indigo-600 hover:bg-indigo-700 font-semibold py-1 px-3 rounded-md transition-colors text-sm"
                                >
                                    套用
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            );
        }

        return (
            <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg prose dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{assistanceResult}</ReactMarkdown>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-lg shadow-xl w-full max-w-2xl relative flex flex-col" style={{ maxHeight: '80vh' }}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                    <X className="w-6 h-6" />
                </button>

                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 flex-shrink-0 text-gray-900 dark:text-white">
                    <Wand2 className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
                    {title}
                </h2>
                
                <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                    {renderContent()}
                </div>

                {!isLoading && !Array.isArray(assistanceResult) && assistanceResult && (
                    <div className="flex-shrink-0 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-4">
                        <button
                            onClick={onClose}
                            className="bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-white font-semibold py-2 px-6 rounded-lg transition-colors"
                        >
                            關閉
                        </button>
                        <button
                            onClick={() => handleApply(assistanceResult as string)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
                        >
                            套用變更
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssistanceResultModal;
