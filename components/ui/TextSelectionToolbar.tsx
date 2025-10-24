import React from 'react';
import { Wand2, SpellCheck, Expand, BrainCircuit, X } from 'lucide-react';
import { WritingAssistanceAction } from '../../types';

interface TextSelectionToolbarProps {
    top: number;
    left: number;
    onAction: (action: WritingAssistanceAction) => void;
    onClose: () => void;
}

const actions = [
    { action: 'rephrase' as const, icon: Wand2, label: '改寫' },
    { action: 'fix' as const, icon: SpellCheck, label: '修正' },
    { action: 'expand' as const, icon: Expand, label: '擴寫' },
    { action: 'explain' as const, icon: BrainCircuit, label: '解釋' },
];

const TextSelectionToolbar: React.FC<TextSelectionToolbarProps> = ({ top, left, onAction, onClose }) => {
    return (
        <div
            className="absolute z-20 bg-gray-900 dark:bg-gray-950 text-white rounded-lg shadow-lg flex items-center p-1 gap-1 border border-gray-700"
            style={{ top: `${top}px`, left: `${left}px`, transform: 'translate(-50%, -120%)' }}
            onMouseDown={(e) => e.preventDefault()} // Prevent textarea from losing focus
        >
            {actions.map(({ action, icon: Icon, label }) => (
                <button
                    key={action}
                    onClick={() => onAction(action)}
                    className="p-2 rounded-md hover:bg-gray-700 transition-colors flex-shrink-0"
                    title={label}
                >
                    <Icon className="w-5 h-5" />
                </button>
            ))}
            <div className="border-l border-gray-600 h-6 mx-1"></div>
            <button
                onClick={onClose}
                className="p-2 rounded-md hover:bg-gray-700 transition-colors"
                title="關閉"
            >
                <X className="w-5 h-5" />
            </button>
        </div>
    );
};

export default TextSelectionToolbar;
