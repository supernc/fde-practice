# 腾讯云 FDE 备考学习站

[打开学习站](https://supernc.github.io/fde-practice/#/) · [考纲专项](https://supernc.github.io/fde-practice/#/practice?set=guide) · [考试指南](https://cloud.tencent.com/document/product/658/139487?lang=zh) · [学习资料存档](public/fde-study-notes.md) · [版本记录](CHANGELOG.md)

面向腾讯云人工智能前沿部署工程师（FDE）职业认证。基于原有 [TCCP 练习系统](https://github.com/supernc/tccp-practice) 的 React、Vite、Tailwind、HashRouter 和 GitHub Pages 工作流构建，延续与 [基金练习站](https://github.com/supernc/fund-practice) 一致的刷题界面。

- 12 章 76 节课程摘要，支持搜索、已学标记、章节笔记及官方课程跳转。
- 353 道原创练习，含 68 道基础题、270 道考纲专项和 15 道案例练习。场景和问题分行展示。提交后先看「关键区别」，再对照每个选项的理由和对应课程小节。[试做第 1.2 节汽车质检题](https://supernc.github.io/fde-practice/#/practice?chapter=1&sub=1.2)。
- [辨析专练](https://supernc.github.io/fde-practice/#/practice?set=drill)：从考纲专项中重编 60 道，按十章分值配比选题，逐题提交后显示问法和解析。与原题共用题号，练一次即可，不重复计算进度。
- 模考从前十章 330 道候选题（190 单选、140 多选）抽取，优先避开最近三卷的题目。
- 全卷模拟为 120 分钟，40 道单选每题 1.5 分，20 道多选每题 2 分。总分 100，70 分通过，多选须完整选对才计分。
- 章节与随机练习、错题本、收藏、学习统计及备份。学习记录保存在使用本网页的浏览器里。

## 题型与练法

2026-12-21 核对[公开认证页](https://cloud.tencent.com/edu/training/cert/detail?type=CID)与[考试指南](https://cloud.tencent.com/document/product/658/139487?lang=zh)。本项目对应 120 分钟的人工智能 FDE 职业认证，不适用 [90 分钟的 ADP FDE 认证](https://cloud.tencent.com/document/product/658/137832)。官方列出的题型只有单选和多选，场景判断、反向提问、数字计算等是选择题的不同问法。

- **场景和流程**：先判断当下要解决的问题。能提前发现排期冲突的办法，不一定能在两位负责人僵持时决定先做什么。
- **概念与证据**：看选项能证明哪一步。异步工具返回“已受理”不代表业务已经写入；复盘归档不代表新团队能独立复用。
- **反向与多选**：先看题目要找正确还是错误的说法，再逐项检查条件。缺一项必要条件，即使措施本身有用也不能选。
- **数值与门槛**：分清分母、是否含等号、指标要合并还是分别达标。若正常件要求正确率达标、缺件必须逐件询问，总体正确率不能抵消漏问。

问法参考[腾讯云开发者社区模拟题分析的公开摘要](https://cloud.tencent.com/developer/article/2808161)和考试宝[第六套](https://www.kaoshibao.com/ti/41477523/)、[第九套](https://www.kaoshibao.com/ti/41477577/)公开题干预览。仅用于设计练习，不代表正式考试题目或各问法占比。课程笔记基于此前学习摘要；题设中的规格、阈值和情境仅用于练习，操作细节以当期官方课程为准。

## 题库维护

编辑 `src/data/course.json` 和 `scripts/data/` 中的题源，运行 `npm run bank` 重建 `src/data/questions.json` 与 `public/fde-study-notes.md`。`npm test` 会检查两份输出是否与题源一致。

- `scripts/data/edited/01.txt` 至 `12.txt`：每行 `固定题号|小节|正确选项字母|题干|A|B|C|D|关键区别|A原因|B原因|C原因|D原因`。辨析专练另加第 14 列问法，取值见 `scripts/expand-bank.mjs` 的 `drillStyles`。保留原题号和答案位置，避免旧记录错位。
- 题干先交代场景，最后一句单独提问，以 `？` 结束。多选明确问“哪些”。把四个选项的共同条件写进题干，让选项直接比较谁做、何时做、做什么或依据哪条记录。关键区别先解释容易混淆的两种判断，逐项理由再说明各自满足或缺少哪个条件。
- `src/data/archive-v2.json` 仅保存退出练习的原题，打开错题本中的「旧版存档」时才加载。`archive-ids.json` 由 `npm run bank` 同步生成。旧版收藏、错题和备注不会自动移到其他题上。

## 本地运行

```sh
npm ci
npm test
npm run dev
npm run build
```

通过 `.github/workflows/deploy.yml` 自动验证、构建，部署到当前仓库的 GitHub Pages。
