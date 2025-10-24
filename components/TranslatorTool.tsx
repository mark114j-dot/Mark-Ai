
import React, { useState } from 'react';
import { Languages, Wand2 } from 'lucide-react';
import { ToolComponentProps } from '../types';
import { generateText } from '../services/geminiService';
import Loader from './ui/Loader';
import ToolHeader from './ui/ToolHeader';

const languageOptions = [
    "自動偵測", "繁體中文", "英文", "日文", "韓文", "西班牙文", "法文", "德文", "俄文", "越南文", "泰文"
];

const TranslatorTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [inputText, setInputText] = useState('');
    const [outputText, setOutputText] = useState('');
    const [sourceLang, setSourceLang] = useState('自動偵測');
    const [targetLang, setTargetLang] = useState('英文');
    const [isLoading, setIsLoading] = useState(false);

    const handleTranslate = async () => {
        if (!inputText.trim()) {
            showNotification('請輸入要翻譯的文字。', 'error');
            return;
        }
         if (!userProfile) {
            showNotification('請先登入才能使用此功能。', 'error');
            return;
        }

        setIsLoading(true);
        setOutputText('');

        const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. Only return the translated text, without any additional comments or explanations.\n\nText to translate: "${inputText}"`;

        try {
            const { text } = await generateText(prompt);
            setOutputText(text);
        } catch (error: any) {
            showNotification(error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="多語言翻譯" />
            <div className="flex items-center justify-center gap-4 mb-4">
                <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)} className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {languageOptions.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                </select>
                <Languages className="w-6 h-6 text-gray-500" />
                <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)} className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {languageOptions.filter(l => l !== '自動偵測').map(lang => <option key={lang} value={lang}>{lang}</option>)}
                </select>
            </div>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full h-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="輸入要翻譯的文字..."
                    disabled={isLoading}
                />
                <div className="w-full h-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 overflow-y-auto">
                    {isLoading ? <div className="flex justify-center items-center h-full"><Loader /></div> : <p>{outputText || '翻譯結果將顯示在此處。'}</p>}
                </div>
            </div>
            <button
                onClick={handleTranslate}
                disabled={isLoading || !userProfile}
                className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg w-full md:w-auto self-end flex items-center justify-center gap-2 transition-colors"
            >
                <Wand2 className="w-5 h-5" />
                {isLoading ? '翻譯中...' : '開始翻譯'}
            </button>
        </div>
    );
};

export default TranslatorTool;
