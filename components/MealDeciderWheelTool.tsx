import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Pizza, Play, Edit, Save, X } from 'lucide-react';
import { ToolComponentProps } from '../types';
import ToolHeader from './ui/ToolHeader';

const DEFAULT_OPTIONS = ["披薩", "漢堡", "壽司", "拉麵", "牛排", "義大利麵", "火鍋", "滷肉飯", "墨西哥捲餅", "韓式烤肉"];
const COLORS = ["#FFC107", "#FF5722", "#4CAF50", "#2196F3", "#9C27B0", "#E91E63", "#00BCD4", "#8BC34A", "#CDDC39", "#FF9800"];

const MealDeciderWheelTool: React.FC<ToolComponentProps> = ({ showNotification }) => {
    const [options, setOptions] = useState<string[]>(DEFAULT_OPTIONS);
    const [isSpinning, setIsSpinning] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editText, setEditText] = useState(options.join('\n'));

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const spinTimeoutRef = useRef<number | null>(null);

    const drawWheel = useCallback((rotationAngle = 0) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const numOptions = options.length;
        if (numOptions === 0) return;

        const arc = (2 * Math.PI) / numOptions;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 10;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(rotationAngle);
        ctx.translate(-centerX, -centerY);

        for (let i = 0; i < numOptions; i++) {
            const angle = i * arc;
            
            // Draw segment
            ctx.beginPath();
            ctx.fillStyle = COLORS[i % COLORS.length];
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, angle, angle + arc);
            ctx.closePath();
            ctx.fill();

            // Draw text
            ctx.save();
            ctx.fillStyle = "white";
            ctx.font = 'bold 16px Arial';
            ctx.translate(centerX, centerY);
            ctx.rotate(angle + arc / 2);
            ctx.textAlign = 'right';
            ctx.fillText(options[i], radius - 15, 10);
            ctx.restore();
        }
        ctx.restore();

    }, [options]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            const dpr = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            const ctx = canvas.getContext('2d');
            ctx?.scale(dpr, dpr);
        }
        drawWheel();
    }, [drawWheel, options]); // Add options dependency to redraw when they change

    const handleSpin = () => {
        if (isSpinning || options.length < 2) return;
        setIsSpinning(true);
        setResult(null);

        // 1. Determine the winner beforehand
        const winningIndex = Math.floor(Math.random() * options.length);
        const numOptions = options.length;
        const arc = (2 * Math.PI) / numOptions;

        // 2. Calculate the target angle to align the winner with the top pointer
        const pointerAngle = 3 * Math.PI / 2; // Pointer is at the top (270 degrees)
        const winningSegmentMiddle = winningIndex * arc + arc / 2;
        
        // The angle the wheel needs to stop at to have the winner at the top
        const targetAngle = pointerAngle - winningSegmentMiddle;

        // Add a slight random offset within the winning segment for variety
        const randomOffset = (Math.random() - 0.5) * arc * 0.8;

        // 3. Set up animation parameters with randomness
        const spinDuration = 5000 + Math.random() * 3000; // Random duration between 5s and 8s
        const totalRotations = (6 + Math.random() * 4) * 2 * Math.PI; // Random rotations between 6 and 10 full spins
        const endAngle = totalRotations + targetAngle + randomOffset;

        let start: number | null = null;

        const animate = (time: number) => {
            if (!start) start = time;
            const elapsed = time - start;
            const progress = Math.min(elapsed / spinDuration, 1);

            // 4. Use a dramatic easing function (ease-out quint)
            const easedProgress = 1 - Math.pow(1 - progress, 5);
            const currentAngle = easedProgress * endAngle;
            drawWheel(currentAngle);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Ensure final angle is precise
                drawWheel(endAngle);
                spinTimeoutRef.current = window.setTimeout(() => {
                    setResult(options[winningIndex]);
                    setIsSpinning(false);
                }, 200);
            }
        };

        requestAnimationFrame(animate);
    };


    const handleSaveOptions = () => {
        const newOptions = editText.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
        if (newOptions.length < 2) {
            showNotification('請至少提供兩個選項。', 'error');
            return;
        }
        setOptions(newOptions);
        setIsEditModalOpen(false);
    };
    
    useEffect(() => {
        return () => {
            if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
        }
    }, []);

    return (
        <div className="flex flex-col h-full p-4 md:p-6 items-center">
            <ToolHeader title="美食選擇轉盤" />
            <div className="relative w-full max-w-md aspect-square my-4">
                <canvas ref={canvasRef} className="w-full h-full"></canvas>
                <div 
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white dark:bg-gray-800 rounded-full border-4 border-gray-300 dark:border-gray-600 shadow-lg"
                    aria-hidden="true"
                />
                <div 
                    className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-16 border-t-red-500"
                    style={{ borderTopWidth: '16px' }}
                    aria-hidden="true"
                />
            </div>

            <div className="flex items-center gap-4">
                <button
                    onClick={handleSpin}
                    disabled={isSpinning || options.length < 2}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-8 rounded-lg flex items-center justify-center gap-2 transition-colors text-lg"
                >
                    <Play className="w-6 h-6" />
                    {isSpinning ? '旋轉中...' : '旋轉'}
                </button>
                <button
                    onClick={() => { setEditText(options.join('\n')); setIsEditModalOpen(true); }}
                    disabled={isSpinning}
                    className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 text-gray-800 dark:text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <Edit className="w-5 h-5" />
                    編輯選項
                </button>
            </div>

            {/* Edit Options Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-lg shadow-xl w-full max-w-md relative">
                        <h2 className="text-xl font-bold mb-4">編輯美食選項</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">請每行輸入一個選項，或用逗號分隔。</p>
                        <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full h-48 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <div className="flex justify-end gap-4 mt-4">
                            <button onClick={() => setIsEditModalOpen(false)} className="bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 font-semibold py-2 px-4 rounded-lg">取消</button>
                            <button onClick={handleSaveOptions} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg">儲存</button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Result Modal */}
            {result && !isSpinning && (
                 <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl text-center">
                        <Pizza className="w-20 h-20 mx-auto text-amber-500 mb-4" />
                        <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">決定就是...</p>
                        <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600 mb-6">{result}!</h2>
                        <button onClick={() => setResult(null)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-8 rounded-lg">太棒了！</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MealDeciderWheelTool;