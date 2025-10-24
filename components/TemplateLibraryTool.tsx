
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ToolComponentProps } from '../types';
import Loader from './ui/Loader';
import { Search } from 'lucide-react';

// --- DATA & TYPES ---
interface Template {
    id: number;
    category: string;
    type: string;
    style: string;
    keyword: string;
    title: string;
    description: string;
    colors: string[];
    fonts: { heading: string; body: string; };
    imageUrl: string;
}

const DATA = {
    categories: ['社群媒體', '商業簡報', '行銷素材', '個人用途'],
    types: {
        '社群媒體': ['Instagram 貼文', 'Facebook 封面', '限時動態'],
        '商業簡報': ['募資簡報', '年度報告', '專案提案'],
        '行銷素材': ['傳單', '海報', '優惠券'],
        '個人用途': ['履歷', '邀請卡', '感謝卡']
    },
    styles: ['現代', '極簡', '優雅', '復古', '大膽', '俏皮'],
    keywords: {
        '社群媒體': ['美食', '旅遊', '時尚', '健身', '科技', '語錄'],
        '商業簡報': ['數據', '策略', '團隊', '財務', '市場'],
        '行銷素材': ['特價', '新品', '開幕', '活動', '清倉'],
        '個人用途': ['生日', '婚禮', '派對', '畢業', '問候']
    },
    colorPalettes: [
        { name: '商務藍', colors: ['#0d1b2a', '#1b263b', '#415a77', '#778da9', '#e0e1dd']},
        { name: '活力橘', colors: ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51']},
        { name: '溫柔粉', colors: ['#fec5bb', '#fcd5ce', '#fae1dd', '#f8edeb', '#e8e8e4']},
        { name: '大地綠', colors: ['#3d405b', '#81b29a', '#f2cc8f', '#e07a5f', '#f4f1de']},
        { name: '神秘紫', colors: ['#22223b', '#4a4e69', '#9a8c98', '#c9ada7', '#f2e9e4']}
    ],
    fontPairings: [
        { heading: 'Noto Sans TC', body: 'Inter' },
        { heading: 'Montserrat', body: 'Lora' },
        { heading: 'Playfair Display', body: 'Roboto' },
        { heading: 'Oswald', body: 'Lato' }
    ]
};

const randomChoice = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

const generateTemplates = (count: number): Template[] => {
    const templates: Template[] = [];
    for (let i = 1; i <= count; i++) {
        const category = randomChoice(DATA.categories);
        const type = randomChoice(DATA.types[category as keyof typeof DATA.types]);
        const style = randomChoice(DATA.styles);
        const keyword = randomChoice(DATA.keywords[category as keyof typeof DATA.keywords]);
        const palette = randomChoice(DATA.colorPalettes);
        const fonts = randomChoice(DATA.fontPairings);
        const title = `${style}${keyword}${type}`;
        
        const imageUrl = `https://source.unsplash.com/600x400/?${encodeURIComponent(keyword)}`;
        
        templates.push({
            id: i, category, type, style, keyword, title,
            description: `這是一款${style}風格的${type}模板，專為${keyword}主題設計，採用${palette.name}配色，視覺效果強烈，能有效傳達您的訊息。`,
            colors: palette.colors,
            fonts: fonts,
            imageUrl: `${imageUrl}&sig=${i}`
        });
    }
    return templates;
};

// --- SUB-COMPONENTS ---

const FilterLink: React.FC<{
    label: string;
    filterKey: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, isActive, onClick }) => (
    <a href="#"
        onClick={(e) => { e.preventDefault(); onClick(); }}
        className={`flex items-center px-4 py-2 text-sm rounded-lg transition-colors ${
            isActive 
            ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-200 font-semibold' 
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
        }`}
    >
        {label}
    </a>
);

