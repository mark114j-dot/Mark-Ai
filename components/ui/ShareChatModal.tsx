import React, { useState, useEffect } from 'react';
import { X, Copy, Download } from 'lucide-react';
import { ChatMessage } from '../../types';

interface ShareChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    messages: ChatMessage[];
    showNotification: (message: string, type: 'success' | 'error') => void;
}

const ShareChatModal: React.FC<ShareChatModalProps> = ({ isOpen, onClose, messages, showNotification }) => {
    const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

    useEffect(() => {
        if (isOpen) {
            setSelectedIndices(new Set(messages.map((_, index) => index)));
        }
    }, [isOpen, messages]);

    if (!isOpen) return null;

    const handleToggle = (index: number) => {
        setSelectedIndices(prev => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            return newSet;
        });
    };

    const handleToggleAll = () => {
        if (selectedIndices.size === messages.length) {
            setSelectedIndices(new Set());
        } else {
            setSelectedIndices(new Set(messages.map((_, index) => index)));
        }
    };

    const formatSelectedMessages = (format: 'txt' | 'md'): string => {
        return messages
            .filter((_, index) => selectedIndices.has(index))
            .map(msg => {
                if (format === 'md') {
                    const prefix = msg.sender === 'user' ? '**👤 使用者:**' : '**🤖 AI 助理:**';
                    const content = msg.text.replace(/\n/g, '\n> ');
                    return `${prefix}\n> ${content}`;
                } else {
                    const prefix = msg.sender === 'user' ? '👤 使用者' : '🤖 AI 助理';
                    return `${prefix}:\n${msg.text}`;
                }
            })
            .join(format === 'md' ? '\n\n---\n\n' : '\n\n---\n\n');
    };

    const handleCopy = () => {
        const formattedText = formatSelectedMessages('txt');
        if (!formattedText) {
            showNotification('請至少選擇一則訊息來分享。', 'error');
            return;
        }
        navigator.clipboard.writeText(formattedText).then(() => {
            showNotification('已複製到剪貼簿！', 'success');
            onClose();
        }).catch(err => {
            showNotification('複製失敗。', 'error');
        });
    };

    const handleDownload = (format: 'txt' | 'md') => {
        const formattedText = formatSelectedMessages(format);
        if (!formattedText) {
            showNotification(`請至少選擇一則訊息來下載。`, 'error');
            return;
        }

        const blob = new Blob([formattedText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ai-chat-export-${new Date().toISOString().split('T')[0]}.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-lg shadow-xl w-full max-w-2xl relative flex flex-col" style={{ maxHeight: '90vh' }}>
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">分享與匯出對話</h2>
                    <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="mb-4 flex-shrink-0">
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
                        <input
                            type="checkbox"
                            checked={selectedIndices.size === messages.length}
                            onChange={handleToggleAll}
                            className="h-4 w-4 rounded text-indigo-500 focus:ring-indigo-600 border-gray-300 dark:border-gray-500 bg-gray-100 dark:bg-gray-900"
                        />
                        <span>{selectedIndices.size === messages.length ? '取消全選' : '全選'}</span>
                    </label>
                </div>

                <div className="flex-grow overflow-y-auto pr-2 -mr-2 space-y-3 mb-4 border-t border-b border-gray-200 dark:border-gray-700 py-4">
                    {messages.map((msg, index) => (
                        <div key={index} className="flex items-start gap-3">
                            <input
                                type="checkbox"
                                checked={selectedIndices.has(index)}
                                onChange={() => handleToggle(index)}
                                className="mt-1 h-4 w-4 rounded text-indigo-500 focus:ring-indigo-600 border-gray-300 dark:border-gray-500 bg-gray-100 dark:bg-gray-900"
                            />
                            <div className={`p-3 rounded-lg max-w-full text-sm ${msg.sender === 'user' ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                <span className="font-bold block mb-1">{msg.sender === 'user' ? '👤 您' : '🤖 AI 助理'}</span>
                                <p className="whitespace-pre-wrap">{msg.text}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex-shrink-0 flex flex-col sm:flex-row justify-end gap-3">
                    <button onClick={() => handleDownload('txt')} className="flex items-center justify-center gap-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                        <Download className="w-5 h-5" />
                        <span>下載為 .txt</span>
                    </button>
                     <button onClick={() => handleDownload('md')} className="flex items-center justify-center gap-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                        <Download className="w-5 h-5" />
                        <span>下載為 .md</span>
                    </button>
                    <button onClick={handleCopy} className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                        <Copy className="w-5 h-5" />
                        <span>複製選取項目</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShareChatModal;