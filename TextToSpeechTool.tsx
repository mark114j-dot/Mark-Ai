
import React, { useState, useEffect } from 'react';
import { Mic2, Play, Pause, Square } from 'lucide-react';
import { ToolComponentProps } from '../types';

const TextToSpeechTool: React.FC<ToolComponentProps> = ({ showNotification }) => {
    const [text, setText] = useState('歡迎使用 AI 工具箱。在這裡，您可以將任何文字轉換為語音。');
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [selectedVoice, setSelectedVoice] = useState<string | undefined>(undefined);
    const [rate, setRate] = useState(1);
    const [pitch, setPitch] = useState(1);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        const loadVoices = () => {
            const voiceList = window.speechSynthesis.getVoices();
            setVoices(voiceList);
            // Set a default voice based on language preference
            const defaultVoice = voiceList.find(v => v.lang.includes('zh-TW')) || voiceList.find(v => v.lang.includes('en-US')) || voiceList[0];
            if (defaultVoice) {
                setSelectedVoice(defaultVoice.name);
            }
        };

        // Voices are loaded asynchronously
        if ('onvoiceschanged' in window.speechSynthesis) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
        
        loadVoices(); // Initial load

        // Cleanup on unmount
        return () => {
            window.speechSynthesis.cancel();
        }
    }, []);

    const handleSpeak = () => {
        if (isSpeaking && !isPaused) { // If speaking, pause it
            window.speechSynthesis.pause();
            setIsPaused(true);
            return;
        }

        if (isPaused) { // If paused, resume it
            window.speechSynthesis.resume();
            setIsPaused(false);
            return;
        }

        if (!text.trim()) {
            showNotification('請輸入要轉換的文字。', 'error');
            return;
        }

        const utterance = new SpeechSynthesisUtterance(text);
        const voice = voices.find(v => v.name === selectedVoice);
        if (voice) {
            utterance.voice = voice;
        }
        utterance.pitch = pitch;
        utterance.rate = rate;

        utterance.onstart = () => {
            setIsSpeaking(true);
            setIsPaused(false);
        };

        utterance.onend = () => {
            setIsSpeaking(false);
            setIsPaused(false);
        };
        
        utterance.onerror = (e) => {
             showNotification(`語音合成發生錯誤: ${e.error}`, 'error');
             setIsSpeaking(false);
             setIsPaused(false);
        }

        window.speechSynthesis.speak(utterance);
    };

    const handleStop = () => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        setIsPaused(false);
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <h1 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">文字轉語音</h1>
            <div className="flex-1 flex flex-col gap-6">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full flex-1 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="在此輸入文字..."
                    rows={8}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="voice-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">語音</label>
                        <select
                            id="voice-select"
                            value={selectedVoice}
                            onChange={(e) => setSelectedVoice(e.target.value)}
                            className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            {voices.map(voice => <option key={voice.name} value={voice.name}>{voice.name} ({voice.lang})</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="rate-slider" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">語速: {rate.toFixed(1)}</label>
                        <input id="rate-slider" type="range" min="0.5" max="2" step="0.1" value={rate} onChange={e => setRate(parseFloat(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-600 thumb-style" />
                    </div>
                     <div>
                        <label htmlFor="pitch-slider" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">音調: {pitch.toFixed(1)}</label>
                        <input id="pitch-slider" type="range" min="0" max="2" step="0.1" value={pitch} onChange={e => setPitch(parseFloat(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-600 thumb-style" />
                    </div>
                </div>

                <div className="flex items-center justify-center gap-4">
                    <button
                        onClick={handleSpeak}
                        disabled={!text.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors"
                    >
                        {isSpeaking && !isPaused ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        <span>{isSpeaking && !isPaused ? '暫停' : isPaused ? '繼續' : '播放'}</span>
                    </button>
                    {isSpeaking && (
                        <button
                            onClick={handleStop}
                            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors"
                        >
                            <Square className="w-5 h-5" />
                            <span>停止</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TextToSpeechTool;
