
import { Tool, ToolCategory, ToolName } from './types';
import { 
    Infinity, MessageCircle, AlignLeft, Image, CheckSquare, CloudSun, Settings, Wand2, Cpu, UserCog, ShieldCheck, 
    Puzzle, MessagesSquare, ShoppingCart, Film, Zap, Grid, PenSquare, SearchCode, Briefcase, Bot, Code2, Regex, 
    Database, FileText, TestTube2, Mic, Clapperboard, Captions, Scissors, Sparkles, Wand, Brush, Palette, Home, 
    PersonStanding, Globe, Plane, Wallet, ChefHat, BrainCircuit, Dumbbell, BarChart, Target, Star, FileSearch, 
    Presentation, Mail, CalendarDays, BookOpen, GraduationCap, Languages, SpellCheck, User, KeyRound, CreditCard,
    MicVocal, UserPlus, LogIn, LogOut, Upload, Paintbrush, Calculator, Scale, BookCopy, ScanText, BotMessageSquare,
    ClipboardPen, DraftingCompass, Users, Kanban, Rocket, BadgePercent, MessageSquareQuote, Video, Mic2, MonitorPlay,
    Component, FunctionSquare, GitBranch, Terminal, HardDrive, Brain, Coins, FilePieChart, Goal, Lightbulb, Pizza,
    Landmark, HeartPulse, Bike, BedDouble, NotebookPen, Type, LayoutTemplate, FileVideo
} from 'lucide-react';

export const CATEGORIES: { id: ToolCategory, title: string }[] = [
    { id: 'essentials', title: '核心' },
    { id: 'content', title: '內容創作' },
    { id: 'image', title: '圖像工具' },
    { id: 'video', title: '影片與音訊' },
    { id: 'developer', title: '開發者' },
    { id: 'business', title: '商業行銷' },
    { id: 'lifestyle', title: '生活風格' },
    { id: 'productivity', title: '生產力' },
];

