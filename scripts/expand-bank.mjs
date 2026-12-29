import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = (path) => fs.readFileSync(path, 'utf8');
const course = JSON.parse(read('src/data/course.json'));
const { version } = JSON.parse(read('package.json'));
const sources = JSON.parse(read('src/data/sources.json'));
const products = JSON.parse(read('src/data/productRefs.json'));
// This is an index of subject correspondences, not an answer key.
const historical = [
  'sample-16',
  'sample-04',
  'v2-02-10',
  'field-07',
  'sample-02',
  'sample-19',
  'sample-18',
  'sample-03',
  'sample-11',
  'sample-13',
  'sample-08',
  'sample-01',
  'sample-07',
  'sample-05',
  'sample-10',
];
const labels = 'ABCD';
const number = (n) => String(n).padStart(2, '0');
const drillStyles = new Set([
  '流程排序',
  '数值判断',
  '证据辨析',
  '概念辨析',
  '反向辨析',
  '场景决策',
  '条件判断',
]);

// One authored row = one practice question. Preserve option slots for historical answers.
function parseFile(file, track, chapterNumber) {
  return read(file)
    .trim()
    .split(/\r?\n/)
    .map((row, index) => {
      const where = `${file}:${index + 1}`;
      const fields = row.split('|').map((s) => s.trim());
      assert.ok(
        (track ? fields.length === 15 : [13, 14].includes(fields.length)) && fields.every(Boolean),
        where,
      );
      const [id, subChapter, key, stem] = fields;
      const chapter = course.chapters.find((c) => c.id === Number(subChapter.split('.')[0]));
      assert.ok(chapter && (track || chapter.id === chapterNumber), where);
      if (track) assert.equal(id, track + '-' + number(index + 1), where);
      const style = fields[13];
      if (style) assert.ok(drillStyles.has(style), `${where}: 未知问法 ${style}`);
      const note = chapter.notes.find((n) => n.id === subChapter);
      assert.ok(note, `${where}: 未找到小节 ${subChapter}`);
      assert.ok(/^[ABCD]{1,3}$/.test(key) && [...new Set(key)].sort().join('') === key, where);
      const options = fields.slice(4, 8).map((text, i) => ({
        label: labels[i],
        text,
        reason: fields[i + 9],
      }));
      assert.equal(new Set(options.map((o) => o.text)).size, 4, where);
      assert.equal(new Set(options.map((o) => o.reason)).size, 4, where);
      const category = track
        ? sources[track].title
        : id.startsWith('v2-')
          ? '考纲专项'
          : id.startsWith('case-')
            ? '案例练习'
            : '基础练习';
      return {
        id,
        stem,
        options,
        answer: [...key],
        type: key.length === 1 ? 'single' : 'multiple',
        chapter: chapter.id,
        subChapter,
        tags: [note.title, category, ...(track ? [style] : style ? ['辨析专练', style] : [])],
        ...(track ? { track, focus: fields[14] } : {}),
        ...(historical.includes(id) ? { historical: historical.indexOf(id) + 1 } : {}),
        analysis: fields[8],
        wikiUrl: chapter.url,
        difficulty: track === 'field' ? 3 : category === '基础练习' && key.length === 1 ? 1 : 2,
      };
    });
}
const bank = [
  ...course.chapters.flatMap((c) => parseFile('scripts/data/edited/' + number(c.id) + '.txt', null, c.id)),
  ...['sample', 'dec', 'field'].flatMap((track) =>
    parseFile('scripts/data/transfer/' + track + '.txt', track),
  ),
];
assert.equal(bank.filter((q) => q.historical).length, 15);
assert.equal(new Set(bank.map((q) => q.id)).size, bank.length, '重复题号');
assert.equal(new Set(bank.map((q) => q.stem)).size, bank.length, '重复题干');

function output(path, text) {
  if (process.argv.includes('--check')) {
    assert.ok(read(path) === text, `${path} 与题源不一致，请运行 npm run bank`);
  } else {
    fs.writeFileSync(path, text);
  }
}
output('src/data/questions.json', JSON.stringify(bank, null, 2) + '\n');
// Keep archived question text in a lazy chunk, with just the IDs available for saved-item counts.
const retired = JSON.parse(read('src/data/archive-v2.json'));
output(
  'src/data/archive-ids.json',
  JSON.stringify(
    retired.map((q) => q.id),
    null,
    2,
  ) + '\n',
);

const notes = [
  '# 腾讯云 FDE 备考资料存档',
  `题库 v${version} · 公开考试指南与课程目录核对日期 ${course.reviewed}`,
  '## 认证与考试',
  '- 线下理论，120 分钟，70 / 100 分通过。\n- 单选 40 题，每题 1.5 分；多选 20 题，每题 2 分，错选或漏选不得分。\n- 前十章按考试权重组卷，第 11、12 章为案例和回顾。',
  '本站为原创练习，非官方试题。情境中的限额、时间和阈值仅用于解题，具体产品规格及操作以当期官方课程为准。',
  '## 官方入口',
  course.sources.map(([title, url, desc]) => `- [${title}](${url})。${desc}`).join('\n'),
  '## 公开题型与产品资料',
  '核对范围为公开指南、目录、产品文档、第三方公开考点。未取得官方判分答案。四组练习存在交叉，历史样题索引不增加总题数。',
  ...Object.values(sources).map((ref) => '- [' + ref.label + '](' + ref.url + ')。' + ref.note),
  ...products.map(([id, title, url]) => '- [' + id + ' ' + title + '](' + url + ')'),
  ...course.chapters.flatMap((c) => [
    `## ${number(c.id)} ${c.title}`,
    c.summary,
    `[官方原页](${c.url})` + (c.weight ? ` · 官方权重 ${c.weight}%` : ''),
    ...c.notes.flatMap((n) => [
      `### ${n.id} ${n.title}`,
      '**先回想** ' + n.ask,
      '**核对要点** ' + n.recall,
      n.body,
    ]),
  ]),
  '## 原创练习题与解析',
  `共 ${bank.length} 道。标准全卷按十章权重抽取 60 题。短卷限时 30 分钟，10 单选、5 多选，本站按全卷分数比例折算为每题 6 分与 8 分。搜索“辨析专练”可定位其中的 60 道精选题，答案中的问法标签为本站练习分类。`,
  ...bank.flatMap((q) => {
    const style = q.tags.find((tag) => drillStyles.has(tag));
    const ref = sources[q.track];
    return [
      `### ${q.id} ${q.type === 'single' ? '单选' : '多选'}${ref ? ' · ' + ref.title : style ? ' · 辨析专练' : ''}`,
      q.stem,
      q.options.map((o) => `- ${o.label}. ${o.text}`).join('\n'),
      `**答案：${q.answer.join('、')}**${style ? ` 【${style}】` : ''}`,
      `**关键区别：** ${q.analysis}`,
      q.options
        .map((o) => `- ${o.label}（${q.answer.includes(o.label) ? '应选' : '不选'}）：${o.reason}`)
        .join('\n'),
      ...(ref ? ['[选题参考 · ' + q.focus + '](' + ref.url + ')'] : []),
      ...(q.historical ? ['[历史模拟题考点 ' + q.historical + '](' + sources.history.url + ')'] : []),
      `[考点：第 ${q.subChapter} 节 · ${q.tags[0]}](${q.wikiUrl})`,
    ];
  }),
];
output('public/fde-study-notes.md', notes.join('\n\n') + '\n');
