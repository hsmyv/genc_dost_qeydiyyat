const db = window.supabase.createClient('https://copekdsrirdjbimqvhle.supabase.co', 'sb_publishable_0GHV14iDhhwDZliBD4h6yQ_YR6oKzdt');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const L = 'A-Za-zƏəĞğİıÖöŞşÜüÇç', STEPS = ['pills-sexsi', 'pills-tehsil', 'pills-fayl'];
let C = [], step = 0, done = 0, finError = '';
const cat = c => C.filter(x => x.category === c).sort((a, b) => (a.sort_order - b.sort_order) || a.name.localeCompare(b.name, 'az'));
const byId = id => C.find(x => String(x.id) === String(id));
const fill = (el, items, key = 'id', ph = '-Seçim edin-') => { el.replaceChildren(new Option(ph, ''), ...items.map(x => new Option(x.name, x[key]))); };
const phone = v => v.replace(/\D/g, '').replace(/^0/, '994');
const v = id => $('#' + id).value.trim();

const PILLAR = {
  general: { name: 'Ümumi təhsil', levels: ['general_secondary', 'full_secondary'], types: ['full_time', 'external'], statuses: ['pupil', 'graduate', 'discontinued'] },
  vocational: { name: 'Peşə təhsili', levels: ['initial_vocational', 'technical_vocational', 'higher_technical_vocational'], types: ['full_time', 'part_time'], statuses: ['student', 'graduate', 'academic_leave', 'discontinued'], inst: 'vocational_institution', spec: 'vocational' },
  college: { name: 'Orta ixtisas təhsili', levels: ['college'], types: ['full_time', 'part_time'], statuses: ['student', 'graduate', 'academic_leave', 'discontinued'], inst: 'college', spec: 'college_specialty' },
  higher: { name: 'Ali təhsil', levels: ['bachelor', 'master', 'residency', 'doctorate'], types: ['full_time', 'part_time', 'distance'], statuses: ['student', 'graduate', 'academic_leave', 'discontinued'], inst: 'university', spec: 'dim' }
};
const field = (label, name, tag = 'select', col = 4) => `<div class="col-md-${col} mb-3" data-w="${name}"><label class="form-label">${label}</label>${tag === 'select' ? `<select class="form-select" data-f="${name}"></select>` : `<input class="form-control" data-f="${name}" maxlength="150">`}</div>`;

