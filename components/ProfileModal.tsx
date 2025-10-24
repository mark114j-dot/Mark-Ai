import React, { useRef } from 'react';
import { X, User, Upload, LogOut } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    userProfile: UserProfile | null;
    onAvatarChange: (base64: string) => void;
    onLogout: () => void;
    showNotification: (message: string, type: 'success' | 'error') => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({
    isOpen,
    onClose,
    userProfile,
    onAvatarChange,
    onLogout,
    showNotification,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen || !userProfile) return null;

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit for avatars
                showNotification('圖片大小不能超過 2MB。', 'error');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                onAvatarChange(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-8 rounded-lg shadow-xl w-11/12 max-w-sm text-center relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                    <X className="w-6 h-6" />
                </button>

                <div className="relative w-32 h-32 mx-auto mb-4 group">
                    {userProfile.avatar ? (
                        <img src={userProfile.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                    ) : (
                        <div className="w-full h-full rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                            <User className="w-20 h-20 text-gray-400 dark:text-gray-500" />
                        </div>
                    )}
                     <div 
                        className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 flex items-center justify-center rounded-full cursor-pointer transition-all"
                        onClick={handleAvatarClick}
                    >
                        <Upload className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/png, image/jpeg"
                />

                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{userProfile.name}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{userProfile.email}</p>
                <p className="text-amber-800 dark:text-amber-400 font-semibold bg-amber-100 dark:bg-gray-700/50 rounded-full px-3 py-1 text-sm inline-block mt-2">
                    {userProfile.plan}
                </p>

                <div className="mt-8 space-y-4">
                     <button
                        onClick={onLogout}
                        className="w-full flex items-center justify-center gap-3 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>登出</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileModal;