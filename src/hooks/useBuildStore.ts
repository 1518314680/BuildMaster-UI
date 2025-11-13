// Zustand 状态管理

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Component, BuildConfiguration, CoreComponentType, OptionalComponentType } from '@/lib/types';

interface BuildState {
  // 当前构建配置
  currentBuild: Partial<BuildConfiguration>;
  
  // 已选择的核心组件
  selectedComponents: {
    [K in CoreComponentType]?: Component;
  };
  
  // 已选择的可选组件（可多选）
  selectedOptionalComponents: {
    [K in OptionalComponentType]?: Component[];
  };
  
  // 总价格
  totalPrice: number;
  
  // 加载状态
  isLoading: boolean;
  
  // 错误信息
  error: string | null;
  
  // Actions - 核心组件
  addComponent: (component: Component) => void;
  removeComponent: (type: CoreComponentType) => void;
  updateComponent: (type: CoreComponentType, component: Component) => void;
  
  // Actions - 可选组件
  addOptionalComponent: (component: Component) => void;
  removeOptionalComponent: (type: OptionalComponentType, componentId: string) => void;
  
  // 通用 Actions
  clearBuild: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  calculateTotalPrice: () => void;
  saveBuild: (name: string) => Promise<void>;
  loadBuild: (build: BuildConfiguration) => void;
}

export const useBuildStore = create<BuildState>()(
  persist(
    (set, get) => ({
      // 初始状态
      currentBuild: {},
      selectedComponents: {},
      selectedOptionalComponents: {},
      totalPrice: 0,
      isLoading: false,
      error: null,

      // 添加核心组件
      addComponent: (component: Component) => {
        set((state) => {
          const newComponents = {
            ...state.selectedComponents,
            [component.type]: component,
          };
          
          // 重新计算总价
          get().calculateTotalPrice();

          return {
            selectedComponents: newComponents,
            error: null,
          };
        });
        get().calculateTotalPrice();
      },

      // 移除核心组件
      removeComponent: (type: CoreComponentType) => {
        set((state) => {
          const newComponents = { ...state.selectedComponents };
          delete newComponents[type];

          return {
            selectedComponents: newComponents,
            error: null,
          };
        });
        get().calculateTotalPrice();
      },

      // 更新核心组件
      updateComponent: (type: CoreComponentType, component: Component) => {
        set((state) => {
          const newComponents = {
            ...state.selectedComponents,
            [type]: component,
          };

          return {
            selectedComponents: newComponents,
            error: null,
          };
        });
        get().calculateTotalPrice();
      },

      // 添加可选组件
      addOptionalComponent: (component: Component) => {
        set((state) => {
          const type = component.type as OptionalComponentType;
          const existing = state.selectedOptionalComponents[type] || [];
          
          // 检查是否已经添加
          if (existing.some(c => c.id === component.id)) {
            return state;
          }
          
          const newOptionalComponents = {
            ...state.selectedOptionalComponents,
            [type]: [...existing, component],
          };

          return {
            selectedOptionalComponents: newOptionalComponents,
            error: null,
          };
        });
        get().calculateTotalPrice();
      },

      // 移除可选组件
      removeOptionalComponent: (type: OptionalComponentType, componentId: string) => {
        set((state) => {
          const existing = state.selectedOptionalComponents[type] || [];
          const filtered = existing.filter(c => c.id !== componentId);
          
          const newOptionalComponents = {
            ...state.selectedOptionalComponents,
            [type]: filtered.length > 0 ? filtered : undefined,
          };

          return {
            selectedOptionalComponents: newOptionalComponents,
            error: null,
          };
        });
        get().calculateTotalPrice();
      },

      // 清空构建
      clearBuild: () => {
        set({
          selectedComponents: {},
          selectedOptionalComponents: {},
          totalPrice: 0,
          currentBuild: {},
          error: null,
        });
      },

      // 设置加载状态
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      // 设置错误信息
      setError: (error: string | null) => {
        set({ error });
      },

      // 计算总价格
      calculateTotalPrice: () => {
        set((state) => {
          const corePrice = Object.values(state.selectedComponents).reduce(
            (total, comp) => total + (comp?.price || 0),
            0
          );
          
          const optionalPrice = Object.values(state.selectedOptionalComponents).reduce(
            (total, components) => {
              const componentsPrice = components?.reduce(
                (sum, comp) => sum + (comp?.price || 0),
                0
              ) || 0;
              return total + componentsPrice;
            },
            0
          );
          
          return { totalPrice: corePrice + optionalPrice };
        });
      },

      // 保存构建配置
      saveBuild: async (name: string) => {
        const { selectedComponents, selectedOptionalComponents, setLoading, setError } = get();
        
        setLoading(true);
        setError(null);

        try {
          const newBuild: BuildConfiguration = {
            id: Date.now().toString(),
            name,
            components: selectedComponents,
            optionalComponents: selectedOptionalComponents,
            totalPrice: get().totalPrice,
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          set({
            currentBuild: newBuild,
            isLoading: false,
          });

          console.log('构建配置已保存:', newBuild);
        } catch (error) {
          setError(error instanceof Error ? error.message : '保存失败');
          setLoading(false);
        }
      },

      // 加载构建配置
      loadBuild: (build: BuildConfiguration) => {
        set({
          currentBuild: build,
          selectedComponents: build.components,
          selectedOptionalComponents: build.optionalComponents || {},
          totalPrice: build.totalPrice,
          error: null,
        });
      },
    }),
    {
      name: 'build-store',
      partialize: (state) => ({
        selectedComponents: state.selectedComponents,
        selectedOptionalComponents: state.selectedOptionalComponents,
        totalPrice: state.totalPrice,
        currentBuild: state.currentBuild,
      }),
    }
  )
);
