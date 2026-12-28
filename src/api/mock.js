// 教师端与管理端静态展示版始终使用本地演示数据，无需登录或后端服务。
const KEY = 'ui_preview';

export function isPreview() {
  if (typeof window === 'undefined') return false;
  if (window.__ZHIJI_PORTAL__ === 'teacher' || window.__ZHIJI_PORTAL__ === 'admin') {
    sessionStorage.setItem(KEY, '1');
    return true;
  }
  const q = new URLSearchParams(window.location.search);
  if (q.get('preview') === '1') { sessionStorage.setItem(KEY, '1'); return true; }
  if (q.get('preview') === '0') { sessionStorage.removeItem(KEY); return false; }
  return sessionStorage.getItem(KEY) === '1';
}

const STUDENTS = [
  { id: 1, name: '李思琪', grade: '三年级', classId: 1, subjects: ['math', 'chinese'] },
  { id: 2, name: '王梓辰', grade: '三年级', classId: 1, subjects: ['math'] },
  { id: 3, name: '陈雨桐', grade: '四年级', classId: 1, subjects: ['chinese', 'english'] },
  { id: 4, name: '刘一诺', grade: '三年级', classId: 1, subjects: ['english'] },
  { id: 5, name: '赵子墨', grade: '四年级', classId: 1, subjects: ['math', 'english'] },
];

const TAGS = {
  math: [
    { id: 101, tag_name: '进位与退位', tag_code: 'M-K-01', dimension: 'knowledge', definition: '20以内/百以内进退位计算' },
    { id: 102, tag_name: '乘法口诀', tag_code: 'M-K-02', dimension: 'knowledge', definition: '表内乘法记忆与运用' },
    { id: 103, tag_name: '应用题理解', tag_code: 'M-K-03', dimension: 'knowledge', definition: '两步应用题题意转化' },
    { id: 104, tag_name: '图形周长', tag_code: 'M-K-04', dimension: 'knowledge', definition: '长方形正方形周长计算' },
    { id: 105, tag_name: '单位换算', tag_code: 'M-K-05', dimension: 'knowledge', definition: '长度/重量单位换算' },
    { id: 111, tag_name: '概念不清', tag_code: 'M-R-01', dimension: 'reason', definition: '对知识点本身理解不到位' },
    { id: 112, tag_name: '审题偏差', tag_code: 'M-R-02', dimension: 'reason', definition: '漏看条件或误解题意' },
    { id: 113, tag_name: '计算粗心', tag_code: 'M-R-03', dimension: 'reason', definition: '会但算错' },
    { id: 121, tag_name: '书写潦草', tag_code: 'M-H-01', dimension: 'habit', definition: '' },
    { id: 122, tag_name: '不打草稿', tag_code: 'M-H-02', dimension: 'habit', definition: '' },
    { id: 123, tag_name: '不检查', tag_code: 'M-H-03', dimension: 'habit', definition: '' },
  ],
  chinese: [
    { id: 201, tag_name: '字词书写', tag_code: 'C-K-01', dimension: 'knowledge', definition: '生字笔顺与间架结构' },
    { id: 202, tag_name: '词语理解', tag_code: 'C-K-02', dimension: 'knowledge', definition: '近反义词与语境词义' },
    { id: 203, tag_name: '阅读理解', tag_code: 'C-K-03', dimension: 'knowledge', definition: '段落大意与细节提取' },
    { id: 211, tag_name: '积累不足', tag_code: 'C-R-01', dimension: 'reason', definition: '字词量少' },
    { id: 212, tag_name: '审题偏差', tag_code: 'C-R-02', dimension: 'reason', definition: '' },
    { id: 221, tag_name: '书写潦草', tag_code: 'C-H-01', dimension: 'habit', definition: '' },
    { id: 222, tag_name: '不检查', tag_code: 'C-H-02', dimension: 'habit', definition: '' },
  ],
  english: [
    { id: 301, tag_name: '单词拼写', tag_code: 'E-K-01', dimension: 'knowledge', definition: '课本四会单词' },
    { id: 302, tag_name: '时态运用', tag_code: 'E-K-02', dimension: 'knowledge', definition: '一般现在时/现在进行时' },
    { id: 311, tag_name: '记忆不牢', tag_code: 'E-R-01', dimension: 'reason', definition: '' },
    { id: 312, tag_name: '审题偏差', tag_code: 'E-R-02', dimension: 'reason', definition: '' },
    { id: 321, tag_name: '不检查', tag_code: 'E-H-01', dimension: 'habit', definition: '' },
  ],
};

const REPORTS = [
  { id: 1, studentId: 1, name: '李思琪', clazz: '3班', week_start: '11月3日', week_end: '11月9日', status: 'pending' },
  { id: 2, studentId: 2, name: '王梓辰', clazz: '3班', week_start: '11月3日', week_end: '11月9日', status: 'pending' },
  { id: 3, studentId: 3, name: '陈雨桐', clazz: '5班', week_start: '11月3日', week_end: '11月9日', status: 'pending' },
  { id: 4, studentId: 4, name: '刘一诺', clazz: '3班', week_start: '10月27日', week_end: '11月2日', status: 'approved' },
  { id: 5, studentId: 5, name: '赵子墨', clazz: '8班', week_start: '10月27日', week_end: '11月2日', status: 'approved' },
];

// 教师工作台关注提示（可变，审核通过后同步写入）
const PROMPTS = [
  { id: 1, message: '李思琪「进位与退位」近两周出现 4 次，建议安排一次专项巩固。', teacher_feedback: null },
  { id: 2, message: '王梓辰「审题偏差」本周新增 2 次，建议关注读题习惯。', teacher_feedback: null },
];

// 教师资料（个人信息页）
const PROFILE = { id: 1, name: '王老师', grade: '三年级', subject: '数学', clazz: '3班' };

