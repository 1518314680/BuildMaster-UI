/**
 * 京东商品图片爬取脚本
 * 
 * 功能：从京东商品页面爬取高清图片，并更新数据库
 * 优点：无需API密钥，无需域名备案，立即可用
 * 
 * 使用方法：
 * 1. npm install axios cheerio
 * 2. node scripts/fetch-jd-images.js
 */

const axios = require('axios');
const cheerio = require('cheerio');

// 配置
const CONFIG = {
  BACKEND_URL: 'http://localhost:8080',
  REQUEST_DELAY: 1000, // 请求延迟（毫秒）
  TIMEOUT: 10000, // 请求超时
  RETRY_TIMES: 3, // 重试次数
};

/**
 * 从京东商品页面获取图片URL
 * @param {string} skuId - 京东商品ID
 * @returns {Promise<string|null>} 图片URL
 */
async function fetchJDImage(skuId) {
  let retries = 0;
  
  while (retries < CONFIG.RETRY_TIMES) {
    try {
      const url = `https://item.jd.com/${skuId}.html`;
      
      console.log(`  🔍 访问: ${url}`);
      
      // 发送请求
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1',
        },
        timeout: CONFIG.TIMEOUT,
        validateStatus: status => status === 200,
      });

      // 方法1: 从页面脚本中提取（推荐，最可靠）
      const scriptMatch = response.data.match(/imageList\s*:\s*\[(.*?)\]/s);
      if (scriptMatch) {
        const imageUrls = scriptMatch[1].match(/"(https?:\/\/[^"]+)"/g);
        if (imageUrls && imageUrls.length > 0) {
          const imageUrl = imageUrls[0].replace(/"/g, '');
          // 转换为高清大图
          const hdUrl = imageUrl.replace(/\/n\d+\//, '/n1/').replace(/s\d+x\d+/, 's800x800');
          console.log(`  ✅ 找到图片: ${hdUrl}`);
          return hdUrl;
        }
      }

      // 方法2: 使用图片接口（备用）
      const imageApiUrl = `https://img14.360buyimg.com/n1/s800x800_jfs/t1/${skuId}.jpg`;
      console.log(`  ⚠️  使用备用方法: ${imageApiUrl}`);
      return imageApiUrl;

    } catch (error) {
      retries++;
      console.log(`  ❌ 失败 (${retries}/${CONFIG.RETRY_TIMES}): ${error.message}`);
      
      if (retries < CONFIG.RETRY_TIMES) {
        console.log(`  🔄 等待 ${CONFIG.REQUEST_DELAY}ms 后重试...`);
        await sleep(CONFIG.REQUEST_DELAY);
      }
    }
  }

  return null;
}

/**
 * 从后端API获取配件列表
 */
async function getComponents() {
  try {
    const response = await axios.get(`${CONFIG.BACKEND_URL}/api/components`);
    return response.data;
  } catch (error) {
    console.error('❌ 获取配件列表失败:', error.message);
    console.error('💡 请确保后端服务正在运行: http://localhost:8080');
    process.exit(1);
  }
}

/**
 * 更新单个配件的图片
 */
