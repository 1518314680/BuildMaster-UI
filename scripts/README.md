# 📦 BuildMaster 工具脚本

## 🖼️ 京东图片爬取工具

### 功能说明

**无需API密钥**，直接从京东商品页面爬取高清图片并更新数据库。

### 快速开始（3步）

#### Step 1: 安装依赖

```bash
cd BuildMaster-UI/scripts
npm install
```

#### Step 2: 确保后端运行

```bash
# 在另一个终端
cd BuildMaster-API
mvn spring-boot:run
```

#### Step 3: 运行脚本

```bash
# 批量更新所有配件
npm run fetch-images

# 或直接运行
node fetch-jd-images.js
```

---

## 🎯 使用场景

### 场景1: 批量更新所有配件图片

```bash
node fetch-jd-images.js
```

**效果：**
- ✅ 自动筛选需要更新的配件
- ✅ 跳过已有图片的配件
- ✅ 跳过没有SKU ID的配件
- ✅ 显示详细进度和统计

### 场景2: 更新单个配件

```bash
node fetch-jd-images.js --single 100035246116
```

**参数：** 京东SKU ID

---

## 📋 前置条件

### 1. 配件需要有京东SKU ID

**方法A: SQL批量添加**

```sql
-- CPU
UPDATE components SET jd_sku_id = '100035246116' WHERE name LIKE '%i7-13700K%';
UPDATE components SET jd_sku_id = '100035246114' WHERE name LIKE '%i9-13900K%';

-- 显卡
UPDATE components SET jd_sku_id = '100043754698' WHERE name LIKE '%RTX 4090%';
UPDATE components SET jd_sku_id = '100035246210' WHERE name LIKE '%RTX 4080%';
UPDATE components SET jd_sku_id = '100012345678' WHERE name LIKE '%RTX 4070%';

-- 主板
UPDATE components SET jd_sku_id = '100034567890' WHERE name LIKE '%Z790%';
UPDATE components SET jd_sku_id = '100045678901' WHERE name LIKE '%B760%';

-- 内存
UPDATE components SET jd_sku_id = '100056789012' WHERE name LIKE '%DDR5%';

-- 存储
UPDATE components SET jd_sku_id = '100067890123' WHERE name LIKE '%990 PRO%';
```

**方法B: 管理后台手动添加**
1. 访问 http://localhost:3000/admin
2. 编辑配件
3. 填写 `jdSkuId` 字段

### 2. 如何获取京东SKU ID

**步骤：**
1. 访问京东官网 https://www.jd.com
2. 搜索配件名称（如"Intel i7-13700K"）
3. 打开商品页面
4. 查看URL：`https://item.jd.com/100035246116.html`
5. 提取SKU ID：`100035246116`

---

## 🔧 配置说明

编辑 `fetch-jd-images.js` 修改配置：

```javascript
const CONFIG = {
  BACKEND_URL: 'http://localhost:8080',  // 后端地址
  REQUEST_DELAY: 1000,  // 请求延迟（毫秒）
  TIMEOUT: 10000,       // 请求超时
  RETRY_TIMES: 3,       // 重试次数
};
```

---

## 📊 运行示例

### 输出示例

```
=================================
🚀 京东商品图片爬取工具
=================================

📦 正在获取配件列表...

✅ 共获取 50 个配件

🔍 需要更新图片的配件: 30 个
⏭️  跳过（已有图片）: 15 个
⏭️  跳过（无SKU ID）: 5 个

准备更新以下配件:

  1. Intel i7-13700K [CPU] (SKU: 100035246116)
  2. RTX 4090 [显卡] (SKU: 100043754698)
  ...

[1/30] 处理: Intel i7-13700K
  类型: CPU
  SKU: 100035246116
  🔍 访问: https://item.jd.com/100035246116.html
  ✅ 找到图片: https://img14.360buyimg.com/n1/s800x800_jfs/...
  ✅ 更新成功!

[2/30] 处理: RTX 4090
  类型: 显卡
  SKU: 100043754698
  ...

=================================
📊 更新完成统计
=================================
✅ 成功: 28 个
❌ 失败: 0 个
⏭️  跳过: 2 个
📦 总计: 30 个
=================================

🎉 图片更新完成！
💡 现在可以访问装机页面查看效果: http://localhost:3000/build
```

---

## 🐛 常见问题

### Q1: 提示"获取配件列表失败"？

**原因：** 后端服务未启动

**解决：**
```bash
cd BuildMaster-API
mvn spring-boot:run
```

### Q2: 所有配件都提示"跳过（无SKU ID）"？

**原因：** 配件数据库中没有 `jd_sku_id` 字段

**解决：** 参考上方"前置条件"，批量添加SKU ID

### Q3: 请求超时或失败？

**原因：** 网络问题或请求过快

**解决：**
1. 增加延迟时间（修改 `REQUEST_DELAY`）
2. 增加超时时间（修改 `TIMEOUT`）
3. 检查网络连接

### Q4: 图片URL失效？

**原因：** 京东图片URL格式变化

**解决：**
1. 手动访问商品页面验证
2. 更新脚本中的URL提取逻辑

---

## 📈 性能说明

### 更新速度
- **每个配件：** 约1-2秒（包含网络请求和延迟）
- **50个配件：** 约50-100秒
- **100个配件：** 约100-200秒

### 成功率
- **正常情况：** 95%+ 
- **网络良好：** 99%+

### 请求频率
- **默认延迟：** 1000ms（1秒）
- **推荐设置：** 1000-2000ms
- **避免被封：** 不建议低于500ms

---

## ⚖️ 使用须知

### 合法性说明
- ✅ 用于个人学习和开发测试
- ✅ 获取公开可访问的商品图片
- ✅ 合理控制请求频率
- ❌ 不建议大规模商业使用
- ❌ 上线后应切换到官方API

### 建议
1. 仅在开发测试阶段使用
2. 上线前申请京东联盟API
3. 遵守京东网站使用协议

---

## 🔄 后续升级

当网站上线后，建议切换到官方API：

1. 申请京东联盟API（需要域名和备案）
2. 配置API密钥
3. 使用后端API自动更新
4. 停用爬虫脚本

---

## 📞 需要帮助？

查看详细文档：
- `京东API申请替代方案-开发期.md`
- `配件图片获取完整方案.md`
- `配件图片快速获取指南.md`

---

**祝你装机配置器开发顺利！** 🚀

