# 腾讯云 FDE 备考学习站

[打开学习站](https://supernc.github.io/fde-practice/#/) · [考纲专项](https://supernc.github.io/fde-practice/#/practice?set=guide) · [考试指南](https://cloud.tencent.com/document/product/658/139487?lang=zh) · [学习资料存档](public/fde-study-notes.md) · [版本记录](CHANGELOG.md)

面向腾讯云人工智能前沿部署工程师（FDE）职业认证。基于原有 [TCCP 练习系统](https://github.com/supernc/tccp-practice) 的 React、Vite、Tailwind、HashRouter 和 GitHub Pages 工作流构建，延续与 [基金练习站](https://github.com/supernc/fund-practice) 一致的刷题界面。

- 12 章 76 节课程摘要，支持搜索、已学标记、章节笔记及官方课程跳转。
- 353 道原创练习，含 68 道基础题、270 道考纲专项和 15 道案例练习。每题围绕一个情境，提交后逐项解释为什么选或不选，并可跳到对应小节。[试做第 1.2 节汽车质检题](https://supernc.github.io/fde-practice/#/practice?chapter=1&sub=1.2)。
- 模考从前十章 330 道候选题（190 单选、140 多选）抽取，优先避开最近三卷的题目。
- 全卷模拟为 120 分钟，40 道单选每题 1.5 分，20 道多选每题 2 分。总分 100，70 分通过，多选须完整选对才计分。
- 章节与随机练习、错题本、收藏、学习统计及备份。学习记录保存在使用本网页的浏览器里。

2026-12-14 对照[公开认证页](https://cloud.tencent.com/edu/training/cert/detail?type=CID)与考试指南复核。课程笔记基于此前学习摘要，非官方原文或真题。题设中的规格、阈值和情境仅用于练习；操作细节以当期官方课程为准。

## 题库维护

编辑 `src/data/course.json` 和 `scripts/data/` 中的题源，运行 `npm run bank` 重建 `src/data/questions.json` 与 `public/fde-study-notes.md`。`npm test` 会检查两份输出是否与题源一致。

- `scripts/data/edited/01.txt` 至 `12.txt`：每行 `固定题号|小节|正确选项字母|题干|A|B|C|D|解题思路|A原因|B原因|C原因|D原因`。保留原题号和选项位置，避免旧记录错位。
- `src/data/archive-v2.json` 仅保存退出练习的原题，打开错题本中的「旧版存档」时才加载。`archive-ids.json` 由 `npm run bank` 同步生成。旧版收藏、错题和备注不会自动移到其他题上。

## 本地运行

```sh
npm ci
npm test
npm run dev
npm run build
```

通过 `.github/workflows/deploy.yml` 自动验证、构建，部署到当前仓库的 GitHub Pages。
