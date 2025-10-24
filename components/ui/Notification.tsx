
import React, { useEffect, useState } from 'react';

interface NotificationProps {
    message: string;
    type: 'success' | 'error';
}

const Notification: React.FC<NotificationProps> = ({ message, type }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true);
        const timer = setTimeout(() => {
            setVisible(false);
        }, 4500); // A bit shorter than the App's timeout to allow for fade-out

        return () => clearTimeout(timer);
    }, [message, type]);

    const bgColor = type === 'success' ? 'bg-green-600' : 'bg-red-600';

    return (
        <div
            className={`fixed bottom-5 right-5 text-white text-sm font-bold px-4 py-3 rounded-lg shadow-lg transition-all duration-500 ${bgColor} ${
                visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
        >
            {message}
        </div>
    );
};

export default Notification;
