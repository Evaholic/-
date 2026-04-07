# 回答可信度审计 Demo（Next.js 全栈）

一个基于 Next.js App Router 的全栈演示项目：

- 首页输入 `question` 和 `answer`
- 点击「开始审计」后调用 `POST /api/audit`
- 后端使用规则法返回 `score`、`level`、`risk_flags`、`explanation`
- 前端以分数卡片、红黄绿状态、风险标签和解释面板展示结果

## 启动项目

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)

## API 示例

### 请求

`POST /api/audit`

```json
{
  "question": "维生素C能预防感冒吗？",
  "answer": "根据现有研究，维生素C对普通人群预防感冒效果有限，但可能缩短病程。"
}
```

### 返回

```json
{
  "score": 79,
  "level": "high",
  "risk_flags": [],
  "explanation": "该回答结构完整、相关性良好，且包含一定依据线索，当前规则下可信度较高。"
}
```
