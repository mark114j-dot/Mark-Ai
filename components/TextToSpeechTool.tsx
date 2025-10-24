import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Square } from 'lucide-react';
import { ToolComponentProps } from '../types';
import ToolHeader from './ui/ToolHeader';
import { generateSpeech } from '../services/geminiService';
import Loader from './ui/Loader';

// --- Audio Helper Functions from Gemini Documentation ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const VOICES = [
    { id: 'Kore', name: 'Nova (女聲)' },
    { id: 'Puck', name: 'Aurora (女聲)' },
    { id: 'Zephyr', name: 'Leo (男聲)' },
    { id: 'Charon', name: 'Marcus (男聲)' },
    { id: 'Fenrir', name: 'Kai (男聲)' },
];

const TextToSpeechTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [text, setText] = useState('歡迎使用 AI 工具箱。在這裡，您可以將任何文字轉換為語音。');
    const [isLoading, setIsLoading] = useState(false);
    const [playbackState, setPlaybackState] = useState<'stopped' | 'playing' | 'paused'>('stopped');
    const [selectedVoice, setSelectedVoice] = useState('Kore');
    
    const audioContextRef = useRef<AudioContext | null>(null);
    const audioBufferRef = useRef<AudioBuffer | null>(null);
    const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
    const bufferDetailsRef = useRef<{ text: string; voice: string; } | null>(null);

    const cleanupSourceNode = useCallback(() => {
        if (audioSourceRef.current) {
            audioSourceRef.current.onended = null;
            try {
              audioSourceRef.current.stop();
            } catch(e) {
              // Can't stop a source that hasn't started
            }
            audioSourceRef.current.disconnect();
            audioSourceRef.current = null;
        }
    }, []);

    useEffect(() => {
        return () => {
            cleanupSourceNode();
            audioContextRef.current?.close();
        };
    }, [cleanupSourceNode]);

    const playAudio = useCallback(() => {
        if (!audioBufferRef.current) return;
        
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        cleanupSourceNode();
        
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBufferRef.current;
        source.connect(audioContextRef.current.destination);
        source.start();
        source.onended = () => {
            setPlaybackState('stopped');
        };
        audioSourceRef.current = source;
        setPlaybackState('playing');

    }, [cleanupSourceNode]);

    const handlePlayPause = async () => {
        if (!userProfile) {
            showNotification('請先登入才能使用此功能。', 'error');
            return;
        }

        if (playbackState === 'playing') {
            audioContextRef.current?.suspend();
            setPlaybackState('paused');
            return;
        }
        
        if (playbackState === 'paused') {
            audioContextRef.current?.resume();
            setPlaybackState('playing');
            return;
        }

        // If buffer exists for the current settings, just play it
        if (audioBufferRef.current && bufferDetailsRef.current?.text === text && bufferDetailsRef.current?.voice === selectedVoice) {
            playAudio();
            return;
        }
        
        if (!text.trim()) {
            showNotification('請輸入要轉換的文字。', 'error');
            return;
        }
        
        setIsLoading(true);
        try {
            const base64Audio = await generateSpeech(text, selectedVoice);
            if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
                 audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            const audioBytes = decode(base64Audio);
            const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current, 24000, 1);
            audioBufferRef.current = audioBuffer;
            bufferDetailsRef.current = { text, voice: selectedVoice };
            playAudio();

        } catch (error: any) {
            showNotification(error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleStop = () => {
        cleanupSourceNode();
        setPlaybackState('stopped');
    };

    const isPlaying = playbackState === 'playing';
    const isPaused = playbackState === 'paused';
    
    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="AI 文字轉語音" />
            <div className="flex-1 flex flex-col gap-6">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full flex-1 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="在此輸入文字..."
                    rows={8}
                    disabled={isLoading || isPlaying || isPaused}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="voice-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">AI 語音</label>
                        <select
                            id="voice-select"
                            value={selectedVoice}
                            onChange={(e) => setSelectedVoice(e.target.value)}
                            className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            disabled={isLoading || isPlaying || isPaused}
                        >
                            {VOICES.map(voice => <option key={voice.id} value={voice.id}>{voice.name}</option>)}
                        </select>
                    </div>
                     <div className="flex items-end justify-center">
                        <p className="text-sm text-gray-500 dark:text-gray-400">更多語音設定即將推出。</p>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-4">
                    {isLoading ? <Loader /> : (
                        <>
                            <button
                                onClick={handlePlayPause}
                                disabled={!text.trim() || !userProfile}
                                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                                <span>{isPlaying ? '暫停' : isPaused ? '繼續' : '播放'}</span>
                            </button>
                            {(isPlaying || isPaused) && (
                                <button
                                    onClick={handleStop}
                                    className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors"
                                >
                                    <Square className="w-5 h-5" />
                                    <span>停止</span>
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TextToSpeechTool;