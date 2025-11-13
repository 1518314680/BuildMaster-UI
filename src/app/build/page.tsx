'use client';

import { useState, useEffect } from 'react';
import PcBuildCanvas from './components/PcBuildCanvas';
import ComponentSelectModal from './components/ComponentSelectModal';
import ComponentDetailModal from './components/ComponentDetailModal';
import ConfigSummary from './components/ConfigSummary';
import AuthGuard from '@/components/AuthGuard';
import { useBuildStore } from '@/hooks/useBuildStore';
import { Component, CoreComponentType, OptionalComponentType, CONFIG_NAME_MAX_LENGTH } from '@/lib/types';
import { componentApi } from '@/lib/api';

// 核心配件装机顺序
const CORE_BUILD_ORDER: CoreComponentType[] = [
  'cpu',         // 1. CPU
  'motherboard', // 2. 主板
  'gpu',         // 3. 显卡
  'ram',         // 4. 内存
  'storage',     // 5. 硬盘
  'psu',         // 6. 电源
  'cooler',      // 7. 散热
  'case',        // 8. 机箱
];

// 可选配件类型
const OPTIONAL_TYPES: OptionalComponentType[] = [
  'monitor',     // 显示器
  'accessory',   // 配件
  'peripheral',  // 外设
];

// 组件类型的中文名称映射
const COMPONENT_TYPE_NAMES: Record<CoreComponentType | OptionalComponentType, string> = {
  cpu: 'CPU',
  motherboard: '主板',
  gpu: '显卡',
  ram: '内存',
  storage: '硬盘',
  psu: '电源',
  cooler: '散热',
  case: '机箱',
  monitor: '显示器',
  accessory: '配件',
  peripheral: '外设',
};

