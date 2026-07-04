/**
 * opac.js
 * ระบบห้องสมุดออนไลน์ (Web OPAC) แบบจำลอง
 * - เก็บข้อมูลหนังสือแบบ mock data (ไม่ใช้ backend)
 * - ค้นหาแบบ real-time จากชื่อเรื่อง / ผู้แต่ง
 * - กรองตามหมวดหมู่
 */

// ---------- ข้อมูลหนังสือจำลอง ----------
// category ใช้ค่า: 'history' (ประวัติศาสตร์), 'biography' (บุคคลสำคัญ), 'literature' (วรรณกรรม)
const BOOK_DATA = [
  {
    id: 'B001',
    title: 'กรุงธนบุรี: ยุคแห่งการกอบกู้เอกราช',
    author: 'สมชาย วีระกุล',
    category: 'history',
    year: 2551,
    callNumber: '959.3/ส16ก',
    status: 'available',
  },
  {
    id: 'B002',
    title: 'สมเด็จพระเจ้าตากสินมหาราช: วีรกษัตริย์แห่งแผ่นดิน',
    author: 'ประยุทธ สิทธิพันธุ์',
    category: 'biography',
    year: 2545,
    callNumber: '923.1593/ป17ส',
    status: 'borrowed',
  },
  {
    id: 'B003',
    title: 'ศึกบางกุ้ง: จุดเปลี่ยนสงครามกู้ชาติ',
    author: 'วิไล เจริญยิ่ง',
    category: 'history',
    year: 2560,
    callNumber: '959.3/ว76ศ',
    status: 'available',
  },
  {
    id: 'B004',
    title: 'นิราศธนบุรี (ฉบับวรรณกรรมประกอบประวัติศาสตร์)',
    author: 'หลวงจักรปาณี',
    category: 'literature',
    year: 2530,
    callNumber: '895.911/ล19น',
    status: 'available',
  },
  {
    id: 'B005',
    title: 'แม่ทัพเรือแห่งกรุงธนบุรี',
    author: 'อนันต์ ชัยประเสริฐ',
    category: 'biography',
    year: 2558,
    callNumber: '923.5593/อ15ม',
    status: 'available',
  },
  {
    id: 'B006',
    title: 'การค้ากับต่างชาติสมัยธนบุรี',
    author: 'ดวงใจ ศรีสุวรรณ',
    category: 'history',
    year: 2562,
    callNumber: '959.3/ด54ก',
    status: 'borrowed',
  },
  {
    id: 'B007',
    title: 'บทละครอิงประวัติศาสตร์: พระเจ้าตาก',
    author: 'สุนทร ภู่เจริญ',
    category: 'literature',
    year: 2540,
    callNumber: '895.912/ส44บ',
    status: 'available',
  },
  {
    id: 'B008',
    title: 'สามกษัตริย์กับการรวมชาติไทย',
    author: 'กมล ทองประเสริฐ',
    category: 'biography',
    year: 2553,
    callNumber: '923.1593/ก15ส',
    status: 'available',
  },
  {
    id: 'B009',
    title: 'พงศาวดารกรุงธนบุรี ฉบับพันจันทนุมาศ',
    author: 'พันจันทนุมาศ (เจิม)',
    category: 'history',
    year: 2481,
    callNumber: '959.3/พ26พ',
    status: 'available',
  },
];

const CATEGORY_LABELS = {
  all: 'ทั้งหมด',
  history: 'ประวัติศาสตร์',
  biography: 'บุคคลสำคัญ',
  literature: 'วรรณกรรม',
};

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('book-grid');
  const searchInput = document.getElementById('book-search');
  const chips = document.querySelectorAll('.chip');
  const resultCount = document.getElementById('result-count');

  if (!grid) return; // ออกจากฟังก์ชันถ้าไม่ได้อยู่หน้า OPAC

  let activeCategory = 'all';
  let searchTerm = '';

  // ---------- วาดรายการหนังสือ ----------
  function renderBooks() {
    const filtered = BOOK_DATA.filter((book) => {
      const matchesCategory = activeCategory === 'all' || book.category === activeCategory;
      const haystack = (book.title + ' ' + book.author).toLowerCase();
      const matchesSearch = haystack.includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    resultCount.textContent = `พบ ${filtered.length} รายการ`;

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">ไม่พบหนังสือที่ตรงกับคำค้นหา ลองใช้คำอื่น หรือเลือกหมวดหมู่ "ทั้งหมด"</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (book) => `
      <article class="book-card">
        <div class="book-cover" aria-hidden="true">${book.title.charAt(0)}</div>
        <div class="book-body">
          <span class="book-category">${CATEGORY_LABELS[book.category]}</span>
          <h3 class="book-title">${escapeHtml(book.title)}</h3>
          <p class="book-meta">ผู้แต่ง: ${escapeHtml(book.author)} · พ.ศ. ${book.year}</p>
          <p class="book-meta">เลขเรียกหนังสือ: <span style="font-family: var(--font-mono);">${book.callNumber}</span></p>
          <span class="book-status ${book.status === 'available' ? 'status-available' : 'status-borrowed'}">
            ${book.status === 'available' ? '● พร้อมให้ยืม' : '● ถูกยืมอยู่'}
          </span>
        </div>
      </article>`
      )
      .join('');
  }

  // ป้องกัน HTML injection จากข้อมูล (แม้จะเป็น mock data ก็ควรทำเป็นนิสัยที่ดี)
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---------- ค้นหาแบบ real-time ----------
  searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value.trim();
    renderBooks();
  });

  // ---------- กรองตามหมวดหมู่ ----------
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeCategory = chip.dataset.category;
      renderBooks();
    });
  });

  renderBooks();
});
