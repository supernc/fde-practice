import { Download, ExternalLink } from 'lucide-react';
import { version } from '../../package.json';
import { getTotalCount } from '../services/questionService';
import sources from '../data/sources.json';
import productRefs from '../data/productRefs.json';
import { Link } from 'react-router-dom';
import course from '../data/course.json';

export default function ResourcesPage() {
  const offline = document.getElementById('offline-notes')?.textContent;
  const download = offline
    ? 'data:text/markdown;charset=utf-8;base64,' + offline
    : import.meta.env.BASE_URL + 'fde-study-notes.md';
  return (
    <div className="max-w-5xl space-y-5">
      <div className="card-glow rounded-2xl bg-gradient-to-br from-bg-secondary to-bg-tertiary p-4 sm:p-6">
        <h1 className="text-[26px] font-bold">资料与题源</h1>
        <p className="mt-2 text-text-secondary leading-relaxed">
          题库 v{version} · {getTotalCount()} 道原创练习题 · {course.reviewed} 核对公开考试指南与课程目录。
          存档包含逐节笔记、官方原页与解析，非官方真题。题设中的限额与阈值仅用于练习。
        </p>
        <a
          href={download}
          download="FDE-备考资料存档.md"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Download size={16} /> 下载资料存档
        </a>
        <a
          href="https://github.com/supernc/fde-practice/blob/main/CHANGELOG.md"
          target="_blank"
          rel="noreferrer"
          className="ml-4 inline-flex items-center gap-1 text-sm text-primary-light hover:underline"
        >
          <ExternalLink size={14} /> 线上版本记录
        </a>
      </div>
      <section className="panel">
        <h2 className="text-xl font-semibold">哪些材料用于出题</h2>
        <p className="reading-copy mt-3">
          考试范围、题量和分值以腾讯云人工智能 FDE 职业认证为准。ADP
          专项认证有单独的考纲。公开模拟题整理和开源题库只用来对照考点，未取得登录后的官方判分答案。
        </p>
        <p className="reading-copy mt-2">
          部分解析对第三类护栏、Harness
          组成的说法不同。做题时按题设判断拦在哪一步、什么证据能解决问题。产品配置与套餐以当期文档为准。
        </p>
        <p className="reading-copy mt-3">
          另参考{' '}
          <a
            className="text-primary-light underline"
            href="https://github.com/corpdock-ai/tencent-fde-tccp-prep/blob/main/docs/course-update-2026-12.md"
            target="_blank"
            rel="noreferrer"
          >
            2026 年 12 月 26 日课程变化对照
          </a>
          。该开源项目 v1.4.0 列出 615 道题。本站保留自己的题号、选项与解析。
        </p>
        {Object.entries(sources).map(([key, ref]) => (
          <article key={key} className="mt-4 pt-4 border-t border-white/10">
            <h3 className="font-semibold">{ref.label}</h3>
            <p className="text-sm text-text-secondary my-2">{ref.note}</p>
            <div className="flex flex-wrap gap-4 text-sm text-primary-light">
              <Link to={'/practice?set=' + key}>练习 · {ref.title}</Link>
              <a href={ref.url} target="_blank" rel="noreferrer">
                查阅原文 ↗
              </a>
            </div>
          </article>
        ))}
      </section>
      <div className="panel">
        <h2 className="text-xl font-semibold">产品文档</h2>
        {productRefs.map(([lesson, title, url]) => (
          <a className="list-row" key={lesson + url} href={url} target="_blank" rel="noreferrer">
            {lesson} · {title}
            <ExternalLink size={16} />
          </a>
        ))}
      </div>
      <h2 className="text-xl font-semibold">考试与课程</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {course.sources.map(([title, url, description]) => (
          <article key={url} className="card-glow space-y-2 rounded-xl bg-bg-secondary p-5">
            <h3 className="font-semibold text-text-primary">{title}</h3>
            <p className="text-sm leading-relaxed text-text-secondary">{description}</p>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm text-primary-light hover:underline"
            >
              <ExternalLink size={14} /> 打开腾讯云原页
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
