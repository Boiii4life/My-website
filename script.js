/* ============================================
   VOLITOV D - Ultra Premium Social Media Agency
   JavaScript Interactions & Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
  initScrollAnimations();
  initNavigation();
  initFAQ();
  initPackagesToggle();
  initBillingToggle();
  initContactForm();
  initParallax();
  init3DEffects();
  initSmoothScroll();
  initMobileNav();
});

/* ============================================
   SCROLL ANIMATIONS (Intersection Observer)
   ============================================ */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll(
    '.story-card, .stat-card, .package-card, .blog-card, .product-card, .app-card, .faq-item, .animate-on-scroll'
  );

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -100px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 100);
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedElements.forEach(el => observer.observe(el));
}

/* ============================================
   NAVIGATION
   ============================================ */
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  navItems.forEach(item => {
    const href = item.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      item.classList.add('active');
    }

    item.addEventListener('mouseenter', function() {
      this.querySelector('.nav-icon').style.transform = 'scale(1.15) translateX(3px)';
    });

    item.addEventListener('mouseleave', function() {
      if (!this.classList.contains('active')) {
        this.querySelector('.nav-icon').style.transform = '';
      }
    });
  });
}

/* ============================================
   FAQ ACCORDION
   ============================================ */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question.addEventListener('click', function() {
      const isActive = item.classList.contains('active');
      
      faqItems.forEach(faq => faq.classList.remove('active'));
      
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/* ============================================
   PACKAGES PAGE TOGGLES
   ============================================ */
function initPackagesToggle() {
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  const packagesSections = document.querySelectorAll('.packages-section');

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const target = this.dataset.target;
      
      toggleBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      packagesSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === target) {
          section.classList.add('active');
        }
      });
    });
  });
}

function initBillingToggle() {
  const billingSwitch = document.querySelector('.billing-switch');
  const monthlyLabels = document.querySelectorAll('.billing-label');
  const packageCards = document.querySelectorAll('.package-full-card');

  if (!billingSwitch) return;

  billingSwitch.addEventListener('click', function() {
    this.classList.toggle('active');
    const isYearly = this.classList.contains('active');
    
    monthlyLabels.forEach(label => {
      label.classList.toggle('active', label.dataset.billing === (isYearly ? 'yearly' : 'monthly'));
    });

    packageCards.forEach(card => {
      const monthlyPrice = card.querySelector('.monthly-price');
      const yearlyPrice = card.querySelector('.yearly-price');
      
      if (monthlyPrice && yearlyPrice) {
        if (isYearly) {
          monthlyPrice.style.display = 'none';
          yearlyPrice.classList.add('show');
        } else {
          monthlyPrice.style.display = 'block';
          yearlyPrice.classList.remove('show');
        }
      }
    });
  });
}

/* ============================================
   CONTACT FORM
   ============================================ */
function initContactForm() {
  const form = document.querySelector('.contact-form');
  
  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    console.log('Form submitted:', data);
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
      submitBtn.textContent = 'Sent!';
      submitBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      
      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.background = '';
        submitBtn.disabled = false;
        form.reset();
      }, 2000);
    }, 1500);
  });

  const inputs = form.querySelectorAll('input, select, textarea');
  inputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.parentElement.classList.add('focused');
    });
    
    input.addEventListener('blur', function() {
      this.parentElement.classList.remove('focused');
    });
  });
}

/* ============================================
   PARALLAX EFFECTS
   ============================================ */
function initParallax() {
  const parallaxElements = document.querySelectorAll('.hero-orb, .floating-card');
  
  if (parallaxElements.length === 0) return;

  let ticking = false;

  window.addEventListener('scroll', function() {
    if (!ticking) {
      window.requestAnimationFrame(function() {
        const scrolled = window.pageYOffset;
        
        parallaxElements.forEach(el => {
          const speed = el.dataset.speed || 0.5;
          const yPos = -(scrolled * speed);
          el.style.transform = `translateY(${yPos}px)`;
        });
        
        ticking = false;
      });
      ticking = true;
    }
  });
}

/* ============================================
   3D EFFECTS
   ============================================ */
function init3DEffects() {
  const heroVisual = document.querySelector('.hero-3d-container');
  
  if (!heroVisual) return;

  heroVisual.addEventListener('mousemove', function(e) {
    const rect = this.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;
    
    this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  heroVisual.addEventListener('mouseleave', function() {
    this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
  });

  const cards = document.querySelectorAll('.package-card, .story-card, .blog-card, .product-card, .app-card');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (y - centerY) / 30;
      const rotateY = (centerX - x) / 30;
      
      this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', function() {
      this.style.transform = '';
    });
  });
}

