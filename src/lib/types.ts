// 类型定义文件

export interface Component {
  id: string;
  name: string;
  type: ComponentType;
  brand: string;
  model: string;
  price: number;
  image: string;
  specifications: Record<string, any>;
  compatibility?: string[];
  // 京东相关字段
  jdSkuId?: string;              // 京东商品ID
  purchaseUrl?: string;          // 京东购买链接（联盟推广链接）
  priceUpdatedAt?: string;       // 价格更新时间
  originalPrice?: number;        // 原价
  commissionRate?: number;       // 佣金比例
  imageUrl?: string;             // 图片URL（后端字段名）
  description?: string;          // 商品描述
  isAvailable?: boolean;         // 是否可用
  stockQuantity?: number;        // 库存数量
  
  // 子分类字段
  subType?: AccessorySubType | PeripheralSubType;  // 子分类
  
  // 显示器专属字段
  resolution?: MonitorResolution;  // 分辨率
  screenSize?: MonitorSize;        // 尺寸
  refreshRate?: number;            // 刷新率
  panelType?: string;              // 面板类型（IPS、VA、TN等）
  
  // 兼容性字段
  cpuSocket?: string;              // CPU接口类型（AM4、AM5、LGA1700等）
  chipset?: string;                // 主板芯片组
  memoryType?: string;             // 内存类型（DDR4、DDR5）
  psuWattage?: number;             // 电源功率
  formFactor?: string;             // 板型（ATX、M-ATX、ITX等）
}

// 核心配件类型
export type CoreComponentType = 
  | 'cpu' 
  | 'motherboard' 
  | 'gpu' 
  | 'ram' 
  | 'storage' 
  | 'psu' 
  | 'cooler'
  | 'case';

// 可选配件类型
export type OptionalComponentType = 
  | 'monitor'      // 显示器
  | 'accessory'    // 配件
  | 'peripheral';  // 外设

// 所有配件类型
export type ComponentType = CoreComponentType | OptionalComponentType;

// 配件子分类
export type AccessorySubType = 
  | 'case_fan'          // 机箱风扇
  | 'rgb_strip'         // 机箱灯条
  | 'gpu_bracket'       // 显卡支架
  | 'gpu_riser'         // 显卡延长线
  | 'rgb_hub'           // ARGB集线器
  | 'network_card'      // 网卡
  | 'thermal_paste'     // 硅脂
  | 'cpu_bracket'       // CPU扣具
  | 'cable_mod'         // 定制线材
  | 'fan_controller';   // 风扇控制器

export type PeripheralSubType = 
  | 'mouse'             // 鼠标
  | 'keyboard'          // 键盘
  | 'headset'           // 耳机
  | 'mousepad'          // 鼠标垫
  | 'gamepad'           // 手柄
  | 'steering_wheel'    // 方向盘
  | 'webcam'            // 摄像头
  | 'microphone'        // 麦克风
  | 'speaker';          // 音箱

// 显示器分辨率
export type MonitorResolution = 
  | '1920x1080'   // 1080P
  | '2560x1440'   // 2K
  | '3840x2160'   // 4K
  | '5120x1440'   // 超宽2K
  | '3440x1440'   // 带鱼屏
  | '7680x4320';  // 8K

// 显示器尺寸
export type MonitorSize = 
  | '24'
  | '27'
  | '32'
  | '34'
  | '49'
  | 'other';

export interface BuildConfiguration {
  id: string;
  name: string;
  components: {
    [K in CoreComponentType]?: Component;
  };
  optionalComponents?: {
    [K in OptionalComponentType]?: Component[];
  };
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  builds: BuildConfiguration[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface BuildRequest {
  components: {
    [K in CoreComponentType]?: string; // component IDs
  };
  optionalComponents?: {
    [K in OptionalComponentType]?: string[]; // component IDs array
  };
}

// 历史价格数据点
export interface PriceHistoryPoint {
  date: string;
  price: number;
}

// 价格历史时间范围
export type PriceHistoryRange = '90' | '180' | '365';

export interface CompatibilityCheck {
  compatible: boolean;
  issues: string[];
  warnings: string[];
}

// 配件搜索筛选条件
export interface ComponentFilter {
  keyword?: string;              // 关键词搜索
  minPrice?: number;             // 最低价格
  maxPrice?: number;             // 最高价格
  brand?: string;                // 品牌
  brands?: string[];             // 品牌列表
  
  // 显示器筛选
  resolution?: MonitorResolution;
  screenSize?: MonitorSize;
  minRefreshRate?: number;
  
  // 配件筛选
  subType?: AccessorySubType | PeripheralSubType;
  
  // 兼容性筛选
  hideIncompatible?: boolean;    // 隐藏不兼容配件
}

// 配置名称限制
export const CONFIG_NAME_MAX_LENGTH = 30;  // 配置名称最大长度
