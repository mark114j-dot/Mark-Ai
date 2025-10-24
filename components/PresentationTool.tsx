import React, { useState, useRef, useEffect } from 'react';
import { Wand2, Upload, Video, X, ArrowLeft, ArrowRight, Expand, Minimize } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { ToolComponentProps } from '../types';
import Loader from './ui/Loader';

// --- TYPE DEFINITIONS ---
type SlideType = 'TITLE' | 'LIST' | 'IMAGE_TEXT' | 'QUOTE' | 'FULL_IMAGE_TITLE' | 'FINAL' | 'VIDEO';
interface SlideData {
    type: SlideType;
    title?: string;
    content?: string;
    items?: string[];
    imageUrl?: string;
}

interface Style {
    id: string;
    name: string;
    description: string;
    bg: string;
    headingColor: string;
    textColor: string;
    accentColor: string;
    fontClass: string;
    swatches: string[];
}

// --- CONSTANTS ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const STYLES: Style[] = [
    {
        id: "tech-future",
        name: "科技未來",
        description: "使用深色背景、明亮的藍色調和無襯線字體，創造一種現代、簡潔且充滿未來感的風格。適合科技、創新或前瞻性主題。",
        bg: "bg-slate-900",
        headingColor: "text-sky-400",
        textColor: "text-slate-300",
        accentColor: "text-sky-500",
        fontClass: "font-poppins",
        swatches: ["#020617", "#38bdf8", "#f1f5f9"]
    },
    {
        id: "corporate-pro",
        name: "商務沉穩",
        description: "採用白色或淺灰色背景，搭配專業的藍色或灰色調，字體清晰易讀。適合商業報告、提案等正式場合。",
        bg: "bg-white",
        headingColor: "text-slate-800",
        textColor: "text-slate-600",
        accentColor: "text-blue-700",
        fontClass: "font-noto",
        swatches: ["#ffffff", "#1e3a8a", "#475569"]
    },
    {
        id: "minimalist-artsy",
        name: "簡約文青",
        description: "以大量的留白、優雅的字體和單一的強調色為特點，營造出一種乾淨、有質感且帶有藝術氣息的氛圍。",
        bg: "bg-zinc-100",
        headingColor: "text-zinc-900",
        textColor: "text-zinc-700",
        accentColor: "text-amber-600",
        fontClass: "font-noto",
        swatches: ["#f4f4f5", "#d97706", "#3f3f46"]
    },
    {
        id: "creative-vibrant",
        name: "活潑創意",
        description: "使用大膽的色彩組合、富有表現力的字體和動態的佈局，風格充滿活力與趣味性。適合創意發想、行銷活動等。",
        bg: "bg-violet-700",
        headingColor: "text-white",
        textColor: "text-violet-200",
        accentColor: "text-amber-400",
        fontClass: "font-poppins",
        swatches: ["#6d28d9", "#facc15", "#f5f3ff"]
    }
];