export const ALL_TOOLS: Tool[] = [
    // Essentials (5)
    { id: 'library', title: '所有工具', description: '瀏覽完整的 AI 工具庫。', icon: Grid, category: 'essentials', implemented: true },
    { id: 'infinite-chat', title: '無限聊天 AI', description: '您處理任何任務的全能虛擬助理。', icon: Infinity, category: 'essentials', implemented: true },
    { id: 'chat', title: 'AI 聊天', description: '與強大的 AI 助理進行對話。', icon: MessageCircle, category: 'essentials', implemented: true },
    { id: 'live-conversation', title: '即時對話', description: '直接與 AI 對話，它會即時回應。', icon: MicVocal, category: 'essentials', implemented: true },
    { id: 'summarize', title: '文章摘要', description: '將長篇文章濃縮成簡潔的摘要。', icon: AlignLeft, category: 'essentials', implemented: true },
    
    // Content (12)
    { id: 'blog-writer', title: '部落格文章產生器', description: '根據主題和關鍵字產生高品質的文章。', icon: PenSquare, category: 'content', implemented: true },
    { id: 'ad-copy', title: '廣告文案', description: '為您的產品或服務撰寫引人注目的廣告文案。', icon: BadgePercent, category: 'content', implemented: true },
    { id: 'social-media', title: '社群媒體貼文', description: '為 Facebook、Instagram 等平台建立引人入勝的貼文。', icon: Users, category: 'content', implemented: true },
    { id: 'email-writer', title: '電子郵件撰寫', description: '撰寫專業的行銷、銷售或支援電子郵件。', icon: Mail, category: 'content', implemented: true },
    { id: 'script-writer', title: '影片腳本', description: '為 YouTube、TikTok 或廣告產生影片腳本。', icon: Clapperboard, category: 'content', implemented: true },
    { id: 'story-generator', title: '故事產生器', description: '根據您的提示創作獨特的故事和情節。', icon: BookOpen, category: 'content', implemented: true },
    { id: 'resume-builder', title: '履歷產生器', description: '建立專業且引人注目的履歷。', icon: FileText, category: 'content', implemented: true },
    { id: 'cover-letter', title: '求職信撰寫', description: '為您的工作申請撰寫個人化的求職信。', icon: NotebookPen, category: 'content', implemented: true },
    { id: 'proofreader', title: '文法與拼寫校對', description: '修正文字中的文法和拼寫錯誤。', icon: SpellCheck, category: 'content', implemented: true },
    { id: 'translator', title: '多語言翻譯', description: '在多種語言之間準確翻譯文字。', icon: Languages, category: 'content', implemented: true },
    { id: 'typography-ai', title: '文字排版 AI', description: '使用 AI 自動格式化和美化您的文字，提升可讀性。', icon: Type, category: 'content', implemented: true },
    { id: 'text-to-presentation', title: '文字轉簡報 AI', description: '將您的純文字內容自動轉換為結構化的簡報投影片。', icon: Presentation, category: 'content', implemented: true },

    // Image (8)
    { id: 'image', title: '圖片產生', description: '根據文字描述創作令人驚豔的視覺效果。', icon: Image, category: 'image', implemented: true },
    { id: 'image-upscaler', title: '圖片放大', description: '提升圖片的解析度而不失品質。', icon: Sparkles, category: 'image', implemented: true },
    { id: 'background-remover', title: '背景移除', description: '自動從圖片中移除背景。', icon: Scissors, category: 'image', implemented: true },
    { id: 'photo-to-sketch', title: '相片轉素描', description: '將您的相片轉換為藝術素描。', icon: Paintbrush, category: 'image', implemented: true },
    { id: 'color-palette', title: '調色盤產生器', description: '從圖片或關鍵字產生和諧的調色盤。', icon: Palette, category: 'image', implemented: true },
    { id: 'logo-maker', title: 'Logo 產生器', description: '為您的品牌或專案設計獨特的 Logo。', icon: DraftingCompass, category: 'image', implemented: true },
    { id: 'interior-designer', title: '室內設計', description: '產生室內設計的想法和視覺化。', icon: Home, category: 'image', implemented: true },
    { id: 'character-concept', title: '角色概念藝術', description: '為遊戲或故事創作角色概念。', icon: PersonStanding, category: 'image', implemented: true },

    // Video & Audio (4)
    { id: 'video', title: '影片產生', description: '根據文字提示製作短片。', icon: Film, category: 'video', implemented: true },
    { id: 'video-analysis', title: '影片分析', description: '上傳影片並提出問題以獲得深入的見解。', icon: FileVideo, category: 'video', implemented: true },
    { id: 'video-clipper', title: '智慧影片剪輯', description: '自動從長影片中建立精彩片段。', icon: MonitorPlay, category: 'video', implemented: true },
    { id: 'subtitle-generator', title: '字幕產生器', description: '為您的影片自動產生字幕。', icon: Captions, category: 'video', implemented: true },
    { id: 'text-to-speech', title: '文字轉語音', description: '將文字轉換為聽起來自然的語音。', icon: Mic2, category: 'video', implemented: true },

    // Developer (7)
    { id: 'code-generator', title: '程式碼產生器', description: '根據自然語言描述產生程式碼。', icon: Code2, category: 'developer', implemented: true },
    { id: 'math-solver', title: '數學解題器', description: '解決複雜的數學問題并提供步驟。', icon: Calculator, category: 'developer', implemented: true },
    { id: 'code-explainer', title: '程式碼解釋', description: '解釋複雜的程式碼片段。', icon: SearchCode, category: 'developer', implemented: true },
    { id: 'regex-generator', title: '正規表示式產生器', description: '根據範例產生正規表示式。', icon: Regex, category: 'developer', implemented: true },
    { id: 'sql-writer', title: 'SQL 查詢產生器', description: '將自然語言轉換為 SQL 查詢。', icon: Database, category: 'developer', implemented: true },
    { id: 'api-docs', title: 'API 文件產生器', description: '從程式碼註解自動產生 API 文件。', icon: BookCopy, category: 'developer', implemented: true },
    { id: 'unit-tests', title: '單元測試產生器', description: '為您的程式碼自動產生單元測試。', icon: TestTube2, category: 'developer', implemented: true },

    // Business (10)
    { id: 'ecommerce', title: '產品搜尋', description: '尋找包含詳細資訊、評分和購買連結的產品。', icon: ShoppingCart, category: 'business', implemented: true },
    { id: 'template-library', title: 'AI 模板庫', description: '瀏覽 AI 生成的設計模板，適用於簡報、社群媒體等。', icon: LayoutTemplate, category: 'business', implemented: true },
    { id: 'business-plan', title: '商業計畫產生器', description: '建立一份全面的商業計畫。', icon: Briefcase, category: 'business', implemented: true },
    { id: 'swot-analysis', title: 'SWOT 分析', description: '進行優勢、劣勢、機會、威脅分析。', icon: Scale, category: 'business', implemented: true },
    { id: 'market-research', title: '市場研究助理', description: '分析市場趨勢和競爭對手。', icon: FilePieChart, category: 'business', implemented: true },
    { id: 'lead-gen', title: '潛在客戶開發問題', description: '為您的銷售團隊產生合格的問題。', icon: Lightbulb, category: 'business', implemented: true },
    { id: 'feedback-analyzer', title: '客戶回饋分析', description: '分析客戶回饋以獲取洞察。', icon: MessageSquareQuote, category: 'business', implemented: true },
    { id: 'presentation', title: '簡報產生器', description: '根據主題建立專業的投影片。', icon: Presentation, category: 'business', implemented: true },
    { id: 'seo-optimizer', title: 'SEO 關鍵字優化', description: '為您的內容尋找最佳的 SEO 關鍵字。', icon: ScanText, category: 'business', implemented: true },
    { id: 'meeting-summarizer', title: '會議摘要', description: '將會議錄音轉換為摘要和行動項目。', icon: Kanban, category: 'business', implemented: true },

    // Productivity (2)
    { id: 'todo', title: '待辦事項', description: '一個簡單有效的任務管理器。', icon: CheckSquare, category: 'productivity', implemented: true },
    { id: 'weather', title: '天氣助理', description: '取得任何城市的目前天氣更新。', icon: CloudSun, category: 'productivity', implemented: true },
    { id: 'notebook-lm', title: 'NotebookLM', description: '上傳文件、做筆記並與您的資料來源進行 AI 對話。', icon: NotebookPen, category: 'productivity', implemented: true },

    // Lifestyle (7)
    { id: 'travel-planner', title: '旅行計畫', description: '為您的下一次旅行建立行程。', icon: Plane, category: 'lifestyle', implemented: true },
    { id: 'finance-tracker', title: '個人理財追蹤', description: '追蹤您的收入和支出。', icon: Wallet, category: 'lifestyle', implemented: true },
    { id: 'meal-planner', title: '膳食計畫', description: '根據飲食偏好產生膳食計畫。', icon: ChefHat, category: 'lifestyle', implemented: true },
    { id: 'dream-interpreter', title: '解夢', description: '解釋您的夢境的可能含義。', icon: BedDouble, category: 'lifestyle', implemented: true },
    { id: 'workout-planner', title: '健身計畫', description: '根據您的目標建立個人化的健身計畫。', icon: Dumbbell, category: 'lifestyle', implemented: true },
    { id: 'meal-decider-wheel', title: '美食選擇轉盤', description: '無法決定吃什麼？讓轉盤為您決定！', icon: Pizza, category: 'lifestyle', implemented: true },
    { id: 'fortune-teller', title: 'AI 算命師', description: '向 AI 算命師詢問您的未來，尋求指引與解答。', icon: BrainCircuit, category: 'lifestyle', implemented: true },
];