function addEducation() {
  const box = document.createElement('div'); box.className = 'edu row';
  box.innerHTML = field('Təhsil pilləsi *', 'pillar') + field('Təhsil səviyyəsi *', 'level') + field('Təhsil forması *', 'type') + field('Status *', 'status') +
    field('Müəssisənin şəhəri / rayonu *', 'city') + field('İxtisas *', 'spec') + field('İxtisasın adı *', 'specOther', 'input', 12) +
    field('Məktəbin növü *', 'schoolType') + field('Məktəbin nömrəsi', 'number', 'input') + field('Kənd, qəsəbə və ya xüsusi ad', 'locality', 'input') +
    field('Təhsil müəssisəsi *', 'inst', 'select', 12) + field('Ölkə *', 'country', 'input', 12) + field('Müəssisənin adı *', 'instOther', 'input', 12) + '<div class="form-text mb-2" data-preview></div>';
  const f = n => $(`[data-f="${n}"]`, box), first = !$$('#educations .edu').length;
  const show = (n, on) => { $(`[data-w="${n}"]`, box).hidden = !on; if (!on) f(n).value = ''; };
  fill(f('pillar'), Object.entries(PILLAR).map(([id, p]) => ({ id, name: p.name })));
  fill(f('city'), cat('city')); f('city').value = v('city_id'); fill(f('schoolType'), cat('school_type'));
  const pick = (name, category, codes) => fill(f(name), cat(category).filter(x => codes.includes(x.code)), 'code');
  const sync = changed => {
    const p = PILLAR[f('pillar').value], general = f('pillar').value === 'general', higher = f('pillar').value === 'higher';
    if (changed === 'pillar') {
      pick('level', 'education_level', p?.levels || []); pick('type', 'education_type', p?.types || []);
      pick('status', 'education_status', (p?.statuses || []).filter(s => first || ['graduate', 'discontinued'].includes(s)));
      if (p?.spec) fill(f('spec'), [...cat(p.spec), { id: 'other', name: 'Digər' }]);
      f('schoolType').value = ''; f('city').value = v('city_id');
    }
    if (changed === 'level' && general) f('schoolType').value = cat('school_type').find(x => x.code === (f('level').value === 'full_secondary' ? 'secondary' : 'general'))?.id || '';
    if (p?.inst && ['pillar', 'city'].includes(changed)) {
      const list = cat(p.inst).filter(x => higher || String(x.parent_id) === f('city').value);
      fill(f('inst'), [...list, ...(higher ? [{ id: 'foreign', name: 'Xarici ölkə universiteti' }] : []), { id: 'other', name: 'Digər' }]);
    }
    const otherSchool = byId(f('schoolType').value)?.code === 'other';
    show('city', !!p && !higher); show('spec', !!p?.spec); show('specOther', f('spec').value === 'other');
    show('schoolType', general); show('number', general && !otherSchool); show('locality', general && !otherSchool);
    show('inst', !!p?.inst); show('country', f('inst').value === 'foreign'); show('instOther', (general && otherSchool) || ['other', 'foreign'].includes(f('inst').value));
    const t = byId(f('schoolType').value), n = f('number').value.trim(), l = f('locality').value.trim();
    const suffix = { lyceum: 'liseyi', gymnasium: 'gimnaziyası' }[t?.code] || (t && t.name.toLocaleLowerCase('az') + 'i');
    $('[data-preview]', box).textContent = general && t && !otherSchool && (n || l) ? 'Bazaya belə yazılacaq: ' + (n ? [l, n, 'nömrəli', t.name.toLocaleLowerCase('az')] : [l, suffix]).filter(Boolean).join(' ') : '';
  };
  box.addEventListener('change', e => sync(e.target.dataset.f));
  f('number').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^\d-]/g, ''); });
  box.addEventListener('input', () => sync());
  if (!first) {
    const del = document.createElement('button'); del.type = 'button'; del.className = 'btn-back mb-3'; del.textContent = 'Bu təhsili sil';
    del.onclick = () => { box.remove(); $('#add_education').disabled = false; }; box.append(del);
  }
  $('#educations').append(box); sync('pillar');
  $('#add_education').disabled = $$('#educations .edu').length >= 4;
}

function checks(id, category, extra) {
  const el = $('#' + id); el.replaceChildren();
  cat(category).forEach(x => {
    const row = document.createElement('div'); row.className = category === 'shift' ? 'shift-card' : 'language-row';
    row.innerHTML = '<label class="multi-check-item"><input type="checkbox"> <span></span></label>';
    const box = $('input', row); box.value = x.id; box.dataset.code = x.code; $('span', row).textContent = x.name; el.append(row);
    extra?.(x, row, box);
  });
}
function otherText(x, row, box) {
  if (x.code !== 'other') return;
  const i = document.createElement('input'); i.className = 'form-control'; i.maxLength = 80; i.placeholder = 'Digər (2–80 simvol)'; i.hidden = true; i.dataset.other = '';
  row.append(i); box.addEventListener('change', () => { i.hidden = !box.checked; });
}
const levelSelect = () => { const s = document.createElement('select'); s.className = 'form-select language-level-select'; s.dataset.level = ''; fill(s, cat('language_level'), 'code', 'Səviyyə seçin'); return s; };
function language(x, row, box) {
  if (x.code === 'none') {
    box.addEventListener('change', () => $$('#languages_container input, #languages_container select, #languages_container button').forEach(e => { if (e !== box) { e.disabled = box.checked; if (box.checked && e.type === 'checkbox') e.checked = false; } }));
    return;
  }
  const level = levelSelect(); level.hidden = true; row.append(level);
  const wrap = document.createElement('div'); wrap.className = 'other-language-wrap'; wrap.hidden = true;
  if (x.code === 'other') {
    const list = document.createElement('div'), add = document.createElement('button'); add.type = 'button'; add.className = 'btn-add mt-2'; add.textContent = 'Dil əlavə et';
    const one = () => { const d = document.createElement('div'); d.className = 'extra-language-item mt-2'; d.innerHTML = '<input class="form-control" data-name maxlength="40" placeholder="Dilin adı">'; d.append(levelSelect()); list.append(d); add.disabled = list.children.length >= 3; };
    add.onclick = one; wrap.append(list, add); row.after(wrap);
    box.addEventListener('change', () => { list.replaceChildren(); if (box.checked) one(); });
  }
  box.addEventListener('change', () => { level.hidden = !box.checked || x.code === 'other'; wrap.hidden = !box.checked; if (!box.checked) level.value = ''; });
}