// --- SLIDE COMPONENT ---
const Slide: React.FC<{ slide: SlideData; style: Style; index: number; videoUrl?: string }> = ({ slide, style, index, videoUrl }) => {
    const baseClasses = `w-full max-w-4xl aspect-video rounded-lg shadow-lg flex flex-col p-8 md:p-12 overflow-hidden transition-colors duration-500 ${style.bg} ${style.fontClass}`;
    
    switch (slide.type) {
        case 'TITLE':
            return (
                <div className={`${baseClasses} justify-center text-center`}>
                    <h1 className={`text-4xl md:text-6xl font-black ${style.headingColor} leading-tight`}>{slide.title}</h1>
                    <p className={`mt-4 text-lg md:text-2xl ${style.textColor} opacity-80`}>{slide.content}</p>
                </div>
            );
        case 'LIST':
            return (
                <div className={`${baseClasses} justify-center`}>
                    <h2 className={`text-3xl md:text-4xl font-bold ${style.headingColor} mb-6`}>{slide.title}</h2>
                    <ul className="space-y-4 text-lg md:text-xl">
                        {slide.items?.map((item, i) => (
                             <li key={i} className="flex items-start gap-3">
                                <div className="w-6 h-6 flex-shrink-0 mt-1">
                                    <svg className={style.accentColor} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                </div>
                                <span className={style.textColor}>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            );
        case 'IMAGE_TEXT':
             const layoutClass = index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse';
             return (
                 <div className={`${baseClasses}`}>
                     <div className={`flex-1 flex flex-col ${layoutClass} gap-8 items-center h-full`}>
                         <div className="w-full md:w-1/2 h-full flex flex-col justify-center">
                             <h2 className={`text-3xl md:text-4xl font-bold ${style.headingColor}`}>{slide.title}</h2>
                             <p className={`mt-4 text-base md:text-lg ${style.textColor} opacity-90`}>{slide.content}</p>
                         </div>
                         <div className="w-full md:w-1/2 h-full">
                             <img src={slide.imageUrl} className="w-full h-full object-cover rounded-lg" alt={slide.title || "Slide Image"} />
                         </div>
                     </div>
                 </div>
             );
        case 'QUOTE':
            return (
                <div className={`${baseClasses} justify-center items-center text-center`}>
                    <p className={`text-3xl md:text-5xl font-bold ${style.headingColor} leading-snug`}>“{slide.title}”</p>
                    <span className={`mt-6 text-xl ${style.accentColor}`}>- {slide.content}</span>
                </div>
            );
        case 'FULL_IMAGE_TITLE':
            return (
                <div className={`${baseClasses} justify-center items-center text-center relative`}>
                    <div className="z-10 bg-black/50 p-6 rounded-lg">
                         <h1 className={`text-4xl md:text-6xl font-black ${style.headingColor} leading-tight drop-shadow-2xl`}>{slide.title}</h1>
                         <p className={`mt-4 text-lg md:text-2xl ${style.textColor} opacity-90 drop-shadow-2xl`}>{slide.content}</p>
                    </div>
                    <img src={slide.imageUrl || 'https://images.unsplash.com/photo-1554189097-90d3b6e41b34?q=80&w=2070&auto=format&fit=crop'} className="absolute inset-0 w-full h-full object-cover z-[-1]" alt="" />
                </div>
            );
         case 'FINAL':
            return (
                 <div className={`${baseClasses} justify-center items-center text-center`}>
                    <h1 className={`text-6xl md:text-8xl font-black ${style.headingColor} leading-tight`}>{slide.title}</h1>
                    <p className={`mt-4 text-2xl md:text-3xl ${style.textColor} opacity-80`}>{slide.content}</p>
                </div>
            );
        case 'VIDEO':
            return (
                <div className={`${baseClasses} justify-center items-center text-center flex-col`}>
                    <h2 className={`text-3xl md:text-4xl font-bold ${style.headingColor} mb-4`}>{slide.title}</h2>
                    <div className="w-full h-3/4 bg-black rounded-lg">
                        {videoUrl ? <video src={videoUrl} controls className="w-full h-full object-contain" /> : <p className={style.textColor}>影片載入中...</p>}
                    </div>
                </div>
            );
        default:
            return <div className={baseClasses}><p className={style.textColor}>未知的幻燈片類型</p></div>;
    }
};

// --- MAIN TOOL COMPONENT ---
const PresentationTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [inputText, setInputText] = useState('智慧內容解析 | 多樣風格選擇 | 一鍵生成專業設計');
    const [slides, setSlides] = useState<SlideData[]>([]);
    const [selectedStyleId, setSelectedStyleId] = useState<string>('tech-future');
    const [isLoading, setIsLoading] = useState(false);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [uploadedVideo, setUploadedVideo] = useState<{ file: File; url: string } | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    const previewContainerRef = useRef<HTMLDivElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);

    const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 100 * 1024 * 1024) { // 100MB limit
                showNotification('影片檔案大小不能超過 100MB。', 'error');
                return;
            }
            if (uploadedVideo) {
                URL.revokeObjectURL(uploadedVideo.url); // Clean up old object URL
            }
            setUploadedVideo({ file, url: URL.createObjectURL(file) });
        }
    };

    const handleGenerate = async () => {
        if (!inputText.trim()) {
            showNotification('請輸入您的簡報內容。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能使用此功能。', 'error');
            return;
        }

        setIsLoading(true);
        setSlides([]);
        setCurrentSlide(0);

        const selectedStyle = STYLES.find(s => s.id === selectedStyleId) || STYLES[0];
        const slideSchema = {
            type: Type.OBJECT,
            properties: {
                type: { type: Type.STRING, enum: ['TITLE', 'LIST', 'IMAGE_TEXT', 'QUOTE', 'FULL_IMAGE_TITLE', 'FINAL', 'VIDEO'], description: "幻燈片的類型" },
                title: { type: Type.STRING, description: "幻燈片的主標題" },
                content: { type: Type.STRING, description: "幻燈片的副標題或內文" },
                items: { type: Type.ARRAY, items: { type: Type.STRING }, description: "用於 LIST 類型的項目列表" },
                imageUrl: { type: Type.STRING, description: "用於 IMAGE_TEXT 或 FULL_IMAGE_TITLE 類型的相關圖片網址。請使用高品質、免版稅的圖片。" }
            },
            required: ['type']
        };

        const prompt = `您是一位專業的簡報設計師。請根據使用者的文字內容和選擇的「${selectedStyle.name}」風格，為其設計一份專業簡報。
        - 風格描述：「${selectedStyle.description}」。請讓您的設計（版面、圖片選擇）符合此風格。
        - 您的回應必須是一個 JSON 陣列，其中每個物件都代表一張幻燈片。
        - 根據內容的性質，智慧地選擇最合適的幻燈片類型 (type)。
        - 確保第一張是 'TITLE' 類型，最後一張是 'FINAL' 類型。
        - 為需要圖片的幻燈片 (IMAGE_TEXT, FULL_IMAGE_TITLE) 找到相關的高品質圖片網址。
        ${uploadedVideo ? `\n- 重要：使用者已上傳一段影片。請務必建立一張 'VIDEO' 類型的投影片來展示此影片，並為其加上合適的標題。` : ''}

        使用者的簡報內容如下：
        ---
        ${inputText}
        ---
        `;

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: { type: Type.ARRAY, items: slideSchema },
                }
            });
            
            const resultSlides = JSON.parse(response.text);
            setSlides(resultSlides);
        } catch (error: any) {
            console.error("簡報生成失敗:", error);
            showNotification(error.message, 'error');
            setSlides([{ type: 'TITLE', title: '生成失敗', content: error.message }]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const selectedStyle = STYLES.find(s => s.id === selectedStyleId) || STYLES[0];

    useEffect(() => {
        const handleFullscreenChange = () => {
            if (!document.fullscreenElement) {
                setIsFullscreen(false);
            }
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    const toggleFullscreen = () => {
        if (!previewContainerRef.current) return;
        if (!isFullscreen) {
            previewContainerRef.current.requestFullscreen().then(() => setIsFullscreen(true));
        } else {
            document.exitFullscreen().then(() => setIsFullscreen(false));
        }
    };
    
    return (
        <div className="flex flex-col h-full bg-slate-900 text-white p-4 md:p-6 font-noto">
            <header className="text-center mb-6">
                <h1 className="text-3xl md:text-4xl font-bold font-poppins bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-blue-500">
                    IntelliSlide 簡報設計師
                </h1>
                <p className="text-slate-400 mt-1">輸入您的核心想法，AI 為您生成專業設計</p>
            </header>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
                {/* --- Controls Panel (Left) --- */}
                <div className="bg-slate-800 p-6 rounded-2xl shadow-lg flex flex-col gap-6 overflow-y-auto">
                    {/* Step 1 */}
                    <div>
                        <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                            <span className="bg-sky-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-base">1</span>
                            輸入簡報核心內容
                        </h2>
                        <textarea value={inputText} onChange={(e) => setInputText(e.target.value)} className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-4 focus:ring-2 focus:ring-sky-500 focus:outline-none resize-none text-slate-300" placeholder="例如：我們的 Q3 營收成長了 20%..." disabled={isLoading} />
                    </div>
                    {/* Video Upload */}
                    <div>
                        <input type="file" accept="video/*" ref={videoInputRef} onChange={handleVideoUpload} className="hidden" />
                        <button onClick={() => videoInputRef.current?.click()} disabled={isLoading} className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
                            <Video className="w-5 h-5" />
                            <span>{uploadedVideo ? '更換影片' : '上傳影片 (選填)'}</span>
                        </button>
                        {uploadedVideo && (
                            <div className="mt-2 text-sm text-slate-400 flex items-center justify-between p-2 bg-slate-900 rounded">
                                <span className="truncate">{uploadedVideo.file.name}</span>
                                <button onClick={() => setUploadedVideo(null)}><X className="w-4 h-4" /></button>
                            </div>
                        )}
                    </div>
                    {/* Step 2 */}
                    <div>
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <span className="bg-sky-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-base">2</span>
                            選擇設計風格
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                           {STYLES.map(style => (
                               <button key={style.id} onClick={() => setSelectedStyleId(style.id)} disabled={isLoading} className={`p-3 rounded-lg cursor-pointer border-2 transition-all duration-300 ${style.bg} ${selectedStyleId === style.id ? 'border-sky-400 scale-105 shadow-lg' : 'border-transparent hover:border-slate-500'}`}>
                                  <div className="flex justify-center gap-2 mb-2">
                                    {style.swatches.map(color => <div key={color} className="w-5 h-5 rounded-full" style={{ backgroundColor: color }}></div>)}
                                  </div>
                                  <p className={`text-sm text-center font-bold ${style.headingColor}`}>{style.name}</p>
                               </button>
                           ))}
                        </div>
                    </div>
                    {/* Step 3 */}
                    <div>
                         <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                            <span className="bg-sky-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-base">3</span>
                            生成設計
                        </h2>
                        <button onClick={handleGenerate} disabled={isLoading || !userProfile} className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-sky-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg text-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-sky-500/50">
                            <Wand2 className="w-6 h-6" />
                            <span>{isLoading ? '設計中...' : '立即生成'}</span>
                        </button>
                    </div>
                </div>

                {/* --- Preview Panel (Right) --- */}
                <div ref={previewContainerRef} className="bg-slate-800 p-6 rounded-2xl shadow-lg flex flex-col transition-colors duration-300">
                    <div className={`flex justify-between items-center mb-4 ${isFullscreen ? 'text-white' : ''}`}>
                         <h2 className="text-xl font-bold text-center">設計預覽</h2>
                         {slides.length > 0 && (
                            <button onClick={toggleFullscreen} className="p-2 rounded-md hover:bg-slate-700" title={isFullscreen ? "結束全螢幕" : "全螢幕預覽"}>
                                {isFullscreen ? <Minimize className="w-5 h-5"/> : <Expand className="w-5 h-5" />}
                            </button>
                         )}
                    </div>
                    <div className="w-full flex-1 bg-slate-900 rounded-lg p-4 flex flex-col items-center justify-center relative">
                       {isLoading && (
                           <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
                               <Loader />
                               <p>AI 設計師正在揮灑創意...</p>
                           </div>
                       )}
                       {!isLoading && slides.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center">
                                <p className="text-lg">您的簡報將會顯示在此處</p>
                                <p className="text-sm">{userProfile ? '請在左側輸入內容並點擊生成。' : '請先登入才能開始。'}</p>
                            </div>
                       )}
                       {!isLoading && slides.length > 0 && (
                           <Slide slide={slides[currentSlide]} style={selectedStyle} index={currentSlide} videoUrl={uploadedVideo?.url} />
                       )}
                    </div>
                     {!isLoading && slides.length > 1 && (
                        <div className={`flex items-center justify-between mt-4 ${isFullscreen ? 'text-white' : ''}`}>
                             <button onClick={() => setCurrentSlide(s => Math.max(0, s - 1))} disabled={currentSlide === 0} className="p-2 rounded-md hover:bg-slate-700 disabled:opacity-50"><ArrowLeft /></button>
                             <span className="font-semibold">{currentSlide + 1} / {slides.length}</span>
                             <button onClick={() => setCurrentSlide(s => Math.min(slides.length - 1, s + 1))} disabled={currentSlide === slides.length - 1} className="p-2 rounded-md hover:bg-slate-700 disabled:opacity-50"><ArrowRight /></button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PresentationTool;