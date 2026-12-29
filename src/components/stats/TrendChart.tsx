import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { ExamRecord } from '../../types';

interface TrendChartProps {
  examHistory: ExamRecord[];
}

export default function TrendChart({ examHistory }: TrendChartProps) {
  const data = examHistory.map((record, i) => ({
    name: `第${i + 1}次`,
    score: record.score,
    date: new Date(record.startTime).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
  }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[132px] text-text-muted text-sm">
        交卷后将显示成绩趋势
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="date" tick={{ fill: '#b8c7da', fontSize: 12 }} />
        <YAxis domain={[0, 100]} tick={{ fill: '#b8c7da', fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#21283B',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '8px',
            color: '#E6EDF3',
          }}
        />
        <ReferenceLine
          y={70}
          stroke="#F85149"
          strokeDasharray="5 5"
          label={{ value: '及格线 70', fill: '#ff9797', fontSize: 12 }}
        />
        <Line
          type="monotone"
          isAnimationActive={false}
          dataKey="score"
          name="成绩"
          stroke="#006EFF"
          strokeWidth={2}
          dot={{ fill: '#006EFF', r: 4 }}
          activeDot={{ r: 6, fill: '#58A6FF' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
