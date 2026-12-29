import { Link } from 'react-router-dom';
import useStats from '../hooks/useStats';
import { chapters } from '../data/chapters';
import StatsCard from '../components/stats/StatsCard';
import TrendChart from '../components/stats/TrendChart';
import HeatMap from '../components/stats/HeatMap';
import { Hash, Target, Trophy, Flame, AlertTriangle } from 'lucide-react';

export default function StatsPage() {
  const stats = useStats();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-head">
        <h1 className="text-xl font-semibold">学习统计</h1>
        <Link to="/exam">查看模考与复盘 →</Link>
      </div>
      <p className="text-text-secondary text-sm">
        以最近保存的答题记录统计正确率。覆盖按题号去重，未练习的章节不计算正确率。
      </p>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          icon={<Hash size={22} className="text-primary-light" />}
          label="总做题数"
          value={stats.totalAnswered}
          color="text-primary-light"
        />
        <StatsCard
          icon={<Target size={22} className="text-success" />}
          label="总正确率"
          value={`${stats.correctRate}%`}
          subtext={`${stats.totalCorrect} / ${stats.totalAnswered}`}
          color="text-success"
        />
        <StatsCard
          icon={<Trophy size={22} className="text-warning" />}
          label="全卷最高分"
          value={stats.bestScore}
          subtext={stats.examHistory.length > 0 ? `共考 ${stats.examHistory.length} 次` : '暂无记录'}
          color="text-warning"
        />
        <StatsCard
          icon={<Flame size={22} className="text-danger" />}
          label="连续学习"
          value={`${stats.streakDays} 天`}
          color="text-danger"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Chapter breakdown */}
        <div className="card-glow rounded-xl bg-bg-secondary p-5">
          <h2 className="text-base font-semibold text-text-primary mb-4">各章正确率</h2>
          <div className="space-y-1">
            {chapters.map((ch) => {
              const c = stats.chapterStats[ch.id];
              return (
                <Link
                  key={ch.id}
                  to={'/practice?chapter=' + ch.id}
                  className="flex justify-between items-center gap-3 text-sm py-2.5 border-b border-white/5"
                >
                  <span>
                    {ch.name}
                    <small className="block mt-1 text-text-muted text-xs">
                      已练 {c.uniqueAnswered} / {c.total}
                    </small>
                  </span>
                  <span className="shrink-0 text-primary-light">
                    {c.answered ? c.rate + '%' : '去练习'} →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Trend */}
        <div className="card-glow rounded-xl bg-bg-secondary p-5">
          <h2 className="text-base font-semibold text-text-primary mb-4">全卷成绩趋势</h2>
          <TrendChart examHistory={stats.examHistory} />
          <h2 className="text-base font-semibold mt-6 mb-4">做题打卡（近 90 天）</h2>
          <HeatMap dailyStats={stats.dailyStats} />
        </div>
      </div>

      {/* Weak points */}
      {stats.weakPoints.length > 0 && (
        <div className="card-glow rounded-xl bg-bg-secondary p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-warning" />
            <h2 className="text-base font-semibold text-text-primary">薄弱知识点（正确率 &lt; 60%）</h2>
          </div>
          <div className="space-y-2">
            {stats.weakPoints.map((wp) => (
              <div key={wp.subChapter} className="flex items-center gap-3">
                <span className="text-xs text-text-secondary w-48 truncate">{wp.name}</span>
                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-danger" style={{ width: `${wp.rate}%` }} />
                </div>
                <span className="text-xs text-danger font-medium w-12 text-right">{wp.rate}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