function problems(n) {
  const out = [], bad = (el, msg) => out.push([el, msg]), root = $('#' + STEPS[n]);
  if (n === 0) {
    const req = (id, ok, msg) => { if (!ok) bad($('#' + id), msg); };
    const name = v('full_name').replace(/\s+/g, ' ');
    req('full_name', name.length >= 5 && new RegExp(`^[${L}-]+( [${L}-]+){2,}$`).test(name), 'Soyad, ad və ata adını tam yazın.');
    req('fin', /^[A-Z0-9]{7}$/.test(v('fin')) && !/^(.)\1{6}$/.test(v('fin')), 'FİN kod 7 simvoldan (hərf və rəqəm) ibarət olmalıdır.');
    if (finError) bad($('#fin'), finError);
    const b = $('#birth_date'); req('birth_date', b.value && b.value >= b.min && b.value <= b.max, 'Gənc DOST proqramına 16–29 yaşlı şəxslər qeydiyyatdan keçə bilər.');
    for (const id of ['phone', 'family_phone']) { const p = phone(v(id)); req(id, /^994(10|50|51|55|60|70|77|99)[2-9]\d{6}$/.test(p) && !/^(\d)\1{6}$/.test(p.slice(5)), 'Nömrəni 99450xxxxxxx formatında yazın.'); }
    req('family_phone', phone(v('family_phone')) !== phone(v('phone')), 'Ailə üzvünün nömrəsi sizin nömrənizlə eyni ola bilməz.');
    req('email', /^(?!.*\.\.)[a-z0-9._%+-]+@([a-z0-9-]+\.)+[a-z]{2,}$/i.test(v('email')), 'Düzgün e-poçt ünvanı yazın (məs. ad@mail.com).');
    req('registration_address', v('registration_address').length >= 10 && new RegExp(`[${L}]`).test(v('registration_address')), 'Şəxsiyyət vəsiqəsindəki ünvanı tam yazın.');
    for (const id of ['gender_id', 'relationship_code', 'city_id']) req(id, v(id), 'Seçim edin.');
    req('district_id', $('#district_id').disabled || v('district_id'), 'Rayonu seçin.');
  }
  if (n === 1) {
    $$('.edu [data-f]', root).forEach(el => { if (!el.closest('[data-w]').hidden && !['number', 'locality'].includes(el.dataset.f) && !el.value.trim()) bad(el, 'Bu xananı doldurun.'); });
    $$('.edu', root).forEach(b => { const n = $('[data-f="number"]', b), l = $('[data-f="locality"]', b); if (!n.closest('[data-w]').hidden && !n.value.trim() && !l.value.trim()) bad(n, 'Məktəbin nömrəsini və ya adını yazın.'); });
    for (const id of ['languages_container', 'skills_container', 'hobbies_container', 'shifts_container', 'centers_container'])
      if (!$(`#${id} input:checked`)) bad($('#' + id), 'Ən azı bir seçim edin.');
    $$('[data-level], [data-name], [data-other]', root).forEach(el => { if (!el.closest('[hidden]') && !el.disabled && el.value.trim().length < 1) bad(el, 'Bu xananı doldurun.'); });
  }
  if (n === 2) {
    for (const [id, max, re, msg] of [['profile_photo', 2, /\.(jpe?g|png)$/i, 'Yalnız JPG və ya PNG, 10 KB – 2 MB.'], ['cv_file', 5, /\.(pdf|docx?)$/i, 'Yalnız PDF, DOC və ya DOCX, 10 KB – 5 MB.']]) {
      const f = $('#' + id).files[0]; if (!f || !re.test(f.name) || f.size < 10240 || f.size > max * 1048576) bad($('#' + id), msg);
    }
    if (!$('#consent').checked) bad($('#consent'), 'Razılıq verilməlidir.');
  }
  return out;
}
function mark(el, msg) {
  el.classList.add('is-invalid'); el.setAttribute('aria-invalid', 'true');
  if (el.nextElementSibling?.classList.contains('field-error')) return;
  const d = document.createElement('div'); d.className = 'field-error'; d.setAttribute('role', 'alert'); d.textContent = msg; el.after(d);
}
function unmark(el) { el.classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); if (el.nextElementSibling?.classList.contains('field-error')) el.nextElementSibling.remove(); }
function valid(n) {
  $$('.is-invalid', $('#' + STEPS[n])).forEach(unmark);
  const list = problems(n); list.forEach(p => mark(...p));
  if (list[0]) { const el = list[0][0]; el.scrollIntoView({ block: 'center' }); (el.matches('input,select,textarea') ? el : $('input', el))?.focus(); }
  return !list.length;
}
function go(n) {
  if (n > step) for (let i = step; i < n; i++) if (!valid(i)) return n = i, show(n);
  show(n);
}
function show(n) {
  step = n; done = Math.max(done, n);
  $$('.tab-pane').forEach((p, i) => ['show', 'active'].forEach(c => p.classList.toggle(c, i === n)));
  $$('.sidebar-nav-btn').forEach((b, i) => { b.classList.toggle('active', i === n); b.classList.toggle('completed', i < done); b.disabled = i > done; });
  $('#' + STEPS[n] + ' .content-baslik').scrollIntoView();
}
window.showStep = id => go(STEPS.indexOf(id));

