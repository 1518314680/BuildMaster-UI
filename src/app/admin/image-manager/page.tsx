'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AuthGuard from '@/components/AuthGuard';

interface Component {
  id: string;
  name: string;
  type: string;
  brand: string;
  imageUrl?: string;
  jdSkuId?: string;
}

interface UpdateResult {
  success: boolean;
  successCount: number;
  failureCount: number;
  skipCount: number;
  message: string;
}

export default function ImageManagerPage() {
  const [components, setComponents] = useState<Component[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updateResult, setUpdateResult] = useState<UpdateResult | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null);

  useEffect(() => {
    loadComponents();
  }, []);

  const loadComponents = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8080/api/components');
      const data = await response.json();
      setComponents(data);
    } catch (error) {
      console.error('加载配件失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAllImages = async () => {
    if (!confirm('确定要批量更新所有配件的图片吗？这可能需要几分钟时间。')) {
      return;
    }

    try {
      setUpdating(true);
      setUpdateResult(null);

      const response = await fetch('http://localhost:8080/api/components/update-images', {
        method: 'POST',
      });

      const result = await response.json();
      setUpdateResult(result);

      // 刷新配件列表
      await loadComponents();

      alert(result.message);
    } catch (error) {
      console.error('批量更新失败:', error);
      alert('批量更新失败，请检查后端服务是否正常运行');
    } finally {
      setUpdating(false);
    }
  };

  const updateSingleImage = async (componentId: string) => {
    try {
      const response = await fetch(`http://localhost:8080/api/components/${componentId}/update-image`, {
        method: 'POST',
      });

      const result = await response.json();

      if (result.success) {
        alert('图片更新成功！');
        await loadComponents();
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error('更新失败:', error);
      alert('更新失败，请检查后端服务');
    }
  };

  const componentsWithoutImage = components.filter(c => !c.imageUrl || c.imageUrl.includes('placeholder'));
  const componentsWithImage = components.filter(c => c.imageUrl && !c.imageUrl.includes('placeholder'));
  const componentsWithJdSku = components.filter(c => c.jdSkuId);

  if (loading) {
    return (
      <AuthGuard requireAuth={true}>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">加载中...</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard requireAuth={true}>
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          {/* 头部 */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              🖼️ 配件图片管理
            </h1>
            <p className="text-gray-600">
              批量更新配件图片，从京东API自动获取高清商品图
            </p>
          </div>

          {/* 统计卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-3xl font-bold text-blue-600 mb-2">{components.length}</div>
              <div className="text-sm text-gray-600">总配件数</div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-3xl font-bold text-green-600 mb-2">{componentsWithImage.length}</div>
              <div className="text-sm text-gray-600">已有图片</div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-3xl font-bold text-orange-600 mb-2">{componentsWithoutImage.length}</div>
              <div className="text-sm text-gray-600">缺少图片</div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-3xl font-bold text-purple-600 mb-2">{componentsWithJdSku.length}</div>
              <div className="text-sm text-gray-600">有京东SKU</div>
            </div>
          </div>

          {/* 操作区域 */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">📥 批量操作</h2>
            
            <div className="flex items-center space-x-4 mb-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={updateAllImages}
                disabled={updating}
                className={`px-6 py-3 rounded-lg font-medium text-white transition-colors ${
                  updating
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {updating ? (
                  <span className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>更新中...</span>
                  </span>
                ) : (
                  '🚀 批量更新所有图片'
                )}
              </motion.button>

              <button
                onClick={loadComponents}
                className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                🔄 刷新列表
              </button>
            </div>

            {/* 更新结果 */}
            {updateResult && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-lg ${
                  updateResult.success ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
                }`}
              >
                <div className="font-medium text-gray-900 mb-2">{updateResult.message}</div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">成功: </span>
                    <span className="font-bold text-green-600">{updateResult.successCount}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">失败: </span>
                    <span className="font-bold text-red-600">{updateResult.failureCount}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">跳过: </span>
                    <span className="font-bold text-gray-600">{updateResult.skipCount}</span>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-sm text-blue-900">
                <strong>💡 提示：</strong>
                <ul className="mt-2 space-y-1 ml-4">
                  <li>• 批量更新只会更新<strong>缺少图片</strong>且<strong>有京东SKU ID</strong>的配件</li>
                  <li>• 已有图片的配件会被跳过，不会覆盖</li>
                  <li>• 更新过程中会自动添加延迟，避免API请求过快</li>
                  <li>• 如需重新获取图片，请先清空imageUrl字段</li>
                </ul>
              </div>
            </div>
          </div>

          {/* 缺少图片的配件列表 */}
          {componentsWithoutImage.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <span className="text-orange-600 mr-2">⚠️</span>
                缺少图片的配件 ({componentsWithoutImage.length})
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">名称</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">类型</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">品牌</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">京东SKU</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {componentsWithoutImage.map((component) => (
                      <tr key={component.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">{component.id}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{component.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{component.type}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{component.brand || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          {component.jdSkuId ? (
                            <span className="text-green-600 font-mono">{component.jdSkuId}</span>
                          ) : (
                            <span className="text-red-600">未设置</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {component.jdSkuId ? (
                            <button
                              onClick={() => updateSingleImage(component.id)}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                              更新图片
                            </button>
                          ) : (
                            <span className="text-gray-400">需要SKU</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 已有图片的配件预览 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <span className="text-green-600 mr-2">✅</span>
              已有图片的配件 ({componentsWithImage.length})
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {componentsWithImage.map((component) => (
                <motion.div
                  key={component.id}
                  whileHover={{ scale: 1.05 }}
                  className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedComponent(component)}
                >
                  <div className="aspect-square bg-gray-50 rounded-lg mb-2 overflow-hidden">
                    <img
                      src={component.imageUrl}
                      alt={component.name}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.currentTarget.src = '/images/placeholder.png';
                      }}
                    />
                  </div>
                  <div className="text-xs font-medium text-gray-900 truncate" title={component.name}>
                    {component.name}
                  </div>
                  <div className="text-xs text-gray-500">{component.type}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* 图片预览弹窗 */}
          {selectedComponent && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
              onClick={() => setSelectedComponent(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-lg p-6 max-w-2xl w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold">{selectedComponent.name}</h3>
                  <button
                    onClick={() => setSelectedComponent(null)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <img
                    src={selectedComponent.imageUrl}
                    alt={selectedComponent.name}
                    className="w-full h-auto max-h-96 object-contain mx-auto"
                    onError={(e) => {
                      e.currentTarget.src = '/images/placeholder.png';
                    }}
                  />
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">类型:</span>
                    <span className="font-medium">{selectedComponent.type}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">品牌:</span>
                    <span className="font-medium">{selectedComponent.brand || '-'}</span>
                  </div>
                  {selectedComponent.jdSkuId && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">京东SKU:</span>
                      <span className="font-mono text-xs">{selectedComponent.jdSkuId}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">图片URL:</span>
                    <a
                      href={selectedComponent.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-xs truncate max-w-xs"
                    >
                      {selectedComponent.imageUrl}
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}

