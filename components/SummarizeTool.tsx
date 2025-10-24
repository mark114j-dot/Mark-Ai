import React, { useState, useRef, useCallback } from 'react';
import { Wand2, Copy, Download, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ToolComponentProps, WritingAssistanceAction } from '../types';
import { generateText, getWritingAssistance } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import TextSelectionToolbar from './ui/TextSelectionToolbar';
import AssistanceResultModal from './ui/AssistanceResultModal';
import ToolHeader from './ui/ToolHeader';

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
        <div className="flex items-center gap-2">
            <button onClick={handleCopy} title="複製" className="text-gray-500 dark:text-gray-400 p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"><span className="sr-only">複製</span>{isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}</button>
            <button onClick={() => handleDownload('txt')} title="下載 .txt" className="text-gray-500 dark:text-gray-400 p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"><span className="sr-only">下載 .txt</span><Download className="w-4 h-4" /></button>
            <button onClick={() => handleDownload('md')} title="下載 .md" className="text-gray-500 dark:text-gray-400 p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"><span className="sr-only">下載 .md</span><span className="text-xs font-bold">MD</span></button>
        </div>
    );
};


const SummarizeTool: React.FC<ToolComponentProps> = ({ showNotification }) => {
    const [inputText, setInputText] = useState('');
    const [summary, setSummary] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [selection, setSelection] = useState<{ text: string; start: number; end: number } | null>(null);
    const [toolbarPosition, setToolbarPosition] = useState<{ top: number; left: number } | null>(null);
    const [modalState, setModalState] = useState<{
        isOpen: boolean;
        isLoading: boolean;
        title: string;
        result: string | string[] | null;
    }>({ isOpen: false, isLoading: false, title: '', result: null });

    const handleSummarize = async () => {
        if (!inputText.trim()) {
            showNotification('請輸入要摘要的文字。', 'error');
            return;
        }
        
        setIsLoading(true);
        setSummary('');
        closeToolbar();

        const prompt = `請將以下文字摘要成一段簡潔流暢的摘要，並保留最重要的核心思想：\n\n${inputText}`;

        try {
            const { text } = await generateText(prompt);
            setSummary(text);
        } catch (error: any) {
            showNotification(error.message, 'error');
            setSummary('產生摘要失敗。請稍後再試。');
        } finally {
            setIsLoading(false);
        }
    };

    const closeToolbar = () => {
        setToolbarPosition(null);
        setSelection(null);
    };

    const handleMouseUp = useCallback(() => {
        if (isLoading) return;
        const textarea = textareaRef.current;
        if (!textarea) return;

        const { selectionStart, selectionEnd, value } = textarea;
        const selectedText = value.substring(selectionStart, selectionEnd);

        if (selectedText.trim().length > 0) {
            setSelection({ text: selectedText, start: selectionStart, end: selectionEnd });
            const textareaRect = textarea.getBoundingClientRect();
            setToolbarPosition({
                top: textareaRect.top,
                left: textareaRect.left + textareaRect.width / 2,
            });
        } else {
            closeToolbar();
        }
    }, [isLoading]);

    const handleToolbarAction = async (action: WritingAssistanceAction) => {
        if (!selection) return;

        const titles = {
            rephrase: '改寫建議',
            fix: '修正後的文字',
            expand: '擴寫後的內容',
            explain: '文字解釋',
        };

        setModalState({ isOpen: true, isLoading: true, title: titles[action], result: null });
        closeToolbar();

        try {
            const result = await getWritingAssistance(selection.text, action);
            setModalState(s => ({ ...s, isLoading: false, result }));
        } catch (error: any) {
            showNotification(error.message, 'error');
            setModalState(s => ({ ...s, isLoading: false, result: 'AI 助理發生錯誤。' }));
        }
    };

    const handleApplySuggestion = (suggestion: string) => {
        if (!selection) return;
        const { start, end } = selection;
        const newText = inputText.substring(0, start) + suggestion + inputText.substring(end);
        setInputText(newText);
    };


    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="文章摘要工具" />
            {toolbarPosition && selection && (
                <TextSelectionToolbar
                    top={toolbarPosition.top}
                    left={toolbarPosition.left}
                    onAction={handleToolbarAction}
                    onClose={closeToolbar}
                />
            )}
            <AssistanceResultModal
                isOpen={modalState.isOpen}
                onClose={() => setModalState({ ...modalState, isOpen: false })}
                title={modalState.title}
                isLoading={modalState.isLoading}
                assistanceResult={modalState.result}
                onApply={handleApplySuggestion}
            />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                <div className="flex flex-col">
                    <label htmlFor="summarize-input" className="mb-2 text-lg font-semibold">原文：</label>
                    <textarea
                        id="summarize-input"
                        ref={textareaRef}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onMouseUp={handleMouseUp}
                        onBlur={closeToolbar}
                        onScroll={closeToolbar}
                        className="w-full flex-1 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="在此貼上您想摘要的長篇文章，或選取文字以取得寫作輔助..."
                        disabled={isLoading}
                    />
                </div>
                <div className="flex flex-col overflow-hidden">
                    <div className="flex justify-between items-center mb-2">
                        <label htmlFor="summarize-output" className="text-lg font-semibold">摘要：</label>
                        {!isLoading && (
                            <ShareAndExportControls
                                content={summary}
                                baseFilename="summary"
                                showNotification={showNotification}
                            />
                        )}
                    </div>
                    <Card id="summarize-output" className="w-full flex-1 overflow-y-auto prose dark:prose-invert max-w-none">
                        {isLoading && <div className="flex justify-center items-center h-full"><Loader /></div>}
                        {!isLoading && !summary && <div className="text-gray-500 dark:text-gray-400">摘要將會顯示在此處。</div>}
                        {!isLoading && summary && <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>}
                    </Card>
                </div>
            </div>
            <button
                onClick={handleSummarize}
                disabled={isLoading}
                className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg w-full md:w-auto self-end flex items-center justify-center gap-2 transition-colors"
            >
                <Wand2 className="w-5 h-5" />
                {isLoading ? '摘要中...' : '開始摘要'}
            </button>
        </div>
    );
};

export default SummarizeTool;