/**
 * main.js
 * สคริปต์ที่ใช้ร่วมกันทุกหน้า:
 * 1) เปิด/ปิดเมนูมือถือ (Navbar toggle)
 * 2) ไฮไลต์เมนูของหน้าปัจจุบัน (active link)
 * 3) เอฟเฟกต์ fade-in เมื่อเลื่อนหน้าจอมาเจอ element (scroll reveal)
 */

document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('page-loaded');

  // ---------- 1) เมนูมือถือ ----------
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const expanded = navLinks.classList.contains('open');
      navToggle.setAttribute('aria-expanded', String(expanded));
    });
    // ปิดเมนูอัตโนมัติเมื่อคลิกลิงก์ (บนมือถือ)
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // ---------- 2) ไฮไลต์เมนูหน้าปัจจุบัน ----------
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const linkPage = link.getAttribute('href');
    if (linkPage === currentPage) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // ---------- 3) Scroll reveal ----------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    // เบราว์เซอร์เก่าที่ไม่รองรับ ให้แสดงผลทันที
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  // ---------- ปีปัจจุบันใน footer ----------
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear() + 543; // แปลงเป็น พ.ศ.
});
