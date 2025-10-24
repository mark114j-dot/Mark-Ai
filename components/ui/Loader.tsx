import React from 'react';

const Loader: React.FC = () => {
    return (
        <div
            className="w-10 h-10 border-4 border-gray-500 border-t-indigo-500 border-solid rounded-full animate-spin"
            role="status"
        >
            <span className="sr-only">載入中...</span>
        </div>
    );
};

export default Loader;