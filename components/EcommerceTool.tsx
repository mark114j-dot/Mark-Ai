
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, ShoppingCart, Star, X } from 'lucide-react';
import { ToolComponentProps, Product } from '../types';
import { searchProducts } from '../services/geminiService';
import Loader from './ui/Loader';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

const StarRating: React.FC<{ rating: string }> = ({ rating }) => {
    const numRating = parseFloat(rating.split(' ')[0]);
    if (isNaN(numRating)) {
        return <span className="text-sm text-gray-500 dark:text-gray-400">{rating}</span>;
    }
    const fullStars = Math.floor(numRating);
    const halfStar = numRating % 1 !== 0;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    return (
        <div className="flex items-center">
            {[...Array(fullStars)].map((_, i) => <Star key={`full-${i}`} className="w-4 h-4 text-amber-400 fill-current" />)}
            {halfStar && <Star key="half" className="w-4 h-4 text-amber-400" style={{ clipPath: 'polygon(0 0, 50% 0, 50% 100%, 0 100%)' }} />}
            {[...Array(emptyStars)].map((_, i) => <Star key={`empty-${i}`} className="w-4 h-4 text-gray-300 dark:text-gray-600" />)}
             <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">{rating}</span>
        </div>
    );
};


const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
    return (
        <Card className="flex flex-col h-full transition-transform transform hover:-translate-y-1">
            <img src={product.imageUrl} alt={product.productName} className="w-full h-48 object-cover rounded-t-lg mb-4" />
            <div className="flex flex-col flex-grow">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex-grow">{product.productName}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">由 {product.seller}</p>
                <div className="my-2">
                    <StarRating rating={product.rating} />
                </div>
                <p className="text-xl font-bold text-emerald-500 dark:text-emerald-400 my-2">{product.price}</p>
                 <a
                    href={product.purchaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                    立即購買
                </a>
            </div>
        </Card>
    );
};


const EcommerceTool: React.FC<ToolComponentProps> = ({ showNotification, userProfile }) => {
    const [query, setQuery] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    
    // Filter states
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [minRating, setMinRating] = useState(0);
    const [selectedSellers, setSelectedSellers] = useState<string[]>([]);
    
    // UI state
    const [isSellerDropdownOpen, setIsSellerDropdownOpen] = useState(false);
    const sellerDropdownRef = useRef<HTMLDivElement>(null);

    const uniqueSellers = useMemo(() => {
        const sellers = new Set(products.map(p => p.seller));
        return Array.from(sellers).sort();
    }, [products]);

    const filteredProducts = useMemo(() => {
        return products
            .filter(p => { // Price filter
                const price = parseFloat(p.price.replace(/[^0-9.]/g, ''));
                if (isNaN(price)) return true;
                const min = parseFloat(priceRange.min);
                const max = parseFloat(priceRange.max);
                if (!isNaN(min) && price < min) return false;
                if (!isNaN(max) && price > max) return false;
                return true;
            })
            .filter(p => { // Rating filter
                if (minRating === 0) return true;
                const rating = parseFloat(p.rating.split(' ')[0]);
                return !isNaN(rating) && rating >= minRating;
            })
            .filter(p => { // Seller filter
                if (selectedSellers.length === 0) return true;
                return selectedSellers.includes(p.seller);
            });
    }, [products, priceRange, minRating, selectedSellers]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sellerDropdownRef.current && !sellerDropdownRef.current.contains(event.target as Node)) {
                setIsSellerDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSellerChange = (seller: string) => {
        setSelectedSellers(prev => 
            prev.includes(seller) ? prev.filter(s => s !== seller) : [...prev, seller]
        );
    };

    const resetFilters = () => {
        setPriceRange({ min: '', max: '' });
        setMinRating(0);
        setSelectedSellers([]);
        setIsSellerDropdownOpen(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) {
            showNotification('請輸入要搜尋的產品。', 'error');
            return;
        }
        if (!userProfile) {
            showNotification('請先登入才能搜尋產品。', 'error');
            return;
        }
        
        setIsLoading(true);
        setProducts([]);
        resetFilters();
        try {
            const results = await searchProducts(query);
            setProducts(results);
            if (results.length === 0) {
                 showNotification('找不到符合您查詢的產品。', 'success');
            }
        } catch (error: any) {
            showNotification(error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="AI 產品搜尋器" />
            <form onSubmit={handleSubmit} className="flex items-center gap-4 mb-6">
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    type="text"
                    placeholder="例如：人體工學機械鍵盤"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !userProfile}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <Search className="w-5 h-5" />
                    <span className="hidden md:inline">{isLoading ? '搜尋中...' : '搜尋'}</span>
                </button>
            </form>
            
            {products.length > 0 && (
                <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg flex flex-col md:flex-row items-start md:items-center gap-4 flex-wrap">
                    <span className="font-semibold text-sm mr-2 whitespace-nowrap">篩選條件:</span>
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">價格:</span>
                        <input type="number" placeholder="最低" value={priceRange.min} onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))} className="w-24 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 px-2 text-sm" />
                        <span>-</span>
                        <input type="number" placeholder="最高" value={priceRange.max} onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))} className="w-24 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 px-2 text-sm" />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">評分:</span>
                        {[4, 3, 2, 1].map(r => (
                            <button key={r} onClick={() => setMinRating(minRating === r ? 0 : r)} className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 transition-colors ${minRating === r ? 'bg-amber-400 text-black' : 'bg-white dark:bg-gray-700 hover:bg-gray-200'}`}>
                                {r} <Star className="w-3 h-3 fill-current"/>+
                            </button>
                        ))}
                    </div>
                    {uniqueSellers.length > 1 && (
                        <div className="relative" ref={sellerDropdownRef}>
                            <button onClick={() => setIsSellerDropdownOpen(!isSellerDropdownOpen)} className="px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600">
                                賣家 {selectedSellers.length > 0 ? `(${selectedSellers.length})` : ''}
                            </button>
                            {isSellerDropdownOpen && (
                                <div className="absolute top-full mt-2 w-60 bg-white dark:bg-gray-800 border dark:border-gray-600 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                                    {uniqueSellers.map(seller => (
                                        <label key={seller} className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                                            <input type="checkbox" checked={selectedSellers.includes(seller)} onChange={() => handleSellerChange(seller)} className="h-4 w-4 rounded text-indigo-500 focus:ring-indigo-600 border-gray-300 dark:border-gray-500 bg-gray-100 dark:bg-gray-900" />
                                            <span className="text-sm truncate" title={seller}>{seller}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    <button onClick={resetFilters} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline ml-auto">重設篩選</button>
                </div>
            )}

            <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                {isLoading && <div className="flex justify-center items-center h-full"><Loader /></div>}
                {!isLoading && products.length === 0 && (
                     <div className="text-center text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center h-full">
                        <ShoppingCart className="w-24 h-24 mx-auto mb-4" />
                        <p className="text-lg">用 AI 找到完美的產品</p>
                        <p className="text-sm">{userProfile ? '在上方輸入描述以開始搜尋。' : '請先登入以使用產品搜尋功能。'}</p>
                    </div>
                )}
                {!isLoading && products.length > 0 && filteredProducts.length === 0 && (
                    <div className="text-center text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center h-full">
                         <X className="w-24 h-24 mx-auto mb-4" />
                         <p className="text-lg">找不到符合篩選條件的產品</p>
                         <button onClick={resetFilters} className="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline">清除所有篩選條件</button>
                    </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((p, index) => <ProductCard key={`${p.productName}-${index}`} product={p} />)}
                </div>
            </div>
        </div>
    );
};

export default EcommerceTool;