export default function BuildPage() {
  const {
    selectedComponents,
    selectedOptionalComponents,
    totalPrice,
    addComponent,
    removeComponent,
    addOptionalComponent,
    removeOptionalComponent,
    clearBuild,
    saveBuild,
    isLoading,
    error,
  } = useBuildStore();

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [buildName, setBuildName] = useState('');
  const [buildNameError, setBuildNameError] = useState('');
  const [components, setComponents] = useState<Component[]>([]);
  const [loadingComponents, setLoadingComponents] = useState(true);
  const [showFullscreen, setShowFullscreen] = useState(false);
  
  // 配件选择弹窗状态
  const [selectingType, setSelectingType] = useState<CoreComponentType | OptionalComponentType | null>(null);
  const [detailComponent, setDetailComponent] = useState<Component | null>(null);

  // 从数据库加载配件数据
  useEffect(() => {
    const loadComponents = async () => {
      try {
        setLoadingComponents(true);
        const response = await componentApi.getAllComponents();
        
        let rawData: any[] = [];
        if (response && Array.isArray(response)) {
          rawData = response;
        } else if (response.data && Array.isArray(response.data)) {
          rawData = response.data;
        } else {
          console.warn('[Build] API返回数据格式异常，使用空数组');
          setComponents([]);
          setLoadingComponents(false);
          return;
        }
        
        // 映射后端字段到前端类型
        const mappedComponents = rawData.map((item: any) => ({
          ...item,
          id: String(item.id),
          type: mapBackendTypeToFrontend(item.type),
          image: item.imageUrl || item.image || '/images/placeholder.png',
          specifications: parseSpecifications(item.specifications || item.specs),
          price: Number(item.price) || 0,
          originalPrice: item.originalPrice ? Number(item.originalPrice) : undefined,
          stockQuantity: item.stockQuantity ?? undefined,
        }));
        
        setComponents(mappedComponents);
        console.log('[Build] 成功加载配件:', mappedComponents.length, '个');
        
      } catch (err) {
        console.error('[Build] 加载配件失败:', err);
        console.warn('[Build] 后端API未连接，请确保后端服务已启动');
        setComponents([]);
      } finally {
        setLoadingComponents(false);
      }
    };

    loadComponents();
  }, []);
  
  // 映射后端类型枚举到前端类型
  const mapBackendTypeToFrontend = (backendType: string): CoreComponentType | OptionalComponentType => {
    const typeMap: Record<string, CoreComponentType | OptionalComponentType> = {
      'CPU': 'cpu',
      'GPU': 'gpu',
      'MOTHERBOARD': 'motherboard',
      'MEMORY': 'ram',
      'STORAGE': 'storage',
      'CASE': 'case',
      'POWER_SUPPLY': 'psu',
      'COOLER': 'cooler',
      'MONITOR': 'monitor',
      'ACCESSORY': 'accessory',
      'PERIPHERAL': 'peripheral',
    };
    return typeMap[backendType] || backendType.toLowerCase() as CoreComponentType;
  };
  
  // 解析规格参数
  const parseSpecifications = (specs: any): Record<string, any> => {
    if (!specs) return {};
    if (typeof specs === 'string') {
      try {
        return JSON.parse(specs);
      } catch {
        return { 规格: specs };
      }
    }
    return specs;
  };

  const handleSelectComponent = (component: Component, isOptional: boolean = false) => {
    if (isOptional) {
      addOptionalComponent(component);
    } else {
      addComponent(component);
    }
    setSelectingType(null);
  };

  const handleRemoveComponent = (type: CoreComponentType) => {
    if (confirm('确定要移除此配件吗？')) {
      removeComponent(type);
    }
  };

  const handleRemoveOptionalComponent = (type: OptionalComponentType, componentId: string) => {
    if (confirm('确定要移除此配件吗？')) {
      removeOptionalComponent(type, componentId);
    }
  };

  const handleSaveBuild = async () => {
    // 验证配置名称
    if (!buildName.trim()) {
      setBuildNameError('请输入配置名称');
      return;
    }
    
    if (buildName.length > CONFIG_NAME_MAX_LENGTH) {
      setBuildNameError(`配置名称不能超过${CONFIG_NAME_MAX_LENGTH}字`);
      return;
    }
    
    await saveBuild(buildName);
    setShowSaveDialog(false);
    setBuildName('');
    setBuildNameError('');
  };

  const handleClearBuild = () => {
    if (confirm('确定要清空当前配置吗？')) {
      clearBuild();
    }
  };

  const handleBuildNameChange = (value: string) => {
    setBuildName(value);
    if (value.length > CONFIG_NAME_MAX_LENGTH) {
      setBuildNameError(`配置名称不能超过${CONFIG_NAME_MAX_LENGTH}字`);
    } else {
      setBuildNameError('');
    }
  };

  // 计算已完成的核心配件数量
  const completedCoreCount = Object.keys(selectedComponents).length;

  // 获取指定类型的配件列表
  const getComponentsByType = (type: CoreComponentType | OptionalComponentType) => {
    return components.filter(comp => comp.type === type);
  };

  // 加载状态
  if (loadingComponents) {
    return (
      <AuthGuard requireAuth={true}>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">正在加载配件数据...</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard requireAuth={true}>
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              🖥️ 装机配置器
            </h1>
            <p className="text-gray-600">
              按照装机顺序，选择您的硬件配件
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* 左侧：2.5D 装机幕布 (3列) */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-md p-6 mb-8 sticky top-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">🎨 2.5D 装机幕布</h2>
                  <div className="flex items-center space-x-4">
                    <div className="text-sm text-gray-600">
                      已完成 {completedCoreCount}/{CORE_BUILD_ORDER.length}
                    </div>
                    <button
                      onClick={() => setShowFullscreen(true)}
                      className="text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      🔍 全屏查看
                    </button>
                  </div>
                </div>
                <div className="h-[600px]">
                  <PcBuildCanvas selectedComponents={selectedComponents} />
                </div>
              </div>

              {/* 可选配件区域 */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-6">🎁 可选配件（可多选）</h2>
                
                <div className="space-y-4">
                  {OPTIONAL_TYPES.map((type) => {
                    const selectedComps = selectedOptionalComponents[type] || [];
                    
                    return (
                      <div 
                        key={type} 
                        className="border border-gray-200 rounded-lg p-4 bg-white"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-lg font-medium flex items-center space-x-2">
                            <span>{COMPONENT_TYPE_NAMES[type]}</span>
                            {selectedComps.length > 0 && (
                              <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-sm">
                                已选 {selectedComps.length} 个
                              </span>
                            )}
                          </h3>
                          
                          <button
                            onClick={() => setSelectingType(type)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                          >
                            添加
                          </button>
                        </div>
                        
                        {/* 已选择的配件列表 */}
                        {selectedComps.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {selectedComps.map((comp) => (
                              <div key={comp.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200">
                                <div className="flex items-center space-x-2 flex-1 min-w-0">
                                  <img 
                                    src={comp.imageUrl || comp.image} 
                                    alt={comp.name}
                                    className="w-12 h-12 object-contain cursor-pointer hover:scale-105 transition-transform"
                                    onClick={() => setDetailComponent(comp)}
                                    onError={(e) => {
                                      e.currentTarget.src = '/images/placeholder.png';
                                    }}
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p 
                                      className="text-sm font-medium text-gray-900 cursor-pointer hover:text-blue-600 transition-colors truncate"
                                      onClick={() => setDetailComponent(comp)}
                                    >
                                      {comp.name}
                                    </p>
                                    <p className="text-sm font-bold text-red-600">
                                      ¥{comp.price.toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleRemoveOptionalComponent(type, comp.id)}
                                  className="text-red-600 hover:text-red-800 px-2 py-1 rounded hover:bg-red-50 ml-2 text-sm"
                                >
                                  移除
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 右侧：装机进度 + 核心配件 (1列) */}
            <div className="space-y-4">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                <h2 className="text-xl font-semibold mb-4">⚙️ 装机进度</h2>
                
                {/* 核心配件列表（结合进度条） */}
                <div className="space-y-3">
                  {CORE_BUILD_ORDER.map((type, index) => {
                    const selectedComponent = selectedComponents[type];
                    const isCompleted = !!selectedComponent;
                    const isLast = index === CORE_BUILD_ORDER.length - 1;
                    
                    return (
                      <div key={type} className="relative">
                        {/* 配件卡片 */}
                        <div 
                          className={`border rounded-lg p-3 transition-all ${
                            isCompleted 
                              ? 'border-green-300 bg-green-50' 
                              : 'border-gray-200 bg-white hover:border-blue-300'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            {/* 步骤序号 */}
                            <div 
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all ${
                                isCompleted 
                                  ? 'bg-green-500 text-white shadow-md' 
                                  : 'bg-gray-200 text-gray-600'
                              }`}
                            >
                              {isCompleted ? '✓' : index + 1}
                            </div>
                            
                            {/* 配件信息或选择按钮 */}
                            <div className="flex-1 min-w-0">
                              {isCompleted ? (
                                <div>
                                  <div 
                                    className="text-sm font-medium text-gray-900 truncate cursor-pointer hover:text-blue-600"
                                    onClick={() => setDetailComponent(selectedComponent)}
                                  >
                                    {selectedComponent.name}
                                  </div>
                                  <div className="flex items-center justify-between mt-1">
                                    <span className="text-xs text-gray-600">
                                      {selectedComponent.brand}
                                    </span>
                                    <span className="text-sm font-bold text-red-600">
                                      ¥{selectedComponent.price.toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-sm font-medium text-gray-700">
                                  {COMPONENT_TYPE_NAMES[type]}
                                </div>
                              )}
                            </div>
                            
                            {/* 操作按钮 */}
                            <button
                              onClick={() => isCompleted ? handleRemoveComponent(type) : setSelectingType(type)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex-shrink-0 ${
                                isCompleted
                                  ? 'bg-orange-500 text-white hover:bg-orange-600'
                                  : 'bg-blue-600 text-white hover:bg-blue-700'
                              }`}
                            >
                              {isCompleted ? '修改' : '选择'}
                            </button>
                          </div>
                        </div>
                        
                        {/* 连接线 */}
                        {!isLast && (
                          <div className={`w-0.5 h-3 ml-4 transition-all ${
                            isCompleted ? 'bg-green-500' : 'bg-gray-300'
                          }`} />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 总价和操作 */}
                <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                  {/* 总价 */}
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 border border-green-200">
                    <div className="text-sm text-gray-600 mb-1">当前总价</div>
                    <div className="text-2xl font-bold text-green-600">
                      ¥{totalPrice.toLocaleString()}
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <button
                    onClick={() => setShowSaveDialog(true)}
                    disabled={completedCoreCount === 0}
                    className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                  >
                    💾 保存配置
                  </button>
                  
                  {completedCoreCount > 0 && (
                    <button
                      onClick={handleClearBuild}
                      className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      🗑️ 清空配置
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded shadow-lg">
              {error}
            </div>
          )}

          {/* 保存对话框 */}
          {showSaveDialog && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-96">
                <h3 className="text-lg font-semibold mb-4">保存配置</h3>
                <div className="mb-4">
                  <input
                    type="text"
                    value={buildName}
                    onChange={(e) => handleBuildNameChange(e.target.value)}
                    placeholder="输入配置名称"
                    maxLength={CONFIG_NAME_MAX_LENGTH + 10}
                    className={`w-full p-3 border rounded-lg ${
                      buildNameError ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  <div className="flex items-center justify-between mt-2">
                    {buildNameError && (
                      <span className="text-sm text-red-600">{buildNameError}</span>
                    )}
                    <span className={`text-xs ml-auto ${
                      buildName.length > CONFIG_NAME_MAX_LENGTH ? 'text-red-600' : 'text-gray-500'
                    }`}>
                      {buildName.length}/{CONFIG_NAME_MAX_LENGTH}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowSaveDialog(false);
                      setBuildName('');
                      setBuildNameError('');
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveBuild}
                    disabled={!buildName.trim() || !!buildNameError}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    保存
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 全屏预览模态框 */}
          {showFullscreen && (
            <div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50">
              <div className="w-full h-full p-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-white">装机预览 - 全屏模式</h2>
                  <button
                    onClick={() => setShowFullscreen(false)}
                    className="text-white hover:text-gray-300 text-2xl px-4"
                  >
                    ✕
                  </button>
                </div>
                <div className="w-full h-[calc(100%-80px)] bg-gray-900 rounded-lg overflow-hidden">
                  <PcBuildCanvas 
                    selectedComponents={selectedComponents} 
                    fullscreen={true}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 配件选择弹窗 */}
          {selectingType && (
            OPTIONAL_TYPES.includes(selectingType as OptionalComponentType) ? (
              <ComponentSelectModal
                isOpen={true}
                componentType={selectingType as CoreComponentType}
                components={getComponentsByType(selectingType)}
                selectedComponents={selectedComponents}
                onClose={() => setSelectingType(null)}
                onSelect={(component) => handleSelectComponent(component, true)}
                onViewDetail={setDetailComponent}
              />
            ) : (
              <ComponentSelectModal
                isOpen={true}
                componentType={selectingType as CoreComponentType}
                components={getComponentsByType(selectingType)}
                selectedComponents={selectedComponents}
                onClose={() => setSelectingType(null)}
                onSelect={(component) => handleSelectComponent(component, false)}
                onViewDetail={setDetailComponent}
              />
            )
          )}

          {/* 配件详情弹窗 */}
          {detailComponent && (
            <ComponentDetailModal
              component={detailComponent}
              isOpen={!!detailComponent}
              onClose={() => setDetailComponent(null)}
              onSelect={
                OPTIONAL_TYPES.includes(detailComponent.type as OptionalComponentType)
                  ? () => handleSelectComponent(detailComponent, true)
                  : () => handleSelectComponent(detailComponent, false)
              }
            />
          )}
        </div>
      </div>
    </AuthGuard>
  );
}

