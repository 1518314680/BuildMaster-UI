'use client';

import { useState, useMemo } from 'react';
import { 
  Component, 
  CoreComponentType, 
  ComponentFilter,
  AccessorySubType,
  PeripheralSubType,
  MonitorResolution,
  MonitorSize,
} from '@/lib/types';
import { filterCompatibleComponents, getCompatibilityBadge } from '@/lib/compatibility';
import ImageWithFallback from '@/components/ImageWithFallback';

interface ComponentSelectModalProps {
  isOpen: boolean;
  componentType: CoreComponentType;
  components: Component[];
  selectedComponents: { [K in CoreComponentType]?: Component };
  onClose: () => void;
  onSelect: (component: Component) => void;
  onViewDetail: (component: Component) => void;
}

// 中文名称映射
const TYPE_NAMES: Record<CoreComponentType, string> = {
  cpu: 'CPU',
  motherboard: '主板',
  gpu: '显卡',
  ram: '内存',
  storage: '硬盘',
  psu: '电源',
  cooler: '散热',
  case: '机箱',
};

// 配件子分类中文名称
const ACCESSORY_SUB_TYPES: Record<AccessorySubType, string> = {
  case_fan: '机箱风扇',
  rgb_strip: '机箱灯条',
  gpu_bracket: '显卡支架',
  gpu_riser: '显卡延长线',
  rgb_hub: 'ARGB集线器',
  network_card: '网卡',
  thermal_paste: '硅脂',
  cpu_bracket: 'CPU扣具',
  cable_mod: '定制线材',
  fan_controller: '风扇控制器',
};

const PERIPHERAL_SUB_TYPES: Record<PeripheralSubType, string> = {
  mouse: '鼠标',
  keyboard: '键盘',
  headset: '耳机',
  mousepad: '鼠标垫',
  gamepad: '手柄',
  steering_wheel: '方向盘',
  webcam: '摄像头',
  microphone: '麦克风',
  speaker: '音箱',
};

