# 梦境气象台 · Dream Weather Observatory

一座虚构的观测机构，用"天气预报"的形式记录人类的梦境、情绪与潜意识。网站不提供真实气象信息，而是展示记忆薄雾、焦虑雷暴、灵感极光、时间逆流、失眠流星雨等虚构现象，呈现为一个具有电影感与未来感的数字艺术空间。

## 技术栈

- 纯 HTML / CSS / 原生 JavaScript，无构建步骤，无后端、无数据库
- Canvas 用于星空与星云背景动画
- SVG 用于天气图标与全球观测地图
- 响应式布局，适配电脑、平板、手机
- 支持 `prefers-reduced-motion`，减少动画模式下自动关闭大部分动效

## 目录结构

```
index.html      首页：首屏、七夜预报、现象档案馆、梦境生成器、观测地图、关于、页脚
styles.css      全站样式
script.js       星空动画、预报/档案数据渲染、梦境生成器逻辑、地图交互
404.html        自定义 404 页面
favicon.svg     站点图标
assets/social-card.svg  社交分享用的展示图
netlify.toml    Netlify 部署配置（静态发布，无构建命令）
```

## 本地运行

无需安装依赖，直接用任意静态服务器打开即可，例如：

```bash
npx serve .
# 或
python3 -m http.server 8080
```

然后访问 `http://localhost:8080`（或对应端口）。

## 部署

项目为纯静态站点，可直接部署到 Netlify，`netlify.toml` 中已将发布目录设置为项目根目录，无需构建命令。
