// 兼容性检查工具函数

import { Component, CoreComponentType, CompatibilityCheck } from './types';

/**
 * 检查配件是否与当前配置兼容
 */
export function checkCompatibility(
  component: Component,
  selectedComponents: { [K in CoreComponentType]?: Component }
): CompatibilityCheck {
  const issues: string[] = [];
  const warnings: string[] = [];
  
  const cpu = selectedComponents.cpu;
  const motherboard = selectedComponents.motherboard;
  const ram = selectedComponents.ram;
  const psu = selectedComponents.psu;
  const caseComponent = selectedComponents.case;
  
  // CPU与主板兼容性检查
  if (component.type === 'motherboard' && cpu) {
    if (cpu.cpuSocket && component.cpuSocket && cpu.cpuSocket !== component.cpuSocket) {
      issues.push(`主板接口 ${component.cpuSocket} 与CPU接口 ${cpu.cpuSocket} 不兼容`);
    }
    
    // 检查内存类型
    if (ram && ram.memoryType && component.memoryType && ram.memoryType !== component.memoryType) {
      issues.push(`主板支持 ${component.memoryType}，但已选内存为 ${ram.memoryType}`);
    }
  }
  
  if (component.type === 'cpu' && motherboard) {
    if (component.cpuSocket && motherboard.cpuSocket && component.cpuSocket !== motherboard.cpuSocket) {
      issues.push(`CPU接口 ${component.cpuSocket} 与主板接口 ${motherboard.cpuSocket} 不兼容`);
    }
  }
  
  // 内存类型兼容性检查
  if (component.type === 'ram' && motherboard) {
    if (component.memoryType && motherboard.memoryType && component.memoryType !== motherboard.memoryType) {
      issues.push(`内存类型 ${component.memoryType} 与主板支持的 ${motherboard.memoryType} 不兼容`);
    }
  }
  
  // 电源功率检查
  if (component.type === 'psu') {
    const totalPower = calculateTotalPower(selectedComponents);
    const psuWattage = component.psuWattage || 0;
    
    if (psuWattage < totalPower) {
      issues.push(`电源功率 ${psuWattage}W 可能不足，建议至少 ${totalPower}W`);
    } else if (psuWattage < totalPower * 1.2) {
      warnings.push(`电源功率裕量较小，建议选择更高功率的电源`);
    }
  }
  
  // 机箱尺寸兼容性检查
  if (component.type === 'case' && motherboard) {
    if (motherboard.formFactor && component.formFactor) {
      const compatibleFormFactors = getCompatibleFormFactors(component.formFactor);
      if (!compatibleFormFactors.includes(motherboard.formFactor)) {
        issues.push(`机箱不支持 ${motherboard.formFactor} 主板`);
      }
    }
  }
  
  if ((component.type === 'motherboard' || component.type === 'gpu') && caseComponent) {
    if (component.formFactor && caseComponent.formFactor) {
      const compatibleFormFactors = getCompatibleFormFactors(caseComponent.formFactor);
      if (!compatibleFormFactors.includes(component.formFactor)) {
        issues.push(`${component.type === 'motherboard' ? '主板' : '显卡'}尺寸与机箱不兼容`);
      }
    }
  }
  
  return {
    compatible: issues.length === 0,
    issues,
    warnings,
  };
}

/**
 * 计算当前配置的总功耗
 */
function calculateTotalPower(selectedComponents: { [K in CoreComponentType]?: Component }): number {
  let totalPower = 0;
  
  // CPU功耗估算
  const cpu = selectedComponents.cpu;
  if (cpu) {
    const cpuPower = cpu.specifications?.tdp || cpu.specifications?.功耗 || 125;
    totalPower += cpuPower;
  }
  
  // GPU功耗估算
  const gpu = selectedComponents.gpu;
  if (gpu) {
    const gpuPower = gpu.specifications?.tdp || gpu.specifications?.功耗 || 250;
    totalPower += gpuPower;
  }
  
  // 其他组件功耗（主板、内存、存储等）
  totalPower += 100;
  
  // 添加20%的余量
  return Math.ceil(totalPower * 1.2);
}

/**
 * 获取机箱支持的主板板型
 */
function getCompatibleFormFactors(caseFormFactor: string): string[] {
  const formFactorMap: Record<string, string[]> = {
    'ATX': ['ATX', 'M-ATX', 'Mini-ITX'],
    'M-ATX': ['M-ATX', 'Mini-ITX'],
    'Mini-ITX': ['Mini-ITX'],
    'E-ATX': ['E-ATX', 'ATX', 'M-ATX', 'Mini-ITX'],
  };
  
  return formFactorMap[caseFormFactor] || [caseFormFactor];
}

/**
 * 筛选兼容的配件列表
 */
export function filterCompatibleComponents(
  components: Component[],
  selectedComponents: { [K in CoreComponentType]?: Component },
  hideIncompatible: boolean = false
): Component[] {
  if (!hideIncompatible) {
    return components;
  }
  
  return components.filter(component => {
    const check = checkCompatibility(component, selectedComponents);
    return check.compatible;
  });
}

/**
 * 获取配件的兼容性提示
 */
export function getCompatibilityBadge(
  component: Component,
  selectedComponents: { [K in CoreComponentType]?: Component }
): { type: 'compatible' | 'warning' | 'incompatible'; message: string } | null {
  const check = checkCompatibility(component, selectedComponents);
  
  if (!check.compatible && check.issues.length > 0) {
    return {
      type: 'incompatible',
      message: check.issues[0],
    };
  }
  
  if (check.warnings.length > 0) {
    return {
      type: 'warning',
      message: check.warnings[0],
    };
  }
  
  // 如果有已选配件，显示兼容标识
  if (Object.keys(selectedComponents).length > 0) {
    return {
      type: 'compatible',
      message: '兼容',
    };
  }
  
  return null;
}