async function checkFin() {
  finError = ''; unmark($('#fin')); unmark($('#email'));
  if (v('fin').length !== 7) return;
  const { data } = await db.functions.invoke('register', { body: { fin: v('fin'), email: v('email') } });
  if (data?.error) { finError = data.error; mark($('#fin'), finError); }
}
function payload() {
  const ids = box => $$(`#${box} input:checked`);
  return {
    consent: true,
    registration: { full_name: v('full_name'), fin: v('fin'), birth_date: v('birth_date'), gender: v('gender_id'), phone: phone(v('phone')), email: v('email'), family_phone: phone(v('family_phone')), relationship: v('relationship_code'), city_id: +v('city_id'), district_id: v('district_id') || null, registration_address: v('registration_address'), work_experience: v('work_experience'), special_talents: v('special_talents') },
    centers: ids('centers_container').sort((a, b) => a.dataset.order - b.dataset.order).map((c, i) => ({ center_id: +c.value, priority: i + 1 })),
    shifts: ids('shifts_container').map(c => +c.value),
    skills: ids('skills_container').map(c => ({ id: +c.value, other: $('[data-other]', c.closest('.language-row'))?.value })),
    hobbies: ids('hobbies_container').map(c => ({ id: +c.value, other: $('[data-other]', c.closest('.language-row'))?.value })),
    languages: ids('languages_container').flatMap(c => {
      const row = c.closest('.language-row');
      if (c.dataset.code === 'other') return $$('.extra-language-item', row.nextElementSibling).map(d => ({ language_id: +c.value, other_name: $('[data-name]', d).value.trim(), level: $('[data-level]', d).value }));
      return { language_id: +c.value, level: $('[data-level]', row)?.value || null };
    }),
    educations: $$('.edu').map((b, i) => {
      const g = n => $(`[data-f="${n}"]`, b).value.trim() || null, p = g('pillar'), P = PILLAR[p];
      const id = x => x && !['other', 'foreign'].includes(x) ? +x : null, inst = id(g('inst')), spec = id(g('spec'));
      return { education_order: i + 1, education_pillar: p, education_level: g('level'), education_type: g('type'), education_status: g('status'),
        city_id: id(g('city')), district_id: null, school_type_id: id(g('schoolType')), school_number: g('number'), school_locality: g('locality'),
        school_name: p === 'general' ? g('instOther') : null, institution_id: inst, institution_category: P.inst || null,
        institution_other: p === 'general' ? null : g('instOther'), foreign_country: g('country'), specialty_id: spec, specialty_category: spec ? P.spec : null, specialty_other: g('specOther') };
    })
  };
}
async function submit(e) {
  e.preventDefault();
  for (let i = 0; i < 3; i++) if (!valid(i)) { done = 2; show(i); valid(i); return; }
  const btn = $('.btn-submit'); if (btn.disabled) return; btn.disabled = true; btn.textContent = 'Göndərilir...';
  const body = new FormData(); body.append('payload', JSON.stringify(payload()));
  body.append('profile', $('#profile_photo').files[0]); body.append('cv', $('#cv_file').files[0]);
  const { data, error } = await db.functions.invoke('register', { body });
  if (data?.success) {
    const card = document.createElement('div'); card.className = 'content-card'; card.setAttribute('role', 'status');
    card.innerHTML = '<h3 class="content-baslik">Qeydiyyatınız tamamlandı</h3><p>Qeydiyyat nömrəniz: <strong></strong></p><p>Nömrəni yadda saxlayın. Nəticə barədə sizinlə əlaqə saxlanılacaq.</p>';
    $('strong', card).textContent = data.registration_number; $('#qeydiyyatform').replaceWith(card); $$('.sidebar-nav-btn').forEach(b => b.disabled = true); card.scrollIntoView();
    return;
  }
  btn.disabled = false; btn.textContent = 'Qeydiyyatı tamamla';
  $('#form_error').textContent = data?.error || (error && 'İnternet bağlantısını yoxlayıb yenidən cəhd edin. Daxil etdiyiniz məlumatlar saxlanılıb.'); $('#form_error').hidden = false;
}

