# Google Tag Manager Implementation Reference

通过 Google Tag Manager 实施追踪的详细指南。

## 目录
- 容器结构（标签、触发器、变量）
- 命名规范
- 数据层模式
- 常用标签配置（GA4 配置标签、GA4 事件标签、Facebook 像素）
- 预览和调试
- 工作区和版本管理
- 同意管理
- 高级模式（标签序列、异常处理、自定义 JavaScript 变量）

## 容器结构

### 标签

标签是触发时执行的代码片段。

**常见标签类型：**
- GA4 配置（基础设置）
- GA4 事件（自定义事件）
- Google Ads 转化
- Facebook Pixel
- LinkedIn Insight Tag
- 自定义 HTML（其他像素）

### 触发器

触发器定义标签何时触发。

**内置触发器：**
- 页面浏览：所有页面、DOM 就绪、窗口加载
- 点击：所有元素、仅链接
- 表单提交
- 滚动深度
- 计时器
- 元素可见性

**自定义触发器：**
- 自定义事件（来自 dataLayer）
- 触发器组（多个条件）

### 变量

变量捕获动态值。

**内置（按需启用）：**
- 点击文本、点击 URL、点击 ID、点击类
- 页面路径、页面 URL、页面主机名
- 引荐来源
- 表单元素、表单 ID

**用户定义：**
- 数据层变量
- JavaScript 变量
- 查找表
- 正则表达式表
- 常量

---

## 命名规范

### 推荐格式

```
[类型] - [描述] - [详情]

标签：
GA4 - Event - Signup Completed
GA4 - Config - Base Configuration
FB - Pixel - Page View
HTML - LiveChat Widget

触发器：
Click - CTA Button
Submit - Contact Form
View - Pricing Page
Custom - signup_completed

变量：
DL - user_id
JS - Current Timestamp
LT - Campaign Source Map
```

---

## 数据层模式

### 基本结构

```javascript
// 初始化（在 GTM 之前的 <head> 中）
window.dataLayer = window.dataLayer || [];

// 推送事件
dataLayer.push({
  'event': 'event_name',
  'property1': 'value1',
  'property2': 'value2'
});
```

### 页面加载数据

```javascript
// 在页面加载时设置（在 GTM 容器之前）
window.dataLayer = window.dataLayer || [];
dataLayer.push({
  'pageType': 'product',
  'contentGroup': 'products',
  'user': {
    'loggedIn': true,
    'userId': '12345',
    'userType': 'premium'
  }
});
```

### 表单提交

```javascript
document.querySelector('#contact-form').addEventListener('submit', function() {
  dataLayer.push({
    'event': 'form_submitted',
    'formName': 'contact',
    'formLocation': 'footer'
  });
});
```

### 按钮点击

```javascript
document.querySelector('.cta-button').addEventListener('click', function() {
  dataLayer.push({
    'event': 'cta_clicked',
    'ctaText': this.innerText,
    'ctaLocation': 'hero'
  });
});
```

### 电商事件

```javascript
// 商品浏览
dataLayer.push({ ecommerce: null }); // 清除之前的
dataLayer.push({
  'event': 'view_item',
  'ecommerce': {
    'items': [{
      'item_id': 'SKU123',
      'item_name': 'Product Name',
      'price': 99.99,
      'item_category': 'Category',
      'quantity': 1
    }]
  }
});

// 加入购物车
dataLayer.push({ ecommerce: null });
dataLayer.push({
  'event': 'add_to_cart',
  'ecommerce': {
    'items': [{
      'item_id': 'SKU123',
      'item_name': 'Product Name',
      'price': 99.99,
      'quantity': 1
    }]
  }
});

// 购买
dataLayer.push({ ecommerce: null });
dataLayer.push({
  'event': 'purchase',
  'ecommerce': {
    'transaction_id': 'T12345',
    'value': 99.99,
    'currency': 'USD',
    'tax': 5.00,
    'shipping': 10.00,
    'items': [{
      'item_id': 'SKU123',
      'item_name': 'Product Name',
      'price': 99.99,
      'quantity': 1
    }]
  }
});
```

