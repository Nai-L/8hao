# 乌东文旅 - 第三组：住·住宿预订模块

苗寨特色民宿/客栈在线搜索与预订系统，提供完整的民宿浏览、房态日历查询、在线预订功能。

## 项目结构

```
wudong-group3/
├── backend/          # Midway 后端接口 (端口 3000)
├── web/              # React + Vite PC Web端 (端口 5173)
├── miniprogram/      # 微信小程序端
├── admin/            # React + Ant Design 管理后台 (端口 5174)
└── README.md
```

## 技术栈

| 端 | 技术 |
|----|------|
| 后端 | Midway.js + TypeORM + MySQL + JWT |
| PC Web | React 18 + Vite + React Router v6 + Axios |
| 小程序 | 原生微信小程序 |
| 管理后台 | React 18 + Vite + Ant Design 5.x + Axios |

## 快速启动

### 1. 数据库
```bash
mysql -u root -p < backend/sql/init.sql
```

### 2. 后端
```bash
cd backend
npm install
npm run dev        # 启动于 localhost:3000
```

### 3. PC Web 端
```bash
cd web
npm install
npm run dev        # 启动于 localhost:5173
```

### 4. 微信小程序
用微信开发者工具打开 `miniprogram/` 目录

### 5. 管理后台
```bash
cd admin
npm install
npm run dev        # 启动于 localhost:5174
```

## 接口文档

统一响应格式：
```json
{ "code": 200, "message": "success", "data": { ... } }
```

分页参数：`?page=1&pageSize=20`

详见各 Controller 源码中的注释。

## 视觉设计

遵循《乌东文旅视觉设计规范》：
- 品牌主色：苗银蓝 #1F5FA8
- 辅色：苗绣橙 #E85D2F
- 8px 栅格系统
