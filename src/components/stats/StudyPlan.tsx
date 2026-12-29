import { getField, setField } from '../../services/storage';
export default function StudyPlan({ answered, correct }: { answered: number; correct: number }) {
  const goal = getField('dailyGoal') || 20;
  return (
    <div className="goal-panel">
      <div className="flex justify-between items-center gap-3">
        <h2 className="font-semibold">今日目标</h2>
        <select
          aria-label="每日目标题数"
          value={goal}
          onChange={(e) => setField('dailyGoal', Number(e.target.value))}
        >
          {Array.from(new Set([5, 10, 20, 30, 50, 100, goal]))
            .sort((a, b) => a - b)
            .map((n) => (
              <option key={n} value={n}>
                {n} 题 / 天
              </option>
            ))}
        </select>
      </div>
      <div className="flex items-center justify-start gap-6 mt-4">
        <div className="goal-chart">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="43" stroke="#344454" fill="none" strokeWidth="7" />
            <circle
              cx="50"
              cy="50"
              r="43"
              pathLength="100"
              stroke="currentColor"
              strokeWidth="7"
              fill="none"
              strokeDasharray={`${Math.min(100, (answered / goal) * 100)} 100`}
              strokeLinecap={answered ? 'round' : 'butt'}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <strong>{Math.min(100, Math.floor((answered * 100) / goal))}%</strong>
        </div>
        <div className="space-y-1.5 text-sm text-text-secondary">
          <p>
            已做{' '}
            <strong className="text-text-primary">
              {answered} / {goal}
            </strong>{' '}
            题
          </p>
          <p>答对 {correct} 题</p>
          <p>{answered >= goal ? '已完成今日目标' : '还差 ' + (goal - answered) + ' 题'}</p>
        </div>
      </div>
    </div>
  );
}
