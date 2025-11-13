'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Component, ComponentType } from '@/lib/types';

interface PcBuildCanvasProps {
  selectedComponents: {
    [K in ComponentType]?: Component;
  };
  fullscreen?: boolean;
}

// 组件在画布中的位置和层级配置
const COMPONENT_LAYERS = {
  case: { 
    zIndex: 1, 
    position: { x: '50%', y: '50%' }, 
    scale: 1.2,
    rotate: 0,
    translateX: '-50%',
    translateY: '-50%'
  },
  motherboard: { 
    zIndex: 2, 
    position: { x: '50%', y: '48%' }, 
    scale: 0.65,
    rotate: 0,
    translateX: '-50%',
    translateY: '-50%'
  },
  cpu: { 
    zIndex: 3, 
    position: { x: '48%', y: '42%' }, 
    scale: 0.25,
    rotate: 0,
    translateX: '-50%',
    translateY: '-50%'
  },
  cooler: { 
    zIndex: 4, 
    position: { x: '48%', y: '38%' }, 
    scale: 0.35,
    rotate: 0,
    translateX: '-50%',
    translateY: '-50%'
  },
  ram: { 
    zIndex: 3, 
    position: { x: '62%', y: '40%' }, 
    scale: 0.3,
    rotate: 0,
    translateX: '-50%',
    translateY: '-50%'
  },
  gpu: { 
    zIndex: 5, 
    position: { x: '50%', y: '58%' }, 
    scale: 0.55,
    rotate: 0,
    translateX: '-50%',
    translateY: '-50%'
  },
  storage: { 
    zIndex: 2, 
    position: { x: '40%', y: '60%' }, 
    scale: 0.25,
    rotate: -5,
    translateX: '-50%',
    translateY: '-50%'
  },
  psu: { 
    zIndex: 2, 
    position: { x: '50%', y: '68%' }, 
    scale: 0.3,
    rotate: 0,
    translateX: '-50%',
    translateY: '-50%'
  },
};

// 组件名称映射
const COMPONENT_DISPLAY_NAMES: Record<string, string> = {
  case: '机箱',
  motherboard: '主板',
  cpu: 'CPU',
  cooler: '散热器',
  ram: '内存',
  gpu: '显卡',
  storage: '存储',
  psu: '电源',
};

