import React from 'react';
import { Zap, ShieldCheck } from 'lucide-react';
import Card from './Card';
import { UserPlan } from '../../types';

interface UpgradePromptProps {
    requiredPlan: UserPlan;
}

const UpgradePrompt: React.FC<UpgradePromptProps> = ({ requiredPlan }) => {
    return (
        <div className="flex flex-col h-full p-4 md:p-8 items-center justify-center text-center">
            <Card className="max-w-2xl w-full">
                <div className="mb-6">
                    <Zap className="w-20 h-20 mx-auto text-amber-500 dark:text-amber-400" />
                </div>
                <h1 className="text-3xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-amber-500 to-orange-500">
                    升級您的方案
                </h1>
                <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
                    此功能需要「<strong>{requiredPlan}</strong>」或更高等級的方案。
                </p>
                <p className="text-gray-500 dark:text-gray-400 mb-8">
                    升級您的帳戶以解鎖此工具以及所有進階 AI 功能，享受無限可能。
                </p>
                <button
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg flex items-center justify-center gap-2 transition-colors mx-auto"
                >
                    <ShieldCheck className="w-5 h-5" />
                    立即升級
                </button>
            </Card>
        </div>
    );
};

export default UpgradePrompt;
