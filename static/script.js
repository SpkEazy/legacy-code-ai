 /* =====================================================
   LEGACY CODE.AI — Premium Interactions
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Year ---------- */
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Nav scroll + scroll progress ---------- */
  const nav = document.querySelector('.nav');
  const scrollBar = document.getElementById('scrollBar');
  const onScroll = () => {
    const scrollTop = window.scrollY;
    if (nav) {
      if (scrollTop > 30) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    }
    if (scrollBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      scrollBar.style.width = pct + '%';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile burger ---------- */
  const burger = document.querySelector('.nav-burger');
  const navLinks = document.querySelector('.nav-links');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      burger.classList.toggle('active');
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        burger.classList.remove('active');
      });
    });
  }

  /* ---------- Custom Cursor ---------- */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (cursorDot && cursorRing && isFinePointer) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    };
    animateRing();

    const hoverables = document.querySelectorAll('a, button, .need-chip, input, textarea, select, .tilt, .meta-item');
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.classList.add('hover');
        cursorRing.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.classList.remove('hover');
        cursorRing.classList.remove('hover');
      });
    });

    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
    });
  }

  /* ---------- Particle Canvas ---------- */
  const canvas = document.getElementById('particles');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();

    const colors = ['rgba(163,116,255,', 'rgba(255,92,199,', 'rgba(47,223,255,'];

    const initParticles = () => {
      const count = Math.min(70, Math.floor((w * h) / 22000));
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.6 + 0.4,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          opacity: Math.random() * 0.5 + 0.2,
          color: colors[Math.floor(Math.random() * colors.length)],
          twinkle: Math.random() * Math.PI * 2
        });
      }
    };
    initParticles();

    window.addEventListener('resize', () => {
      resize();
      initParticles();
    });

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.twinkle += 0.02;

        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        const alpha = p.opacity * (0.6 + Math.sin(p.twinkle) * 0.4);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + alpha + ')';
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color + '0.6)';
        ctx.fill();
      });
      ctx.shadowBlur = 0;
      requestAnimationFrame(tick);
    };
    tick();
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ---------- 3D Tilt on cards ---------- */
  const tiltEls = document.querySelectorAll('.tilt');
  if (isFinePointer) {
    tiltEls.forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rx = ((y - cy) / cy) * -6;
        const ry = ((x - cx) / cx) * 6;
        el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }

  /* ---------- Magnetic buttons ----------
     Skip mailto: links so the element cannot move between mousedown/mouseup.
  */
  const magnetics = document.querySelectorAll('.magnetic');
  if (isFinePointer) {
    magnetics.forEach(btn => {
      const href = (btn.getAttribute && btn.getAttribute('href')) || '';
      if (href.startsWith('mailto:')) return;

      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  /* ---------- Button Ripple ---------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });

  /* ---------- Griffin parallax ---------- */
  const stage = document.getElementById('griffinStage');
  const wrap = document.getElementById('griffinWrap');
  if (stage && wrap && isFinePointer) {
    let tx = 0, ty = 0, cx = 0, cy = 0;

    document.addEventListener('mousemove', (ev) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nx = (ev.clientX / w - 0.5) * 2;
      const ny = (ev.clientY / h - 0.5) * 2;
      tx = nx * 18;
      ty = ny * 14;
    });

    const animate = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      wrap.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(animate);
    };
    animate();
  }

  /* ---------- Needs selector ---------- */
  const needsData = {
    leads: {
      title: "Stop losing leads to slow follow-up.",
      desc: "We build AI systems that capture every enquiry — from your site, ads, DMs, and inbox — then qualify, enrich, and route them to the right place in seconds. No lead slips through.",
      points: ["Instant AI qualification","Multi-channel intake","Auto-routing to sales","Full audit trail & CRM sync"]
    },
    volume: {
      title: "Handle unlimited enquiries without adding headcount.",
      desc: "When volume becomes a bottleneck, we deploy AI agents that reply, qualify, and book — 24/7 — with brand-accurate tone. Your team only touches conversations worth their time.",
      points: ["AI agents across email, WhatsApp, chat","Context-aware replies","Escalation to humans when needed","Scales without cost increase"]
    },
    slow: {
      title: "Turn hour-long response cycles into seconds.",
      desc: "Speed wins deals. We compress response times from hours to under a minute with AI that understands intent, drafts replies, and sends — without losing the human feel.",
      points: ["Sub-minute response SLA","Tone-matched drafts","Auto-send rules for low-risk replies","Human-in-the-loop for high-value"]
    },
    manual: {
      title: "Replace repetitive internal work with systems that run themselves.",
      desc: "We map every manual step your team repeats daily — data entry, document generation, handoffs, approvals — and rebuild them as invisible, always-on automations.",
      points: ["Workflow & process automation","Document & proposal generation","Internal approval flows","Reporting dashboards"]
    },
    automation: {
      title: "Automation that's actually tailored to your business.",
      desc: "Not a template. Not a patched-together stack. We audit your operation, identify the highest-leverage automations, and architect a system that runs quietly in the background.",
      points: ["Discovery & bottleneck audit","Custom architecture","Integrations across your stack","Ongoing optimization"]
    },
    custom: {
      title: "A custom AI system built around your business.",
      desc: "When off-the-shelf won't cut it, we build bespoke AI systems — internal tools, custom agents, proprietary workflows — designed to become a durable competitive advantage.",
      points: ["Bespoke AI tools & agents","Proprietary data & knowledge bases","Full ownership & control","Built to compound over time"]
    }
  };

  const chips = document.querySelectorAll('.need-chip');
  const panel = document.getElementById('needsPanel');

  const renderNeed = (key) => {
    const d = needsData[key];
    if (!d || !panel) return;
    panel.classList.remove('panel-fade');
    void panel.offsetWidth;
    panel.innerHTML = `
      <h4>${d.title}</h4>
      <p>${d.desc}</p>
      <ul>${d.points.map(p => `<li>${p}</li>`).join('')}</ul>
    `;
    panel.classList.add('panel-fade');
  };

  if (chips.length && panel) {
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        renderNeed(chip.dataset.need);
      });
    });
    renderNeed('leads');
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;
    const duration = 1800;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          runCounter(e.target);
          countObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => countObs.observe(c));
  } else {
    counters.forEach(c => { c.textContent = c.dataset.count; });
  }

  /* ---------- Contact form AJAX ---------- */
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');

  if (form) {
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!statusEl) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
      const originalText = btnText ? btnText.textContent : '';

      if (submitBtn) submitBtn.disabled = true;
      if (btnText) btnText.textContent = 'Sending...';
      statusEl.className = 'form-status';
      statusEl.textContent = '';

      try {
        const fd = new FormData(form);
        const res = await fetch('/api/contact', {
          method: 'POST',
          body: fd
        });
        const data = await res.json();

        if (res.ok && data.ok) {
          statusEl.className = 'form-status success';
          statusEl.textContent = data.message || "Thanks. We'll be in touch within 24 hours.";
          form.reset();
        } else {
          statusEl.className = 'form-status error';
          statusEl.textContent = data.error || 'Something went wrong. Please try again.';
        }
      } catch (err) {
        statusEl.className = 'form-status error';
        statusEl.textContent = 'Network error. Please try again or email us directly.';
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnText) btnText.textContent = originalText;
      }
    });
  }

  /* ---------- Smooth anchor scroll offset for fixed nav ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ===========================================================
     EMAIL CHOOSER
     -----------------------------------------------------------
     Solves the "mailto: does nothing" problem on machines/browsers
     without a default mail client. When a visitor clicks any
     mailto: link, we show a small modal letting them pick:
       • Gmail (web compose, prefilled)
       • Outlook (web compose, prefilled)
       • Default mail app (real mailto:)
       • Copy email address
     The modal styling is injected here so HTML/CSS stay untouched.
     =========================================================== */
  (function setupEmailChooser() {
    const RECIPIENT = 'legacycodes@outlook.com';
    const SUBJECT   = 'Enquiry — Legacy Code.AI';

    // Inject styles (matches the site's dark / purple aesthetic)
    const style = document.createElement('style');
    style.textContent = `
      .lc-mail-overlay{
        position: fixed; inset: 0; z-index: 10000;
        background: rgba(10,8,32,0.78);
        backdrop-filter: blur(10px);
        display: flex; align-items: center; justify-content: center;
        opacity: 0; pointer-events: none;
        transition: opacity .25s ease;
        padding: 20px;
        cursor: auto;
      }
      .lc-mail-overlay.open{ opacity: 1; pointer-events: auto; }
      .lc-mail-card{
        position: relative;
        background: rgba(28,22,60,0.96);
        border: 1px solid rgba(160,130,255,0.3);
        border-radius: 22px;
        padding: 32px 28px 26px;
        max-width: 420px; width: 100%;
        box-shadow: 0 25px 70px -25px rgba(0,0,0,0.7),
                    0 0 60px -20px rgba(163,116,255,0.4);
        transform: translateY(12px) scale(0.96);
        transition: transform .35s cubic-bezier(0.22,1,0.36,1);
        font-family: 'Inter', system-ui, sans-serif;
      }
      .lc-mail-overlay.open .lc-mail-card{ transform: translateY(0) scale(1); }
      .lc-mail-card h3{
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.35rem;
        color: #f0eeff;
        margin: 0 0 6px;
        letter-spacing: -0.01em;
      }
      .lc-mail-card p{
        color: #b4b0d8;
        font-size: 13.5px;
        margin: 0 0 22px;
        line-height: 1.55;
      }
      .lc-mail-card p strong{ color: #c9a8ff; font-weight: 600; }
      .lc-mail-options{
        display: flex; flex-direction: column; gap: 10px;
      }
      .lc-mail-opt{
        display: flex; align-items: center; gap: 12px;
        padding: 13px 16px;
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 14px;
        color: #f0eeff;
        font-size: 14px;
        font-weight: 500;
        font-family: inherit;
        cursor: pointer;
        transition: all .2s ease;
        text-align: left;
        width: 100%;
      }
      .lc-mail-opt:hover{
        border-color: rgba(163,116,255,0.55);
        background: rgba(255,255,255,0.07);
        transform: translateX(3px);
      }
      .lc-mail-ico{
        width: 30px; height: 30px;
        display: inline-flex; align-items: center; justify-content: center;
        border-radius: 8px;
        background: linear-gradient(135deg, rgba(163,116,255,0.22), rgba(47,223,255,0.18));
        flex-shrink: 0;
        font-size: 15px;
      }
      .lc-mail-close{
        position: absolute; top: 14px; right: 14px;
        width: 30px; height: 30px;
        border-radius: 50%;
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.1);
        color: #b4b0d8;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        font-size: 16px; line-height: 1;
        transition: all .2s;
        font-family: inherit;
      }
      .lc-mail-close:hover{ background: rgba(255,255,255,0.12); color: #fff; }
      .lc-toast{
        position: fixed; bottom: 28px; left: 50%;
        transform: translateX(-50%) translateY(20px);
        padding: 12px 22px;
        background: rgba(28,22,60,0.98);
        border: 1px solid rgba(74,222,128,0.5);
        border-radius: 999px;
        color: #4ade80;
        font-size: 13.5px; font-weight: 500;
        font-family: 'Inter', system-ui, sans-serif;
        z-index: 10001;
        opacity: 0;
        transition: opacity .3s ease, transform .3s ease;
        pointer-events: none;
        box-shadow: 0 10px 40px -10px rgba(74,222,128,0.4);
        white-space: nowrap;
        max-width: calc(100% - 40px);
      }
      .lc-toast.show{ opacity: 1; transform: translateX(-50%) translateY(0); }
    `;
    document.head.appendChild(style);

    // Build the overlay
    const overlay = document.createElement('div');
    overlay.className = 'lc-mail-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="lc-mail-card">
        <button class="lc-mail-close" aria-label="Close">×</button>
        <h3>Send us an email</h3>
        <p>Pick how you'd like to email <strong>${RECIPIENT}</strong></p>
        <div class="lc-mail-options">
          <button class="lc-mail-opt" data-action="gmail">
            <span class="lc-mail-ico">📧</span>
            <span>Open in Gmail</span>
          </button>
          <button class="lc-mail-opt" data-action="outlook">
            <span class="lc-mail-ico">📨</span>
            <span>Open in Outlook (web)</span>
          </button>
          <button class="lc-mail-opt" data-action="default">
            <span class="lc-mail-ico">✉</span>
            <span>Open in default mail app</span>
          </button>
          <button class="lc-mail-opt" data-action="copy">
            <span class="lc-mail-ico">📋</span>
            <span>Copy email address</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    // Toast for "copied"
    const toast = document.createElement('div');
    toast.className = 'lc-toast';
    document.body.appendChild(toast);

    const showToast = (msg) => {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2400);
    };

    const openChooser = () => overlay.classList.add('open');
    const closeChooser = () => overlay.classList.remove('open');

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeChooser();
    });
    overlay.querySelector('.lc-mail-close').addEventListener('click', closeChooser);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeChooser();
    });

    overlay.querySelectorAll('.lc-mail-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const su  = encodeURIComponent(SUBJECT);
        const to  = encodeURIComponent(RECIPIENT);

        if (action === 'gmail') {
          window.open(
            `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}`,
            '_blank', 'noopener,noreferrer'
          );
          closeChooser();
        } else if (action === 'outlook') {
          window.open(
            `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${su}`,
            '_blank', 'noopener,noreferrer'
          );
          closeChooser();
        } else if (action === 'default') {
          window.location.href = `mailto:${RECIPIENT}?subject=${su}`;
          closeChooser();
        } else if (action === 'copy') {
          const done = () => { showToast('Email address copied'); closeChooser(); };
          const fail = () => { showToast(RECIPIENT); closeChooser(); };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(RECIPIENT).then(done).catch(() => {
              // Legacy fallback
              try {
                const ta = document.createElement('textarea');
                ta.value = RECIPIENT;
                ta.style.position = 'fixed'; ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                done();
              } catch (_) { fail(); }
            });
          } else {
            try {
              const ta = document.createElement('textarea');
              ta.value = RECIPIENT;
              ta.style.position = 'fixed'; ta.style.opacity = '0';
              document.body.appendChild(ta);
              ta.select();
              document.execCommand('copy');
              document.body.removeChild(ta);
              done();
            } catch (_) { fail(); }
          }
        }
      });
    });

    // Hook every mailto: anchor on the page
    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
      // Make sure inner spans/icons don't swallow the click
      link.querySelectorAll('*').forEach(c => { c.style.pointerEvents = 'none'; });
      link.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Reset any leftover transform from hover/magnetic
        link.style.transform = 'translate(0, 0)';
        openChooser();
      });
    });
  })();

});
