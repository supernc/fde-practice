import StudyPlan from '../components/stats/StudyPlan';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  ChevronRight,
  Clock3,
  RefreshCcw,
  Shuffle,
} from 'lucide-react';
import useStats from '../hooks/useStats';
import { chapters, totalLessons } from '../data/chapters';
import { getAllQuestions } from '../data';
import { getField, getWrongQuestions } from '../services/storage';
import { getStudyQueue } from '../services/studyService';
import { recentRound, loadRandomSession } from '../services/practiceSession';
import { PracticeSets } from './PracticePage';
import { sets } from '../services/training';

export default function HomePage() {
  const stats = useStats();
  const { answered, correct } = stats.todayStats;
  const queue = getStudyQueue();
  const recent = recentRound();
  const random = loadRandomSession();
  const remaining = random ? random.questions.length - random.submitted.length : 0;
  const seen = new Set(getField('answerRecords').map((r) => r.questionId));
  const wrongIds = getWrongQuestions();
  const wrong = getAllQuestions().filter((q) => wrongIds.has(q.id)).length;
  const diagnostic = sets[0].questions.filter((q) => !seen.has(q.id)).length;
  const lastExam = stats.examHistory[stats.examHistory.length - 1];
  const suggestion = recent
    ? [
        recent.title,
        `上次已完成 ${recent.done} / ${recent.count} 题。保留了你的选择和解析。`,
        '继续练习',
        recent.path,
      ]
    : remaining > 0
      ? ['继续上次的随机练习', `这一轮还剩 ${remaining} 题，接着上次的位置作答。`, '继续练习', '/random']
      : queue.due.length
        ? [
            `今天有 ${queue.due.length} 道题待复习`,
            '先回想昨天的判断，再看选项。答错的题会提前进入下一次复习。',
            '复习到期题',
            '/random?source=due',
          ]
        : diagnostic
          ? [
              '用 10 道题找到薄弱章节',
              '每章一道，先独立判断。做完能看到漏选、误选和对应笔记，再集中练错题。',
              '开始摸底',
              '/practice?set=check',
            ]
          : wrong
            ? [
                '再试一次做错的题',
                `错题本里有 ${wrong} 道可练题。先说出判断依据，再用解析检查。`,
                '开始巩固',
                '/random?source=wrong',
              ]
            : queue.unseen.length
              ? [
                  '从新情境检验判断',
                  '从没有练过的题中抽一组，做完再决定要回顾哪一节。',
                  '练未做题',
                  '/random?source=unseen',
                ]
              : [
                  '用一张完整试卷检验掌握程度',
                  '120 分钟，按考试权重抽取 40 道单选与 20 道多选。',
                  '进入模考',
                  '/exam',
                ];
  return (
    <div className="space-y-5">
      <div className="study-hero">
        <div className="hero-main">
          <p className="eyebrow">腾讯云人工智能前沿部署工程师 · TCCP</p>
          <h1>{suggestion[0]}</h1>
          <p className="text-text-secondary leading-7">{suggestion[1]}</p>
          <div className="hero-links">
            <Link className="primary-link" to={suggestion[3]}>
              {suggestion[2]}
              <ArrowRight size={17} />
            </Link>
            <Link className="inline-flex items-center gap-2" to="/learn">
              <BookOpen size={17} />
              课程笔记
            </Link>
          </div>
        </div>
        <StudyPlan answered={answered} correct={correct} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)] items-start">
        <section className="panel">
          <div className="section-head">
            <h2>公开考点专练</h2>
            <Link to="/practice">
              全部练习 <ChevronRight size={16} />
            </Link>
          </div>
          <p className="text-sm text-text-secondary mt-2">
            按公开模拟题和近期题库选题，均为原创练习。右侧显示已练进度。
          </p>
          <PracticeSets compact />
          <div className="flex gap-4 flex-wrap text-sm text-primary-light pt-4 border-t border-white/10">
            <Link to="/practice?set=history">历史样题考点 · 15 题</Link>
            <Link to="/resources">核对题源 ↗</Link>
          </div>
        </section>
        <section className="panel">
          <div className="section-head">
            <h2>继续备考</h2>
            <Link to="/stats">
              学习统计 <ChevronRight size={16} />
            </Link>
          </div>
          <Link className="list-row" to="/exam">
            <CalendarCheck2 size={19} />
            <span>
              模拟考试<small>60 题 · 120 分钟{lastExam ? ' · 上次 ' + lastExam.score + ' 分' : ''}</small>
            </span>
            <ChevronRight size={16} />
          </Link>
          <Link className="list-row" to="/exam?paper=history">
            <Clock3 size={19} />
            <span>样题考点短卷</span>
            <span>15 题 · 30 分钟</span>
          </Link>
          <Link className="list-row" to="/random?source=due">
            <Clock3 size={19} />
            <span>到期复习</span>
            <span>{queue.due.length} 题</span>
          </Link>
          <Link className="list-row" to="/wrong">
            <RefreshCcw size={19} />
            <span>错题本</span>
            <span>{wrong} 题</span>
          </Link>
          <Link className="list-row" to="/random?source=unseen">
            <Shuffle size={19} />
            <span>未做题</span>
            <span>{queue.unseen.length} 题</span>
          </Link>
          <Link className="list-row" to="/learn">
            <BookOpen size={19} />
            <span>已学笔记</span>
            <span>
              {getField('completedLessons').length} / {totalLessons} 节
            </span>
          </Link>
        </section>
      </div>
      {stats.weakPoints.length > 0 && (
        <section className="panel">
          <h2 className="section-title">建议回顾的小节</h2>
          {stats.weakPoints.slice(0, 4).map((wp) => (
            <Link
              className="list-row"
              key={wp.subChapter}
              to={`/practice?chapter=${wp.chapter}&sub=${wp.subChapter}`}
            >
              <span>
                {wp.subChapter} {wp.name}
              </span>
              <span>正确率 {wp.rate}% →</span>
            </Link>
          ))}
        </section>
      )}
      <section className="panel">
        <div className="section-head">
          <h2>章节进度</h2>
          <span className="text-sm text-text-secondary">
            已练 {queue.covered} / {getAllQuestions().length} 题
          </span>
        </div>
        <div className="chapter-grid">
          {chapters.map((c) => {
            const progress = stats.chapterStats[c.id];
            return (
              <Link to={'/practice?chapter=' + c.id} key={c.id}>
                <span className="chapter-number">{String(c.id).padStart(2, '0')}</span>
                <span>
                  {c.name}
                  <small>
                    {progress.uniqueAnswered} / {progress.total} 题 ·{' '}
                    {c.weight ? '权重 ' + c.weight + '%' : '拓展'}
                  </small>
                </span>
                <ChevronRight size={16} />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
