// 教师端与管理端静态展示版始终使用本地演示数据，无需登录或后端服务。
const KEY = 'ui_preview';
const STORAGE_KEY = 'zhiji_demo_state_v2';
const SUBJECTS = ['chinese', 'math', 'english'];
const BASE_DATES = ['2026-11-06', '2026-11-05', '2026-11-04', '2026-11-03'];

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

function demoPhoto(label, color = '#4255FF') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360"><rect width="480" height="360" rx="24" fill="#F0F0FE"/><rect x="48" y="38" width="384" height="284" rx="16" fill="#fff" stroke="#DDE1F2" stroke-width="3"/><path d="M92 112h296M92 158h250M92 204h280M92 250h190" stroke="#D8DCF0" stroke-width="12" stroke-linecap="round"/><rect x="132" y="142" width="216" height="58" rx="29" fill="${color}"/><text x="240" y="181" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#fff">${label}</text></svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function createInitialState() {
  const photos = [
    { id: 11, studentId: 1, subject: 'math', shootDate: '2026-11-03', url: demoPhoto('数学作业 1') },
    { id: 12, studentId: 1, subject: 'math', shootDate: '2026-11-03', url: demoPhoto('数学作业 2', '#64748B') },
    { id: 13, studentId: 1, subject: 'chinese', shootDate: '2026-11-05', url: demoPhoto('语文作业 1', '#7C3AED') },
    { id: 14, studentId: 1, subject: 'math', shootDate: '2026-11-04', url: demoPhoto('数学作业 3', '#0F766E') },
    { id: 15, studentId: 1, subject: 'math', shootDate: '2026-11-05', url: demoPhoto('数学作业 4', '#2563EB') },
    { id: 16, studentId: 1, subject: 'english', shootDate: '2026-11-05', url: demoPhoto('英语作业 1', '#D97706') },
    { id: 17, studentId: 1, subject: 'math', shootDate: '2026-11-06', url: demoPhoto('数学作业 5', '#9333EA') },
    { id: 18, studentId: 1, subject: 'chinese', shootDate: '2026-11-03', url: demoPhoto('语文作业 2', '#BE123C') },
    { id: 19, studentId: 1, subject: 'math', shootDate: '2026-11-05', url: demoPhoto('数学作业 6', '#4F46E5') },
    { id: 21, studentId: 2, subject: 'chinese', shootDate: '2026-11-05', url: demoPhoto('语文作业 3', '#7C3AED') },
  ];
  return {
    students: [
      { id: 1, name: '李思琪', grade: '三年级', classId: 1, subjects: ['math', 'chinese'] },
      { id: 2, name: '王梓辰', grade: '三年级', classId: 1, subjects: ['math'] },
      { id: 3, name: '陈雨桐', grade: '四年级', classId: 1, subjects: ['chinese', 'english'] },
      { id: 4, name: '刘一诺', grade: '三年级', classId: 1, subjects: ['english'] },
      { id: 5, name: '赵子墨', grade: '四年级', classId: 1, subjects: ['math', 'english'] },
    ],
    tags: {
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
    },
    photos,
    errors: [
      { id: 1042, studentId: 1, recordDate: '2026-11-03', subject: 'math', primaryTagId: 101, reasonTagId: 113, habitTagId: 122, actionText: '竖式重新演算并当面订正 2 次。' },
      { id: 1043, studentId: 1, recordDate: '2026-11-04', subject: 'math', primaryTagId: null, reasonTagId: 112, habitTagId: null, actionText: '读题圈画条件后再列式。' },
      { id: 1044, studentId: 1, recordDate: '2026-11-06', subject: 'math', primaryTagId: 101, reasonTagId: null, habitTagId: null, actionText: '抽查 10 道口算，正确 9 道。' },
      { id: 1045, studentId: 2, recordDate: '2026-11-05', subject: 'chinese', primaryTagId: 201, reasonTagId: 211, habitTagId: 221, actionText: '生字描红 2 行，注意间架结构。' },
      { id: 1046, studentId: 1, recordDate: '2026-11-05', subject: 'chinese', primaryTagId: 201, reasonTagId: 211, habitTagId: 221, actionText: '生字描红 2 行，注意间架结构。' },
    ],
    calibrationPending: [
      { id: 1042, studentId: 1, subject: 'math', name: '李思琪', recordDate: '2026-11-03', primaryTagId: 101, primaryTagName: '进位与退位' },
      { id: 1045, studentId: 2, subject: 'chinese', name: '王梓辰', recordDate: '2026-11-05', primaryTagId: 201, primaryTagName: '字词书写' },
    ],
    calibrationReviewed: [
      { id: 1038, studentId: 3, subject: 'chinese', name: '陈雨桐', recordDate: '2026-11-02', originalTag: '阅读理解', reviewedTag: '阅读理解', isConsistent: true },
      { id: 1039, studentId: 4, subject: 'english', name: '刘一诺', recordDate: '2026-11-02', originalTag: '单词拼写', reviewedTag: '时态运用', isConsistent: false },
      { id: 1040, studentId: 5, subject: 'math', name: '赵子墨', recordDate: '2026-11-02', originalTag: '乘法口诀', reviewedTag: '乘法口诀', isConsistent: true },
    ],
    reports: [
      { id: 1, studentId: 1, name: '李思琪', clazz: '3班', week_start: '11月3日', week_end: '11月9日', status: 'pending' },
      { id: 2, studentId: 2, name: '王梓辰', clazz: '3班', week_start: '11月3日', week_end: '11月9日', status: 'pending' },
      { id: 3, studentId: 3, name: '陈雨桐', clazz: '5班', week_start: '11月3日', week_end: '11月9日', status: 'pending' },
      { id: 4, studentId: 4, name: '刘一诺', clazz: '3班', week_start: '10月27日', week_end: '11月2日', status: 'approved' },
      { id: 5, studentId: 5, name: '赵子墨', clazz: '8班', week_start: '10月27日', week_end: '11月2日', status: 'approved' },
    ],
    prompts: [
      { id: 1, message: '李思琪「进位与退位」近两周出现 4 次，建议安排一次专项巩固。', teacher_feedback: null },
      { id: 2, message: '王梓辰「审题偏差」本周新增 2 次，建议关注读题习惯。', teacher_feedback: null },
    ],
    profile: { id: 1, name: '王老师', grade: '三年级', subject: '数学', clazz: '3班' },
  };
}