/* ============================================
   SMOOTH SCROLL
   ============================================ */
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');
  
  links.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      e.preventDefault();
      const target = document.querySelector(href);
      
      if (target) {
        const headerHeight = 100;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* ============================================
   MOBILE NAVIGATION
   ============================================ */
function initMobileNav() {
  const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  mobileNavItems.forEach(item => {
    const href = item.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      item.classList.add('active');
    }
  });

  let lastScroll = 0;
  const mobileNav = document.querySelector('.mobile-nav');
  
  if (mobileNav) {
    window.addEventListener('scroll', function() {
      const currentScroll = window.pageYOffset;
      
      if (currentScroll > lastScroll && currentScroll > 100) {
        mobileNav.style.transform = 'translateY(100%)';
      } else {
        mobileNav.style.transform = 'translateY(0)';
      }
      
      lastScroll = currentScroll;
    });
  }
}

/* ============================================
   COUNTER ANIMATION
   ============================================ */
function animateCounter(element, target, duration = 2000) {
  let start = 0;
  const increment = target / (duration / 16);
  
  function updateCounter() {
    start += increment;
    if (start < target) {
      element.textContent = Math.floor(start).toLocaleString();
      requestAnimationFrame(updateCounter);
    } else {
      element.textContent = target.toLocaleString();
    }
  }
  
  updateCounter();
}

const statNumbers = document.querySelectorAll('.stat-number');
if (statNumbers.length > 0) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target) || 0;
        if (target > 0) {
          animateCounter(entry.target, target);
        }
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(stat => statsObserver.observe(stat));
}

/* ============================================
   TYPING EFFECT FOR HERO
   ============================================ */
function initTypingEffect() {
  const typingElement = document.querySelector('.typing-text');
  if (!typingElement) return;

  const texts = ['Privacy-First', 'Ultra-Premium', 'Results-Driven'];
  let textIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const currentText = texts[textIndex];
    
    if (isDeleting) {
      typingElement.textContent = currentText.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typingElement.textContent = currentText.substring(0, charIndex + 1);
      charIndex++;
    }

    let typeSpeed = isDeleting ? 50 : 100;

    if (!isDeleting && charIndex === currentText.length) {
      typeSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      textIndex = (textIndex + 1) % texts.length;
      typeSpeed = 500;
    }

    setTimeout(type, typeSpeed);
  }

  type();
}

/* ============================================
   CURSOR GLOW EFFECT
   ============================================ */
function initCursorGlow() {
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.style.cssText = `
    position: fixed;
    width: 400px;
    height: 400px;
    background: radial-gradient(circle, rgba(0, 212, 255, 0.15) 0%, transparent 70%);
    pointer-events: none;
    z-index: -1;
    transform: translate(-50%, -50%);
    transition: opacity 0.3s ease;
  `;
  document.body.appendChild(glow);

  let mouseX = 0, mouseY = 0;
  let glowX = 0, glowY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateGlow() {
    glowX += (mouseX - glowX) * 0.1;
    glowY += (mouseY - glowY) * 0.1;
    glow.style.left = glowX + 'px';
    glow.style.top = glowY + 'px';
    requestAnimationFrame(animateGlow);
  }

  animateGlow();
}

if (window.innerWidth > 768) {
  initCursorGlow();
}

/* ============================================
   HEADER SCROLL EFFECT
   ============================================ */
const header = document.querySelector('.top-header');
if (header) {
  window.addEventListener('scroll', function() {
    if (window.scrollY > 50) {
      header.style.background = 'rgba(248, 250, 252, 0.95)';
      header.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
    } else {
      header.style.background = 'rgba(248, 250, 252, 0.8)';
      header.style.boxShadow = 'none';
    }
  });
}

/* ============================================
   LOADING ANIMATION
   ============================================ */
window.addEventListener('load', function() {
  document.body.classList.add('loaded');
  
  const heroElements = document.querySelectorAll('.hero-badge, .hero-title, .hero-subtitle, .hero-guarantee, .hero-cta');
  heroElements.forEach((el, index) => {
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 200 + (index * 100));
  });
});

/* ============================================
   BUTTON RIPPLE EFFECT
   ============================================ */
document.querySelectorAll('.btn').forEach(button => {
  button.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      left: ${x}px;
      top: ${y}px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      transform: scale(0);
      animation: ripple 0.6s ease-out;
      pointer-events: none;
    `;
    
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
  });
});

const style = document.createElement('style');
style.textContent = `
  @keyframes ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