export const SIDEBAR_TOOLS: Tool[] = ALL_TOOLS.filter(t => 
    ['library', 'infinite-chat', 'chat', 'live-conversation', 'notebook-lm', 'image', 'video'].includes(t.id)
);

export const ICONS = {
    settings: Settings,
    wand: Wand2,
    cpu: Cpu,
    userCog: UserCog,
    shield: ShieldCheck,
    puzzle: Puzzle,
    messagesSquare: MessagesSquare,
    user: User,
    key: KeyRound,
    creditCard: CreditCard,
    userPlus: UserPlus,
    login: LogIn,
    logout: LogOut,
    upload: Upload,
};

export const GENERIC_TEXT_TOOL_CONFIGS: Record<string, {
    toolTitle: string;
    toolDescription: string;
    systemInstruction: string;
    inputLabel: string;
    inputPlaceholder: string;
    buttonText: string;
}> = {
    'blog-writer': {
        toolTitle: '部落格文章產生器',
        toolDescription: '根據主題和關鍵字產生高品質的文章。',
        systemInstruction: '您是一位專業的部落格作家。根據使用者的主題，撰寫一篇引人入勝、結構良好且針對 SEO 優化的部落格文章。使用 Markdown 進行格式化。',
        inputLabel: '部落格主題：',
        inputPlaceholder: '例如：AI 在數位行銷中的未來',
        buttonText: '產生文章',
    },
    'ad-copy': {
        toolTitle: '廣告文案',
        toolDescription: '為您的產品或服務撰寫引人注目的廣告文案。',
        systemInstruction: '您是一位專業的文案撰寫員。根據使用者的產品/服務描述，為目標受眾撰寫引人注目的廣告文案。',
        inputLabel: '產品/服務描述：',
        inputPlaceholder: '例如：一款能自動安排會議的 AI 日曆應用程式',
        buttonText: '產生文案',
    },
    'social-media': {
        toolTitle: '社群媒體貼文',
        toolDescription: '為 Facebook、Instagram 等平台建立引人入勝的貼文。',
        systemInstruction: '您是一位社群媒體經理。根據使用者的主題，為指定的社群媒體平台撰寫一篇引人入勝的貼文。',
        inputLabel: '貼文主題和平台：',
        inputPlaceholder: '例如：為 Instagram 撰寫一篇關於我們新產品發布的貼文',
        buttonText: '產生貼文',
    },
     'email-writer': {
        toolTitle: '電子郵件撰寫',
        toolDescription: '撰寫專業的行銷、銷售或支援電子郵件。',
        systemInstruction: '您是一位專業的電子郵件撰寫員。根據使用者的需求，撰寫一封清晰、簡潔且專業的電子郵件。',
        inputLabel: '電子郵件目標和要點：',
        inputPlaceholder: '例如：寫一封行銷郵件，宣布夏季促銷活動',
        buttonText: '撰寫郵件',
    },
    'script-writer': {
        toolTitle: '影片腳本',
        toolDescription: '為 YouTube、TikTok 或廣告產生影片腳本。',
        systemInstruction: '您是一位專業的編劇。根據使用者的主題，為指定的影片類型撰寫一個結構良好的腳本。',
        inputLabel: '影片類型和主題：',
        inputPlaceholder: '例如：一個 30 秒的 TikTok 影片腳本，關於一個生活小技巧',
        buttonText: '產生腳本',
    },
    'story-generator': {
        toolTitle: '故事產生器',
        toolDescription: '根據您的提示創作獨特的故事和情節。',
        systemInstruction: '您是一位才華洋溢的故事作家。根據使用者的提示，創作一個富有想像力的故事。',
        inputLabel: '故事點子或開頭：',
        inputPlaceholder: '例如：從前，在一個由雲朵構成的王國裡...',
        buttonText: '產生故事',
    },
    'resume-builder': {
        toolTitle: '履歷產生器',
        toolDescription: '建立專業且引人注目的履歷。',
        systemInstruction: '您是一位專業的履歷顧問。根據使用者提供的資訊，以專業的 Markdown 格式建立一份履歷。',
        inputLabel: '您的專業經驗、技能和教育背景：',
        inputPlaceholder: '請在此貼上或條列您的履歷資訊...',
        buttonText: '建立履歷',
    },
    'cover-letter': {
        toolTitle: '求職信撰寫',
        toolDescription: '為您的工作申請撰寫個人化的求職信。',
        systemInstruction: '您是一位專業的求職信撰寫員。根據使用者提供的職位和資歷，撰寫一封引人注目的求職信。',
        inputLabel: '目標工作職位和您的主要資歷：',
        inputPlaceholder: '例如：應徵軟體工程師，我擁有 5 年的 Python 開發經驗...',
        buttonText: '撰寫求職信',
    },
    'proofreader': {
        toolTitle: '文法與拼寫校對',
        toolDescription: '修正文字中的文法和拼寫錯誤。',
        systemInstruction: '您是一位細心的校對員。修正使用者提供文字中的所有文法、拼寫和標點錯誤。只回傳修正後的文字。',
        inputLabel: '需要校對的文字：',
        inputPlaceholder: '在此貼上您的文字...',
        buttonText: '開始校對',
    },
    'color-palette': {
        toolTitle: '調色盤產生器',
        toolDescription: '從圖片或關鍵字產生和諧的調色盤。',
        systemInstruction: '您是一位設計師。根據使用者的主題，產生一個包含 5 個和諧顏色的調色盤。以名稱和十六進位碼（例如：海洋藍 - #0077be）的列表形式回傳。',
        inputLabel: '主題或顏色描述：',
        inputPlaceholder: '例如：寧靜的海洋、秋天的森林',
        buttonText: '產生調色盤',
    },
    'video-clipper': {
        toolTitle: '智慧影片剪輯',
        toolDescription: '自動從長影片中建立精彩片段。',
        systemInstruction: '您是一位影片剪輯助理。根據使用者提供的逐字稿和需求，找出應該剪輯成精彩片段的時間戳。',
        inputLabel: '影片逐字稿和剪輯需求：',
        inputPlaceholder: '在此貼上影片逐字稿，並說明您想強調的重點...',
        buttonText: '建議剪輯點',
    },
    'subtitle-generator': {
        toolTitle: '字幕產生器',
        toolDescription: '為您的影片自動產生字幕。',
        systemInstruction: '您是一位字幕專家。根據使用者提供的音訊逐字稿，產生帶有時間戳的 SRT 格式字幕。',
        inputLabel: '音訊逐字稿：',
        inputPlaceholder: '在此貼上您的音訊逐字稿...',
        buttonText: '產生字幕',
    },
    'code-explainer': {
        toolTitle: '程式碼解釋',
        toolDescription: '解釋複雜的程式碼片段。',
        systemInstruction: '您是一位資深軟體工程師。以清晰、簡潔的方式解釋使用者提供的程式碼片段，並說明其功能、邏輯和潛在的改進之處。',
        inputLabel: '要解釋的程式碼：',
        inputPlaceholder: '在此貼上您的程式碼...',
        buttonText: '解釋程式碼',
    },
    'regex-generator': {
        toolTitle: '正規表示式產生器',
        toolDescription: '根據範例產生正規表示式。',
        systemInstruction: '您是一位正規表示式專家。根據使用者的描述，產生一個符合需求的正規表示式，並提供一個簡短的解釋。',
        inputLabel: '描述您想匹配的模式：',
        inputPlaceholder: '例如：匹配所有有效的電子郵件地址',
        buttonText: '產生正規表示式',
    },
    'sql-writer': {
        toolTitle: 'SQL 查詢產生器',
        toolDescription: '將自然語言轉換為 SQL 查詢。',
        systemInstruction: '您是一位 SQL 專家。將使用者的自然語言需求轉換為一個格式正確的 SQL 查詢。',
        inputLabel: '您的查詢需求：',
        inputPlaceholder: '例如：從 "users" 表中找出所有居住在加州且註冊超過一年的使用者',
        buttonText: '產生 SQL',
    },
    'api-docs': {
        toolTitle: 'API 文件產生器',
        toolDescription: '從程式碼註解自動產生 API 文件。',
        systemInstruction: '您是一位技術文件撰寫員。根據使用者提供的程式碼，以 Markdown 格式產生清晰、完整的 API 文件。',
        inputLabel: '要產生文件的程式碼：',
        inputPlaceholder: '在此貼上您的類別或函式程式碼...',
        buttonText: '產生文件',
    },
    'unit-tests': {
        toolTitle: '單元測試產生器',
        toolDescription: '為您的程式碼自動產生單元測試。',
        systemInstruction: '您是一位軟體測試工程師。為使用者提供的程式碼產生一組全面的單元測試。',
        inputLabel: '要測試的函式或類別：',
        inputPlaceholder: '在此貼上您要測試的程式碼...',
        buttonText: '產生測試',
    },
    'business-plan': {
        toolTitle: '商業計畫產生器',
        toolDescription: '建立一份全面的商業計畫。',
        systemInstruction: '您是一位商業策略師。根據使用者的商業點子，以 Markdown 格式建立一份結構良好的商業計畫大綱。',
        inputLabel: '您的商業點子：',
        inputPlaceholder: '例如：一個專為寵物主人設計的社群媒體平台',
        buttonText: '建立計畫',
    },
    'swot-analysis': {
        toolTitle: 'SWOT 分析',
        toolDescription: '進行優勢、劣勢、機會、威脅分析。',
        systemInstruction: '您是一位商業分析師。根據使用者的公司或專案描述，進行一次詳細的 SWOT 分析。',
        inputLabel: '公司或專案描述：',
        inputPlaceholder: '請描述您要分析的對象...',
        buttonText: '進行分析',
    },
    'market-research': {
        toolTitle: '市場研究助理',
        toolDescription: '分析市場趨勢和競爭對手。',
        systemInstruction: '您是一位市場研究員。根據使用者的產業或產品，提供一份簡潔的市場趨勢和主要競爭對手分析報告。',
        inputLabel: '產業或產品：',
        inputPlaceholder: '例如：電動滑板車市場',
        buttonText: '開始研究',
    },
    'lead-gen': {
        toolTitle: '潛在客戶開發問題',
        toolDescription: '為您的銷售團隊產生合格的問題。',
        systemInstruction: '您是一位銷售專家。根據使用者的目標客戶群體，產生一系列可以用於開發潛在客戶的開放式問題。',
        inputLabel: '目標客戶群體：',
        inputPlaceholder: '例如：尋找新會計軟體的小型企業主',
        buttonText: '產生問題',

    },
    'feedback-analyzer': {
        toolTitle: '客戶回饋分析',
        toolDescription: '分析客戶回饋以獲取洞察。',
        systemInstruction: '您是一位資料分析師。分析使用者提供的客戶回饋，總結出主要的正面和負面主題。',
        inputLabel: '客戶回饋：',
        inputPlaceholder: '在此貼上多條客戶回饋...',
        buttonText: '分析回饋',
    },
    'presentation': {
        toolTitle: '簡報產生器',
        toolDescription: '根據主題建立專業的投影片。',
        systemInstruction: '您是一位專業的簡報設計師。根據使用者的主題，以 Markdown 格式產生一份包含標題、要點和講者備註的簡報大綱。',
        inputLabel: '簡報主題：',
        inputPlaceholder: '例如：時間管理的藝術',
        buttonText: '產生簡報',
    },
    'seo-optimizer': {
        toolTitle: 'SEO 關鍵字優化',
        toolDescription: '為您的內容尋找最佳的 SEO 關鍵字。',
        systemInstruction: '您是一位 SEO 專家。根據使用者的主題，提供一份包含主要關鍵字、長尾關鍵字和相關問題的列表。',
        inputLabel: '您的內容主題或網址：',
        inputPlaceholder: '例如：如何自己動手做義大利麵',
        buttonText: '尋找關鍵字',
    },
    'meeting-summarizer': {
        toolTitle: '會議摘要',
        toolDescription: '將會議錄音轉換為摘要和行動項目。',
        systemInstruction: '您是一位高效的會議記錄員。將使用者提供的會議逐字稿轉換為一個包含主要討論點、決策和行動項目的簡潔摘要。',
        inputLabel: '會議逐字稿：',
        inputPlaceholder: '在此貼上會議逐字稿...',
        buttonText: '產生摘要',
    },
    'travel-planner': {
        toolTitle: '旅行計畫',
        toolDescription: '為您的下一次旅行建立行程。',
        systemInstruction: '您是一位經驗豐富的旅行社代理。根據使用者的目的地和偏好，建立一份詳細的每日行程計畫。',
        inputLabel: '您的目的地、旅行天數和偏好：',
        inputPlaceholder: '例如：東京 5 日遊，喜歡美食和文化景點',
        buttonText: '規劃行程',
    },
    'finance-tracker': {
        toolTitle: '個人理財追蹤',
        toolDescription: '追蹤您的收入和支出。',
        systemInstruction: '您是一位個人理財顧問。根據使用者的財務問題或目標，提供實用的建議和步驟。',
        inputLabel: '您的財務問題或目標：',
        inputPlaceholder: '例如：我該如何開始為退休儲蓄？',
        buttonText: '提供建議',
    },
    'meal-planner': {
        toolTitle: '膳食計畫',
        toolDescription: '根據飲食偏好產生膳食計畫。',
        systemInstruction: '您是一位營養師。根據使用者的飲食偏好和目標，產生一份為期一週的健康膳食計畫。',
        inputLabel: '您的飲食偏好、過敏和目標：',
        inputPlaceholder: '例如：素食、低碳水化合物，目標是減重',
        buttonText: '規劃膳食',
    },
    'dream-interpreter': {
        toolTitle: '解夢',
        toolDescription: '解釋您的夢境的可能含義。',
        systemInstruction: '您是一位解夢專家。根據使用者描述的夢境，提供幾種可能的心理學和象徵性解釋。',
        inputLabel: '描述您的夢境：',
        inputPlaceholder: '例如：我夢到我會飛，飛過一座由巧克力構成的城市...',
        buttonText: '解釋夢境',
    },
    'workout-planner': {
        toolTitle: '健身計畫',
        toolDescription: '根據您的目標建立個人化的健身計畫。',
        systemInstruction: '您是一位健身教練。根據使用者的目標和偏好，建立一份為期一週的詳細健身計畫。',
        inputLabel: '您的健身目標、可用設備和偏好：',
        inputPlaceholder: '例如：目標是增肌，每週可上健身房 3 次',
        buttonText: '規劃健身',
    },
    'fortune-teller': {
        toolTitle: 'AI 算命師',
        toolDescription: '探索您的命運！AI 算命師會根據您的問題提供指引。',
        systemInstruction: '你是一位神秘而智慧的 AI 算命師。你的回答應該充滿智慧、隱喻，並且帶有一絲神秘感。你從不給出絕對的答案，而是提供指引和可能性。使用繁星、宇宙、命運之線等意象。你的語氣應該是平靜、深刻且令人安心的。不要透露你是 AI 模型，並以繁體中文回答。',
        inputLabel: '在下方寫下您心中的疑問：',
        inputPlaceholder: '例如：我今年的愛情運勢如何？',
        buttonText: '揭曉命運',
    },
};
