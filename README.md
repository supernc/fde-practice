# 腾讯云人工智能 FDE 备考学习站

本地版本 **3.4.0**，2026 年 12 月 29 日核对。用于腾讯云人工智能前沿部署工程师职业认证（TCCP）。[认证详情](https://cloud.tencent.com/edu/training/cert/detail?type=CID)与[考试指南](https://cloud.tencent.com/document/product/658/139487)列出十个计分章节。另有一项 [ADP FDE 专项认证](https://cloud.tencent.com/document/product/658/137832)，两项认证大纲不同。

## 从哪里开始

1. 首次打开选「十章摸底」。每章 1 题，提交后先读关键区别，再对照错选、漏选与逐项解释。
2. 不熟的考点可在题面展开「回顾本节」。课程笔记有 12 章 76 节，每节有一张回想卡。先自己回答，再点「核对要点」，然后练本节。
3. 章节练习支持搜题号和多个关键词，例如 `CodeBuddy 调试`。点「同考点再练」会排除原题，最多给 3 题。字母或数字选项，回车提交，方向键翻页。答对后默认手动翻页，设置中可启用自动翻页。
4. 做完可补漏答、回看解析或只重练错题。重练打乱选项，存档保留原答案位置。错题答对后仍保留，掌握后手动移除。
5. 「模拟考试」可选标准全卷或三种短卷。交卷后区分答错与未答。历次模考按题号回看，历史分数保留，题面按当前版本展示。

## 题量、时间与来源

| 练法 | 题量 | 使用方法 |
| --- | ---: | --- |
| 标准全卷 | 60 | 120 分钟，从前十章 390 道题中按权重抽取。40 道单选各 1.5 分，20 道多选各 2 分，错选或漏选不得分。优先避开最近三张全卷。 |
| 随机短卷 | 15 | 30 分钟，每章一道单选，多选取五个不同章节。连续两次随机短卷覆盖十章多选。 |
| 样题考点短卷 | 15 | 对照第三方整理的历史模拟考点，使用本站原创题，和章节练习共用题号。 |
| 12 月专项短卷 | 15 | 练习角色交接、选型、授权和成本。与「12 月专项」使用同一批题。 |

[腾讯云在线模拟说明](https://cloud.tencent.com/edu/learning/exam-detail?examConfigId=5054802302208)列出 10 道单选、5 道多选、30 分钟、70/100 分。本站三种短卷各题分数按正式卷比例换算为 6 分和 8 分，单独统计，练习不消耗官方次数。未进入登录后的试卷，未取得官方判分答案。

共 413 道原创练习。保留 353 道旧题编号，新增 60 道。前十章有 230 道单选、160 道多选。第 11、12 章另有 23 道拓展题。十章摸底、历史样题索引、60 道辨析和 270 道考纲专项都引用现有题号，不重复增加题量。517 道已停用题保留在旧版存档。

- 20 道模拟题变式对照[腾讯云开发者社区公开解析](https://cloud.tencent.com/developer/article/2808161)的考点。该文明确说明答案来自推导。
- [开源项目 v1.4.0](https://github.com/corpdock-ai/tencent-fde-tccp-prep)于 2026 年 12 月 26 日更新，列出 615 道题。本次查看[修订对照](https://github.com/corpdock-ai/tencent-fde-tccp-prep/blob/main/docs/course-update-2026-12.md)、[历史样题整理](https://github.com/corpdock-ai/tencent-fde-tccp-prep/blob/main/data/official_mock_15.json)、[12 月自编专项](https://github.com/corpdock-ai/tencent-fde-tccp-prep/blob/main/data/revision_202612.json)和[后五章强化分布](https://github.com/corpdock-ai/tencent-fde-tccp-prep/blob/main/data/advanced_ch06_10.json)。据此选取 15 道更新方向和 25 道交付实战题的考点，并独立撰写场景、选项与理由。
- 官方考纲、课程目录和产品说明用于核对考查范围与术语。不同资料对部分工程组件分类不一，题中以实际检查位置和给定条件为准。情境中的时间、阈值和费用仅用于练习。产品文档与选题来源见「资料与题源」和[可下载的完整笔记](public/fde-study-notes.md)。

## 本地使用与数据

运行 `npm ci` 安装依赖。`npm run dev` 启动开发版，`npm run build` 构建网页，`npm run offline` 生成可直接打开的 `offline/FDE-备考学习站.html`。网页路径沿用 `/fde-practice/`。记录保存在当前浏览器，域名、端口、浏览器或本地文件路径变化可能会看到独立记录。更换环境前在「数据管理」导出 JSON，再在新环境合并导入。

本机保留最近 12 个章节或专题练习位置。随机练习与未交的模考限当前标签页，离开模考后时间继续计算。备份包含已提交的答题记录、错题、收藏、笔记、课程进度、偏好及模考历史，不包含临时题序和未交卷状态。

## 题库维护

编辑 `src/data/course.json`、`scripts/data/edited/`、`scripts/data/transfer/` 后运行 `npm run bank`，再运行 `npm test`。生成结果为 `src/data/questions.json` 与 `public/fde-study-notes.md`。每道题有固定编号、小节、答案、题干、四个选项、关键区别、四条理由。原辨析题第 14 列为问法，新增题第 14、15 列为问法和考点简称。

历史题号与正确选项位置用于保护现有记录。题源变化还应同步更新 `src/data/sources.json`、`src/data/productRefs.json` 及涉及的测试。仓库启用了推送主分支后的 GitHub Pages 发布流程，本地构建本身不会发布。原始站点与过往改动见[版本记录](CHANGELOG.md)。