function getState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  const state = createInitialState();
  saveState(state);
  return state;
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function tagName(state, subject, dimension, id) {
  return (state.tags[subject] || []).find((t) => t.id === id && t.dimension === dimension)?.tag_name || '';
}

function dateLabel(iso) {
  const d = new Date(iso + 'T00:00:00');
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + week;
}

function weeklyDays(state, studentId) {
  const dates = [...new Set([
    ...BASE_DATES,
    ...state.photos.filter((p) => p.studentId === studentId).map((p) => p.shootDate),
    ...state.errors.filter((r) => r.studentId === studentId).map((r) => r.recordDate),
  ].filter(Boolean))].sort().reverse();
  return dates.map((iso) => {
    const items = SUBJECTS.map((subject) => {
      const photos = state.photos.filter((p) => p.studentId === studentId && p.subject === subject && p.shootDate === iso);
      const records = state.errors.filter((r) => r.studentId === studentId && r.subject === subject && r.recordDate === iso);
      if (!photos.length && !records.length) return null;
      const names = (dimension, field) => records.map((r) => tagName(state, subject, dimension, r[field])).filter(Boolean);
      const comments = [...new Set(records.map((r) => r.actionText).filter(Boolean))];
      return {
        subject,
        photos: photos.length,
        photoUrls: photos.map((p) => p.url || p.raw_url || p.rawUrl || ''),
        tags: names('knowledge', 'primaryTagId'),
        reasonTags: names('reason', 'reasonTagId'),
        habitTags: names('habit', 'habitTagId'),
        comment: comments.join('；'),
      };
    }).filter(Boolean);
    return { date: dateLabel(iso), iso, items };
  }).filter((d) => d.items.length);
}