async function init() {
  const { data, error } = await db.from('classifiers').select('id,category,code,name,parent_id,sort_order').eq('is_active', true);
  if (error) { $('#form_error').textContent = 'Seçim siyahıları yüklənmədi. Səhifəni yeniləyin.'; $('#form_error').hidden = false; return; }
  C = data;
  fill($('#gender_id'), cat('gender'), 'code'); fill($('#relationship_code'), cat('relationship'), 'code'); fill($('#city_id'), cat('city'));
  checks('shifts_container', 'shift'); checks('centers_container', 'center'); checks('skills_container', 'skill', otherText); checks('hobbies_container', 'hobby', otherText); checks('languages_container', 'language', language);
  let order = 0;
  $('#centers_container').addEventListener('change', e => {
    e.target.dataset.order = ++order;
    const n = $$('#centers_container input:checked').length;
    $$('#centers_container input').forEach(c => c.disabled = n >= 2 && !c.checked); $('#center_count').textContent = `Seçilmiş: ${n}/2`;
  });
  $('#city_id').addEventListener('change', () => {
    const d = $('#district_id'), list = cat('district').filter(x => String(x.parent_id) === v('city_id'));
    fill(d, list); d.disabled = !list.length;
    if (!list.length && v('city_id')) d.replaceChildren(new Option(byId(v('city_id')).name, ''));
  });
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Baku' }));
  const iso = (years, days) => new Date(Date.UTC(today.getFullYear() - years, today.getMonth(), today.getDate() + days)).toISOString().slice(0, 10);
  $('#birth_date').min = iso(30, 1); $('#birth_date').max = iso(16, 0);
  $('#fin').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); finError = ''; });
  $('#full_name').addEventListener('input', e => { e.target.value = e.target.value.replace(new RegExp(`[^${L} -]`, 'g'), ''); });
  ['#fin', '#email'].forEach(s => $(s).addEventListener('change', checkFin));
  ['work_experience', 'special_talents'].forEach(id => $('#' + id).addEventListener('input', e => { $(`#${id}_count`).textContent = e.target.value.length; }));
  $('#pills-sexsi').addEventListener('focusout', e => { if (e.target.value) { unmark(e.target); const p = problems(0).find(x => x[0] === e.target); if (p) mark(...p); } });
  $('#qeydiyyatform').addEventListener('input', e => { if (e.target.id !== 'fin') unmark(e.target); });
  $('#qeydiyyatform').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.preventDefault(); });
  $$('.sidebar-nav-btn').forEach((b, i) => b.addEventListener('click', () => go(i)));
  $('#add_education').addEventListener('click', addEducation);
  $('#qeydiyyatform').addEventListener('submit', submit);
  addEducation();
  $('#pick_genc').disabled = false;
  $('#pick_genc').addEventListener('click', () => { $('#program_select').hidden = true; $('#app').hidden = false; });
}
init();
