# 腾讯云 FDE 备考学习站

[打开学习站](https://supernc.github.io/fde-practice/#/) · [考纲专项](https://supernc.github.io/fde-practice/#/practice?set=guide) · [考试指南](https://cloud.tencent.com/document/product/658/139487?lang=zh) · [学习资料存档](public/fde-study-notes.md) · [版本记录](CHANGELOG.md)

面向腾讯云人工智能前沿部署工程师（FDE）职业认证。基于原有 [TCCP 练习系统](https://github.com/supernc/tccp-practice) 的 React、Vite、Tailwind、HashRouter 和 GitHub Pages 工作流构建，延续与 [基金练习站](https://github.com/supernc/fund-practice) 一致的刷题界面。

- 12 章 76 节课程摘要，支持搜索、已学标记、章节笔记及官方课程跳转。
- 870 道原创练习：68 道基础题、76 道考点应用、76 道现场决策、76 道验收证据、304 道综合辨析和 270 道考纲专项。综合辨析交叉复用逐节案例，仅用于日常练习。
- 模考从前十章 513 道候选题（350 单选、163 多选）抽取。按场景编号合并同一案例的决策与证据题后有 452 组，优先避开最近三卷用过的场景。
- 全卷模拟为 120 分钟，40 道单选每题 1.5 分，20 道多选每题 2 分。总分 100，70 分通过，多选须完整选对才计分。
- 章节与随机练习、错题本、收藏、学习统计及备份。学习记录保存在使用本网页的浏览器里。

2026-12-14 对照[公开认证页](https://cloud.tencent.com/edu/training/cert/detail?type=CID)与考试指南复核。课程笔记基于此前学习摘要，非官方原文或真题。题设中的规格、阈值和情境仅用于练习；操作细节以当期官方课程为准。

## 题库维护

编辑 `src/data/course.json` 和 `scripts/data/` 中的题源，运行 `npm run bank` 重建 `src/data/questions.json` 与 `public/fde-study-notes.md`。`npm test` 会检查两份输出是否与题源一致。

- `base.txt` 与 `v2/*.txt`：每行 `固定题号|小节|题干|正确选项字母|A|B|C|D|解析`。新题按固定题号排列选项，解析用选项内容而非字母指代答案。
- `lesson-cases.txt` 与 `transfer-cases.txt` 依照课程小节顺序维护。`legacy-order.json` 固定旧版选项排列；保留原题号和原始选项槽位，避免旧记录错位。

## 本地运行

```sh
npm ci
npm test
npm run dev
npm run build
```

通过 `.github/workflows/deploy.yml` 自动验证、构建，部署到当前仓库的 GitHub Pages。
