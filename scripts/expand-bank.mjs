import fs from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const read = path => fs.readFileSync(path, 'utf8');
const course = JSON.parse(read('src/data/course.json'));
const target = 'src/data/questions.json';
const bank = [];
const orders = JSON.parse(read('scripts/data/legacy-order.json'));
const version = JSON.parse(read('package.json')).version;
function source(file, width) {
  return read('scripts/data/'+file).trim().split(/\r?\n/).map((row, index) => {
    const fields = row.split('|').map(field => field.trim());
    assert.ok(fields.length === width && fields.every(Boolean), `${file}:${index+1}`);
    return fields;
  });
}
const rows = source('lesson-cases.txt', 6);
const lessons = course.chapters.flatMap(chapter => chapter.notes.map(note => ({chapter,note})));
assert.equal(rows.length, lessons.length);
const cases = lessons.map(({chapter,note}, i) => {
  assert.equal(rows[i].length, 6, note.id);
  const [scene, action, ...rest] = rows[i];
  return {chapter,note,scene,action,wrong:rest.slice(0,3),evidence:rest[3]};
});
const hash = text => createHash('sha256').update(text).digest('hex');
// 旧版按选项文本排序，改写一个字就可能改变历史答案。固定旧题排列，新题只按 ID 和原始槽位排序。
function ordered(items, id) {
  if (id.startsWith('case-')) {
    const order = orders[id];
    assert.equal([...order].sort().join(''), '0123', id);
    return [...order].map(i => items[i]);
  }
  if (!id.startsWith('v2-')) return items;
  return [0,1,2,3].sort((a,b) => hash(id+a).localeCompare(hash(id+b))).map(i => items[i]);
}
const labels = 'ABCD';
const choice = (text,valid=false,reason='') => ({text,valid,reason});
function add(c,id,stem,items,analysis,category,related=[]) {
  const options = ordered(items,id);
  assert.equal(new Set(options.map(item => item.text)).size, 4, id);
  const answers = options.flatMap((item,i)=>item.valid?[labels[i]]:[]);
  bank.push({id,stem,options:options.map((item,i)=>({label:labels[i],text:item.text})),answer:answers,
    type:answers.length===1?'single':'multiple',chapter:c.chapter.id,subChapter:c.note.id,tags:[c.note.title,category].filter(Boolean),
    analysis:[analysis,...options.map((item,i)=>item.reason ? labels[i]+'．'+item.reason:'')].filter(Boolean).join('\n'),
    wikiUrl:c.chapter.url,difficulty:category==='综合辨析'?3:(!category && answers.length===1?1:2),
    relatedLessons:category ? related.map(k=>k.note.id) : undefined});
}
function authored(id, [lesson, stem, key, a, b, c, d, reason], category) {
  const topic = cases.find(c => c.note.id === lesson);
  assert.ok(topic && /^[ABCD]{1,3}$/.test(key) && new Set(key).size === key.length, id);
  const items = [a,b,c,d].map((text,i) => choice(text,key.includes(labels[i])));
  add(topic,id,stem,items,reason,category);
}
for (const [id, ...row] of source('base.txt', 9)) authored(id, row);
const transfers = source('transfer-cases.txt', 8);
assert.equal(transfers.length, lessons.length);
for (const [index, row] of transfers.entries()) {
  assert.equal(row[0], cases[index].note.id);
  authored('case-'+row[0]+'-transfer',row,'考点应用');
}
for (const c of cases) {
  const id='case-'+c.note.id;
  add(c,id+'-action',c.scene+'。此时最合适的做法是哪一项？',
    [choice(c.action,true),...c.wrong.map(x=>choice(x))],c.note.body+' 可据此检查：'+c.evidence+'。','现场决策');
  const otherEvidence = cases.filter(k => k.chapter.id===c.chapter.id && k!==c)
    .sort((a,b)=>hash(id+a.note.id).localeCompare(hash(id+b.note.id))).slice(0,3);
  add(c,id+'-evidence',c.scene+'。针对「'+c.note.title+'」，哪项是最直接的核验依据？',
    [choice(c.evidence,true),...otherEvidence.map(k=>choice(k.evidence,false,'该证据主要验证「'+k.note.title+'」。'))],
    '本题检验「'+c.note.title+'」。应核对实际效果：'+c.evidence+'。'+c.note.body,'验收证据');
}
// Four different reviews per lead lesson. Each combines four distinct cases.
// Nearby chapters supply supporting judgments. No four-case set repeats.
const used = new Set();
for (const c of cases) {
  const candidates=cases.filter(other=>other!==c&&Math.abs(other.chapter.id-c.chapter.id)<=2);
  for(let variant=0;variant<4;variant++){
    const id='case-'+c.note.id+'-review-'+(variant+1);
    let group;
    for(let trial=0;trial<1000;trial++){
      const sorted=[...candidates].sort((a,b)=>hash(id+trial+a.note.id).localeCompare(hash(id+trial+b.note.id)));
      group=[c,...sorted.slice(0,3)];
      const key=group.map(k=>k.note.id).sort().join('/');
      if(!used.has(key)){used.add(key);break;}
      group=null;
    }
    assert.ok(group);
    const order=[0,1,2,3].sort((a,b)=>hash(id+'truth'+a).localeCompare(hash(id+'truth'+b)));
    const valid=new Set(order.slice(0,variant%2===0?2:3));
    const items=group.map((k,i)=>{
      const yes=valid.has(i);
      const proposed=yes?k.action:k.wrong[(variant+i)%3];
      return choice(k.scene+'。团队决定：'+proposed+'。',yes,
        '第 '+k.note.id+' 节「'+k.note.title+'」：'+(yes?'符合该场景要求。':'此处理不合适。应'+k.action+'。')+'核查依据为'+k.evidence+'。');
    });
    add(c,id,'综合复盘（'+group.map(k=>k.note.title).join('、')+'）。以下四个独立场景中，哪些处理符合课程要求？',
      items,'逐项对照各自的业务约束与验收依据。','综合辨析',group);
  }
}
assert.equal(bank.length,600);
for (const file of fs.readdirSync('scripts/data/v2').filter(f => f.endsWith('.txt')).sort()) {
  for (const [id, ...row] of source('v2/'+file, 9)) {
    assert.ok(id.startsWith('v2-'), id);
    authored(id, row, '考纲专项');
  }
}
assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
assert.equal(new Set(bank.map(q=>q.stem)).size,bank.length);
assert.equal(used.size,304);
function output(path, text) {
  if (process.argv.includes('--check')) {
    assert.ok(read(path) === text, `${path} 与题源不一致，请运行 npm run bank`);
  } else {
    fs.writeFileSync(path, text);
  }
}
output(target,JSON.stringify(bank,null,2)+'\n');
const archive='public/fde-study-notes.md';
const intro = [
  '# 腾讯云 FDE 备考资料存档',
  `题库 v${version} · 公开考试指南与课程目录核对日期 ${course.reviewed}`,
  '## 认证与考试',
  '- 线下理论，120 分钟，70 / 100 分通过。\n- 单选 40 题，每题 1.5 分；多选 20 题，每题 2 分，错选或漏选不得分。\n- 前十章按考试权重组卷，第 11、12 章为案例和回顾。',
  '本站为原创练习，非官方试题。情境中的限额、时间和阈值仅用于解题，具体产品规格及操作以当期官方课程为准。',
  '## 官方入口',
  course.sources.map(([title,url,desc])=>`- [${title}](${url})。${desc}`).join('\n'),
  ...course.chapters.flatMap(c => [
    `## ${String(c.id).padStart(2,'0')} ${c.title}`, c.summary,
    `[官方原页](${c.url})` + (c.weight ? ` · 官方权重 ${c.weight}%` : ''),
    ...c.notes.flatMap(n => [`### ${n.id} ${n.title}`, n.body])
  ]),
  '## 原创练习题与解析',
  `共 ${bank.length} 道。每套模考按十章权重抽取 60 题。`,
].join('\n\n');
const entries=bank.map(q=>['### '+q.id+' '+(q.type==='single'?'单选':'多选'),'',
  q.stem,'',...q.options.map(o=>'- '+o.label+'. '+o.text),'','答案 '+q.answer.join('、')+'。',q.analysis,'',
  '[官方课程]('+q.wikiUrl+')'].join('\n'));
output(archive,intro+'\n\n'+entries.join('\n\n')+'\n');