export default function PcBuildCanvas({ selectedComponents, fullscreen = false }: PcBuildCanvasProps) {
  const [isPoweredOn, setIsPoweredOn] = useState(false);
  const [rgbPhase, setRgbPhase] = useState(0);

  // RGB灯效动画
  useEffect(() => {
    if (!isPoweredOn) return;
    
    const interval = setInterval(() => {
      setRgbPhase(prev => (prev + 1) % 360);
    }, 50);
    
    return () => clearInterval(interval);
  }, [isPoweredOn]);

  // 检查是否装机完成
  const isComplete = !!(
    selectedComponents.case &&
    selectedComponents.motherboard &&
    selectedComponents.cpu &&
    selectedComponents.ram
  );

  // 获取RGB颜色
  const getRgbColor = (offset: number = 0) => {
    const hue = (rgbPhase + offset) % 360;
    return `hsl(${hue}, 80%, 60%)`;
  };

  // 配件插入动画配置
  const componentVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.5,
      y: -50,
      rotate: -10
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      rotate: 0,
      transition: {
        type: 'spring',
        damping: 15,
        stiffness: 200,
        duration: 0.6
      }
    },
    exit: { 
      opacity: 0, 
      scale: 0.8,
      transition: { duration: 0.3 }
    }
  };

  // 背景网格动画
  const gridVariants = {
    animate: {
      backgroundPosition: ['0px 0px', '30px 30px'],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: 'linear'
      }
    }
  };

  return (
    <div className={`relative w-full h-full min-h-[500px] ${fullscreen ? 'min-h-screen' : ''} bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-lg overflow-hidden`}>
      
      {/* 背景网格 */}
      <motion.div 
        variants={gridVariants}
        animate="animate"
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(59, 130, 246, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59, 130, 246, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '30px 30px',
        }}
      />

      {/* 装机工作台 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-full h-full max-w-5xl max-h-[800px] p-8">
          
          {/* 工作台表面 */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div 
              className="relative w-full h-full"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(71, 85, 105, 0.3) 0%, transparent 70%)',
              }}
            >
              {/* 中心光晕 */}
              {isPoweredOn && (
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(circle at center, ${getRgbColor()} 0%, transparent 50%)`,
                    mixBlendMode: 'screen',
                  }}
                />
              )}
            </div>
          </div>

          {/* 配件图层容器 */}
          <div className="relative w-full h-full">
            <AnimatePresence mode="wait">
              {Object.entries(COMPONENT_LAYERS).map(([type, config]) => {
                const component = selectedComponents[type as ComponentType];
                if (!component) return null;

                const layerConfig = config;
                
                return (
                  <motion.div
                    key={`${type}-${component.id}`}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={componentVariants}
                    className="absolute pointer-events-auto"
                    style={{
                      left: layerConfig.position.x,
                      top: layerConfig.position.y,
                      zIndex: layerConfig.zIndex,
                      transform: `translate(${layerConfig.translateX}, ${layerConfig.translateY})`,
                    }}
                  >
                    {/* 配件容器 */}
                    <div 
                      className="relative group cursor-pointer"
                      style={{
                        transform: `scale(${layerConfig.scale}) rotate(${layerConfig.rotate}deg)`,
                      }}
                    >
                      {/* 配件图片 */}
                      <motion.div
                        whileHover={{ 
                          scale: 1.05,
                          transition: { duration: 0.2 }
                        }}
                        className="relative"
                      >
                        {/* 底部阴影 */}
                        <div 
                          className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-4/5 h-8 bg-black rounded-full blur-xl opacity-40"
                          style={{
                            filter: 'blur(20px)',
                          }}
                        />
                        
                        {/* 配件图片 */}
                        <img
                          src={component.imageUrl || component.image || '/images/placeholder.png'}
                          alt={component.name}
                          className="w-48 h-48 object-contain drop-shadow-2xl"
                          onError={(e) => {
                            e.currentTarget.src = '/images/placeholder.png';
                          }}
                          draggable={false}
                        />

                        {/* RGB灯效（开机状态） */}
                        {isPoweredOn && ['ram', 'gpu', 'cooler', 'case'].includes(type) && (
                          <>
                            {/* 主光晕 */}
                            <motion.div
                              animate={{
                                opacity: [0.4, 0.8, 0.4],
                                scale: [0.95, 1.05, 0.95],
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: layerConfig.zIndex * 0.2,
                              }}
                              className="absolute inset-0 rounded-lg blur-md"
                              style={{
                                background: `radial-gradient(circle, ${getRgbColor(layerConfig.zIndex * 60)} 0%, transparent 70%)`,
                                mixBlendMode: 'screen',
                              }}
                            />
                            
                            {/* 边缘光效 */}
                            <div 
                              className="absolute inset-0 rounded-lg"
                              style={{
                                boxShadow: `0 0 30px ${getRgbColor(layerConfig.zIndex * 60)}, 0 0 60px ${getRgbColor(layerConfig.zIndex * 60 + 60)}`,
                                opacity: 0.6,
                              }}
                            />
                          </>
                        )}

                        {/* 散热器风扇旋转动画 */}
                        {isPoweredOn && type === 'cooler' && (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: 'linear'
                            }}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full opacity-30"
                          />
                        )}

                        {/* 显卡风扇旋转动画 */}
                        {isPoweredOn && type === 'gpu' && (
                          <>
                            <motion.div
                              animate={{ rotate: -360 }}
                              transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                ease: 'linear'
                              }}
                              className="absolute top-2/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-12 h-12 border-4 border-red-400 border-t-transparent rounded-full opacity-20"
                            />
                            <motion.div
                              animate={{ rotate: -360 }}
                              transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                ease: 'linear',
                                delay: 0.3
                              }}
                              className="absolute top-2/3 left-2/3 -translate-x-1/2 -translate-y-1/2 w-12 h-12 border-4 border-red-400 border-t-transparent rounded-full opacity-20"
                            />
                          </>
                        )}
                      </motion.div>

                      {/* 悬停信息卡片 */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileHover={{ opacity: 1, y: 0 }}
                        className="absolute -bottom-20 left-1/2 -translate-x-1/2 bg-gray-900 bg-opacity-95 backdrop-blur-sm text-white px-4 py-2 rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-blue-500/30"
                      >
                        <div className="text-xs text-gray-400 mb-1">{COMPONENT_DISPLAY_NAMES[type]}</div>
                        <div className="font-medium text-sm truncate max-w-xs">{component.name}</div>
                        <div className="text-xs text-blue-400 mt-1">¥{component.price.toLocaleString()}</div>
                      </motion.div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* 装机引导提示 */}
          <AnimatePresence>
            {Object.keys(selectedComponents).length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-md rounded-2xl p-12 text-center border-2 border-blue-500/30 shadow-2xl max-w-2xl">
                  <motion.div
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'easeInOut'
                    }}
                    className="text-7xl mb-6"
                  >
                    🖥️
                  </motion.div>
                  <h3 className="text-4xl font-bold text-white mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    开始装机之旅
                  </h3>
                  <p className="text-gray-300 text-lg mb-6">
                    从右侧选择配件，体验专业的2.5D装机可视化
                  </p>
                  <div className="flex items-center justify-center space-x-4 text-sm text-gray-400">
                    <span className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      <span>实时预览</span>
                    </span>
                    <span className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                      <span>动画效果</span>
                    </span>
                    <span className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
                      <span>RGB灯效</span>
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 装机完成庆祝动画 */}
          <AnimatePresence>
            {isComplete && !isPoweredOn && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute top-8 left-1/2 -translate-x-1/2 bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-4 rounded-full shadow-2xl flex items-center space-x-3 border-2 border-white/20"
              >
                <motion.span
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="text-2xl"
                >
                  ⚡
                </motion.span>
                <div>
                  <div className="font-bold text-lg">装机完成！</div>
                  <div className="text-sm text-white/80">点击右上角开机按钮启动系统</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 状态信息栏 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent backdrop-blur-sm p-4">
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${Object.keys(selectedComponents).length > 0 ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-sm font-medium">已安装 {Object.keys(selectedComponents).length}/8 个配件</span>
            </div>
            
            {isPoweredOn && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center space-x-2"
              >
                <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">系统运行中</span>
              </motion.div>
            )}
          </div>

          {isComplete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-gray-300"
            >
              {isPoweredOn ? '系统已开机 | RGB灯效已启动' : '准备就绪 | 等待开机'}
            </motion.div>
          )}
        </div>
      </div>

      {/* 控制面板 */}
      <div className="absolute top-4 right-4 flex flex-col space-y-3">
        {/* 电源按钮 */}
        {isComplete && (
          <motion.button
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(59, 130, 246, 0.5)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsPoweredOn(!isPoweredOn)}
            className={`relative px-6 py-3 rounded-xl font-bold shadow-2xl transition-all ${
              isPoweredOn
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white'
                : 'bg-gradient-to-r from-green-500 to-green-600 text-white'
            }`}
          >
            <div className="flex items-center space-x-2">
              <motion.span
                animate={isPoweredOn ? { rotate: 360 } : {}}
                transition={{ duration: 0.5 }}
                className="text-xl"
              >
                ⏻
              </motion.span>
              <span>{isPoweredOn ? '关机' : '开机'}</span>
            </div>
            
            {isPoweredOn && (
              <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-green-400 rounded-xl blur-xl"
              />
            )}
          </motion.button>
        )}

        {/* 信息提示 */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gray-900/80 backdrop-blur-sm rounded-lg p-3 text-white text-xs space-y-1.5 max-w-xs border border-blue-500/30"
        >
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            <span>悬停配件查看详情</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>完成装机后可开机</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
            <span>开机启动RGB灯效</span>
          </div>
        </motion.div>
      </div>

      {/* 开机屏幕闪烁效果 */}
      <AnimatePresence>
        {isPoweredOn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0, 0.2, 0, 0.1, 0],
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              repeatDelay: 5
            }}
            className="absolute inset-0 bg-blue-300 mix-blend-screen pointer-events-none"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
