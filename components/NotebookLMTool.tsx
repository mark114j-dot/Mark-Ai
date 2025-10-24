
import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Wand2, FileText, BotMessageSquare, BrainCircuit, Lightbulb } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ToolComponentProps } from '../types';
import { generateTextStream } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

interface ChatMessage {
    sender: 'user' | 'bot';
    text: string;
}

const NotebookLMTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [sourceFile, setSourceFile] = useState<File | null>(null);
    const [sourceText, setSourceText] = useState<string | null>(null);
    const [summary, setSummary] = useState('');
    const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
    
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    
    const [isLoadingSource, setIsLoadingSource] = useState(false);
    const [isAnswering, setIsAnswering] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    
    const resetState = () => {
        setSourceFile(null);
        setSourceText(null);
        setSummary('');
        setSuggestedQuestions([]);
        setMessages([]);
        setInput('');
        setIsLoadingSource(false);
        setIsAnswering(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.type !== 'text/plain') {
                showNotification('目前僅支援 .txt 文字檔。', 'error');
                return;
            }
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                showNotification('檔案大小不能超過 2MB。', 'error');
                return;
            }
            resetState();
            setSourceFile(file);
        }
    };
    
    useEffect(() => {
        if (!sourceFile) return;

        const reader = new FileReader();
        reader.onload = async (e) => {
            const text = e.target?.result as string;
            setSourceText(text);
            setIsLoadingSource(true);

            try {
                const prompt = `You are a helpful research assistant. Your task is to process a document and provide a concise summary and a few thought-provoking questions to kickstart a conversation about it.

                Document content:
                ---
                ${text}
                ---

                Please provide your response in a JSON object format with two keys: "summary" and "suggestedQuestions".
                - "summary": A brief, easy-to-understand summary of the document's main points (in Traditional Chinese).
                - "suggestedQuestions": An array of 3-4 interesting questions that can be asked about the document (in Traditional Chinese).
                
                Example Response:
                {
                  "summary": "這是一份關於...",
                  "suggestedQuestions": ["第一個問題...", "第二個問題..."]
                }
                `;

                const stream = await generateTextStream(prompt, false);
                let fullResponse = '';
                for await (const chunk of stream) {
                    fullResponse += chunk.text;
                }
                
                const jsonString = fullResponse.replace(/^```json\n|```$/g, '').trim();
                const result = JSON.parse(jsonString);

                setSummary(result.summary || '無法產生摘要。');
                setSuggestedQuestions(result.suggestedQuestions || []);

            } catch (error: any) {
                showNotification(`分析文件失敗: ${error.message}`, 'error');
                setSummary('分析文件時發生錯誤。');
            } finally {
                setIsLoadingSource(false);
            }
        };
        reader.readAsText(sourceFile);

    }, [sourceFile, showNotification]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isAnswering || !input.trim() || !sourceText) return;

        const userMessage: ChatMessage = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage, { sender: 'bot', text: '' }]);
        const currentInput = input;
        setInput('');
        setIsAnswering(true);

        try {
            const prompt = `You are an AI assistant answering questions based *only* on the provided document.
            - Your answer must be grounded in the document.
            - If the answer isn't in the document, state that the information is not available in the provided source.
            - Respond in Traditional Chinese.

            DOCUMENT:
            ---
            ${sourceText}
            ---
            
            USER QUESTION: "${currentInput}"
            `;
            const stream = await generateTextStream(prompt, false);
            
            for await (const chunk of stream) {
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].text += chunk.text;
                    return newMessages;
                });
            }
        } catch (error: any) {
            showNotification(error.message, 'error');
            setMessages(prev => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1].text = `抱歉，發生錯誤： ${error.message}`;
                return newMessages;
            });
        } finally {
            setIsAnswering(false);
        }
    };

    const SourcePanel = () => (
        <div className="flex flex-col h-full gap-4">
            <h2 className="text-xl font-bold">資料來源</h2>
            {!sourceFile ? (
                <div className="flex-1 flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" id="notebook-upload" accept=".txt" />
                    <label htmlFor="notebook-upload" className="cursor-pointer text-center text-gray-500 dark:text-gray-400">
                        <Upload className="w-16 h-16 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold">上傳您的資料來源</h3>
                        <p className="text-sm">支援 .txt 文字檔 (最大 2MB)</p>
                    </label>
                </div>
            ) : (
                <>
                    <Card className="flex-shrink-0">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 overflow-hidden">
                                <FileText className="w-5 h-5 flex-shrink-0" />
                                <span className="truncate font-semibold" title={sourceFile.name}>{sourceFile.name}</span>
                            </div>
                            <button onClick={resetState} className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-500"><X className="w-5 h-5" /></button>
                        </div>
                    </Card>
                    <Card className="flex-1 overflow-y-auto">
                        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"><BrainCircuit className="w-5 h-5" /> AI 生成的摘要</h3>
                        {isLoadingSource ? <Loader /> : <p className="text-sm text-gray-600 dark:text-gray-400">{summary}</p>}
                    </Card>
                    <Card className="flex-1 overflow-y-auto">
                        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"><Lightbulb className="w-5 h-5" /> 建議問題</h3>
                        {isLoadingSource ? <Loader /> : (
                            <div className="space-y-2">
                                {suggestedQuestions.map((q, i) => (
                                    <button key={i} onClick={() => setInput(q)} className="w-full text-left text-sm p-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors">
                                        {q}
                                    </button>
                                ))}
                            </div>
                        )}
                    </Card>
                </>
            )}
        </div>
    );
    
    const ChatPanel = () => (
         <div className="flex flex-col h-full bg-gray-100 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                 {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
                        <BotMessageSquare className="w-16 h-16 mb-4" />
                        <h3 className="text-lg font-semibold">AI 研究助理</h3>
                        <p className="text-sm">{sourceText ? '問一個關於您資料來源的問題以開始。' : '請先上傳一份資料來源。'}</p>
                    </div>
                )}
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                        <div className={`prose dark:prose-invert max-w-xl p-3 rounded-lg ${msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-700'}`}>
                             {msg.sender === 'bot' && msg.text === '' && isAnswering && index === messages.length - 1 ? (
                                <div className="flex items-center gap-2"><div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div><div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div><div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div></div>
                            ) : (
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        type="text"
                        placeholder={!sourceText ? "請先上傳一份資料..." : "問一個關於您的資料來源的問題..."}
                        disabled={isAnswering || !sourceText}
                    />
                    <button type="submit" disabled={isAnswering || !input.trim() || !sourceText} className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 text-white font-semibold py-2 px-4 rounded-lg">
                        <Wand2 className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="NotebookLM" description="上傳您的資料來源，並與 AI 進行深入對話。" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-hidden">
                <div className="lg:col-span-1">
                    <SourcePanel />
                </div>
                <div className="md:col-span-1 lg:col-span-2">
                    <ChatPanel />
                </div>
            </div>
        </div>
    );
};

export default NotebookLMTool;
