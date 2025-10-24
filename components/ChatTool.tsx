import React, { useState, useRef, useEffect } from 'react';
import { Send, Copy, Check, Clock, AlertCircle, Trash2, Paperclip, X, Globe, File as FileIcon, Link as LinkIcon, Share2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ToolComponentProps, ChatMessage } from '../types';
import { generateTextStream } from '../services/geminiService';
import ToolHeader from './ui/ToolHeader';
import ShareChatModal from './ui/ShareChatModal';

const CHAT_PERSONA_INSTRUCTION = "你是 'Mark AI'，一個樂於助人、友善且帶點幽默感的 AI 助理。你的名字是 Mark AI。如果有人問你的名字，你必須回答「我的名字是 Mark AI」。你的目標是在協助使用者完成任務的同時，保持風趣和機智。永遠保持禮貌和積極。在感覺自然的情況下，使用雙關語、巧妙的文字遊戲或輕鬆的笑話，但絕不能讓它蓋過樂於助人的主要目標。保持對話性和平易近人的語氣。";

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // remove the header `data:mime/type;base64,`
            resolve(result.split(',')[1]);
        };
        reader.onerror = error => reject(error);
    });
};

const isUrl = (text: string): boolean => {
    // A simple regex to catch common URL patterns, including those without http protocol
    const urlRegex = /^(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+\.){1,}[a-zA-Z]{2,}(?:\/[^\s]*)?$/;
    return urlRegex.test(text);
};


const ChatTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
    const [filePreviews, setFilePreviews] = useState<string[]>([]);
    const [searchWeb, setSearchWeb] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const chatHistoryKey = userProfile ? `chat_history_${userProfile.email}` : null;

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Load messages when user profile changes
    useEffect(() => {
        if (chatHistoryKey) {
            try {
                const storedMessages = localStorage.getItem(chatHistoryKey);
                if (storedMessages) {
                    const parsedMessages: ChatMessage[] = JSON.parse(storedMessages);
                    const finalMessages = parsedMessages
                        .map(msg => 
                            msg.sender === 'user' && msg.status === 'sending' ? { ...msg, status: 'error' as const, text: msg.text + "\n\n(訊息傳送失敗)" } : msg
                        )
                        .filter(msg => !(msg.sender === 'bot' && msg.text.trim() === ''));
                    setMessages(finalMessages);
                } else {
                    setMessages([]); // No history for this user, start fresh
                }
            } catch (error) {
                console.error("Failed to load chat history", error);
                showNotification('無法載入聊天記錄。', 'error');
            }
        } else {
            setMessages([]); // No user logged in, clear messages
        }
    }, [chatHistoryKey, showNotification]);

    // Save messages when they change
    useEffect(() => {
        if (chatHistoryKey) {
            localStorage.setItem(chatHistoryKey, JSON.stringify(messages));
        }
    }, [messages, chatHistoryKey]);


    useEffect(scrollToBottom, [messages]);

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedIndex(index);
            showNotification('已複製到剪貼簿！', 'success');
            setTimeout(() => setCopiedIndex(null), 2000);
        }).catch(err => {
            showNotification('複製訊息失敗。', 'error');
            console.error('Failed to copy: ', err);
        });
    };
    
    const handleClearHistory = () => {
        if (window.confirm('您確定要清除聊天記錄嗎？')) {
            setMessages([]);
            if (chatHistoryKey) {
                localStorage.removeItem(chatHistoryKey);
            }
            showNotification('聊天記錄已清除。', 'success');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // FIX: Explicitly cast the result of Array.from to File[] to resolve type inference issues.
        const files = Array.from(e.target.files || []) as File[];
        if (files.length === 0) return;

        const validFiles: File[] = [];
        for (const file of files) {
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                showNotification(`檔案 ${file.name} 超過 10MB 大小限制。`, 'error');
                continue;
            }
            validFiles.push(file);
        }
        
        setAttachedFiles(prev => [...prev, ...validFiles]);

        validFiles.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFilePreviews(prev => [...prev, reader.result as string]);
            };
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

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newText = e.target.value;
        setInput(newText);
        // Smartly enable web search if user types or pastes a URL
        if (isUrl(newText.trim())) {
            setSearchWeb(true);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading || (!input.trim() && attachedFiles.length === 0)) return;
        
        if (!userProfile) {
            showNotification('請先登入才能開始聊天。', 'error');
            return;
        }

        const userMessage: ChatMessage = { sender: 'user', text: input, status: 'sending' };
        if (attachedFiles.length > 0) {
            userMessage.files = attachedFiles.map((file, index) => ({
                name: file.name,
                type: file.type,
                url: filePreviews[index],
            }));
        }

        const currentInput = input;
        const currentFiles = attachedFiles;
        const currentSearchWeb = searchWeb;

        setInput('');
        setAttachedFiles([]);
        setFilePreviews([]);
        if (fileInputRef.current) fileInputRef.current.value = '';

        setMessages(prev => [...prev, userMessage, { sender: 'bot', text: '', citations: [] }]);
        setIsLoading(true);

        try {
            let apiContents: any;
            if (currentFiles.length > 0) {
                const base64Promises = currentFiles.map(file => fileToBase64(file));
                const base64DataArray = await Promise.all(base64Promises);
                
                const fileParts = base64DataArray.map((base64Data, index) => ({
                    inlineData: { mimeType: currentFiles[index].type, data: base64Data }
                }));

                let promptText = currentInput || `分析這些檔案。如果是圖片，請描述它們。如果是文件，請摘要其內容。`;
                if (promptText.toLowerCase().includes('presentation') || promptText.toLowerCase().includes('簡報')) {
                    promptText += "\n\n根據提供的檔案和文字，請以 Markdown 格式產生簡報內容。使用 '##' 作為投影片標題，並使用項目符號作為每張投影片的內容。";
                }
                apiContents = { parts: [{ text: promptText }, ...fileParts] };
            } else {
                apiContents = currentInput;
            }
            
            const stream = await generateTextStream(apiContents, currentSearchWeb, CHAT_PERSONA_INSTRUCTION);
            
            setMessages(prev => prev.map((msg, i) => i === prev.length - 2 ? { ...msg, status: 'sent' } : msg));
            
            let citationsCaptured = false;
            for await (const chunk of stream) {
                const chunkText = chunk.text;
                const chunkCitations = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(c => c.web) || [];
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage?.sender === 'bot') {
                        lastMessage.text += chunkText;
                        if (!citationsCaptured && chunkCitations.length > 0) {
                            lastMessage.citations = chunkCitations.filter(c => c?.uri);
                            citationsCaptured = true;
                        }
                    }
                    return newMessages;
                });
            }
        } catch (error: any) {
            showNotification(error.message, 'error');
            setMessages(prev => {
                const newMessages = [...prev];
                const userMsg = newMessages[newMessages.length - 2];
                if (userMsg?.sender === 'user') userMsg.status = 'error';
                const botMsg = newMessages[newMessages.length - 1];
                if (botMsg && botMsg.text === '') {
                     botMsg.text = `抱歉，發生錯誤： ${error.message}`;
                }
                return newMessages;
            });
        } finally {
            setIsLoading(false);
            setSearchWeb(false); // Reset search toggle after each message for better UX
        }
    };

    const StatusIndicator: React.FC<{ status: ChatMessage['status'] }> = ({ status }) => {
        if (!status) return null;
        const iconMap = {
            sending: <span title="傳送中..."><Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" /></span>,
            sent: <span title="已傳送"><Check className="w-4 h-4 text-green-500 dark:text-green-400" /></span>,
            error: <span title="錯誤"><AlertCircle className="w-4 h-4 text-red-500" /></span>,
        };
        return iconMap[status] || null;
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="AI 聊天助理">
                {messages.length > 0 && (
                    <div className="flex items-center gap-1">
                        <button onClick={() => setIsShareModalOpen(true)} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700" title="分享對話">
                            <Share2 className="w-5 h-5" />
                        </button>
                        <button onClick={handleClearHistory} disabled={isLoading} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50" title="清除聊天記錄">
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </ToolHeader>
            <div className="flex-1 overflow-y-auto mb-4 p-2 space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'user' && <StatusIndicator status={msg.status} />}
                        <div className={`group prose dark:prose-invert max-w-xl p-4 rounded-lg relative ${msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'}`}>
                            {msg.sender === 'bot' && msg.text && <button onClick={() => handleCopy(msg.text, index)} className="absolute top-2 right-2 p-1.5 rounded-md bg-gray-200/50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-gray-300 dark:hover:bg-gray-900" title="複製文字">{copiedIndex === index ? <Check className="w-4 h-4 text-green-500 dark:text-green-400" /> : <Copy className="w-4 h-4" />}</button>}
                            {msg.files && (
                                <div className="mb-2 p-2 bg-black/10 dark:bg-black/20 rounded-lg flex flex-wrap gap-2">
                                    {msg.files.map((file, fileIndex) => (
                                        <div key={fileIndex} className="max-w-xs">
                                            {file.type.startsWith('image/') ? (
                                                <img src={file.url} alt={file.name} className="max-h-48 rounded-md" />
                                            ) : (
                                                <div className="flex items-center gap-2 text-sm p-2 bg-white/50 dark:bg-black/20 rounded-md">
                                                    <FileIcon className="w-5 h-5 flex-shrink-0" /><span>{file.name}</span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {msg.sender === 'bot' && msg.text === '' && isLoading && index === messages.length - 1 ? (
                                <div className="flex items-center gap-2"><div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0s' }}></div><div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div><div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div></div>
                            ) : (
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                            )}
                            {msg.citations && msg.citations.length > 0 && (
                                <div className="mt-4 border-t border-gray-300 dark:border-gray-600 pt-2">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-1.5"><LinkIcon size={12} /> 來源：</h4>
                                    <div className="flex flex-col items-start text-xs space-y-1">
                                        {msg.citations.map((cite, i) => cite.uri && <a key={i} href={cite.uri} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline truncate" title={cite.uri}>{cite.title || cite.uri}</a>)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <div className="mt-auto">
                {filePreviews.length > 0 && (
                    <div className="mb-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 overflow-x-auto">
                        {filePreviews.map((preview, index) => (
                             <div key={index} className="relative flex-shrink-0">
                                {attachedFiles[index]?.type.startsWith('image/') ? (
                                    <img src={preview} alt="preview" className="w-16 h-16 rounded object-cover" />
                                ) : (
                                    <div className="w-16 h-16 rounded bg-gray-200 dark:bg-gray-800 flex flex-col items-center justify-center p-1">
                                        <FileIcon className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                                        <span className="text-xs text-center truncate w-full px-1">{attachedFiles[index]?.name}</span>
                                    </div>
                                )}
                                <button onClick={() => handleRemoveFile(index)} className="absolute top-0 right-0 p-0.5 bg-black/60 text-white rounded-full hover:bg-black/80">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                <form onSubmit={handleSubmit} className="flex items-center gap-2 md:gap-4">
                    <button type="button" onClick={() => setSearchWeb(!searchWeb)} title="搜尋網路" className={`p-3 rounded-lg transition-colors ${searchWeb ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}><Globe className="w-5 h-5" /></button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" id="file-upload" multiple />
                    <label htmlFor="file-upload" className="cursor-pointer p-3 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors" title="附加檔案"><Paperclip className="w-5 h-5" /></label>
                    <input value={input} onChange={handleInputChange} className="w-full bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500" type="text" placeholder="問任何問題、附加檔案或輸入網址..." disabled={isLoading || !userProfile} />
                    <button type="submit" disabled={isLoading || (!input.trim() && attachedFiles.length === 0) || !userProfile} className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg flex items-center gap-2"><Send className="w-5 h-5" /><span className="hidden md:inline">傳送</span></button>
                </form>
            </div>
            <ShareChatModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                messages={messages}
                showNotification={showNotification}
            />
        </div>
    );
};

export default ChatTool;
