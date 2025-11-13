'use client';

import { useState } from 'react';
import { Component, PriceHistoryRange, PriceHistoryPoint } from '@/lib/types';
import ImageWithFallback from '@/components/ImageWithFallback';

interface ComponentDetailModalProps {
  component: Component;
  isOpen: boolean;
  onClose: () => void;
  onSelect?: () => void;
}

export default function ComponentDetailModal({ 
  component, 
  isOpen, 
  onClose,
  onSelect 
}: ComponentDetailModalProps) {
  const [priceRange, setPriceRange] = useState<PriceHistoryRange>('90');

  if (!isOpen) return null;

  // 模拟历史价格数据（实际应从后端获取）
  const generateMockPriceHistory = (days: number): PriceHistoryPoint[] => {
    const history: PriceHistoryPoint[] = [];
    const today = new Date();
    const basePrice = component.price;
    
    for (let i = days; i >= 0; i -= Math.floor(days / 20)) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // 生成价格波动（±20%）
      const fluctuation = (Math.random() - 0.5) * 0.4;
      const price = basePrice * (1 + fluctuation);
      
      history.push({
        date: date.toISOString().split('T')[0],
        price: Math.round(price * 100) / 100
      });
    }
    
    return history;
  };

  const priceHistory = generateMockPriceHistory(parseInt(priceRange));
  const maxPrice = Math.max(...priceHistory.map(p => p.price));
  const minPrice = Math.min(...priceHistory.map(p => p.price));

  const imageUrl = component.imageUrl || component.image || '/images/placeholder.png';
  const hasDiscount = component.originalPrice && component.originalPrice > component.price;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-900">配件详情</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 第一排：配件图片和基本信息 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 配件图片 */}
            <div className="bg-gray-50 rounded-lg p-6 flex items-center justify-center">
              <ImageWithFallback
                src={imageUrl}
                alt={component.name}
                width={300}
                height={300}
                className="w-full max-w-sm h-auto object-contain"
                fallbackType={component.type}
              />
            </div>

            {/* 基本信息 */}
            <div className="space-y-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {component.name}
                </h3>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                    {component.brand}
                  </span>
                  {component.model && (
                    <span className="text-gray-500">型号: {component.model}</span>
                  )}
                </div>
              </div>

              {/* 价格信息 */}
              <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-lg p-4 border border-red-200">
                <div className="flex items-baseline space-x-3">
                  <span className="text-3xl font-bold text-red-600">
                    ¥{component.price.toLocaleString()}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-lg text-gray-400 line-through">
                        ¥{component.originalPrice?.toLocaleString()}
                      </span>
                      <span className="bg-red-500 text-white text-sm px-2 py-1 rounded">
                        省 ¥{((component.originalPrice || 0) - component.price).toFixed(2)}
                      </span>
                    </>
                  )}
                </div>

                {/* 京东标识 */}
                {component.jdSkuId && component.purchaseUrl && (
                  <div className="mt-3 flex items-center space-x-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
                      </svg>
                      京东自营
                    </span>
                    {component.priceUpdatedAt && (
                      <span className="text-xs text-gray-500">
                        更新于: {new Date(component.priceUpdatedAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                )}

                {/* 库存状态 */}
                {component.stockQuantity !== undefined && (
                  <div className="mt-2 text-sm">
                    {component.stockQuantity > 0 ? (
                      <span className="text-green-600 font-medium">
                        ✓ 有货 ({component.stockQuantity}件)
                      </span>
                    ) : (
                      <span className="text-gray-400">暂时缺货</span>
                    )}
                  </div>
                )}
              </div>

              {/* 操作按钮 */}
              <div className="flex space-x-3">
                {onSelect && (
                  <button
                    onClick={() => {
                      onSelect();
                      onClose();
                    }}
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-md hover:shadow-lg"
                  >
                    选择此配件
                  </button>
                )}
                {component.purchaseUrl && (
                  <button
                    onClick={() => window.open(component.purchaseUrl, '_blank')}
                    className="flex-1 bg-white border-2 border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 font-medium transition-colors"
                  >
                    查看购买链接
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 第二排：历史价格走势图 */}
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">历史价格走势</h4>
              <div className="flex space-x-2">
                {(['90', '180', '365'] as PriceHistoryRange[]).map((range) => (
                  <button
                    key={range}
                    onClick={() => setPriceRange(range)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      priceRange === range
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {range === '90' ? '近90天' : range === '180' ? '近180天' : '近一年'}
                  </button>
                ))}
              </div>
            </div>

            {/* 价格统计 */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-white rounded-lg p-3 text-center">
                <div className="text-sm text-gray-600 mb-1">当前价格</div>
                <div className="text-xl font-bold text-blue-600">¥{component.price}</div>
              </div>
              <div className="bg-white rounded-lg p-3 text-center">
                <div className="text-sm text-gray-600 mb-1">最高价格</div>
                <div className="text-xl font-bold text-red-600">¥{maxPrice.toFixed(2)}</div>
              </div>
              <div className="bg-white rounded-lg p-3 text-center">
                <div className="text-sm text-gray-600 mb-1">最低价格</div>
                <div className="text-xl font-bold text-green-600">¥{minPrice.toFixed(2)}</div>
              </div>
            </div>

            {/* 简单的折线图 */}
            <div className="bg-white rounded-lg p-4 h-64 relative">
              <svg className="w-full h-full" viewBox="0 0 800 200">
                {/* 网格线 */}
                {[0, 1, 2, 3, 4].map((i) => (
                  <line
                    key={`grid-${i}`}
                    x1="0"
                    y1={i * 50}
                    x2="800"
                    y2={i * 50}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                ))}

                {/* 价格线 */}
                {priceHistory.length > 1 && (
                  <polyline
                    points={priceHistory
                      .map((point, index) => {
                        const x = (index / (priceHistory.length - 1)) * 800;
                        const y = 200 - ((point.price - minPrice) / (maxPrice - minPrice)) * 180 - 10;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* 数据点 */}
                {priceHistory.map((point, index) => {
                  const x = (index / (priceHistory.length - 1)) * 800;
                  const y = 200 - ((point.price - minPrice) / (maxPrice - minPrice)) * 180 - 10;
                  return (
                    <circle
                      key={index}
                      cx={x}
                      cy={y}
                      r="4"
                      fill="#3b82f6"
                      className="hover:r-6 cursor-pointer"
                    >
                      <title>{`${point.date}: ¥${point.price}`}</title>
                    </circle>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* 第三排：配件详细信息 */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">详细参数</h4>
            
            {component.description && (
              <div className="mb-4 p-4 bg-white rounded-lg">
                <p className="text-sm text-gray-700">{component.description}</p>
              </div>
            )}

            {component.specifications && Object.keys(component.specifications).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(component.specifications).map(([key, value]) => (
                  <div key={key} className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">{key}</div>
                    <div className="text-base font-medium text-gray-900">
                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                暂无详细参数信息
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

