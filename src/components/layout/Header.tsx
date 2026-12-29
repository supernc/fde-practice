import { useLocation } from 'react-router-dom';
import { CalendarDays, Menu, Zap } from 'lucide-react';
import useStats from '../../hooks/useStats';

const pageTitles: Record<string, string> = {
  '/': '学习首页',
  '/exam': '模拟考试',
  '/practice': '章节练习',
  '/random': '随机练习',
  '/wrong': '错题本',
  '/favorites': '收藏夹',
  '/stats': '学习统计',
  '/learn': '课程笔记',
  '/resources': '资料与题源',
  '/data': '数据管理',
  '/settings': '学习设置',
};

export default function Header({ openMenu }: { openMenu: () => void }) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'FDE 备考学习站';
  const { todayStats, streakDays } = useStats();

  return (
    <header className="h-16 bg-bg-secondary/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between gap-2 px-3 sm:px-6 sticky top-0 z-40">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="打开导航"
          aria-haspopup="dialog"
          className="grid w-10 h-10 place-items-center md:hidden"
          onClick={openMenu}
        >
          <Menu size={21} />
        </button>
        <span className="text-base font-semibold">{title}</span>
      </div>

      <div className="flex items-center gap-4">
        {/* 今日做题 */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-card border border-white/5">
          <Zap size={14} className="text-warning" />
          <span className="text-xs text-text-secondary">
            今日 <span className="text-text-primary font-semibold">{todayStats.answered}</span> 题
          </span>
        </div>

        {/* 连续学习 */}
        {streakDays > 0 && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-card border border-white/5">
            <CalendarDays size={14} className="text-primary-cyan" />
            <span className="text-xs text-text-secondary">
              连续 <span className="text-primary-cyan font-semibold">{streakDays}</span> 天
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