---

## 常用标签配置

### GA4 配置标签

**标签类型：** Google Analytics: GA4 Configuration

**设置：**
- Measurement ID: G-XXXXXXXX
- 发送页面浏览：勾选
- 用户属性：添加任何用户级维度

**触发器：** 所有页面

### GA4 事件标签

**标签类型：** Google Analytics: GA4 Event

**设置：**
- Configuration Tag：选择你的配置标签
- Event Name: `{{DL - event_name}}` 或硬编码
- Event Parameters：添加来自 dataLayer 的参数

**触发器：** 自定义事件（匹配事件名称）

### Facebook Pixel - 基础

**标签类型：** 自定义 HTML

```html
<script>
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', 'YOUR_PIXEL_ID');
  fbq('track', 'PageView');
</script>
```

**触发器：** 所有页面

### Facebook Pixel - 事件

**标签类型：** 自定义 HTML

```html
<script>
  fbq('track', 'Lead', {
    content_name: '{{DL - form_name}}'
  });
</script>
```

**触发器：** 自定义事件 - form_submitted

---

## 预览和调试

### 预览模式

1. 在 GTM 中点击"预览"
2. 输入网站 URL
3. GTM 调试面板在底部打开

**检查项：**
- 此事件触发了哪些标签
- 未触发的标签（以及原因）
- 变量及其值
- 数据层内容

### 调试提示

**标签未触发：**
- 检查触发器条件
- 验证 dataLayer 推送
- 检查标签序列

**变量值错误：**
- 检查数据层结构
- 验证变量路径（嵌套对象）
- 检查时间（数据可能尚不存在）

**多次触发：**
- 检查触发器唯一性
- 查找重复标签
- 检查标签触发选项

---

## 工作区和版本管理

### 工作区

使用工作区进行团队协作：
- 默认工作区用于生产
- 大改动使用单独工作区
- 准备就绪时合并

### 版本管理

**最佳实践：**
- 为每个版本提供描述性名称
- 添加说明更改的注释
- 发布前审查更改
- 记录生产版本

**版本注释示例：**
```
v15: 添加购买转化追踪
- 新标签: GA4 - Event - Purchase
- 新触发器: Custom Event - purchase
- 新变量: DL - transaction_id, DL - value
- 已测试: Chrome, Safari, Mobile
```

---

## 同意管理

### 同意模式集成

```javascript
// 默认状态（同意之前）
gtag('consent', 'default', {
  'analytics_storage': 'denied',
  'ad_storage': 'denied'
});

// 同意后更新
function grantConsent() {
  gtag('consent', 'update', {
    'analytics_storage': 'granted',
    'ad_storage': 'granted'
  });
}
```

### GTM 同意概述

1. 在管理中启用同意概述
2. 为每个标签配置同意
3. 标签自动遵守同意状态

---

## 高级模式

### 标签序列

**设置标签按顺序触发：**
标签配置 → 高级设置 → 标签序列

**使用场景：**
- 配置标签在事件标签之前
- 像素初始化在追踪之前
- 转化后清理

### 异常处理

**触发异常** - 防止标签触发：
- 排除特定页面
- 排除内部流量
- 测试期间排除

### 自定义 JavaScript 变量

```javascript
// 获取 URL 参数
function() {
  var params = new URLSearchParams(window.location.search);
  return params.get('campaign') || '(not set)';
}

// 获取 cookie 值
function() {
  var match = document.cookie.match('(^|;) ?user_id=([^;]*)(;|$)');
  return match ? match[2] : null;
}

// 从页面获取数据
function() {
  var el = document.querySelector('.product-price');
  return el ? parseFloat(el.textContent.replace('$', '')) : 0;
}
```
