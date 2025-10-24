import React, { useState } from 'react';
import { Code2, Copy, Check, Wand2, Download } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useTheme } from '../../theme/ThemeContext';
import { ToolComponentProps } from '../types';
import { generateText } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

const languages = [
    { name: "JavaScript", ext: "js" },
    { name: "Python", ext: "py" },
    { name: "TypeScript", ext: "ts" },
    { name: "Java", ext: "java" },
    { name: "C++", ext: "cpp" },
    { name: "C#", ext: "cs" },
    { name: "Go", ext: "go" },
    { name: "Rust", ext: "rs" },
    { name: "Swift", ext: "swift" },
    { name: "Kotlin", ext: "kt" },
    { name: "HTML", ext: "html" },
    { name: "CSS", ext: "css" },
];

const ShareAndExportControls: React.FC<{
    content: string;
    language: typeof languages[0];
    showNotification: (message: string, type: 'success' | 'error') => void;
}> = ({ content, language, showNotification }) => {
    const [isCopied, setIsCopied] = useState(false);
    if (!content) return null;

    const handleCopy = () => {
        navigator.clipboard.writeText(content).then(() => {
            setIsCopied(true);
            showNotification('程式碼已複製！', 'success');
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(() => showNotification('複製失敗。', 'error'));
    };

    const handleDownload = (ext: string) => {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `code_export.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="absolute top-10 right-2 flex items-center gap-1 p-1 rounded-md bg-gray-300/50 dark:bg-gray-800/50">
            <button onClick={() => handleDownload(language.ext)} title={`下載 .${language.ext}`} className="p-1.5 text-gray-800 dark:text-gray-300 hover:bg-gray-400/50 dark:hover:bg-gray-700/50 rounded-md"><Download className="w-4 h-4" /></button>
            <button onClick={handleCopy} title="複製" className="p-1.5 text-gray-800 dark:text-gray-300 hover:bg-gray-400/50 dark:hover:bg-gray-700/50 rounded-md">{isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}</button>
        </div>
    );
};


const CodeGeneratorTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [prompt, setPrompt] = useState('');
    const [languageName, setLanguageName] = useState('JavaScript');
    const [code, setCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { theme } = useTheme();

    const selectedLanguage = languages.find(l => l.name === languageName) || languages[0];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) {
            showNotification('請輸入您的程式碼需求。', 'error');
            return;
        }
        setIsLoading(true);
        setCode('');

        const apiPrompt = `您是一位專業的程式碼產生器。根據以下要求，產生一個以 ${languageName} 語言編寫的、完整的程式碼片段。您的回應應該只包含格式化在單一 Markdown 程式碼區塊中的程式碼（例如，\`\`\`${selectedLanguage.ext}\\n...\\n\`\`\`）。不要在程式碼區塊之外添加任何解釋或介紹性文字。\n\n需求：${prompt}`;
        
        try {
            const { text } = await generateText(apiPrompt);
            const codeBlock = text.match(/```(?:[a-zA-Z]+)?\n([\s\S]+?)\n```/);
            setCode(codeBlock ? codeBlock[1] : text);
        } catch (error: any) {
            showNotification(error.message, 'error');
            setCode(`// 產生程式碼失敗：${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="AI 程式碼產生器" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                <div className="flex flex-col">
                    <form onSubmit={handleSubmit} className="flex flex-col h-full">
                        <div className="mb-4">
                            <label htmlFor="language-select" className="block text-lg font-semibold mb-2">程式語言：</label>
                            <select
                                id="language-select"
                                value={languageName}
                                onChange={(e) => setLanguageName(e.target.value)}
                                className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                disabled={isLoading}
                            >
                                {languages.map(lang => <option key={lang.name} value={lang.name}>{lang.name}</option>)}
                            </select>
                        </div>

                        <label htmlFor="code-prompt" className="mb-2 text-lg font-semibold">需求描述：</label>
                        <textarea
                            id="code-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="w-full flex-1 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="例如：「一個可以檢查電子郵件格式是否有效的函式」"
                            disabled={isLoading}
                        />
                         <button
                            type="submit"
                            disabled={isLoading || !userProfile}
                            className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg w-full flex items-center justify-center gap-2 transition-colors"
                        >
                            <Wand2 className="w-5 h-5" />
                            {isLoading ? '產生中...' : '產生程式碼'}
                        </button>
                    </form>
                </div>
                <div className="flex flex-col overflow-hidden relative">
                    <label htmlFor="code-output" className="text-lg font-semibold mb-2">產生的程式碼：</label>
                    <Card id="code-output" className="w-full flex-1 overflow-auto p-0">
                        {isLoading && <div className="flex justify-center items-center h-full"><Loader /></div>}
                        {!isLoading && !code && <div className="text-gray-500 dark:text-gray-400 p-4">{userProfile ? '程式碼將會顯示在此處。' : '請先登入才能產生程式碼。'}</div>}
                        {!isLoading && code && (
                           <SyntaxHighlighter
                                language={selectedLanguage.ext}
                                style={theme === 'dark' ? vscDarkPlus : vs}
                                showLineNumbers
                                wrapLines
                                customStyle={{ margin: 0, width: '100%', height: '100%', background: 'transparent' }}
                                codeTagProps={{ style: { fontFamily: 'monospace' } }}
                           >
                                {code}
                           </SyntaxHighlighter>
                        )}
                    </Card>
                    {!isLoading && (
                        <ShareAndExportControls
                            content={code}
                            language={selectedLanguage}
                            showNotification={showNotification}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default CodeGeneratorTool;