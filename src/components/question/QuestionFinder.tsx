import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { searchQuestions } from '../../services/finder';

export default function QuestionFinder() {
  const [query, setQuery] = useState('');
  const [limit, show] = useState(6);
  const matches = query.trim() ? searchQuestions(query) : [];
  return (
    <section className="finder">
      <label className="search-box">
        <Search size={18} />
        <input
          aria-label="搜索题库"
          type="search"
          maxLength={80}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            show(6);
          }}
          placeholder="按题号、术语或题干搜索题库"
        />
      </label>
      {query.trim() && (
        <div className="panel">
          <div className="section-head">
            <span className="text-sm text-text-secondary" role="status">
              {matches.length ? '找到 ' + matches.length + ' 道题' : '未找到题目，试试更短的关键词'}
            </span>
            <button onClick={() => setQuery('')} className="text-sm text-primary-light min-h-10">
              清空搜索
            </button>
          </div>
          {matches.slice(0, limit).map((q) => (
            <Link className="list-row" key={q.id} to={'/practice?item=' + encodeURIComponent(q.id)}>
              <span>
                <small>
                  {q.id} · {q.type === 'single' ? '单选' : '多选'} · {q.focus || q.tags[0]}
                </small>
                <span className="block mt-1">{q.stem}</span>
              </span>
              <span>练习 →</span>
            </Link>
          ))}
          {limit < matches.length && (
            <button className="text-primary-light text-sm min-h-10" onClick={() => show(limit + 8)}>
              继续显示结果
            </button>
          )}
        </div>
      )}
    </section>
  );
}
