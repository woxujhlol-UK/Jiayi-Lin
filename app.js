/**
 * 达利集团2026肇庆奖励旅游专属服务站
 * 粤味臻品·同心达利
 */

// ========== 状态管理 ==========
const STATE = {
  user: null,  // { type: 'guest'|'employee', phone?, name?, group? }
  countdownTimer: null
};

// 活动结束时间 2026.5.22 18:00
const EVENT_END = new Date('2026-05-22T18:00:00').getTime();

// 模拟员工数据库（实际应接入后端API）
const MOCK_EMPLOYEES = {
  '13800008888': { name: '张经理', group: '管理组' },
  '13900009999': { name: '李组长', group: '第一组' },
  '13700007777': { name: '王小明', group: '第一组' }
};

// 默认员工（任意手机号登录演示用）
const DEFAULT_EMPLOYEE = { name: '员工', group: '第一组' };

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initCountdown();
  initNavigation();
  initItineraryToggle();
});

function checkAuth() {
  const saved = localStorage.getItem('dali_2026_user');
  if (saved) {
    try {
      STATE.user = JSON.parse(saved);
      if (STATE.user.type === 'employee') {
        showEmployeeApp();
      } else {
        showGuestApp();
      }
      return;
    } catch (e) {}
  }
  showLoginPage();
}

// ========== 登录 ==========
function showEmployeeLogin() {
  document.getElementById('loginModal').classList.add('active');
}

function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('active');
}

function sendSmsCode() {
  const phone = document.getElementById('phoneInput').value.trim();
  if (!/^1\d{10}$/.test(phone)) {
    alert('请输入正确的11位手机号');
    return;
  }
  const btn = document.getElementById('smsBtn');
  let count = 60;
  btn.disabled = true;
  btn.textContent = count + 's后重试';
  const timer = setInterval(() => {
    count--;
    btn.textContent = count + 's后重试';
    if (count <= 0) {
      clearInterval(timer);
      btn.disabled = false;
      btn.textContent = '获取验证码';
    }
  }, 1000);
  // 演示模式：验证码固定为 123456
  alert('演示模式：验证码为 123456');
}

function handleEmployeeLogin(e) {
  e.preventDefault();
  const phone = document.getElementById('phoneInput').value.trim();
  const code = document.getElementById('codeInput').value.trim();
  if (!phone || !code) {
    alert('请填写手机号和验证码');
    return;
  }
  // 演示模式：任意6位验证码均可登录
  if (code.length !== 6) {
    alert('请输入6位验证码');
    return;
  }
  const emp = MOCK_EMPLOYEES[phone] || { ...DEFAULT_EMPLOYEE, name: phone.slice(-2) + '同事' };
  STATE.user = {
    type: 'employee',
    phone,
    name: emp.name,
    group: emp.group
  };
  localStorage.setItem('dali_2026_user', JSON.stringify(STATE.user));
  closeLoginModal();
  showEmployeeApp();
  updateEmployeeUI();
}

function loginAsGuest() {
  STATE.user = { type: 'guest' };
  localStorage.setItem('dali_2026_user', JSON.stringify(STATE.user));
  showGuestApp();
}

function showLoginFromGuest() {
  showLoginPage();
  setTimeout(() => showEmployeeLogin(), 100);
}

function showPasswordRecovery() {
  const phone = document.getElementById('phoneInput').value.trim();
  if (!phone) {
    alert('请先输入手机号');
    return;
  }
  alert('密码找回：验证码已发送至 ' + phone + '\n演示模式请使用验证码 123456 登录');
}

function logout() {
  if (confirm('确定退出登录？')) {
    STATE.user = null;
    localStorage.removeItem('dali_2026_user');
    showLoginPage();
  }
}

// ========== 页面切换 ==========
function showLoginPage() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('loginPage').classList.add('active');
}

function showGuestApp() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('guestApp').classList.add('active');
  switchGuestSection('guest-home');
}

function showEmployeeApp() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('employeeApp').classList.add('active');
  switchEmpSection('emp-home');
  updateEmployeeUI();
}

function updateEmployeeUI() {
  if (!STATE.user || STATE.user.type !== 'employee') return;
  const name = STATE.user.name || '您';
  document.getElementById('welcomeText').textContent = '欢迎' + name + '，共赴肇庆臻程';
  document.getElementById('employeeWelcome').textContent = '欢迎' + name + '，共赴肇庆臻程';
  document.getElementById('profileName').textContent = name;
  document.getElementById('profilePhone').textContent = STATE.user.phone ? STATE.user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '';
}

// ========== 倒计时 ==========
function initCountdown() {
  function update() {
    const now = Date.now();
    const diff = Math.max(0, EVENT_END - now);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const pad = n => String(n).padStart(2, '0');
    ['cd-days','cd-hours','cd-mins','cd-secs'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (el) el.textContent = pad([d,h,m,s][i]);
    });
    ['emp-cd-days','emp-cd-hours','emp-cd-mins','emp-cd-secs'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (el) el.textContent = pad([d,h,m,s][i]);
    });
  }
  update();
  setInterval(update, 1000);
}

// ========== 导航 ==========
function initNavigation() {
  // 游客导航
  document.querySelectorAll('.nav-guest a').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const sec = a.dataset.section;
      if (sec) switchGuestSection(sec);
    });
  });
  // 员工导航
  document.querySelectorAll('.nav-float .nav-item, [data-nav]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      const nav = el.dataset.nav || el.closest('[data-nav]')?.dataset.nav;
      if (nav) switchEmpSection(nav);
    });
  });
}

function switchGuestSection(sectionId) {
  document.querySelectorAll('.guest-section').forEach(s => s.style.display = 'none');
  const sec = document.getElementById(sectionId);
  if (sec) sec.style.display = 'block';
  document.querySelectorAll('.nav-guest a').forEach(a => {
    a.classList.toggle('active', a.dataset.section === sectionId);
  });
}

function switchEmpSection(sectionId) {
  document.querySelectorAll('.emp-section').forEach(s => s.style.display = 'none');
  const sec = document.getElementById(sectionId);
  if (sec) sec.style.display = 'block';
  document.querySelectorAll('.nav-float .nav-item').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === sectionId);
  });
}

// ========== 行程折叠 ==========
function initItineraryToggle() {
  document.querySelectorAll('.itinerary-day-header').forEach(h => {
    h.addEventListener('click', () => {
      h.parentElement.classList.toggle('expanded');
    });
  });
}

// ========== 表单提交 ==========
function showSuccess(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 3000);
  }
}

function submitDiet(e) {
  e.preventDefault();
  showSuccess('dietSuccess');
}

function submitReserve(e) {
  e.preventDefault();
  showSuccess('reserveSuccess');
}

function submitHelp(e) {
  e.preventDefault();
  showSuccess('helpSuccess');
}

function submitSpecialNeed(e) {
  e.preventDefault();
  showSuccess('specialNeedSuccess');
}

function submitCheckin() {
  showSuccess('checkinSuccess');
}

// ========== 下载 ==========
function downloadFile(name) {
  alert('资料下载：' + name + '\n实际部署时此处对接真实PDF文件');
}