export default function ComponentSelectModal({
  isOpen,
  componentType,
  components,
  selectedComponents,
  onClose,
  onSelect,
  onViewDetail,
}: ComponentSelectModalProps) {
  const [filter, setFilter] = useState<ComponentFilter>({
    keyword: '',
    minPrice: undefined,
    maxPrice: undefined,
    brand: undefined,
    hideIncompatible: false,
  });

  if (!isOpen) return null;

  // 获取所有品牌
  const allBrands = useMemo(() => {
    const brands = new Set<string>();
    components.forEach(comp => {
      if (comp.brand) brands.add(comp.brand);
    });
    return ['全部', ...Array.from(brands).sort()];
  }, [components]);

  // 筛选和搜索
  const filteredComponents = useMemo(() => {
    let filtered = [...components];

    // 关键词搜索
    if (filter.keyword) {
      const keyword = filter.keyword.toLowerCase();
      filtered = filtered.filter(comp => 
        comp.name.toLowerCase().includes(keyword) ||
        comp.brand.toLowerCase().includes(keyword) ||
        comp.model?.toLowerCase().includes(keyword)
      );
    }

    // 价格区间
    if (filter.minPrice !== undefined) {
      filtered = filtered.filter(comp => comp.price >= filter.minPrice!);
    }
    if (filter.maxPrice !== undefined) {
      filtered = filtered.filter(comp => comp.price <= filter.maxPrice!);
    }

    // 品牌筛选
    if (filter.brand && filter.brand !== '全部') {
      filtered = filtered.filter(comp => comp.brand === filter.brand);
    }

    // 兼容性筛选
    if (filter.hideIncompatible) {
      filtered = filterCompatibleComponents(filtered, selectedComponents, true);
    }

    return filtered;
  }, [components, filter, selectedComponents]);

  const handleSearch = () => {
    // 搜索已在useMemo中实时处理
  };

  const handleSelectBrand = (brand: string) => {
    setFilter(prev => ({ ...prev, brand }));
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">选择{TYPE_NAMES[componentType]}</h2>
            <p className="text-sm text-blue-100 mt-1">
              共 {filteredComponents.length} 个配件
              {filter.hideIncompatible && ` (已隐藏不兼容配件)`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-3xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
          >
            ×
          </button>
        </div>

        {/* 搜索和筛选区域 */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div className="space-y-3">
            {/* 第一行：搜索框和价格区间 */}
            <div className="flex gap-3">
              {/* 关键词搜索 */}
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="搜索配件名称、品牌或型号..."
                  value={filter.keyword}
                  onChange={(e) => setFilter(prev => ({ ...prev, keyword: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* 价格区间 */}
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="最低价"
                  value={filter.minPrice || ''}
                  onChange={(e) => setFilter(prev => ({ 
                    ...prev, 
                    minPrice: e.target.value ? Number(e.target.value) : undefined 
                  }))}
                  className="w-28 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="number"
                  placeholder="最高价"
                  value={filter.maxPrice || ''}
                  onChange={(e) => setFilter(prev => ({ 
                    ...prev, 
                    maxPrice: e.target.value ? Number(e.target.value) : undefined 
                  }))}
                  className="w-28 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* 搜索按钮 */}
              <button
                onClick={handleSearch}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                🔍 搜索
              </button>
            </div>

            {/* 第二行：品牌筛选 */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700 whitespace-nowrap">品牌：</span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {allBrands.map(brand => (
                  <button
                    key={brand}
                    onClick={() => handleSelectBrand(brand)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      (filter.brand || '全部') === brand
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            {/* 第三行：兼容性开关 */}
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filter.hideIncompatible}
                  onChange={(e) => setFilter(prev => ({ ...prev, hideIncompatible: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 font-medium">
                  仅显示兼容配件
                </span>
              </label>

              {/* 清空筛选 */}
              <button
                onClick={() => setFilter({
                  keyword: '',
                  minPrice: undefined,
                  maxPrice: undefined,
                  brand: undefined,
                  hideIncompatible: false,
                })}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                清空筛选
              </button>
            </div>
          </div>
        </div>

        {/* 配件列表 */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredComponents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredComponents.map(component => {
                const compatibilityBadge = getCompatibilityBadge(component, selectedComponents);
                const hasDiscount = component.originalPrice && component.originalPrice > component.price;

                return (
                  <div
                    key={component.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-lg transition-all bg-white cursor-pointer relative"
                    onClick={() => onViewDetail(component)}
                  >
                    {/* 兼容性标识 */}
                    {compatibilityBadge && (
                      <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${
                        compatibilityBadge.type === 'compatible' 
                          ? 'bg-green-100 text-green-800'
                          : compatibilityBadge.type === 'warning'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {compatibilityBadge.type === 'compatible' && '✓ '}
                        {compatibilityBadge.type === 'warning' && '⚠ '}
                        {compatibilityBadge.type === 'incompatible' && '✗ '}
                        {compatibilityBadge.message}
                      </div>
                    )}

                    <div className="flex items-start space-x-3">
                      <ImageWithFallback
                        src={component.imageUrl || component.image}
                        alt={component.name}
                        width={80}
                        height={80}
                        className="w-20 h-20 object-contain flex-shrink-0"
                        fallbackType={component.type}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 text-sm line-clamp-2 mb-1">
                          {component.name}
                        </h4>
                        <p className="text-xs text-gray-500 mb-2">
                          {component.brand} {component.model && `· ${component.model}`}
                        </p>
                        
                        {/* 价格信息 */}
                        <div className="mb-2">
                          <div className="flex items-baseline space-x-2">
                            <span className="text-lg font-bold text-red-600">
                              ¥{component.price.toLocaleString()}
                            </span>
                            {hasDiscount && (
                              <span className="text-xs text-gray-400 line-through">
                                ¥{component.originalPrice?.toLocaleString()}
                              </span>
                            )}
                          </div>
                          
                          {/* 京东标识 */}
                          {component.jdSkuId && component.purchaseUrl && (
                            <span className="inline-block mt-1 text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">
                              京东自营
                            </span>
                          )}
                        </div>

                        {/* 选择按钮 */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelect(component);
                          }}
                          disabled={compatibilityBadge?.type === 'incompatible'}
                          className={`w-full text-center text-sm font-medium py-2 rounded transition-colors ${
                            compatibilityBadge?.type === 'incompatible'
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          {compatibilityBadge?.type === 'incompatible' ? '不兼容' : '选择此配件'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-lg font-medium mb-2">未找到符合条件的配件</p>
              <p className="text-sm">请尝试调整搜索条件或筛选选项</p>
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            提示：点击配件卡片可查看详情，点击"选择此配件"按钮直接选择
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

