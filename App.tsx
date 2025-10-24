
import React, { useState, useEffect, useCallback } from 'react';
import { ToolName, UserProfile } from './types';
import { ALL_TOOLS, GENERIC_TEXT_TOOL_CONFIGS } from './constants';
import Sidebar from './components/Sidebar';
import InfiniteChatTool from './components/InfiniteChatTool';
import ChatTool from './components/ChatTool';
import SummarizeTool from './components/SummarizeTool';
import ImageTool from './components/ImageTool';
import TodoTool from './components/TodoTool';
import WeatherTool from './components/WeatherTool';
import EcommerceTool from './components/EcommerceTool';
import VideoTool from './components/VideoTool';
import ToolLibrary from './components/ToolLibrary';
import Notification from './components/ui/Notification';
import LiveConversationTool from './components/LiveConversationTool';
import LoginModal from './components/LoginModal';
import ProfileModal from './components/ProfileModal';
import MathSolverTool from './components/MathSolverTool';
import CodeGeneratorTool from './components/CodeGeneratorTool';
import GenericTextTool from './components/BlogWriterTool';
import TranslatorTool from './components/TranslatorTool';
import TypographyTool from './components/TypographyTool';
import GenericImageEditTool from './components/ImageUpscalerTool';
import SpecializedImageTool from './components/LogoMakerTool';
import TextToSpeechTool from './components/TextToSpeechTool';
import MealDeciderWheelTool from './components/MealDeciderWheelTool';
import PresentationTool from './components/PresentationTool';
import TemplateLibraryTool from './components/TemplateLibraryTool';
import VideoAnalysisTool from './components/VideoAnalysisTool';
import NotebookLMTool from './components/NotebookLMTool';

const App: React.FC = () => {
    const [activeTool, setActiveTool] = useState<ToolName>('infinite-chat');
    const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    useEffect(() => {
        const storedProfile = localStorage.getItem('user_profile');
        if (storedProfile) {
            try {
                setUserProfile(JSON.parse(storedProfile));
            } catch (e) {
                console.error("Failed to parse user profile:", e);
                localStorage.removeItem('user_profile');
            }
        }
    }, []);

    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 5000);
    };

    const handleLogin = (email: string, password?: string) => {
        const newUser: UserProfile = {
            name: email.split('@')[0],
            email: email,
            avatar: null,
            plan: 'Pro', // Grant Pro plan to all users
        };
        setUserProfile(newUser);
        localStorage.setItem('user_profile', JSON.stringify(newUser));
        showNotification(`歡迎回來， ${newUser.name}！`, 'success');
        setIsLoginModalOpen(false);
    };

    const handleRegister = (name: string, email: string) => {
        const newUser: UserProfile = { name, email, avatar: null, plan: 'Pro' }; // Grant Pro plan to new users
        setUserProfile(newUser);
        localStorage.setItem('user_profile', JSON.stringify(newUser));
        setIsLoginModalOpen(false);
        showNotification('註冊成功！歡迎！', 'success');
    };

    const handleLogout = () => {
        setUserProfile(null);
        localStorage.removeItem('user_profile');
        setIsProfileModalOpen(false);
        showNotification('您已成功登出。', 'success');
    };

    const handleAvatarChange = (avatar: string) => {
        if (userProfile) {
            const updatedProfile = { ...userProfile, avatar };
            setUserProfile(updatedProfile);
            localStorage.setItem('user_profile', JSON.stringify(updatedProfile));
            showNotification('頭像已更新！', 'success');
        }
    };
    
    const renderTool = useCallback(() => {
        const props = { showNotification, userProfile };
        const tool = ALL_TOOLS.find(t => t.id === activeTool);

        if (!tool) {
            return <div className="p-8 text-center">找不到工具。請從側邊欄選擇一個工具。</div>;
        }
        
        const genericTextToolConfig = GENERIC_TEXT_TOOL_CONFIGS[activeTool];
        if (genericTextToolConfig) {
            return <GenericTextTool {...props} {...genericTextToolConfig} />;
        }

        switch (activeTool) {
            // Essentials
            case 'infinite-chat': return <InfiniteChatTool />;
            case 'chat': return <ChatTool {...props} />;
            case 'summarize': return <SummarizeTool {...props} />;
            case 'library': return <ToolLibrary setActiveTool={setActiveTool} />;
            case 'live-conversation': return <LiveConversationTool {...props} />;
            
            // Content
            case 'translator': return <TranslatorTool {...props} />;
            case 'typography-ai': return <TypographyTool {...props} />;
            case 'text-to-presentation': return <PresentationTool {...props} />;
            
            // Image
            case 'image': return <ImageTool {...props} />;
            case 'image-upscaler':
            case 'background-remover':
            case 'photo-to-sketch':
                return <GenericImageEditTool {...props} tool={tool} />;
            case 'logo-maker':
            case 'interior-designer':
            case 'character-concept':
                 return <SpecializedImageTool {...props} tool={tool} />;
            
            // Video & Audio
            case 'video': return <VideoTool {...props} />;
            case 'video-analysis': return <VideoAnalysisTool {...props} />;
            case 'text-to-speech': return <TextToSpeechTool {...props} />;

            // Developer
            case 'math-solver': return <MathSolverTool {...props} />;
            case 'code-generator': return <CodeGeneratorTool {...props} />;

            // Business
            case 'ecommerce': return <EcommerceTool {...props} />;
            case 'template-library': return <TemplateLibraryTool {...props} />;
            
            // Productivity
            case 'todo': return <TodoTool />;
            case 'weather': return <WeatherTool {...props} />;
            case 'notebook-lm': return <NotebookLMTool {...props} />;

            // Lifestyle
            case 'meal-decider-wheel': return <MealDeciderWheelTool {...props} />;

            default:
                // Fallback for any tool that might be missed in the switch statement
                return <div className="p-8 text-center">工具「{tool.title}」正在開發中。</div>;
        }
    }, [activeTool, userProfile]);

    return (
        <div className="flex h-screen w-screen text-gray-800 dark:text-gray-100">
            <Sidebar
                activeTool={activeTool}
                onToolSelect={setActiveTool}
                userProfile={userProfile}
                onLoginClick={() => setIsLoginModalOpen(true)}
                onProfileClick={() => setIsProfileModalOpen(true)}
            />
            <main className="flex-1 bg-gray-50 dark:bg-gray-900 overflow-hidden">
                <div key={activeTool} className="h-full animate-fade-in">
                    {renderTool()}
                </div>
            </main>
            {notification && <Notification message={notification.message} type={notification.type} />}
            <LoginModal 
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                onLogin={handleLogin}
                onRegister={handleRegister}
            />
            <ProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
                userProfile={userProfile}
                onAvatarChange={handleAvatarChange}
                onLogout={handleLogout}
                showNotification={showNotification}
            />
        </div>
    );
};

export default App;
