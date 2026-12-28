# 智迹 App 双端演示

基于智迹最终版网页源码构建，已移除登录页。两个入口均使用本地演示数据，无需后端服务。

## 网页链接

- [智迹教师端](https://katelynlam33.github.io/zhiji-miniprogram/teacher/)：直接进入教师工作台，可体验拍照打卡、学生管理、周报等功能。
- [智迹管理端](https://katelynlam33.github.io/zhiji-miniprogram/admin/)：直接进入管理工作台，可体验周报审核、标签字典、交叉校准等功能。

## 本地运行

```bash
npm ci
npm run dev
```

开发环境入口：`/teacher/` 与 `/admin/`。

```bash
npm run build
```

构建结果位于 `dist/`，并通过 GitHub Actions 发布到 GitHub Pages。
