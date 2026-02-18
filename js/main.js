const nav = document.querySelector('.nav');
const menuBtn = document.querySelector('.nav__menu-btn');
const navLinksWrap = document.querySelector('.nav__links');
const navLinks = [...document.querySelectorAll('.nav__links a')];
const sections = [...document.querySelectorAll('main section[id]')];

if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('nav--open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
}

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('nav--open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

// Reveal sections/cards when they enter viewport.
const revealItems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', active);
      });
    });
  },
  { threshold: 0.45 }
);

sections.forEach((section) => sectionObserver.observe(section));

const form = document.querySelector('.contact__form');
if (form) {
  const nameInput = form.querySelector('#name');
  const emailInput = form.querySelector('#email');
  const messageInput = form.querySelector('#message');
  const submitBtn = form.querySelector('button[type="submit"]');
  const formStatus = document.querySelector('#formStatus');

  // TODO: Replace placeholders with your EmailJS identifiers.
  const EMAILJS_CONFIG = {
    publicKey: 'YOUR_PUBLIC_KEY',
    serviceId: 'YOUR_SERVICE_ID',
    templateId: 'YOUR_TEMPLATE_ID',
    toEmail: 'YOUR_EMAIL'
  };

  const isPlaceholder = (value) => !value || value.startsWith('YOUR_');
  const hasEmailJsConfig =
    !isPlaceholder(EMAILJS_CONFIG.publicKey) &&
    !isPlaceholder(EMAILJS_CONFIG.serviceId) &&
    !isPlaceholder(EMAILJS_CONFIG.templateId);

  if (window.emailjs && hasEmailJsConfig) {
    window.emailjs.init(EMAILJS_CONFIG.publicKey);
  }

  const setStatus = (message, type = 'info') => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.dataset.state = type;
  };

  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const openMailtoFallback = ({ name, email, message }) => {
    const subject = 'Contact From Portfolio';
    const body = `Name: ${name}\nEmail: ${email}\nMessage: ${message}`;
    const recipient = isPlaceholder(EMAILJS_CONFIG.toEmail) ? 'YOUR_EMAIL' : EMAILJS_CONFIG.toEmail;
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const message = messageInput?.value.trim() || '';

    if (!name) {
      setStatus('يرجى إدخال الاسم.', 'error');
      nameInput?.focus();
      return;
    }

    if (!isValidEmail(email)) {
      setStatus('يرجى إدخال بريد إلكتروني صحيح.', 'error');
      emailInput?.focus();
      return;
    }

    if (!message) {
      setStatus('يرجى كتابة الرسالة.', 'error');
      messageInput?.focus();
      return;
    }

    const originalBtnText = submitBtn?.textContent || 'إرسال';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري الإرسال...';
    }
    setStatus('');

    try {
      if (window.emailjs && hasEmailJsConfig) {
        await window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
          from_name: name,
          reply_to: email,
          message
        });
        form.reset();
        setStatus('تم الإرسال ✅', 'success');
      } else {
        openMailtoFallback({ name, email, message });
        setStatus('تم فتح تطبيق البريد لإكمال الإرسال.', 'info');
      }
    } catch (error) {
      setStatus('تعذر الإرسال حاليًا. حاول مرة أخرى.', 'error');
      // Keep this for debugging while integrating real EmailJS identifiers.
      console.error('Contact form send failed:', error);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}