function calibrationStats(state) {
  const total = state.calibrationReviewed.length;
  const consistent = state.calibrationReviewed.filter((r) => r.isConsistent).length;
  return { rate: total ? Math.round(consistent * 100 / total) : 0, total, consistent };
}

export function mockRequest(path, { method = 'GET', body } = {}) {
  const state = getState();

  if (path === '/auth/login') return { token: 'preview-token', id: 1, role: 'teacher', username: 'teacher01' };
  if (path === '/teacher/profile' && method === 'GET') return state.profile;
  if (path === '/teacher/profile' && method === 'PUT' && body) {
    Object.assign(state.profile, body);
    saveState(state);
    return state.profile;
  }

  if (path === '/students' && method === 'GET') return state.students;
  if (path === '/students' && method === 'POST' && body) {
    const student = { id: Date.now(), name: body.name, grade: body.grade || '三年级', classId: body.classId || 1, subjects: body.subjects || [] };
    state.students.push(student);
    saveState(state);
    return student;
  }
  if (/^\/students\/\d+$/.test(path) && method === 'DELETE') {
    const sid = Number(path.match(/\d+/)[0]);
    state.students = state.students.filter((s) => s.id !== sid);
    state.photos = state.photos.filter((p) => p.studentId !== sid);
    state.errors = state.errors.filter((r) => r.studentId !== sid);
    saveState(state);
    return { ok: true };
  }
  if (/^\/students\/\d+\/subject-status$/.test(path)) {
    const sid = Number(path.match(/\d+/)[0]);
    const patterns = {
      1: { chinese: true, math: false, english: false },
      2: { chinese: true, math: true, english: true },
      3: { chinese: false, math: false, english: false },
      4: { chinese: true, math: false, english: true },
      5: { chinese: false, math: false, english: true },
    };
    const pattern = patterns[sid] || { chinese: false, math: false, english: false };
    return SUBJECTS.map((subject) => ({
      subject,
      recorded: pattern[subject] || state.photos.some((p) => p.studentId === sid && p.subject === subject) || state.errors.some((r) => r.studentId === sid && r.subject === subject),
    }));
  }
  if (/^\/students\/\d+\/photos\/\d+$/.test(path) && method === 'DELETE') {
    const parts = path.split('/');
    const sid = Number(parts[2]);
    const photoId = Number(parts[4]);
    state.photos = state.photos.filter((p) => !(p.studentId === sid && p.id === photoId));
    saveState(state);
    return { ok: true };
  }
  if (/^\/students\/\d+\/photos$/.test(path) && method === 'GET') {
    const sid = Number(path.match(/\d+/)[0]);
    return state.photos.filter((p) => p.studentId === sid);
  }

  if (path.startsWith('/tags') && method === 'GET') {
    const subject = new URLSearchParams(path.split('?')[1] || '').get('subject') || 'math';
    return state.tags[subject] || [];
  }
  if (path === '/admin/dictionaries' && method === 'POST' && body) {
    const subject = body.subject || 'math';
    const tag = { id: Date.now(), tag_name: body.tag_name, tag_code: body.tag_code || 'CUSTOM', dimension: body.dimension || 'knowledge', definition: body.definition || '' };
    (state.tags[subject] = state.tags[subject] || []).push(tag);
    saveState(state);
    return tag;
  }

  if (path === '/teacher/prompts' && method === 'GET') return state.prompts;
  if (path === '/teacher/prompts' && method === 'POST' && body && body.message) {
    const prompt = { id: Date.now(), message: body.message, teacher_feedback: null };
    state.prompts.unshift(prompt);
    saveState(state);
    return prompt;
  }
  if (/^\/teacher\/prompts\/\d+\/feedback$/.test(path) && method === 'POST') {
    const id = Number(path.match(/\d+/)[0]);
    const prompt = state.prompts.find((p) => p.id === id);
    if (prompt) prompt.teacher_feedback = body?.feedback || 'handled';
    saveState(state);
    return { ok: true };
  }

  if (path === '/teacher/weekly-reports' && method === 'GET') {
    return state.students.map((student, index) => ({
      studentId: student.id,
      name: student.name,
      grade: student.grade,
      recordedDays: [4, 5, 2, 3, 5][index] || 1,
      photoCount: state.photos.filter((p) => p.studentId === student.id).length,
      tagCount: state.errors.filter((r) => r.studentId === student.id).length,
      status: index === 1 ? '已生成' : '进行中',
    }));
  }
  if (/^\/teacher\/weekly-reports\/\d+(\/days)?$/.test(path) && method === 'GET') {
    const sid = Number(path.match(/\d+/)[0]);
    const student = state.students.find((s) => s.id === sid) || state.students[0];
    return {
      studentId: sid,
      name: student?.name || '学生',
      week: '11月3日至11月9日',
      days: student ? weeklyDays(state, sid) : [],
    };
  }

  if (path === '/internal/reports' && method === 'GET') return state.reports;
  if (/^\/internal\/reports\/\d+\/approve$/.test(path) && method === 'POST') {
    const id = Number(path.match(/\d+/)[0]);
    const report = state.reports.find((r) => r.id === id);
    if (report) report.status = 'approved';
    saveState(state);
    return { ok: true };
  }
  if (/^\/reports\/\d+\/weekly$/.test(path)) {
    return {
      action: '本周针对「进位与退位」用竖式重新演算并当面订正 2 次；每天课后抽查 5 道口算。',
      change: '「进位与退位」：上周 3 次 → 本周 1 次；课堂订正后能独立完成同类题。',
      nextStep: '在家每天练习 10 道竖式计算；下周四、周五老师各抽查一次。',
    };
  }

  if (path === '/admin/calibration' && method === 'GET') return calibrationStats(state);
  if (path === '/admin/calibration/pending' && method === 'GET') {
    return state.calibrationPending.map((r) => ({ ...r, ch: r.name[0] || '生' }));
  }
  if (path === '/admin/calibration/reviewed' && method === 'GET') {
    return state.calibrationReviewed.map((r) => ({ ...r, ch: r.name[0] || '生' }));
  }
  if (path === '/admin/calibration' && method === 'POST' && body) {
    const index = state.calibrationPending.findIndex((r) => r.id === Number(body.errorRecordId));
    if (index < 0) throw new Error('该记录已完成复核或不存在');
    const pending = state.calibrationPending[index];
    const reviewedTag = tagName(state, pending.subject, 'knowledge', Number(body.reviewedTagId));
    const reviewed = {
      ...pending,
      originalTag: pending.primaryTagName,
      reviewedTag,
      isConsistent: !!body.isConsistent,
    };
    state.calibrationPending.splice(index, 1);
    state.calibrationReviewed.unshift(reviewed);
    saveState(state);
    return reviewed;
  }

  if (path === '/error-records' && method === 'POST' && body) {
    const record = { id: Date.now() + Math.floor(Math.random() * 1000), ...body };
    state.errors.push(record);
    saveState(state);
    return record;
  }
  if (path === '/photos' && method === 'POST' && body) {
    const photo = {
      id: Date.now(),
      studentId: Number(body.studentId),
      subject: body.subject,
      shootDate: body.shootDate || new Date().toISOString().slice(0, 10),
      url: body.rawUrl || body.url || '',
    };
    state.photos.push(photo);
    saveState(state);
    return photo;
  }

  throw new Error('演示数据未支持接口：' + method + ' ' + path);
}
