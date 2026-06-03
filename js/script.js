// ===== السلايدر المحسّن =====
let currentSlide = 0;
let slideInterval;
const slides = document.querySelectorAll('.slide');
const sliderDots = document.getElementById('slider-dots');

// إنشاء نقاط التنقل
function createDots() {
  if (sliderDots && slides.length > 0) {
    sliderDots.innerHTML = '';
    slides.forEach((_, i) => {
      const dot = document.createElement('div');
      dot.classList.add('slider-dot');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => {
        goToSlide(i);
      });
      sliderDots.appendChild(dot);
    });
  }
}

function showSlide(n) {
  if (slides.length === 0) return;
  
  slides.forEach(slide => slide.classList.remove('active'));
  currentSlide = (n + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  updateDots();
}

function updateDots() {
  const dots = document.querySelectorAll('.slider-dot');
  if (dots.length > 0) {
    dots.forEach(dot => dot.classList.remove('active'));
    if (dots[currentSlide]) {
      dots[currentSlide].classList.add('active');
    }
  }
}

function nextSlide() {
  showSlide(currentSlide + 1);
  resetInterval();
}

function prevSlide() {
  showSlide(currentSlide - 1);
  resetInterval();
}

function goToSlide(n) {
  showSlide(n);
  resetInterval();
}

function resetInterval() {
  clearInterval(slideInterval);
  if (slides.length > 0) {
    slideInterval = setInterval(nextSlide, 5000);
  }
}

// ===== التنقل السلس =====
function setupSmoothNavigation() {
  document.querySelectorAll('nav a').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId.startsWith('#')) {
        e.preventDefault();
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          window.scrollTo({
            top: targetElement.offsetTop - 80,
            behavior: 'smooth'
          });
        }
      }
      // الروابط العادية ستستمر بشكل طبيعي
    });
  });
}

// ===== تأثيرات الظهور =====
function setupScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate__fadeInUp');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.event-card').forEach(el => {
    observer.observe(el);
  });
}

// ===== التحقق من النماذج =====
function setupFormValidation() {
  // التحقق من نموذج الاتصال
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      if (!validateContactForm()) {
        e.preventDefault();
        alert('يرجى ملء جميع الحقول المطلوبة بشكل صحيح.');
      } else {
        console.log('نموذج الاتصال جاهز للإرسال إلى Formsubmit');
      }
    });
  }
  
  // التحقق من نموذج التسجيل
  const registrationForm = document.getElementById('registrationForm');
  if (registrationForm) {
    registrationForm.addEventListener('submit', function(e) {
      if (!validateRegistrationForm()) {
        e.preventDefault();
        alert('يرجى ملء جميع الحقول المطلوبة بشكل صحيح.');
      } else {
        console.log('نموذج التسجيل جاهز للإرسال إلى Formsubmit');
      }
    });
  }
}

function validateContactForm() {
  const name = document.getElementById('name')?.value;
  const email = document.getElementById('email')?.value;
  const subject = document.getElementById('subject')?.value;
  const message = document.getElementById('message')?.value;
  
  if (!name || !email || !subject || !message) {
    return false;
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    alert('يرجى إدخال بريد إلكتروني صحيح.');
    return false;
  }
  
  return true;
}

function validateRegistrationForm() {
  const studentName = document.getElementById('studentName')?.value;
  const studentAge = document.getElementById('studentAge')?.value;
  const parentName = document.getElementById('parentName')?.value;
  const parentPhone = document.getElementById('parentPhone')?.value;
  const parentEmail = document.getElementById('parentEmail')?.value;
  const studentClass = document.getElementById('studentClass')?.value;
  
  if (!studentName || !studentAge || !parentName || !parentPhone || !parentEmail || !studentClass) {
    return false;
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(parentEmail)) {
    alert('يرجى إدخال بريد إلكتروني صحيح.');
    return false;
  }
  
  const age = parseInt(studentAge);
  if (age < 4 || age > 16) {
    alert('عمر الطالب يجب أن يكون بين 4 و 16 سنة.');
    return false;
  }
  
  return true;
}

// ===== إعداد الروابط النشطة =====
function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop();
  const navLinks = document.querySelectorAll('nav a');
  
  navLinks.forEach(link => {
    const linkPage = link.getAttribute('href');
    if (linkPage === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// ===== تهيئة الصفحة الرئيسية =====
function initializePage() {
  setActiveNavLink();
  setupSmoothNavigation();
  setupScrollAnimations();
  setupFormValidation();
  
  // تهيئة السلايدر إذا كان موجوداً
  if (slides.length > 0) {
    createDots();
    resetInterval();
  }
  
  console.log('تم تحميل الصفحة بنجاح');
}

// ===== تحميل الصفحة =====
document.addEventListener('DOMContentLoaded', initializePage);
// تحديث إعدادات النماذج عند تغيير اللغة
function updateFormLanguage(lang) {
    const formLang = document.getElementById('formLanguage');
    const formLangSchool = document.getElementById('formLanguageSchool');
    
    if (formLang) formLang.value = lang;
    if (formLangSchool) formLangSchool.value = lang;
}

// توسيع initializePage لتشمل تحديث اللغة
function initializePage() {
    setActiveNavLink();
    setupSmoothNavigation();
    setupScrollAnimations();
    setupFormValidation();
    
    // تهيئة السلايدر إذا كان موجوداً
    if (slides.length > 0) {
        createDots();
        resetInterval();
    }
    
    // تحديث إعدادات النماذج باللغة الحالية
    updateFormLanguage(languageManager.currentLang);
    
    console.log('تم تحميل الصفحة بنجاح - اللغة: ' + languageManager.currentLang);
}