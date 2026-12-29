import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Database,
  Files,
  Gauge,
  GraduationCap,
  Home,
  Library,
  Settings2,
  Shuffle,
  Star,
} from 'lucide-react';

const links = [
  ['/', '学习首页', Home],
  ['/learn', '课程笔记', Library],
  ['/practice', '章节练习', BookOpen],
  ['/random', '随机练习', Shuffle],
  ['/exam', '模拟考试', CalendarCheck2],
  ['/wrong', '错题本', CircleX],
  ['/favorites', '收藏夹', Star],
  ['/stats', '学习统计', Gauge],
  ['/resources', '资料与题源', Files],
  ['/data', '数据管理', Database],
  ['/settings', '学习设置', Settings2],
] as const;

export default function Sidebar({
  collapsed,
  onToggle,
  mobile = false,
}: {
  collapsed: boolean;
  onToggle: () => void;
  mobile?: boolean;
}) {
  return (
    <aside className={`side-nav ${mobile ? 'drawer' : collapsed ? 'mini' : ''}`}>
      <div className="nav-brand">
        <GraduationCap size={26} className="shrink-0 text-primary-light" />
        {!collapsed && (
          <div>
            <strong>FDE 备考学习站</strong>
            <small>腾讯云 · TCCP</small>
          </div>
        )}
      </div>
      <nav aria-label="学习导航">
        {links.map(([path, label, Icon]) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            aria-label={label}
            title={label}
            onClick={mobile ? onToggle : undefined}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Icon size={19} strokeWidth={1.8} />
            {!collapsed && label}
          </NavLink>
        ))}
      </nav>
      {!mobile && (
        <button
          className="collapse-nav"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? '展开导航' : '收起导航'}
        >
          {collapsed ? (
            <ChevronRight size={18} />
          ) : (
            <>
              <ChevronLeft size={18} />
              收起导航
            </>
          )}
        </button>
      )}
    </aside>
  );
}
