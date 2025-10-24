
import React from 'react';
import { ToolName, UserProfile } from '../types';
import { SIDEBAR_TOOLS, ICONS } from '../constants';
import ThemeToggleButton from './ThemeToggleButton';

interface SidebarProps {
    activeTool: ToolName;
    userProfile: UserProfile | null;
    onToolSelect: (tool: ToolName) => void;
    onLoginClick: () => void;
    onProfileClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTool, onToolSelect, userProfile, onLoginClick, onProfileClick }) => {
    return (
        <aside className="w-16 md:w-20 flex flex-col items-center space-y-4 py-4 bg-gray-100 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300">
            <div 
                className="text-gray-800 dark:text-white font-bold text-xl cursor-pointer"
                title="AI 工具箱"
                onClick={() => onToolSelect('infinite-chat')}
            >
                AI
            </div>
            <nav className="flex flex-col items-center space-y-2 flex-grow">
                {SIDEBAR_TOOLS.map((tool) => (
                    <button
                        key={tool.id}
                        onClick={() => onToolSelect(tool.id)}
                        className={`p-3 rounded-lg transition-colors duration-200 ${
                            activeTool === tool.id
                                ? 'bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-white'
                                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                        }`}
                        title={tool.title}
                    >
                        <tool.icon className="w-6 h-6" />
                    </button>
                ))}
            </nav>
            <div className="flex flex-col items-center space-y-4">
                 <ThemeToggleButton />

                {userProfile ? (
                     <button onClick={onProfileClick} title={userProfile.name} className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center overflow-hidden ring-2 ring-transparent hover:ring-indigo-500 transition-all">
                        {userProfile.avatar ? (
                            <img src={userProfile.avatar} alt="使用者頭像" className="w-full h-full object-cover" />
                        ) : (
                            <ICONS.user className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                        )}
                    </button>
                ) : (
                    <button
                        onClick={onLoginClick}
                        className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-all duration-200"
                        title="登入 / 註冊"
                    >
                        <ICONS.login className="w-6 h-6" />
                    </button>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
