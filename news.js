/**
 * news.js
 * หน้าข่าวสาร/กิจกรรม
 * - ใช้ localStorage แทน backend เพื่อให้เพิ่มข้อมูลใหม่ได้จริงและจำค่าไว้ในเบราว์เซอร์
 * - ครั้งแรกที่เปิดเว็บ จะ seed ข้อมูลตัวอย่างให้อัตโนมัติ
 */

const NEWS_STORAGE_KEY = 'taksin_site_news';

const SEED_NEWS = [
  {
    id: 'n1',
    date: '15 มิ.ย. 2569',
    title: 'นิทรรศการ "ธนบุรีศรีมหาสมุทร" เปิดให้เข้าชมฟรี',
    body: 'พิพิธภัณฑสถานแห่งชาติจัดนิทรรศการพิเศษบอกเล่าเรื่องราวการค้าและการเมืองสมัยกรุงธนบุรี พร้อมโบราณวัตถุที่ไม่เคยจัดแสดงมาก่อน',
    tag: 'นิทรรศการ',
  },
  {
    id: 'n2',
    date: '28 พ.ค. 2569',
    title: 'เสวนาวิชาการ "ยุทธศาสตร์การกู้ชาติของพระเจ้าตากสิน"',
    body: 'เชิญนักประวัติศาสตร์ร่วมวิเคราะห์การเคลื่อนทัพและการรวบรวมหัวเมืองในช่วงหลังกรุงศรีอยุธยาแตก ณ หอประชุมมหาวิทยาลัย',
    tag: 'เสวนา',
  },
  {
    id: 'n3',
    date: '5 เม.ย. 2569',
    title: 'ห้องสมุดเปิดรับหนังสือหายากเพิ่มเติม 40 รายการ',
    body: 'เพิ่มหนังสือและเอกสารประวัติศาสตร์หายากเข้าสู่ระบบ OPAC พร้อมให้บริการค้นคว้าและยืม-คืนตามปกติ',
    tag: 'ห้องสมุด',
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const list = document.getElementById('news-list');
  if (!list) return; // ไม่ได้อยู่หน้าข่าวสาร

  const form = document.getElementById('news-form');
  const successMsg = document.getElementById('news-success');

  // ---------- โหลด/สร้างข้อมูลเริ่มต้น ----------
  function loadNews() {
    const raw = localStorage.getItem(NEWS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(SEED_NEWS));
      return [...SEED_NEWS];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [...SEED_NEWS];
    }
  }

  function saveNews(items) {
    localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(items));
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderNews() {
    const items = loadNews();
    if (items.length === 0) {
      list.innerHTML = `<div class="empty-state">ยังไม่มีข่าวสารหรือกิจกรรมในขณะนี้</div>`;
      return;
    }
    list.innerHTML = items
      .map(
        (item) => `
      <article class="news-item reveal">
        <div class="news-date">${escapeHtml(item.date)}</div>
        <div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.body)}</p>
          <span class="news-tag">${escapeHtml(item.tag)}</span>
        </div>
      </article>`
      )
      .join('');

    // เปิดใช้ animation reveal สำหรับรายการที่เพิ่งวาดใหม่
    list.querySelectorAll('.reveal').forEach((el) => el.classList.add('in-view'));
  }

  // ---------- ฟอร์มเพิ่มข่าว/กิจกรรมใหม่ (รองรับการเพิ่มข้อมูลในอนาคต) ----------
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const newItem = {
        id: 'n' + Date.now(),
        date: formData.get('date') || 'ไม่ระบุวันที่',
        title: formData.get('title').trim(),
        body: formData.get('body').trim(),
        tag: formData.get('tag') || 'ทั่วไป',
      };
      if (!newItem.title || !newItem.body) return;

      const items = loadNews();
      items.unshift(newItem); // ข่าวใหม่ขึ้นก่อน
      saveNews(items);
      renderNews();
      form.reset();

      if (successMsg) {
        successMsg.classList.add('show');
        setTimeout(() => successMsg.classList.remove('show'), 3000);
      }
    });
  }

  renderNews();
});