const TemplateCard: React.FC<{ template: Template; onClick: () => void; }> = ({ template, onClick }) => (
    <div onClick={onClick} className="template-card bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden cursor-pointer group border border-gray-200 dark:border-gray-700 hover:border-indigo-500/50">
        <div className="relative aspect-[4/3] overflow-hidden">
            <img src={template.imageUrl} alt={template.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-75 group-hover:opacity-100 transition-opacity"></div>
            <span className="absolute top-2 right-2 text-xs font-semibold bg-purple-100 text-purple-800 px-2 py-1 rounded-full">{template.style}</span>
            <h3 className="absolute bottom-2 left-3 text-white font-bold text-lg drop-shadow-md">{template.title}</h3>
        </div>
    </div>
);

const TemplateModal: React.FC<{ template: Template | null; onClose: () => void; }> = ({ template, onClose }) => {
    if (!template) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="w-2/3 bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
                    <img src={template.imageUrl.replace('600x400', '800x600')} alt="模板預覽圖" className="max-w-full max-h-full object-contain" />
                </div>
                <div className="w-1/3 p-8 flex flex-col overflow-y-auto">
                    <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{template.title}</h3>
                    <div className="flex items-center space-x-2 mb-6">
                        <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{template.category}</span>
                        <span className="text-xs font-semibold bg-purple-100 text-purple-800 px-2 py-1 rounded-full">{template.style}</span>
                    </div>
                    <div className="space-y-6">
                        <div>
                            <h4 className="font-semibold text-lg mb-2 text-gray-800 dark:text-gray-200">設計說明</h4>
                            <p className="text-gray-600 dark:text-gray-400">{template.description}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg mb-2 text-gray-800 dark:text-gray-200">建議配色</h4>
                            <div className="flex flex-wrap gap-2">
                                {template.colors.map(color => (
                                    <div key={color} className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-700 shadow-md" style={{ backgroundColor: color }} title={color}></div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg mb-2 text-gray-800 dark:text-gray-200">字體搭配</h4>
                            <p className="text-gray-600 dark:text-gray-400">標題: <span className="font-semibold">{template.fonts.heading}</span></p>
                            <p className="text-gray-600 dark:text-gray-400">內文: <span className="font-semibold">{template.fonts.body}</span></p>
                        </div>
                    </div>
                    <button onClick={onClose} className="mt-auto ml-auto bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500">關閉</button>
                </div>
            </div>
        </div>
    );
};


// --- MAIN COMPONENT ---
const TemplateLibraryTool: React.FC<ToolComponentProps> = () => {
    const [allTemplates, setAllTemplates] = useState<Template[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    const [currentCategory, setCurrentCategory] = useState('all');
    const [currentStyle, setCurrentStyle] = useState('all');
    const [currentSearch, setCurrentSearch] = useState('');
    
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

    useEffect(() => {
        setIsLoading(true);
        // Simulate loading
        setTimeout(() => {
            setAllTemplates(generateTemplates(200));
            setIsLoading(false);
        }, 800);
    }, []);

    const filteredTemplates = useMemo(() => {
        return allTemplates
            .filter(t => currentCategory === 'all' || t.category === currentCategory)
            .filter(t => currentStyle === 'all' || t.style === currentStyle)
            .filter(t => {
                if (!currentSearch) return true;
                const lowerCaseSearch = currentSearch.toLowerCase();
                return t.title.toLowerCase().includes(lowerCaseSearch) ||
                       t.keyword.toLowerCase().includes(lowerCaseSearch);
            });
    }, [allTemplates, currentCategory, currentStyle, currentSearch]);
    
    return (
        <div className="flex h-full text-gray-800 dark:text-gray-100">
            <aside className="w-72 bg-white dark:bg-gray-800 shadow-lg p-6 flex-shrink-0 overflow-y-auto">
                <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-6">AI 模板庫</h1>
                
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">分類</h2>
                <nav className="space-y-1 mb-6">
                    <FilterLink label="所有模板" filterKey="all" isActive={currentCategory === 'all'} onClick={() => setCurrentCategory('all')} />
                    {DATA.categories.map(cat => <FilterLink key={cat} label={cat} filterKey={cat} isActive={currentCategory === cat} onClick={() => setCurrentCategory(cat)} />)}
                </nav>
                
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">設計風格</h2>
                <nav className="space-y-1">
                    <FilterLink label="所有風格" filterKey="all" isActive={currentStyle === 'all'} onClick={() => setCurrentStyle('all')} />
                    {DATA.styles.map(style => <FilterLink key={style} label={style} filterKey={style} isActive={currentStyle === style} onClick={() => setCurrentStyle(style)} />)}
                </nav>
            </aside>

            <main className="flex-1 p-8 overflow-y-auto">
                <header className="mb-6 flex justify-between items-center">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">找到 {isLoading ? '...' : filteredTemplates.length} 個模板</h2>
                    <div className="w-1/3 relative">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={currentSearch}
                            onChange={(e) => setCurrentSearch(e.target.value)}
                            placeholder="依關鍵字搜尋模板..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </header>
                
                {isLoading && <div className="flex justify-center items-center h-full"><Loader /></div>}
                {!isLoading && filteredTemplates.length === 0 && (
                    <div className="text-center py-20">
                         <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">找不到符合的模板</h3>
                         <p className="mt-1 text-gray-500 dark:text-gray-400">請嘗試更換篩選條件或關鍵字。</p>
                    </div>
                )}
                {!isLoading && filteredTemplates.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredTemplates.map(template => (
                            <TemplateCard key={template.id} template={template} onClick={() => setSelectedTemplate(template)} />
                        ))}
                    </div>
                )}
            </main>

            <TemplateModal template={selectedTemplate} onClose={() => setSelectedTemplate(null)} />
        </div>
    );
};

export default TemplateLibraryTool;