async function updateComponentImage(component, imageUrl) {
  try {
    await axios.put(
      `${CONFIG.BACKEND_URL}/api/components/${component.id}`,
      {
        ...component,
        imageUrl: imageUrl,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    return true;
  } catch (error) {
    console.error(`  ❌ 更新失败:`, error.message);
    return false;
  }
}

/**
 * 延迟函数
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 格式化配件类型
 */
function formatComponentType(type) {
  const typeMap = {
    'CPU': 'CPU',
    'GPU': '显卡',
    'MOTHERBOARD': '主板',
    'MEMORY': '内存',
    'STORAGE': '存储',
    'POWER_SUPPLY': '电源',
    'COOLER': '散热器',
    'CASE': '机箱',
    'MONITOR': '显示器',
    'ACCESSORY': '配件',
    'PERIPHERAL': '外设',
  };
  return typeMap[type] || type;
}

/**
 * 主函数：批量更新所有配件图片
 */
async function main() {
  console.log('\n=================================');
  console.log('🚀 京东商品图片爬取工具');
  console.log('=================================\n');

  // 1. 获取配件列表
  console.log('📦 正在获取配件列表...\n');
  const components = await getComponents();
  console.log(`✅ 共获取 ${components.length} 个配件\n`);

  // 2. 筛选需要更新的配件
  const needUpdateComponents = components.filter(c => {
    const needsImage = !c.imageUrl || c.imageUrl.includes('placeholder');
    const hasSkuId = c.jdSkuId && c.jdSkuId.trim() !== '';
    return needsImage && hasSkuId;
  });

  console.log(`🔍 需要更新图片的配件: ${needUpdateComponents.length} 个`);
  console.log(`⏭️  跳过（已有图片）: ${components.filter(c => c.imageUrl && !c.imageUrl.includes('placeholder')).length} 个`);
  console.log(`⏭️  跳过（无SKU ID）: ${components.filter(c => !c.jdSkuId).length} 个\n`);

  if (needUpdateComponents.length === 0) {
    console.log('✨ 所有配件都已有图片，无需更新！\n');
    return;
  }

  // 3. 确认执行
  console.log('准备更新以下配件:\n');
  needUpdateComponents.forEach((c, index) => {
    console.log(`  ${index + 1}. ${c.name} [${formatComponentType(c.type)}] (SKU: ${c.jdSkuId})`);
  });
  console.log();

  // 4. 开始批量更新
  let successCount = 0;
  let failureCount = 0;
  let skipCount = 0;

  for (let i = 0; i < needUpdateComponents.length; i++) {
    const component = needUpdateComponents[i];
    const progress = `[${i + 1}/${needUpdateComponents.length}]`;
    
    console.log(`${progress} 处理: ${component.name}`);
    console.log(`  类型: ${formatComponentType(component.type)}`);
    console.log(`  SKU: ${component.jdSkuId}`);

    try {
      // 获取图片
      const imageUrl = await fetchJDImage(component.jdSkuId);

      if (imageUrl) {
        // 更新数据库
        const updated = await updateComponentImage(component, imageUrl);
        
        if (updated) {
          console.log(`  ✅ 更新成功!\n`);
          successCount++;
        } else {
          console.log(`  ❌ 数据库更新失败\n`);
          failureCount++;
        }
      } else {
        console.log(`  ⏭️  跳过: 未找到有效图片\n`);
        skipCount++;
      }

      // 延迟，避免请求过快
      if (i < needUpdateComponents.length - 1) {
        await sleep(CONFIG.REQUEST_DELAY);
      }

    } catch (error) {
      console.error(`  ❌ 错误: ${error.message}\n`);
      failureCount++;
    }
  }

  // 5. 输出统计结果
  console.log('\n=================================');
  console.log('📊 更新完成统计');
  console.log('=================================');
  console.log(`✅ 成功: ${successCount} 个`);
  console.log(`❌ 失败: ${failureCount} 个`);
  console.log(`⏭️  跳过: ${skipCount} 个`);
  console.log(`📦 总计: ${needUpdateComponents.length} 个`);
  console.log('=================================\n');

  if (successCount > 0) {
    console.log('🎉 图片更新完成！');
    console.log('💡 现在可以访问装机页面查看效果: http://localhost:3000/build\n');
  }
}

// 单独更新某个配件（可选）
async function updateSingle(skuId) {
  console.log(`\n🔍 更新单个配件 (SKU: ${skuId})\n`);
  
  const components = await getComponents();
  const component = components.find(c => c.jdSkuId === skuId);
  
  if (!component) {
    console.log(`❌ 未找到 SKU ID 为 ${skuId} 的配件\n`);
    return;
  }

  console.log(`配件: ${component.name}`);
  const imageUrl = await fetchJDImage(skuId);
  
  if (imageUrl) {
    const updated = await updateComponentImage(component, imageUrl);
    if (updated) {
      console.log(`✅ 更新成功: ${imageUrl}\n`);
    } else {
      console.log(`❌ 更新失败\n`);
    }
  } else {
    console.log(`❌ 未找到图片\n`);
  }
}

// 执行
if (process.argv[2] === '--single' && process.argv[3]) {
  // 单个更新模式
  updateSingle(process.argv[3]);
} else {
  // 批量更新模式
  main().catch(error => {
    console.error('\n💥 发生错误:', error);
    process.exit(1);
  });
}

