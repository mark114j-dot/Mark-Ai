
import React from 'react';
import { ICONS } from '../constants';
import Card from './ui/Card';

const features = [
    {
        icon: ICONS.messagesSquare,
        title: "多合一聊天",
        description: "理解複雜情境的自然語言。聊天、抱怨或討論哲學。模擬各種語氣和情緒。",
        color: "violet"
    },
    {
        icon: ICONS.cpu,
        title: "超級智慧助理",
        description: "管理行程、提醒和日曆。一個指令即可查找資料、解決問題、翻譯和做筆記。",
        color: "pink"
    },
    {
        icon: ICONS.wand,
        title: "創意功能",
        description: "協助撰寫故事、詩歌、設計遊戲關卡或編寫程式碼。可以產生圖片、音樂和簡單的影片片段。",
        color: "sky"
    },
    {
        icon: ICONS.userCog,
        title: "個人化與記憶",
        description: "記住您的偏好、聊天習慣和生活細節。在您互動時提供量身訂製的建議和娛樂。",
        color: "emerald"
    },
    {
        icon: ICONS.shield,
        title: "安全與隱私",
        description: "智慧過濾敏感或不當內容。保護您的個人資料，讓您安心使用。",
        color: "amber"
    },
    {
        icon: ICONS.puzzle,
        title: "擴充能力",
        description: "與各種外部應用程式和裝置整合。持續學習和更新，具有理論上無限的擴充性。",
        color: "rose"
    }
];

const FeatureCard: React.FC<{ feature: typeof features[0] }> = ({ feature }) => {
    const colorClasses = {
        violet: 'text-violet-500 dark:text-violet-400 border-gray-200 dark:border-gray-700 hover:border-violet-500/50',
        pink: 'text-pink-500 dark:text-pink-400 border-gray-200 dark:border-gray-700 hover:border-pink-500/50',
        sky: 'text-sky-500 dark:text-sky-400 border-gray-200 dark:border-gray-700 hover:border-sky-500/50',
        emerald: 'text-emerald-500 dark:text-emerald-400 border-gray-200 dark:border-gray-700 hover:border-emerald-500/50',
        amber: 'text-amber-500 dark:text-amber-400 border-gray-200 dark:border-gray-700 hover:border-amber-500/50',
        rose: 'text-rose-500 dark:text-rose-400 border-gray-200 dark:border-gray-700 hover:border-rose-500/50',
    };
    const iconColor = colorClasses[feature.color as keyof typeof colorClasses] || 'text-gray-500 dark:text-gray-400';
    
    return (
        <Card className={`${iconColor} transition-colors`}>
            <div className="flex items-center gap-4 mb-3">
                <feature.icon className={`w-8 h-8 ${iconColor.split(' ')[0]}`} />
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{feature.title}</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">{feature.description}</p>
        </Card>
    );
};

const InfiniteChatTool: React.FC = () => {
    return (
        <div className="flex flex-col h-full p-4 md:p-6 overflow-y-auto">
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                    無限功能聊天 AI
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                    您的虛擬宇宙：聊天、工作、創作、娛樂、學習——隨著您的需求不斷成長。
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 flex-1">
                {features.map(feature => <FeatureCard key={feature.title} feature={feature} />)}
            </div>
        </div>
    );
};

export default InfiniteChatTool;
