// Pure regression checks use an isolated in-memory store; no browser/user data is read.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
process.env.TZ = 'Asia/Shanghai';
const scratch = await mkdtemp(resolve(tmpdir(), 'fde-check-'));
let checks = 0;
function test(name, action) { action(); checks++; console.log(`PASS ${name}`); }
class MemoryStorage {
  data = new Map();
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
  clear() { this.data.clear(); }
}
globalThis.localStorage = new MemoryStorage();
globalThis.sessionStorage = new MemoryStorage();
globalThis.window = new EventTarget();
try {
  await build({
    stdin: { contents: `export * from './src/services/date'; export * from './src/services/storage'; export * from './src/services/statsService'; export * from './src/services/studyService'; export * from './src/services/practiceSession'; export * from './src/data'; export * from './src/data/chapters'; export * from './src/data/exam'; export * from './src/services/examService'; export { getExamPool, getQuestionsByIds, getRandomQuestionsFromIds } from './src/services/questionService';`, resolveDir: process.cwd() },
    bundle: true, platform: 'node', format: 'esm', outfile: resolve(scratch, 'services.mjs'), logLevel: 'silent',
  });
  const s = await import(pathToFileURL(resolve(scratch, 'services.mjs')));
  const all = s.getAllQuestions();
  const archive = JSON.parse(await readFile('src/data/archive-v2.json', 'utf8'));
  const first = all[0];
  await build({
    stdin: {
      contents: `
        import { renderToStaticMarkup } from 'react-dom/server';
        import { StaticRouter } from 'react-router-dom/server';
        import QuestionCard from './src/components/question/QuestionCard';
        export const render = (question, showResult, referenceOnly=false, answer=[]) => renderToStaticMarkup(
          <StaticRouter location="/practice">
            <QuestionCard question={question} index={0} total={1} userAnswer={referenceOnly ? question.answer : answer}
              onAnswer={()=>{}} showResult={showResult} referenceOnly={referenceOnly} />
          </StaticRouter>
        );`,
      loader: 'jsx', resolveDir: process.cwd(),
    },
    jsx: 'automatic', bundle: true, platform: 'node', format: 'cjs',
    outfile: resolve(scratch, 'card.cjs'), logLevel: 'silent',
  });
  const { render } = (await import(pathToFileURL(resolve(scratch, 'card.cjs')))).default;
  test('提交前不泄露答案，提交后逐项说明并定位到第 1.2 节', () => {
    const before = render(first, false);
    const after = render(first, true);
    assert.ok(before.replace(/<[^>]+>/g, '').includes(first.stem) && !before.includes('正确答案'));
    for (const option of first.options) {
      assert.ok(!before.includes(option.reason));
      assert.ok(after.includes(option.reason));
    }
    assert.ok(after.includes(first.analysis) && after.includes('第 1.2 节'));
    assert.ok(after.includes('/learn?chapter=1&amp;lesson=1.2'));
    const old = render(archive[0], true, true);
    assert.ok(old.includes('答案回顾') && !old.includes('回答正确'));
  });
  test('多选提交前仅提示规则，复盘区分错选与漏选，未作答不标错选', () => {
    const q = all.find(item => item.type === 'multiple');
    const wrong = q.options.find(o => !q.answer.includes(o.label)).label;
    const answer = [q.answer[0], wrong];
    const before = render(q, false, false, answer);
    assert.ok(before.includes('错选、漏选均不得分'));
    assert.ok(!before.includes(`错选 ${wrong}：`));
    const after = render(q, true, false, answer);
    assert.ok(after.includes(`错选 ${wrong}：`) && after.includes(`应选 ${q.answer[0]}：`));
    for (const missed of q.answer.slice(1)) assert.ok(after.includes(`漏选 ${missed}：`));
    assert.doesNotMatch(render(q, true), /错选|漏选/);
  });
  const now = new Date('2026-11-09T01:00:00+08:00');
  const record = (daysAgo, correct = true) => {
    const date = new Date(now); date.setDate(date.getDate() - daysAgo);
    return { questionId: first.id, userAnswer: first.answer, isCorrect: correct, timestamp: date.getTime(), mode: 'random' };
  };
  test('凌晨按本地日期记录，跨月日期正确', () => {
    assert.equal(s.localDateKey(now), '2026-11-09');
    assert.equal(s.daysAgoKey(1, new Date('2026-11-01T01:00:00+08:00')), '2026-10-31');
  });
  test('新题和复习题互不重叠；不把未做题加入复习', () => {
    const queue = s.buildStudyQueue([record(1)], now);
    assert.equal(queue.covered, 1); assert.equal(queue.unseen.length, all.length - 1);
    assert.deepEqual(queue.due, [first.id]); assert.ok(!queue.unseen.includes(first.id));
    assert.equal(s.buildStudyQueue([], now).due.length, 0);
  });
  test('复习间隔随答对延长，答错重新从 1 天开始', () => {
    assert.equal(s.buildStudyQueue([record(0)], now).due.length, 0);
    assert.equal(s.buildStudyQueue([record(5), record(2)], now).due.length, 0);
    assert.deepEqual(s.buildStudyQueue([record(6), record(3)], now).due, [first.id]);
    assert.deepEqual(s.buildStudyQueue([record(5), record(3), record(1, false)], now).due, [first.id]);
  });
  test('默认数据相互独立，不会在清空后残留内存中的旧记录', () => {
    const records = s.getAnswerRecords(); records.push(record(1));
    assert.equal(s.getAnswerRecords().length, 0);
  });
  test('章节覆盖按去重题目计数，案例题保留在拓展章', () => {
    const caseQuestion = s.getQuestionsByChapter(11)[0];
    s.setField('answerRecords', [record(1), record(0), { ...record(0), questionId: caseQuestion.id }]);
    const stats = s.getStatsData();
    assert.equal(stats.chapterStats[first.chapter].uniqueAnswered, 1);
    assert.equal(stats.chapterStats[11].uniqueAnswered, 1);
  });
  test('12 章 76 节与全库题目均有有效映射和出处', () => {
    assert.equal(s.courseChapters.length, 12);
    assert.equal(s.totalLessons, 76);
    assert.equal(all.length, 353);
    for (const chapter of s.courseChapters) {
      for (const note of chapter.notes) assert.ok(all.some(q=>q.subChapter === note.id), note.id);
    }
    assert.equal(new Set(all.map(q => q.id)).size, all.length);
    assert.equal(new Set(all.map(q => q.stem)).size, all.length);
    for (const question of all) {
      const chapter = s.courseChapters.find(c => c.id === question.chapter);
      assert.ok(chapter.notes.some(n => n.id === question.subChapter));
      assert.equal(question.wikiUrl, chapter.url);
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options.map(o => o.text.trim())).size, 4);
      assert.ok(question.answer.every(a => question.options.some(o => o.label === a)));
      assert.equal(new Set(question.answer).size, question.answer.length);
      assert.ok(question.type === 'single' ? question.answer.length === 1 : question.answer.length >= 2);
      assert.ok(question.analysis);
    }
  });
  test('每题有独立题干、关键区别和四条逐项说明，不再组合多个场景', () => {
    for (const q of all) {
      assert.doesNotMatch(q.stem, /综合复盘（|以下四个独立场景|哪项是最直接的核验依据|此时最合适的做法是哪一项/, q.id);
      assert.ok(q.options.every(o => o.reason?.trim() && o.reason !== o.text), q.id);
      assert.equal(new Set(q.options.map(o => o.reason)).size, 4, q.id);
    }
    assert.equal(first.id, '1-1');
    assert.match(first.stem, /汽车制造企业.*传统项目交付/);
    assert.match(first.options[2].text, /其他工厂/);
  });
  test('全库场景和提问分行，提交后先看关键区别，再看各选项理由', () => {
    for (const q of all) {
      const before = render(q, false);
      const after = render(q, true);
      const prompt = before.match(/<p [^>]*>([^<]*)<\/p><p [^>]*>([^<]*？)<\/p>/u);
      assert.ok(prompt, q.id);
      assert.equal(prompt[1] + prompt[2], q.stem, q.id);
      if (q.type === 'multiple') assert.match(prompt[2], /哪些/, q.id);
      assert.doesNotMatch(prompt[2], /分别支持|至少一项|两方面中的/, q.id);
      assert.ok(!before.includes('关键区别') && !before.includes(q.analysis), q.id);
      assert.ok(after.includes('关键区别') && after.includes(q.analysis), q.id);
      for (const option of q.options) {
        assert.ok(!before.includes(option.reason), q.id);
        assert.ok(after.indexOf(q.analysis) < after.indexOf(option.reason), q.id);
      }
    }
  });
  test('现役与历史存档合计保留 v2 的全部题号、小节和答案位置', () => {
    assert.equal(archive.length, 517);
    const keys = [...all,...archive].map(q => q.id+':'+q.subChapter+':'+q.answer.join('')).sort().join('\n');
    assert.equal(createHash('sha256').update(keys).digest('hex'),
      'fe90160a67cb07f5622adc4236333437239db94a76c1d3f2a409275125ff7672');
  });
  test('旧题收藏、错题和备注可备份，停用题不进入练习或当前章节进度', () => {
    const oldId = archive.find(q => q.tags.includes('综合辨析')).id;
    const saved = s.exportData();
    s.setField('favorites', [oldId,first.id]);
    s.setField('wrongQuestions', [oldId]);
    s.saveNote(oldId,'保留的笔记');
    const backup = s.exportData();
    s.clearAllData();
    assert.ok(s.importData(backup).success);
    assert.ok(s.getFavorites().has(oldId) && s.getWrongQuestions().has(oldId));
    assert.equal(s.getNote(oldId),'保留的笔记');
    assert.deepEqual(s.getQuestionsByIds([...s.getWrongQuestions()]), []);
    assert.deepEqual(s.getRandomQuestionsFromIds([...s.getFavorites()], 2), [first]);
    assert.equal(s.buildStudyQueue([{...record(2),questionId:oldId}], now).covered,0);
    s.clearAllData();
    assert.ok(s.importData(saved).success);
  });
  test('访谈三层包含隐性流程，旧的指标替代说法没有回流', () => {
    const primary = s.getQuestionById('6-1');
    assert.match([primary.options.find(o=>primary.answer.includes(o.label)).text,primary.analysis].join(''), /隐性流程|流程图|流程外|制度外|实际.*做法/);
    assert.match(s.courseChapters[5].notes[0].body,/哪步出问题、谁在用、隐性流程/);
    assert.doesNotMatch(JSON.stringify(all),/定位卡点、实际操作者和成功指标|从流程、使用者和成功指标挖三层|业务人能用一笔真实业务解释可量化的改进/);
  });
  test('专项题覆盖十章全部小节；模考候选单多选题量充足', () => {
    const pool = s.getExamPool();
    const added = pool.filter(q => q.tags.includes('考纲专项'));
    assert.equal(pool.length,330);
    assert.equal(pool.filter(q=>q.type==='multiple').length,140);
    assert.equal(added.length,270);
    for (const chapter of s.courseChapters.slice(0,10)) {
      const questions = added.filter(q => q.chapter === chapter.id);
      assert.equal(questions.length,27);
      assert.equal(questions.filter(q => q.type === 'multiple').length,12);
      for (const note of chapter.notes) assert.ok(questions.some(q => q.subChapter === note.id), note.id);
    }
  });
  test('辨析专练沿用考纲专项题，十章单多选分布与模考一致，提交后才显示问法', () => {
    const drill = all.filter(q => q.tags.includes('辨析专练'));
    assert.equal(drill.length, s.EXAM_QUESTION_COUNT);
    for (const [index, [single, multiple]] of s.EXAM_DISTRIBUTION.entries()) {
      const group = drill.filter(q => q.chapter === index + 1);
      assert.equal(group.filter(q => q.type === 'single').length, single);
      assert.equal(group.filter(q => q.type === 'multiple').length, multiple);
      assert.ok(group.some(q => q.tags.includes('反向辨析')), `第 ${index+1} 章缺反向辨析`);
    }
    for (const q of drill) {
      assert.ok(q.tags.includes('考纲专项'), q.id);
      const style = q.tags.at(-1);
      assert.ok(!render(q, false).includes(style), q.id);
      assert.ok(render(q, true).includes(style), q.id);
    }
  });
  test('单选题避免用最长或最短选项猜答案', () => {
    const pool = s.getExamPool().filter(q=>q.type==='single');
    for (const tag of [null, '基础练习', '考纲专项', '辨析专练']) {
      const group = pool.filter(q=>!tag || q.tags.includes(tag));
      for (const extreme of [Math.max, Math.min]) {
        const hits = group.filter(q=>{
          const lengths = q.options.map(o=>Array.from(o.text).length);
          const target = extreme(...lengths);
          return lengths.filter(l=>l===target).length===1 && q.answer.includes(q.options[lengths.indexOf(target)].label);
        });
        assert.ok(hits.length <= group.length * 0.4, `${tag ?? '模考'} ${extreme.name}: ${hits.length}/${group.length}`);
      }
    }
  });
  test('FDE 模考题型、权重、总分和多选计分匹配', () => {
    const exam = s.generateExam();
    assert.equal(exam.length, 60);
    assert.equal(exam.filter(q => q.type === 'single').length, 40);
    assert.equal(exam.filter(q => q.type === 'multiple').length, 20);
    assert.equal(new Set(exam.map(q => q.id)).size, exam.length);
    assert.ok(exam.every(q => q.chapter <= 10));
    for (const chapter of s.courseChapters.filter(c => c.weight !== null)) {
      assert.equal(exam.filter(q => q.chapter === chapter.id).reduce((sum, q) => sum + s.EXAM_POINTS[q.type], 0), chapter.weight);
    }
    const answers = Object.fromEntries(exam.map(q => [q.id, q.answer]));
    assert.equal(s.calculateScore(exam, answers).score, 100);
    const multi = exam.find(q => q.type === 'multiple');
    answers[multi.id] = multi.answer.slice(0, 1);
    assert.equal(s.calculateScore(exam, answers).score, 98);
    const wrong = multi.options.find(o => !multi.answer.includes(o.label)).label;
    answers[multi.id] = [...multi.answer.slice(1), wrong];
    assert.equal(s.calculateScore(exam, answers).score, 98);
    answers[multi.id] = [...multi.answer, wrong];
    assert.equal(s.calculateScore(exam, answers).score, 98);
  });
  test('连续 100 次组卷，任意连续四卷题号不重复且不混入停用题', () => {
    const history = [];
    for (let i=0; i<100; i++) {
      const paper=s.generateExam();
      assert.equal(paper.length,60);
      history.push({questionIds:paper.map(q=>q.id),answers:{}});
      const ids = history.slice(-4).flatMap(e=>e.questionIds);
      assert.equal(new Set(ids).size,ids.length);
      assert.ok(paper.every(q=>all.includes(q) && !q.tags.includes('综合辨析')));
      s.setField('examHistory',history.slice(-3));
    }
    s.setField('examHistory',[]);
  });
  test('导出含备注和目标，重复导入不重复，备注冲突保留本机', () => {
    s.setField('dailyGoal', 30); s.saveNote(first.id, '本机学习备注');
    const backup = JSON.parse(s.exportData());
    assert.equal(backup.notes[first.id], '本机学习备注'); assert.equal(backup.data.dailyGoal, 30);
    backup.data.answerRecords.push(backup.data.answerRecords[0]);
    backup.notes[first.id] = '其他设备备注'; backup.notes['another-question'] = '新增备注';
    assert.equal(s.importData(JSON.stringify(backup)).success, true);
    assert.equal(s.getAnswerRecords().length, 3);
    assert.equal(s.getNote(first.id), '本机学习备注'); assert.equal(s.getNote('another-question'), '新增备注');
    assert.equal(s.importData(JSON.stringify(backup)).success, true);
    assert.equal(s.getAnswerRecords().length, 3);
  });
  test('课程进度与个人笔记随备份合并', () => {
    s.setField('completedLessons', ['1.1']);
    s.setField('courseNotes', { '1': '本机章节笔记' });
    const backup = JSON.parse(s.exportData());
    backup.data.completedLessons.push('1.2');
    backup.data.courseNotes = { '1': '旧笔记', '2': '另一章的笔记' };
    assert.equal(s.importData(JSON.stringify(backup)).success, true);
    assert.deepEqual(s.getField('completedLessons'), ['1.1', '1.2']);
    assert.deepEqual(s.getField('courseNotes'), { '1': '本机章节笔记', '2': '另一章的笔记' });
  });
  test('旧格式备份兼容，缺少可选字段不会导入失败', () => {
    assert.equal(s.importData(JSON.stringify({ answerRecords: [], wrongQuestions: [], favorites: [] })).success, true);
    assert.equal(s.getNote(first.id), '本机学习备注');
  });
  test('无效记录和备注导入被拒绝，原数据不变', () => {
    const before = s.exportData();
    for (const invalid of [{ answerRecords: [null] }, { notes: { bad: 12 } }, { dailyStats: { '2026-11-09': { answered: 1, correct: 2 } } }]) {
      const backup = JSON.parse(before);
      if (invalid.notes) backup.notes = invalid.notes; else Object.assign(backup.data, invalid);
      assert.equal(s.importData(JSON.stringify(backup)).success, false);
      assert.deepEqual(JSON.parse(s.exportData()).data, JSON.parse(before).data);
    }
  });
  test('刷新续做保留题序、选择、提交状态并过滤失效题目', () => {
    s.saveRandomSession({ questions: [all[2], first], currentIndex: 1, answers: { [first.id]: first.answer }, submitted: [first.id] });
    const restored = s.loadRandomSession();
    assert.deepEqual(restored.questions.map(q => q.id), [all[2].id, first.id]);
    assert.equal(restored.currentIndex, 1); assert.deepEqual(restored.submitted, [first.id]);
    sessionStorage.setItem(s.RANDOM_SESSION_KEY, '{invalid'); assert.equal(s.loadRandomSession(), null);
  });
  test('错题增量保存、去重；答对不删除，仅手动移除且可重新收录', () => {
    localStorage.clear();
    s.recordAnswerResult(record(2, false)); s.recordAnswerResult(record(1, false));
    assert.deepEqual([...s.getWrongQuestions()], [first.id]);
    s.recordAnswerResult(record(0, true));
    assert.deepEqual([...s.getWrongQuestions()], [first.id]);
    const stored = localStorage.getItem('fde-practice-data');
    localStorage.clear(); localStorage.setItem('fde-practice-data', stored);
    assert.deepEqual([...s.getWrongQuestions()], [first.id]);
    s.removeWrongQuestion(first.id); assert.equal(s.getWrongQuestions().size, 0);
    assert.equal(s.getField('wrongQuestions').length, 0);
    s.recordAnswerResult(record(0, false)); assert.equal(s.getWrongQuestions().size, 1);
  });
  test('翻页偏好包含在备份中，合并时保留本机设置', () => {
    s.setField('autoAdvanceOnCorrect', true); const backup = s.exportData();
    localStorage.clear(); assert.equal(s.importData(backup).success, true);
    assert.equal(s.getField('autoAdvanceOnCorrect'), true);
    s.setField('autoAdvanceOnCorrect', false); s.importData(backup);
    assert.equal(s.getField('autoAdvanceOnCorrect'), false);
  });
  test('断签显示归零；当天答题后实时更新统计与连续天数', () => {
    localStorage.clear();
    s.setField('lastStudyDate', '2000-01-01'); s.setField('streakDays', 99);
    assert.equal(s.getCurrentStreak(), 0);
    s.recordDailyAnswer(true);
    assert.equal(s.getTodayStats().answered, 1); assert.equal(s.getCurrentStreak(), 1);
    assert.equal(s.getField('lastStudyDate'), s.localDateKey());
  });
  test('清空覆盖所有学习数据（仅内存测试数据）', () => {
    s.clearAllData(); assert.equal(s.getAnswerRecords().length, 0); assert.equal(s.getDataSummary().notes, 0);
  });
  console.log(`\n${checks} regression checks passed.`);
} finally { await rm(scratch, { recursive: true, force: true }); }