// 根据请求路径返回 mock 数据；返回 undefined 表示无匹配
export function mockRequest(path, { method = 'GET', body } = {}) {
  if (path === '/auth/login') {
    return { token: 'preview-token', id: 1, role: 'teacher', username: 'teacher01' };
  }
  if (path === '/teacher/profile' && method === 'GET') return PROFILE;
  if (path === '/teacher/profile' && method === 'PUT' && body) {
    Object.assign(PROFILE, body);
    return PROFILE;
  }
  if (path === '/students' && method === 'GET') return STUDENTS;
  if (path === '/students' && method === 'POST') return { id: 99, ok: true };
  if (/^\/students\/\d+$/.test(path) && method === 'DELETE') return { ok: true };
  if (/^\/students\/\d+\/subject-status$/.test(path)) {
    const sid = Number(path.match(/\d+/)[0]);
    // 按学生错开录入状态，便于展示待录入/已录入互补
    const PATTERNS = {
      1: { chinese: true, math: false, english: false },
      2: { chinese: true, math: true, english: true },
      3: { chinese: false, math: false, english: false },
      4: { chinese: true, math: false, english: true },
      5: { chinese: false, math: false, english: true },
    };
    const p = PATTERNS[sid] || PATTERNS[3];
    return Object.keys(p).map((subject) => ({ subject, recorded: p[subject] }));
  }
  if (/^\/students\/\d+\/photos$/.test(path)) {
    return [
      { id: 11, subject: 'math', rawUrl: 'demo://1' },
      { id: 12, subject: 'math', rawUrl: 'demo://2' },
      { id: 13, subject: 'chinese', rawUrl: 'demo://3' },
    ];
  }
  if (path.startsWith('/tags') && method === 'GET') {
    const subject = new URLSearchParams(path.split('?')[1] || '').get('subject') || 'math';
    return TAGS[subject] || TAGS.math;
  }
  // 管理端追加标签：写入标签仓库，教师端录入表单与独立标注页同步可见
  if (path === '/admin/dictionaries' && method === 'POST' && body) {
    const subject = body.subject || 'math';
    const tag = { id: Date.now(), tag_name: body.tag_name, tag_code: body.tag_code || 'CUSTOM', dimension: body.dimension || 'knowledge', definition: body.definition || '' };
    (TAGS[subject] = TAGS[subject] || []).push(tag);
    return tag;
  }
  if (path === '/teacher/prompts' && method === 'GET') return PROMPTS;
  if (path === '/teacher/prompts' && method === 'POST' && body && body.message) {
    const p = { id: Date.now(), message: body.message, teacher_feedback: null };
    PROMPTS.unshift(p);
    return p;
  }
  if (/^\/teacher\/prompts\/\d+\/feedback$/.test(path)) return { ok: true };
  if (path === '/teacher/weekly-reports') {
    // 教师端周报列表：每名学生本周摘要
    return STUDENTS.map((s, i) => ({
      studentId: s.id,
      name: s.name,
      grade: s.grade,
      recordedDays: [4, 5, 2, 3, 5][i],
      photoCount: [7, 9, 3, 5, 8][i],
      tagCount: [3, 0, 1, 2, 4][i],
      status: i === 1 ? '已生成' : '进行中',
    }));
  }
  if (/^\/teacher\/weekly-reports\/\d+$/.test(path)) {
    const sid = Number(path.match(/\d+/)[0]);
    const stu = STUDENTS.find((s) => s.id === sid) || STUDENTS[0];
    return {
      studentId: stu.id,
      name: stu.name,
      week: '11月3日至11月9日',
      days: [
        { date: '11月3日 周一', iso: '2026-11-03', items: [
          { subject: 'math', photos: 2, tags: ['进位与退位', '计算粗心'], comment: '竖式重新演算并当面订正 2 次。' },
          { subject: 'chinese', photos: 1, tags: [], comment: '' },
        ] },
        { date: '11月4日 周二', iso: '2026-11-04', items: [
          { subject: 'math', photos: 1, tags: ['审题偏差'], comment: '读题圈画条件后再列式。' },
        ] },
        { date: '11月5日 周三', iso: '2026-11-05', items: [
          { subject: 'math', photos: 2, tags: [], comment: '' },
          { subject: 'chinese', photos: 1, tags: ['字词书写'], comment: '生字描红 2 行，注意间架结构。' },
          { subject: 'english', photos: 1, tags: [], comment: '' },
        ] },
        { date: '11月6日 周四', iso: '2026-11-06', items: [
          { subject: 'math', photos: 1, tags: ['进位与退位'], comment: '抽查 10 道口算，正确 9 道。' },
        ] },
      ],
    };
  }
  if (path === '/internal/reports' && method === 'GET') return REPORTS;
  if (/^\/internal\/reports\/\d+\/approve$/.test(path)) {
    const rid = Number(path.match(/\d+/)[0]);
    const r = REPORTS.find((x) => x.id === rid);
    if (r) r.status = 'approved';
    return { ok: true };
  }
  if (/^\/reports\/\d+\/weekly$/.test(path)) {
    return {
      action: '本周针对「进位与退位」用竖式重新演算并当面订正 2 次；每天课后抽查 5 道口算。',
      change: '「进位与退位」：上周 3 次 → 本周 1 次；课堂订正后能独立完成同类题。',
      nextStep: '在家每天练习 10 道竖式计算；下周四、周五老师各抽查一次。',
    };
  }
  if (path === '/admin/calibration') return { rate: 76, total: 25, consistent: 19 };
  if (path === '/error-records' && method === 'POST') return { id: 1001, ok: true };
  if (path === '/photos' && method === 'POST') return { id: 2001, ok: true };
  return {};
}
