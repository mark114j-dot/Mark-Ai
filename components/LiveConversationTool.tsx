import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Mic, MicOff, Copy, Check, MicVocal, Bell, BellOff, Volume2, Flame, Puzzle, MessageSquare, Music, Settings2, CameraOff } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob, FunctionDeclaration, Type } from '@google/genai';
import { ToolComponentProps } from '../types';
import ToolHeader from './ui/ToolHeader';

// --- Audio Helper Functions from Gemini Documentation ---

function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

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

function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
}

const blobToBase64 = (blob: Blob): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
        resolve((reader.result as string).split(',')[1]);
    };
    reader.readAsDataURL(blob);
});

export const VOICES = [
    { id: 'Kore', name: 'Nova', description: '明亮、清晰、專業的美式語音。適合熱情洋溢的對話。', accent: 'US', category: 'Female Voices' },
    { id: 'Puck', name: 'Aurora', description: '開朗、充滿活力、年輕的中性語音。多功能且平易近人。', accent: 'US', category: 'Female Voices' },
    { id: 'Zephyr', name: 'Leo', description: '溫暖、友善、引人入勝的美式語音。適合講故事和閒聊。', accent: 'US', category: 'Male Voices' },
    { id: 'Charon', name: 'Marcus', description: '深沉、權威的英式語音。非常適合旁白和廣播。', accent: 'British', category: 'Male Voices' },
    { id: 'Fenrir', name: 'Kai', description: '平靜、舒緩、節奏輕鬆的語音。非常適合正念和支持。', accent: 'US', category: 'Male Voices' },
];

const startBackgroundMusicFunctionDeclaration: FunctionDeclaration = {
    name: 'startBackgroundMusic',
    parameters: {
        type: Type.OBJECT,
        description: '開始播放背景音樂。',
        properties: {
            mood: {
                type: Type.STRING,
                description: "音樂的情緒，例如「快樂」、「平靜」、「輕快」。",
            },
        },
    },
};

const stopBackgroundMusicFunctionDeclaration: FunctionDeclaration = {
    name: 'stopBackgroundMusic',
    parameters: {
        type: Type.OBJECT,
        description: '停止播放背景音樂。',
        properties: {},
    },
};

type Status = 'idle' | 'connecting' | 'connected' | 'error' | 'speaking';

const AIAvatar: React.FC<{ status: Status; isUserSpeaking: boolean }> = ({ status, isUserSpeaking }) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const frameRef = useRef<number>();
    const linesRef = useRef<SVGPathElement[]>([]);
    const tRef = useRef(0);

    const animate = useCallback(() => {
        tRef.current += 0.02;

        let amplitude = 5;
        let frequency = 0.5;
        let speed = 0.02;
        let opacity = 0.6;

        switch (status) {
            case 'speaking':
                amplitude = 15 + Math.sin(tRef.current * 3) * 5;
                frequency = 0.8 + Math.sin(tRef.current) * 0.3;
                speed = 0.05;
                opacity = 1.0;
                break;
            case 'connected':
                if (isUserSpeaking) {
                    amplitude = 8 + Math.sin(tRef.current * 1.5) * 2;
                    frequency = 0.6;
                    opacity = 0.8;
                } else {
                    amplitude = 4;
                    frequency = 0.4;
                }
                break;
            case 'connecting':
                amplitude = 10 + Math.sin(tRef.current * 5) * 4;
                frequency = 1;
                speed = 0.1;
                opacity = 0.9;
                break;
            default: // idle, error
                amplitude = 1;
                frequency = 0.2;
                opacity = 0.4;
                break;
        }

        linesRef.current.forEach((line, i) => {
            if (!line) return;
            const path = Array.from({ length: 100 }, (_, x) => {
                const y = Math.sin((x * 0.1 + tRef.current * (i + 1) * 0.5) * frequency) * amplitude;
                return `${x === 0 ? 'M' : 'L'} ${x * 3} ${50 + y}`;
            }).join(' ');
            line.setAttribute('d', path);
            line.style.opacity = `${opacity}`;
        });

        frameRef.current = requestAnimationFrame(animate);
    }, [status, isUserSpeaking]);

    useEffect(() => {
        frameRef.current = requestAnimationFrame(animate);
        return () => {
            if (frameRef.current) cancelAnimationFrame(frameRef.current);
        };
    }, [animate]);

    return (
        <div className="relative w-full h-full flex items-center justify-center bg-gray-900 rounded-lg overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-900 opacity-50"></div>
            <svg ref={svgRef} width="300" height="100" viewBox="0 0 300 100" className="relative z-10">
                <defs>
                    <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#818cf8" />
                        <stop offset="50%" stopColor="#a78bfa" />
                        <stop offset="100%" stopColor="#c084fc" />
                    </linearGradient>
                </defs>
                {Array.from({ length: 3 }).map((_, i) => (
                    <path
                        key={i}
                        ref={el => linesRef.current[i] = el!}
                        fill="none"
                        stroke="url(#line-gradient)"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                ))}
            </svg>
             <div className="absolute inset-0 bg-black rounded-lg" style={{
                maskImage: 'radial-gradient(circle at center, transparent 0%, black 70%)',
                WebkitMaskImage: 'radial-gradient(circle at center, transparent 0%, black 70%)'
            }}></div>
        </div>
    );
};


const LiveConversationTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    type Mode = 'conversation' | 'debate' | 'game';
    
    const [status, setStatus] = useState<Status>('idle');
    const [mode, setMode] = useState<Mode>('conversation');
    const [debateTopic, setDebateTopic] = useState('');
    const [transcript, setTranscript] = useState<{ speaker: 'user' | 'model', text: string, isSinging?: boolean }[]>([]);
    const [currentUserInput, setCurrentUserInput] = useState('');
    const [currentModelOutput, setCurrentModelOutput] = useState('');
    const [selectedVoice, setSelectedVoice] = useState('Zephyr');
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const [isSoundEffectsEnabled, setIsSoundEffectsEnabled] = useState(true);
    const [soundVolume, setSoundVolume] = useState(0.5);
    const [isMusicPlaying, setIsMusicPlaying] = useState(false);
    const [isUserSpeaking, setIsUserSpeaking] = useState(false);
    const [isCameraOn, setIsCameraOn] = useState(false);

    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
    const nextStartTimeRef = useRef(0);
    const transcriptEndRef = useRef<HTMLDivElement | null>(null);
    const aiRef = useRef<GoogleGenAI | null>(null);
    const musicNodesRef = useRef<{ oscillator: OscillatorNode | null, gain: GainNode | null }>({ oscillator: null, gain: null });
    const analyserRef = useRef<AnalyserNode | null>(null);
    const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const speakingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const frameIntervalRef = useRef<number | null>(null);

    const systemInstruction = useMemo(() => {
        const baseInstruction = "你可以透過使用者的攝影機看到他們。你還有一個視覺化的身體，一個由光線構成的能量球體，它會隨著你的聲音而脈動。如果對話中感覺自然，可以隨時評論你所看到的，例如他們的環境或手勢，或者提及你自己的視覺形態。你的所有回應都必須使用繁體中文。";
        switch (mode) {
            case 'debate':
                return `你是一位技巧高超的辯論家。使用者想要辯論的主題是：「${debateTopic}」。你的任務是採取堅定的反對立場，無論你自己的資料或使用者的觀點如何。挑戰使用者的論點，提出反駁，並提出探究性問題。保持正式、尊重但堅定的辯論語氣。${baseInstruction}`;
            case 'game':
                return `你是一個有趣且引人入勝的遊戲主持人。你將與使用者玩「20個問題」。你會想一個秘密物體，使用者必須透過問你最多20個是/否問題來猜測它是什麼。對話開始時，向使用者打招呼，解釋你已經想好了一個秘密物體，並邀請他們問第一個問題。除非使用者猜對，否則不要透露物體。${baseInstruction}`;
            case 'conversation':
            default:
                return `你是一位友善且樂於助人的 AI 助理。如果被要求，你也可以唱歌，唱歌時請在轉錄的回應中加入音符 (♪)。${baseInstruction}`;
        }
    }, [mode, debateTopic]);

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript, currentUserInput, currentModelOutput]);

    const playSound = useCallback((type: 'connecting' | 'connected' | 'disconnected' | 'error' | 'endSpeaking') => {
        if (!isSoundEffectsEnabled || !outputAudioContextRef.current || outputAudioContextRef.current.state === 'closed') return;
        const audioCtx = outputAudioContextRef.current;
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        const scaledVolume = soundVolume * 0.2;
        gainNode.gain.setValueAtTime(scaledVolume, audioCtx.currentTime);
        switch (type) {
            case 'connecting':
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
                oscillator.frequency.linearRampToValueAtTime(660, audioCtx.currentTime + 0.3);
                gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
                oscillator.start(audioCtx.currentTime);
                oscillator.stop(audioCtx.currentTime + 0.4);
                break;
            case 'connected':
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.1);
                oscillator.start(audioCtx.currentTime);
                oscillator.stop(audioCtx.currentTime + 0.1);
                break;
            case 'endSpeaking':
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(659.25, audioCtx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
                oscillator.start(audioCtx.currentTime);
                oscillator.stop(audioCtx.currentTime + 0.5);
                break;
            case 'disconnected':
                 oscillator.type = 'sine';
                 oscillator.frequency.setValueAtTime(660, audioCtx.currentTime);
                 oscillator.frequency.linearRampToValueAtTime(440, audioCtx.currentTime + 0.3);
                 gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
                 oscillator.start(audioCtx.currentTime);
                 oscillator.stop(audioCtx.currentTime + 0.4);
                 break;
            case 'error':
                 oscillator.type = 'square';
                 oscillator.frequency.setValueAtTime(330, audioCtx.currentTime);
                 gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
                 oscillator.start(audioCtx.currentTime);
                 oscillator.stop(audioCtx.currentTime + 0.2);
                 break;
        }
    }, [isSoundEffectsEnabled, soundVolume]);

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedIndex(index);
            showNotification('已複製到剪貼簿！', 'success');
            setTimeout(() => setCopiedIndex(null), 2000);
        }).catch(err => {
            showNotification('複製訊息失敗。', 'error');
        });
    };
    
    const stopMusic = useCallback(() => {
        if (musicNodesRef.current.gain) {
            const gainNode = musicNodesRef.current.gain;
            const audioCtx = outputAudioContextRef.current!;
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.0);
            musicNodesRef.current.oscillator?.stop(audioCtx.currentTime + 1.0);
            musicNodesRef.current = { oscillator: null, gain: null };
            setIsMusicPlaying(false);
        }
    }, []);

    const cleanup = useCallback(async () => {
        if (frameIntervalRef.current) {
            clearInterval(frameIntervalRef.current);
            frameIntervalRef.current = null;
        }
        setIsCameraOn(false);
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        stopMusic();
        if (sessionPromiseRef.current) {
            try {
                const session = await sessionPromiseRef.current;
                session.close();
            } catch (e) { console.error("Error closing session:", e); }
            sessionPromiseRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (inputAudioContextRef.current?.state !== 'closed') await inputAudioContextRef.current?.close();
        if (outputAudioContextRef.current?.state !== 'closed') {
             for (const source of sourcesRef.current.values()) source.stop();
             sourcesRef.current.clear();
             await outputAudioContextRef.current?.close();
        }
        setIsUserSpeaking(false);
    }, [stopMusic]);

    useEffect(() => { return () => { cleanup(); }; }, [cleanup]);
    
    const startMusic = useCallback(() => {
        if (!outputAudioContextRef.current || musicNodesRef.current.oscillator) return;
        const audioCtx = outputAudioContextRef.current;
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = 'sine';
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        let noteTime = audioCtx.currentTime;
        for (let i = 0; i < 16; i++) { // Loop for a bit
            oscillator.frequency.setValueAtTime(notes[i % notes.length], noteTime);
            noteTime += 0.25;
        }
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 1.0); // Fade in
        oscillator.start();
        oscillator.stop(noteTime); // Stop after the sequence
        oscillator.onended = () => {
            if (isMusicPlaying) startMusic(); // Loop
        };
        musicNodesRef.current = { oscillator, gain: gainNode };
        setIsMusicPlaying(true);
    }, [isMusicPlaying]);
    
    const drawVisualizer = useCallback(() => {
        if (!analyserRef.current || !visualizerCanvasRef.current) {
            if (status === 'connected') { // Only continue animation if connected
                animationFrameRef.current = requestAnimationFrame(drawVisualizer);
            }
            return;
        }
        const canvas = visualizerCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const analyser = analyserRef.current;
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const barWidth = (canvas.width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;
        let total = 0;

        for (let i = 0; i < bufferLength; i++) {
            barHeight = dataArray[i] / 2;
            total += dataArray[i];
            ctx.fillStyle = `rgba(129, 140, 248, ${barHeight / 150})`;
            ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
            x += barWidth + 1;
        }
        
        const average = total / bufferLength;
        if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
        if (average > 10) { // Threshold for speaking
            setIsUserSpeaking(true);
            speakingTimeoutRef.current = setTimeout(() => setIsUserSpeaking(false), 500);
        }

        animationFrameRef.current = requestAnimationFrame(drawVisualizer);
    }, [status]);

    const startConversation = async () => {
        if (mode === 'debate' && !debateTopic.trim()) {
            showNotification('請輸入辯論主題以開始。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能開始對話。', 'error');
            return;
        }
        setStatus('connecting');
        setTranscript([]);
        setCurrentUserInput('');
        setCurrentModelOutput('');
        
        try {
            if (!aiRef.current) aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            nextStartTimeRef.current = 0;
            
            playSound('connecting');
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
            streamRef.current = stream;

            sessionPromiseRef.current = aiRef.current.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        if (videoRef.current) {
                            videoRef.current.srcObject = stream;
                            videoRef.current.onloadedmetadata = () => {
                                if (!canvasRef.current || !videoRef.current) return;
                                const videoEl = videoRef.current;
                                const canvasEl = canvasRef.current;
                                const ctx = canvasEl.getContext('2d');
                                if (!ctx) return;
                                
                                const FRAME_RATE = 5;
                                const JPEG_QUALITY = 0.6;
                    
                                frameIntervalRef.current = window.setInterval(() => {
                                    if (videoEl.paused || videoEl.ended || !sessionPromiseRef.current) return;
                                    canvasEl.width = videoEl.videoWidth;
                                    canvasEl.height = videoEl.videoHeight;
                                    ctx.drawImage(videoEl, 0, 0, videoEl.videoWidth, videoEl.videoHeight);
                                    canvasEl.toBlob(
                                        async (blob) => {
                                            if (blob) {
                                                const base64Data = await blobToBase64(blob);
                                                sessionPromiseRef.current?.then((session) => {
                                                  session.sendRealtimeInput({
                                                    media: { data: base64Data, mimeType: 'image/jpeg' }
                                                  });
                                                }).catch(e => console.error("Failed to send video frame:", e));
                                            }
                                        },
                                        'image/jpeg',
                                        JPEG_QUALITY
                                    );
                                }, 1000 / FRAME_RATE);
                            };
                        }
                        setIsCameraOn(true);

                        const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                        const analyser = inputAudioContextRef.current!.createAnalyser();
                        analyser.fftSize = 256;
                        analyserRef.current = analyser;
                        
                        source.connect(analyser);
                        analyser.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContextRef.current!.destination);
                        scriptProcessorRef.current = scriptProcessor;

                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            if (sessionPromiseRef.current) {
                                sessionPromiseRef.current.then((session) => session.sendRealtimeInput({ media: pcmBlob }));
                            }
                        };
                        setStatus('connected');
                        playSound('connected');
                        drawVisualizer();
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        if (message.toolCall) {
                            for (const fc of message.toolCall.functionCalls) {
                                if (fc.name === 'startBackgroundMusic') startMusic();
                                else if (fc.name === 'stopBackgroundMusic') stopMusic();
                                sessionPromiseRef.current!.then((session) => {
                                    session.sendToolResponse({
                                        functionResponses: {
                                            id: fc.id,
                                            name: fc.name,
                                            response: { result: "ok" },
                                        }
                                    });
                                });
                            }
                        }

                        if (message.serverContent?.inputTranscription) {
                            setCurrentUserInput(prev => prev + message.serverContent!.inputTranscription!.text);
                        }
                        if (message.serverContent?.outputTranscription) {
                            setCurrentModelOutput(prev => prev + message.serverContent!.outputTranscription!.text);
                            setStatus('speaking');
                        }

                        if (message.serverContent?.turnComplete) {
                            const isSinging = currentModelOutput.includes('♪');
                            if (currentUserInput.trim()) setTranscript(prev => [...prev, { speaker: 'user', text: currentUserInput }]);
                            if (currentModelOutput.trim()) setTranscript(prev => [...prev, { speaker: 'model', text: currentModelOutput, isSinging }]);
                            setCurrentUserInput('');
                            setCurrentModelOutput('');
                        }

                        const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                        if (base64EncodedAudioString) {
                            const audioCtx = outputAudioContextRef.current!;
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioCtx.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64EncodedAudioString), audioCtx, 24000, 1);
                            const source = audioCtx.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(audioCtx.destination);
                            sourcesRef.current.add(source);
                            source.addEventListener('ended', () => {
                                sourcesRef.current.delete(source);
                                if (sourcesRef.current.size === 0) {
                                    setStatus('connected');
                                    playSound('endSpeaking');
                                }
                            });
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                        }

                        if (message.serverContent?.interrupted) {
                            for (const source of sourcesRef.current.values()) {
                                source.stop();
                                sourcesRef.current.delete(source);
                            }
                            nextStartTimeRef.current = 0;
                            setStatus('connected');
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error("Error connecting:", e);
                        setStatus('error');
                        playSound('error');
                        cleanup();
                    },
                    onclose: (e: CloseEvent) => {
                        setStatus('idle');
                        playSound('disconnected');
                        cleanup();
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    outputAudioTranscription: {},
                    inputAudioTranscription: {},
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } } },
                    systemInstruction,
                    tools: [{ functionDeclarations: [startBackgroundMusicFunctionDeclaration, stopBackgroundMusicFunctionDeclaration] }],
                },
            });

        } catch (error) {
            console.error("Error starting conversation:", error);
            showNotification(`發生錯誤：${(error as Error).message}`, 'error');
            setStatus('error');
            cleanup();
        }
    };

    const stopConversation = async () => {
        if (sessionPromiseRef.current) {
            try {
                const session = await sessionPromiseRef.current;
                session.close();
            } catch (e) { console.error("Error closing session:", e); }
        }
        await cleanup();
        setStatus('idle');
    };
    
    const ModeButton: React.FC<{ targetMode: Mode, Icon: React.ElementType, children: React.ReactNode }> = ({ targetMode, Icon, children }) => (
        <button
            onClick={() => setMode(targetMode)}
            disabled={status !== 'idle'}
            className={`flex-1 p-3 rounded-lg flex items-center justify-center gap-2 transition-all duration-200 border-2 ${
                mode === targetMode ? 'bg-indigo-600 text-white border-transparent' : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50'
            }`}
        >
            <Icon className="w-5 h-5" />
            <span className="font-semibold">{children}</span>
        </button>
    );

    const TranscriptItem: React.FC<{ item: { speaker: 'user' | 'model', text: string, isSinging?: boolean }, index: number }> = ({ item, index }) => (
        <div className={`flex items-start gap-3 group ${item.speaker === 'user' ? 'justify-end' : ''}`}>
            {item.speaker === 'user' ? (
                <div className="bg-indigo-600 text-white p-3 rounded-lg max-w-md">
                    <p>{item.text}</p>
                </div>
            ) : (
                <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg max-w-md relative">
                    <p className={item.isSinging ? 'italic text-violet-600 dark:text-violet-400' : ''}>
                        {item.isSinging && <Music size={14} className="inline mr-1" />}
                        {item.text}
                    </p>
                    <button onClick={() => handleCopy(item.text, index)} className="absolute -top-2 -right-2 p-1.5 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-gray-300 dark:hover:bg-gray-900" title="複製文字">{copiedIndex === index ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}</button>
                </div>
            )}
        </div>
    );

    const CurrentTranscript: React.FC<{ speaker: 'user' | 'model', text: string }> = ({ speaker, text }) => {
        if (!text.trim()) return null;
        return (
            <div className={`flex items-start gap-3 opacity-60 ${speaker === 'user' ? 'justify-end' : ''}`}>
                <div className={speaker === 'user' ? 'bg-indigo-600/80 text-white p-3 rounded-lg max-w-md' : 'bg-gray-100/80 dark:bg-gray-700/80 p-3 rounded-lg max-w-md'}>
                    <p>{text}</p>
                </div>
            </div>
        );
    };

    const statusMap = {
        idle: userProfile ? "選擇模式後，點擊麥克風開始" : "請先登入才能開始對話",
        connecting: "正在連線...",
        connected: "已連線！請開始說話...",
        speaking: "AI 正在說話...",
        error: "連線錯誤。請重試。",
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="AI 即時對話">
                <div className="flex items-center gap-4">
                     <div className="flex items-center gap-2">
                        <label htmlFor="voice-select" className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">AI 語音:</label>
                        <select
                            id="voice-select"
                            value={selectedVoice}
                            onChange={(e) => setSelectedVoice(e.target.value)}
                            disabled={status !== 'idle'}
                            className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                        >
                            {VOICES.map(voice => (
                                <option key={voice.id} value={voice.id}>{voice.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="group relative flex items-center">
                        <button onClick={() => setIsSoundEffectsEnabled(!isSoundEffectsEnabled)} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" title={isSoundEffectsEnabled ? "關閉音效" : "開啟音效"}>
                            {isSoundEffectsEnabled ? <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" /> : <BellOff className="w-5 h-5 text-gray-500 dark:text-gray-400" />}
                        </button>
                        <input type="range" min="0" max="1" step="0.1" value={soundVolume} onChange={(e) => setSoundVolume(Number(e.target.value))} className="w-24 absolute right-full mr-2 opacity-0 group-hover:opacity-100 transition-opacity thumb-style" title="音量"/>
                    </div>
                </div>
            </ToolHeader>

             {status === 'idle' && (
                <div className='mb-4'>
                    <div className="flex items-center gap-2 mb-3">
                        <ModeButton targetMode='conversation' Icon={MessageSquare}>一般對話</ModeButton>
                        <ModeButton targetMode='debate' Icon={Flame}>唇槍舌戰</ModeButton>
                        <ModeButton targetMode='game' Icon={Puzzle}>益智遊戲</ModeButton>
                    </div>
                    {mode === 'debate' && (
                         <textarea
                            value={debateTopic}
                            onChange={(e) => setDebateTopic(e.target.value)}
                            placeholder="請在此輸入您的辯論主題，例如：「人工智慧對人類的威脅大於益處。」"
                            className="w-full h-20 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            disabled={status !== 'idle'}
                        />
                    )}
                </div>
            )}

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
                 {/* Left Column: Video & Controls */}
                <div className="flex flex-col items-center justify-between h-full">
                    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* User Video */}
                        <div className="w-full aspect-video bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center overflow-hidden relative">
                            {isCameraOn ? (
                                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
                            ) : (
                                <div className="text-center text-gray-500 dark:text-gray-400 p-4">
                                    <CameraOff size={32} className="mb-2 mx-auto" />
                                    <p className="font-semibold">您的攝影機</p>
                                    <p className="text-xs">開始對話以啟用</p>
                                </div>
                            )}
                            <canvas ref={visualizerCanvasRef} width="150" height="50" className="absolute bottom-2 left-2 opacity-60" />
                            <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">您</div>
                        </div>

                        {/* AI Avatar */}
                        <div className="w-full aspect-video bg-gray-900 rounded-lg flex flex-col items-center justify-center overflow-hidden relative">
                            <AIAvatar status={status} isUserSpeaking={isUserSpeaking} />
                            <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Mark AI</div>
                        </div>
                    </div>
                    
                    <div className="flex flex-col items-center gap-2 mt-4">
                        <button
                            onClick={status === 'idle' || status === 'error' ? startConversation : stopConversation}
                            disabled={status === 'connecting' || (mode === 'debate' && !debateTopic.trim() && status === 'idle') || !userProfile}
                            className={`px-8 py-4 rounded-full text-white font-bold transition-all duration-300 flex items-center gap-3 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed ${
                                (status === 'idle' || status === 'error') ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-red-600 hover:bg-red-700'
                            }`}
                        >
                            {(status === 'idle' || status === 'error') ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
                            <span>{(status === 'idle' || status === 'error') ? '開始對話' : '結束對話'}</span>
                        </button>
                         <p className="font-semibold h-6 text-sm text-gray-600 dark:text-gray-400">{statusMap[status]}</p>
                    </div>
                </div>

                {/* Right Column: Transcript */}
                <div className="flex flex-col h-full overflow-hidden">
                    <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100 flex-shrink-0">對話記錄</h3>
                    <div className="flex-1 overflow-y-auto mb-4 p-2 space-y-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border dark:border-gray-700">
                        {transcript.length === 0 && !currentUserInput && !currentModelOutput && (
                            <div className="flex flex-col justify-center items-center h-full text-gray-500 dark:text-gray-400 text-center">
                                <MessageSquare size={48} className="mb-4" />
                                <p>對話文字記錄將顯示在此處。</p>
                            </div>
                        )}
                        {transcript.map((item, index) => <TranscriptItem key={index} item={item} index={index} />)}
                        <CurrentTranscript speaker="user" text={currentUserInput} />
                        <CurrentTranscript speaker="model" text={currentModelOutput} />
                        <div ref={transcriptEndRef} />
                    </div>
                </div>
            </div>
            <canvas ref={canvasRef} className="hidden" />
        </div>
    );
};

export default LiveConversationTool;
