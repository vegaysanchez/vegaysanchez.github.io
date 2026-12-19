/* ============================================================================
   VEGA Y SÁNCHEZ CONSULTORES S.A.C. — RUNTIME VANGUARDIA 2026
   Progressive Enhancement: Popover Nav + Anchor Fallback, Scroll-Driven Fallback,
   Canvas Geodésico Auto-Pausado, Spotlight GPU, Marquee WCAG 2.2.2, ROI & Form B2B
   ============================================================================ */

// Feature-detect Popover API: load polyfill strictly when missing
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('https://unpkg.com/@oddbird/popover-polyfill@0.5.3/dist/popover.min.js').catch(() => {});
}

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;
    const computedExpYears = String(Math.max(16, new Date().getFullYear() - 2010));
    document.querySelectorAll('.current-years-exp').forEach((el) => {
        el.textContent = computedExpYears;
    });

    // ========================================================================
    // 1. RESPONSIVE SITE NAVIGATION (Single <nav>, Popover + Anchor Positioning)
    // ========================================================================
    const header = document.getElementById('navbar');
    const headerInner = header?.querySelector('.header-inner');
    const siteMenu = document.getElementById('site-menu');
    const dropdownLi = header?.querySelector('.nav-dropdown');
    const dropdownTrigger = dropdownLi?.querySelector('.dropdown-trigger');
    const submenu = document.getElementById('services-menu');
    const supportsAnchor = CSS.supports('position-area', 'block-end');

    let isWide = false;
    let lastCollapsedWidth = 0;
    let hoverPreview = false;

    function isPopoverShown(el) {
        if (!el) return false;
        try {
            return el.matches(':popover-open') || el.classList.contains(':popover-open');
        } catch {
            return el.classList.contains(':popover-open');
        }
    }

    function positionSubmenuFallback() {
        if (!isWide || !dropdownTrigger || !submenu || supportsAnchor) return;
        const tRect = dropdownTrigger.getBoundingClientRect();
        const sRect = submenu.getBoundingClientRect();
        let top = tRect.bottom + 8;
        if (top + sRect.height > window.innerHeight - 12 && tRect.top - sRect.height - 8 > 12) {
            top = tRect.top - sRect.height - 8;
        }
        let left = Math.min(Math.max(8, tRect.left), Math.max(8, window.innerWidth - sRect.width - 8));
        submenu.style.top = `${Math.round(top)}px`;
        submenu.style.left = `${Math.round(left)}px`;
    }

    function syncNavLayout() {
        if (!header || !headerInner || !siteMenu) return;

        const currentWidth = header.clientWidth;
        if (!isWide && lastCollapsedWidth > 0 && currentWidth <= lastCollapsedWidth) {
            return;
        }

        const wasMenuOpen = !isWide && isPopoverShown(siteMenu);
        header.classList.add('is-measuring');
        header.classList.add('is-wide');
        siteMenu.removeAttribute('popover');

        const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth + 1;
        isWide = fitsInline;

        if (isWide) {
            lastCollapsedWidth = 0;
            if (submenu) {
                submenu.setAttribute('popover', 'auto');
                submenu.hidden = false;
            }
            if (dropdownTrigger) {
                dropdownTrigger.setAttribute('aria-expanded', isPopoverShown(submenu) ? 'true' : 'false');
            }
        } else {
            lastCollapsedWidth = currentWidth;
            header.classList.remove('is-wide');
            siteMenu.setAttribute('popover', 'auto');
            if (submenu) {
                try {
                    if (isPopoverShown(submenu) && typeof submenu.hidePopover === 'function') {
                        submenu.hidePopover();
                    }
                } catch {}
                submenu.removeAttribute('popover');
                submenu.hidden = true;
                submenu.style.top = '';
                submenu.style.left = '';
            }
            if (dropdownTrigger) {
                dropdownTrigger.setAttribute('aria-expanded', 'false');
            }
            if (wasMenuOpen && typeof siteMenu.showPopover === 'function') {
                try {
                    siteMenu.showPopover();
                } catch {}
            }
        }

        requestAnimationFrame(() => {
            header.classList.remove('is-measuring');
        });
    }

    if (header && headerInner && siteMenu) {
        if (typeof ResizeObserver !== 'undefined') {
            const navRo = new ResizeObserver(() => syncNavLayout());
            navRo.observe(header);
            navRo.observe(siteMenu);
        } else {
            window.addEventListener('resize', () => syncNavLayout(), { passive: true });
        }
        syncNavLayout();
        if (document.fonts?.ready) {
            document.fonts.ready.then(() => {
                lastCollapsedWidth = 0;
                syncNavLayout();
            }).catch(() => {});
        }
    }

    if (dropdownTrigger && submenu && dropdownLi) {
        // Narrow disclosure click toggle + hover-preview click pinning
        dropdownTrigger.addEventListener('click', (e) => {
            if (!isWide) {
                e.preventDefault();
                const nextHidden = !submenu.hidden;
                submenu.hidden = nextHidden;
                dropdownTrigger.setAttribute('aria-expanded', String(!nextHidden));
                return;
            }
            if (hoverPreview) {
                hoverPreview = false;
                e.preventDefault();
            }
        });

        submenu.addEventListener('toggle', (e) => {
            const open = e.newState === 'open';
            dropdownTrigger.setAttribute('aria-expanded', String(open));
            if (open) {
                requestAnimationFrame(() => positionSubmenuFallback());
            } else {
                hoverPreview = false;
            }
        });

        dropdownLi.addEventListener('pointerenter', (e) => {
            if (!isWide || !canHover || e.pointerType === 'touch') return;
            if (!isPopoverShown(submenu) && typeof submenu.showPopover === 'function') {
                try {
                    hoverPreview = true;
                    submenu.showPopover({ source: dropdownTrigger });
                } catch {
                    hoverPreview = false;
                }
            }
        });

        dropdownLi.addEventListener('pointerleave', () => {
            if (!isWide || !hoverPreview) return;
            hoverPreview = false;
            if (isPopoverShown(submenu) && typeof submenu.hidePopover === 'function') {
                try {
                    submenu.hidePopover();
                } catch {}
            }
        });

        dropdownLi.addEventListener('focusout', (e) => {
            if (!isWide) return;
            if (e.relatedTarget && !dropdownLi.contains(e.relatedTarget)) {
                hoverPreview = false;
                if (isPopoverShown(submenu) && typeof submenu.hidePopover === 'function') {
                    try {
                        submenu.hidePopover();
                    } catch {}
                }
            }
        });

        // Close popovers smoothly when selecting an anchor link inside current page
        submenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                if (isWide && isPopoverShown(submenu) && typeof submenu.hidePopover === 'function') {
                    try {
                        submenu.hidePopover();
                    } catch {}
                } else if (!isWide && isPopoverShown(siteMenu) && typeof siteMenu.hidePopover === 'function') {
                    try {
                        siteMenu.hidePopover();
                    } catch {}
                }
            });
        });
    }

    // Active nav state with aria-current="page"
    const rawPage = window.location.pathname.split('/').filter(Boolean).pop() || 'index.html';
    const currentPageClean = rawPage.replace(/\.html$/i, '').toLowerCase();
    const servicePages = new Set(['inventarios', 'valuaciones', 'saneamiento']);

    document.querySelectorAll('.site-menu .nav-link, .site-menu .dropdown-trigger').forEach((item) => {
        item.classList.remove('active');
        item.removeAttribute('aria-current');
        if (item.classList.contains('dropdown-trigger')) {
            if (servicePages.has(currentPageClean)) {
                item.classList.add('active');
                item.setAttribute('aria-current', 'page');
            }
            return;
        }
        const rawHref = item.getAttribute('href') || '';
        const hrefClean = rawHref.split('#')[0].split('/').filter(Boolean).pop()?.replace(/\.html$/i, '').toLowerCase() || '';
        const isCurrent = (currentPageClean === '' || currentPageClean === 'index')
            ? (hrefClean === '' || hrefClean === 'index')
            : (hrefClean === currentPageClean);
        if (isCurrent) {
            item.classList.add('active');
            item.setAttribute('aria-current', 'page');
        }
    });

    // ========================================================================
    // 2. SCROLL PROGRESS, SHRINKING HEADER & REVEAL FALLBACKS
    // ========================================================================
    const supportsScrollTimeline = CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');
    const supportsViewTimeline = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    const scrollProgressEl = header?.querySelector('.scroll-progress');

    if (header && !supportsScrollTimeline) {
        const updateHeaderScroll = () => {
            const y = window.scrollY || window.pageYOffset || 0;
            header.classList.toggle('scrolled', y > 40);
            if (scrollProgressEl) {
                const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
                const pct = Math.min(1, Math.max(0, y / maxScroll));
                scrollProgressEl.style.setProperty('--scroll-progress', pct.toFixed(4));
            }
        };
        window.addEventListener('scroll', updateHeaderScroll, { passive: true });
        updateHeaderScroll();
    }

    const revealCards = document.querySelectorAll('.reveal-card');
    if (revealCards.length > 0 && !supportsViewTimeline && !prefersReducedMotion) {
        document.documentElement.classList.add('js-reveal-ready');
        const revealObs = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
        revealCards.forEach((el) => revealObs.observe(el));
    }

    // ========================================================================
    // 3. GEODESIC ORBITAL CANVAS (Auto-paused off-screen via native/IO events)
    // ========================================================================
    const orbitalCanvas = document.getElementById('vanguard-orbital-canvas');
    if (orbitalCanvas) {
        const ctx = orbitalCanvas.getContext('2d');
        const hostSection = orbitalCanvas.closest('section') || orbitalCanvas.parentElement;
        let rafId = 0;
        let isRunning = false;
        let angleY = 0.4;
        let pointerOffsetX = 0;
        let pointerOffsetY = 0;

        // Precompute geodesic globe vertices inspired by V&S sphere emblem
        const points = [];
        const rings = 7;
        const segs = 14;
        for (let r = 1; r < rings; r++) {
            const phi = (r / rings) * Math.PI - Math.PI / 2;
            const y = Math.sin(phi);
            const rad = Math.cos(phi);
            for (let s = 0; s < segs; s++) {
                const theta = (s / segs) * Math.PI * 2;
                points.push({
                    x: rad * Math.cos(theta),
                    y,
                    z: rad * Math.sin(theta),
                    accent: (r === 3 || (r + s) % 9 === 0),
                });
            }
        }

        function resizeCanvas() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = orbitalCanvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            orbitalCanvas.width = Math.round(rect.width * dpr);
            orbitalCanvas.height = Math.round(rect.height * dpr);
            ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function drawFrame() {
            if (!ctx) return;
            const rect = orbitalCanvas.getBoundingClientRect();
            const w = rect.width;
            const h = rect.height;
            if (!w || !h) return;

            ctx.clearRect(0, 0, w, h);

            const cx = w * (w > 900 ? 0.76 : 0.52) + pointerOffsetX * 14;
            const cy = h * 0.48 + pointerOffsetY * 10;
            const radius = Math.min(w, h) * (w > 900 ? 0.34 : 0.36);

            // Subtle orbital ring
            ctx.beginPath();
            ctx.ellipse(cx, cy, radius * 1.18, radius * 0.28, -0.22, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(140, 27, 51, 0.38)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            const cosY = Math.cos(angleY);
            const sinY = Math.sin(angleY);
            const tiltX = 0.28;
            const cosX = Math.cos(tiltX);
            const sinX = Math.sin(tiltX);

            const proj = points.map((pt) => {
                const x1 = pt.x * cosY - pt.z * sinY;
                const z1 = pt.x * sinY + pt.z * cosY;
                const y2 = pt.y * cosX - z1 * sinX;
                const z2 = pt.y * sinX + z1 * cosX;
                return {
                    sx: cx + x1 * radius,
                    sy: cy + y2 * radius,
                    z: z2,
                    accent: pt.accent,
                };
            });

            // Meridian & parallel connections
            ctx.lineWidth = 0.75;
            for (let i = 0; i < proj.length; i++) {
                const a = proj[i];
                if (a.z < -0.35) continue;
                const nextInRing = (Math.floor(i / segs) * segs) + ((i + 1) % segs);
                const b = proj[nextInRing];
                if (b && b.z >= -0.35) {
                    const alpha = Math.max(0.05, (a.z + 1) * 0.14);
                    ctx.strokeStyle = `rgba(212, 175, 55, ${alpha.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(a.sx, a.sy);
                    ctx.lineTo(b.sx, b.sy);
                    ctx.stroke();
                }
                const belowIdx = i + segs;
                if (belowIdx < proj.length) {
                    const c = proj[belowIdx];
                    if (c.z >= -0.35) {
                        const alpha = Math.max(0.04, (a.z + 1) * 0.1);
                        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
                        ctx.beginPath();
                        ctx.moveTo(a.sx, a.sy);
                        ctx.lineTo(c.sx, c.sy);
                        ctx.stroke();
                    }
                }
            }

            // Nodes
            for (const p of proj) {
                if (p.z < -0.25) continue;
                const alpha = Math.min(0.88, Math.max(0.14, (p.z + 1) * 0.42));
                ctx.fillStyle = p.accent
                    ? `rgba(212, 175, 55, ${alpha.toFixed(2)})`
                    : `rgba(148, 163, 184, ${(alpha * 0.65).toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(p.sx, p.sy, p.accent ? 2.4 : 1.4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function tick() {
            if (!isRunning) return;
            angleY += 0.0028;
            drawFrame();
            rafId = requestAnimationFrame(tick);
        }

        function startCanvas() {
            if (isRunning) return;
            resizeCanvas();
            if (prefersReducedMotion) {
                drawFrame();
                return;
            }
            isRunning = true;
            rafId = requestAnimationFrame(tick);
        }

        function stopCanvas() {
            isRunning = false;
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        }

        if (hostSection && canHover && !prefersReducedMotion) {
            hostSection.addEventListener('pointermove', (e) => {
                const r = hostSection.getBoundingClientRect();
                pointerOffsetX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
                pointerOffsetY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
            }, { passive: true });
        }

        window.addEventListener('resize', () => {
            resizeCanvas();
            if (prefersReducedMotion) drawFrame();
        }, { passive: true });

        // Pause background canvas when off-screen or hidden
        let isCanvasVisible = true;
        const cvTarget = hostSection || orbitalCanvas;
        cvTarget.addEventListener('contentvisibilityautostatechange', (e) => {
            isCanvasVisible = !e.skipped;
            if (e.skipped) stopCanvas();
            else if (!document.hidden) startCanvas();
        });

        const canvasIo = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                isCanvasVisible = entry.isIntersecting;
                if (entry.isIntersecting && !document.hidden) startCanvas();
                else stopCanvas();
            });
        }, { threshold: 0.05 });
        canvasIo.observe(cvTarget);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden || !isCanvasVisible) stopCanvas();
            else startCanvas();
        });

        resizeCanvas();
        drawFrame();
        if (!prefersReducedMotion) startCanvas();
    }

    // ========================================================================
    // 4. POINTER SPOTLIGHT FOR DARK BENTO CARDS
    // ========================================================================
    if (canHover && !prefersReducedMotion) {
        document.querySelectorAll('.spotlight-card').forEach((card) => {
            let pending = false;
            card.addEventListener('pointermove', (e) => {
                if (pending) return;
                pending = true;
                requestAnimationFrame(() => {
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty('--mx', `${Math.round(e.clientX - rect.left)}px`);
                    card.style.setProperty('--my', `${Math.round(e.clientY - rect.top)}px`);
                    pending = false;
                });
            }, { passive: true });
        });
    }

    // ========================================================================
    // 5. ACCESSIBLE MARQUEE PAUSE CONTROL (WCAG 2.2.2)
    // ========================================================================
    const marqueeViewport = document.getElementById('clients-marquee');
    const marqueeToggle = document.getElementById('btn-marquee-toggle');
    if (marqueeViewport && prefersReducedMotion) {
        marqueeViewport.classList.add('is-static');
        if (marqueeToggle) marqueeToggle.hidden = true;
    } else if (marqueeViewport && marqueeToggle) {
        marqueeToggle.addEventListener('click', () => {
            const paused = marqueeViewport.classList.toggle('is-paused');
            marqueeToggle.setAttribute('aria-pressed', String(paused));
            marqueeToggle.innerHTML = paused
                ? '<i class="fas fa-play" aria-hidden="true"></i> Reanudar carrusel'
                : '<i class="fas fa-pause" aria-hidden="true"></i> Pausar carrusel';
        });
    }

    // ========================================================================
    // 6. ANIMATED STAT COUNTERS (Quiénes Somos & Métricas)
    // ========================================================================
    const counters = document.querySelectorAll('.stat-number, .number');
    if (counters.length > 0) {
        const animateCounter = (el) => {
            const text = el.textContent.trim();
            const match = text.match(/^(\d+)(.*)$/);
            if (!match || prefersReducedMotion) return;
            const target = parseInt(match[1], 10);
            const suffix = match[2];
            const duration = 1400;
            const start = performance.now();
            const step = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 4);
                el.textContent = `${Math.round(target * eased)}${suffix}`;
                if (progress < 1) requestAnimationFrame(step);
            };
            el.textContent = `0${suffix}`;
            requestAnimationFrame(step);
        };

        const counterObs = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && !entry.target.dataset.counted) {
                    entry.target.dataset.counted = 'true';
                    animateCounter(entry.target);
                }
            });
        }, { threshold: 0.4 });
        counters.forEach((c) => counterObs.observe(c));
    }

    // ========================================================================
    // 7. ROI SIMULATOR & PRESETS (index.html)
    // ========================================================================
    window.updateRoiSimulator = function updateRoiSimulator() {
        const itemsEl = document.getElementById('rng-roi-items');
        const vnetoEl = document.getElementById('rng-roi-vneto');
        const obsEl = document.getElementById('rng-roi-obs');
        if (!itemsEl || !vnetoEl || !obsEl) return;

        const items = parseInt(itemsEl.value, 10) || 1200;
        const vneto = parseFloat(vnetoEl.value) || 2500000;
        const obsPct = parseFloat(obsEl.value) || 10;

        let brigades = 1;
        if (items > 14000) brigades = 5;
        else if (items > 8000) brigades = 4;
        else if (items > 4000) brigades = 3;
        else if (items > 1500) brigades = 2;

        const baseDeducible = vneto * (obsPct / 100);
        const shield = baseDeducible * 0.295;
        const estObsItems = Math.max(1, Math.round(items * (obsPct / 100)));
        const estDays = Math.max(Math.ceil(items / (220 * brigades)), 2);
        const brigadeLabel = brigades === 1 ? '1 brigada' : `${brigades} brigadas`;

        const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        setTxt('lbl-roi-items', `${items.toLocaleString('es-PE')} bienes`);
        setTxt('lbl-roi-vneto', `S/ ${vneto.toLocaleString('es-PE')}`);
        setTxt('lbl-roi-obs', `${obsPct}%`);
        setTxt('out-roi-base', `S/ ${baseDeducible.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
        setTxt('out-roi-obs-count', `~${estObsItems.toLocaleString('es-PE')} ítems`);
        setTxt('out-roi-shield', `S/ ${shield.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
        setTxt('out-roi-days', `${estDays} días hábiles aprox. (${brigadeLabel})`);

        const ring = document.getElementById('out-roi-ring');
        if (ring) {
            ring.style.setProperty('--p', `${Math.min(100, Math.max(1, obsPct))}%`);
            ring.textContent = `${obsPct}%`;
            ring.setAttribute('aria-label', `Porcentaje estimado de bienes candidatos a baja tributaria: ${obsPct}%`);
        }

        document.querySelectorAll('.roi-preset-btn').forEach((btn) => {
            const matches = Number(btn.dataset.items) === items
                && Number(btn.dataset.vneto) === vneto
                && Number(btn.dataset.obs) === obsPct;
            btn.classList.toggle('is-active', matches);
            btn.setAttribute('aria-pressed', matches ? 'true' : 'false');
        });

        const waBtn = document.getElementById('btn-roi-wa');
        if (waBtn) {
            const msg = encodeURIComponent(
                `Hola Vega y Sánchez Consultores S.A.C., deseo cotizar un servicio de Inventario, Conciliación y Saneamiento Patrimonial para aprox. ${items.toLocaleString('es-PE')} activos (~${estObsItems.toLocaleString('es-PE')} ítems para baja, ${brigadeLabel}, Valor Neto ref. S/ ${vneto.toLocaleString('es-PE')}, Escudo Fiscal estimado S/ ${Math.round(shield).toLocaleString('es-PE')}).`
            );
            waBtn.href = `https://wa.me/51997754542?text=${msg}`;
        }
    };

    document.querySelectorAll('.roi-preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const itemsEl = document.getElementById('rng-roi-items');
            const vnetoEl = document.getElementById('rng-roi-vneto');
            const obsEl = document.getElementById('rng-roi-obs');
            if (!itemsEl || !vnetoEl || !obsEl) return;
            itemsEl.value = btn.dataset.items || '1200';
            vnetoEl.value = btn.dataset.vneto || '2500000';
            obsEl.value = btn.dataset.obs || '10';
            window.updateRoiSimulator();
        });
    });

    if (document.getElementById('rng-roi-items')) {
        window.updateRoiSimulator();
    }

    // ========================================================================
    // 8. DYNAMIC COPYRIGHT YEAR
    // ========================================================================
    const thisYear = String(new Date().getFullYear());
    document.querySelectorAll('.current-year').forEach((el) => {
        el.textContent = thisYear;
    });

    // ========================================================================
    // 9. B2B CONTACT FORM & WHATSAPP INTEGRATION (contacto.html)
    // ========================================================================
    const contactForm = document.getElementById('contact-form');
    const btnWhatsapp = document.getElementById('btn-whatsapp-quote');
    const feedbackBox = document.getElementById('form-feedback');

    function buildMessagePayload() {
        const nombre = document.getElementById('nombre')?.value.trim() || '';
        const empresa = document.getElementById('empresa')?.value.trim() || '';
        const email = document.getElementById('email')?.value.trim() || '';
        const telefono = document.getElementById('telefono')?.value.trim() || '';
        const checkedBoxes = document.querySelectorAll('input[name="servicios"]:checked');
        const servicios = Array.from(checkedBoxes).map((cb) => cb.value);
        const volumen = document.getElementById('volumen')?.value || '';
        const mensaje = document.getElementById('mensaje')?.value.trim() || '';
        return { nombre, empresa, email, telefono, servicios, volumen, mensaje };
    }

    function formatTextForShare(data) {
        const serviciosList = data.servicios.length > 0
            ? data.servicios.map((s) => `  • ${s}`).join('\n')
            : '  • Por determinar';

        const rawText =
            `*SOLICITUD DE COTIZACIÓN - VEGA Y SÁNCHEZ*\n` +
            `-----------------------------------\n` +
            `*Cliente:* ${data.nombre}\n` +
            `*Empresa / RUC:* ${data.empresa}\n` +
            `*Email:* ${data.email}\n` +
            `*Teléfono:* ${data.telefono}\n` +
            `*Servicios Requeridos:*\n${serviciosList}\n` +
            `*Volumen Estimado:* ${data.volumen}\n` +
            `*Detalles:* ${data.mensaje}\n` +
            `-----------------------------------\n` +
            `Enviado desde el portal web vegaysanchez.com`;

        return encodeURIComponent(rawText);
    }

    document.querySelectorAll('.service-checkbox-card').forEach((card) => {
        const cb = card.querySelector('input[type="checkbox"]');
        if (!cb) return;
        if (cb.checked) card.classList.add('selected');
        cb.addEventListener('change', () => {
            card.classList.toggle('selected', cb.checked);
            const errorBox = document.getElementById('servicio-error');
            if (errorBox && document.querySelectorAll('input[name="servicios"]:checked').length > 0) {
                errorBox.style.display = 'none';
            }
        });
    });

    function validateServices(data) {
        if (!data.servicios || data.servicios.length === 0) {
            const errorBox = document.getElementById('servicio-error');
            if (errorBox) {
                errorBox.style.display = 'block';
                errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return false;
        }
        return true;
    }

    if (btnWhatsapp && contactForm) {
        btnWhatsapp.addEventListener('click', () => {
            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }
            const data = buildMessagePayload();
            if (!validateServices(data)) return;
            const text = formatTextForShare(data);
            const waUrl = `https://wa.me/51997754542?text=${text}`;
            window.open(waUrl, '_blank', 'noopener,noreferrer');
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const botcheck = contactForm.querySelector('input[name="botcheck"]');
            if (botcheck && botcheck.checked) return;

            const data = buildMessagePayload();
            if (!validateServices(data)) return;

            const serviciosSubject = data.servicios.length === 1
                ? data.servicios[0]
                : `${data.servicios.length} Servicios Integrales`;
            const mailSubjectRaw = `Cotización: ${serviciosSubject} - ${data.empresa}`;
            const serviciosMailList = data.servicios.map((s) => `  • ${s}`).join('\n');
            const mailBodyRaw =
                `SOLICITUD DE COTIZACIÓN FORMAL\n\n` +
                `Nombre: ${data.nombre}\n` +
                `Empresa/RUC: ${data.empresa}\n` +
                `Correo: ${data.email}\n` +
                `Teléfono: ${data.telefono}\n\n` +
                `Servicios Requeridos:\n${serviciosMailList}\n\n` +
                `Volumen: ${data.volumen}\n\n` +
                `Detalles:\n${data.mensaje}\n`;

            const mailSubject = encodeURIComponent(mailSubjectRaw);
            const mailBody = encodeURIComponent(mailBodyRaw);
            const mailtoUrl = `mailto:gvega@vegaysanchez.com?subject=${mailSubject}&body=${mailBody}`;
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=gvega@vegaysanchez.com&su=${mailSubject}&body=${mailBody}`;
            const outlookUrl = `https://outlook.office.com/mail/deeplink/compose?to=gvega@vegaysanchez.com&subject=${mailSubject}&body=${mailBody}`;
            const waUrl = `https://wa.me/51997754542?text=${formatTextForShare(data)}`;

            const web3Key = (contactForm.dataset.web3formsKey || '').trim();
            const submitBtn = document.getElementById('btn-submit-quote');

            const renderFeedbackPanel = (titleText, leadText, isSuccessTone) => {
                if (!feedbackBox) return;
                feedbackBox.style.display = 'block';
                feedbackBox.style.background = isSuccessTone ? '#ecfdf5' : '#f8fafc';
                feedbackBox.style.color = isSuccessTone ? '#065f46' : '#0f172a';
                feedbackBox.style.border = `1px solid ${isSuccessTone ? '#15803d' : '#cbd5e1'}`;
                feedbackBox.replaceChildren();

                const titleEl = document.createElement('strong');
                titleEl.style.display = 'block';
                titleEl.style.marginBottom = '0.35rem';
                titleEl.textContent = titleText;

                const descEl = document.createElement('p');
                descEl.style.margin = '0 0 0.75rem 0';
                descEl.style.fontSize = '0.88rem';
                descEl.textContent = leadText;

                const actions = document.createElement('div');
                actions.style.cssText = 'display:flex; flex-wrap:wrap; gap:0.5rem;';

                const mkLinkBtn = (label, href, extraBg) => {
                    const a = document.createElement('a');
                    a.href = href;
                    if (!href.startsWith('mailto:')) {
                        a.target = '_blank';
                        a.rel = 'noopener noreferrer';
                    }
                    a.textContent = label;
                    a.style.cssText = `display:inline-flex; align-items:center; gap:0.35rem; padding:0.48rem 0.85rem; border-radius:8px; font-size:0.82rem; font-weight:700; text-decoration:none; background:${extraBg}; color:#ffffff;`;
                    return a;
                };

                const copyBtn = document.createElement('button');
                copyBtn.type = 'button';
                copyBtn.textContent = 'Copiar Texto';
                copyBtn.style.cssText = 'display:inline-flex; align-items:center; padding:0.48rem 0.85rem; border-radius:8px; font-size:0.82rem; font-weight:700; border:1px solid #0f172a; background:#ffffff; color:#0f172a; cursor:pointer;';
                copyBtn.addEventListener('click', async () => {
                    const fullClip = `${mailSubjectRaw}\n\n${mailBodyRaw}`;
                    try {
                        if (navigator.clipboard && navigator.clipboard.writeText) {
                            await navigator.clipboard.writeText(fullClip);
                        } else {
                            const ta = document.createElement('textarea');
                            ta.value = fullClip;
                            ta.style.cssText = 'position:fixed;left:-9999px;';
                            document.body.appendChild(ta);
                            ta.select();
                            document.execCommand('copy');
                            ta.remove();
                        }
                        copyBtn.textContent = '✓ Copiado al portapapeles';
                    } catch (_) {
                        copyBtn.textContent = 'Seleccione y copie manualmente';
                    }
                });

                actions.appendChild(mkLinkBtn('Abrir Gmail Web', gmailUrl, '#8c1b33'));
                actions.appendChild(mkLinkBtn('Abrir Outlook Web', outlookUrl, '#003366'));
                actions.appendChild(mkLinkBtn('App de Correo', mailtoUrl, '#334155'));
                actions.appendChild(mkLinkBtn('Enviar por WhatsApp', waUrl, '#15803d'));
                actions.appendChild(copyBtn);

                feedbackBox.appendChild(titleEl);
                feedbackBox.appendChild(descEl);
                feedbackBox.appendChild(actions);
            };

            if (web3Key) {
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.dataset.origHtml = submitBtn.innerHTML;
                    submitBtn.textContent = 'Enviando solicitud...';
                }
                try {
                    const resp = await fetch('https://api.web3forms.com/submit', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                        body: JSON.stringify({
                            access_key: web3Key,
                            subject: mailSubjectRaw,
                            from_name: data.empresa || data.nombre,
                            name: data.nombre,
                            email: data.email,
                            telefono: data.telefono,
                            empresa: data.empresa,
                            servicios: data.servicios.join(', '),
                            volumen: data.volumen,
                            message: data.mensaje,
                        }),
                    });
                    const resJson = await resp.json().catch(() => ({}));
                    if (resp.ok && resJson.success) {
                        const refCode = `VYS-${Date.now().toString(36).toUpperCase()}`;
                        renderFeedbackPanel(
                            `Solicitud enviada correctamente (Ref. ${refCode})`,
                            'Su requerimiento fue remitido a Dirección Comercial (gvega@vegaysanchez.com). Si requiere atención urgente puede enviarlo también por WhatsApp:',
                            true
                        );
                        contactForm.reset();
                        document.querySelectorAll('.service-checkbox-card.selected').forEach((c) => c.classList.remove('selected'));
                        return;
                    }
                } catch (_) {
                    // Fallback abajo hacia canales directos sin perder los datos digitados
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        if (submitBtn.dataset.origHtml) submitBtn.innerHTML = submitBtn.dataset.origHtml;
                    }
                }
            }

            const formsubmitEndpoint = (
                contactForm.dataset.formsubmitEndpoint || 'https://formsubmit.co/ajax/gvega@vegaysanchez.com'
            ).trim();
            if (formsubmitEndpoint) {
                const prevHtml = submitBtn ? submitBtn.innerHTML : '';
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Enviando solicitud...';
                }
                try {
                    const fsRes = await fetch(formsubmitEndpoint, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Accept: 'application/json',
                        },
                        body: JSON.stringify({
                            _subject: mailSubjectRaw,
                            _template: 'table',
                            nombre: data.nombre,
                            empresa: data.empresa,
                            email: data.email,
                            telefono: data.telefono,
                            servicios: data.servicios.join(', '),
                            volumen: data.volumen,
                            mensaje: data.mensaje,
                        }),
                    });
                    const fsJson = fsRes.ok ? await fsRes.json() : null;
                    if (fsRes.ok && fsJson && (fsJson.success === true || fsJson.success === 'true')) {
                        renderFeedbackPanel(
                            'Solicitud enviada correctamente a gvega@vegaysanchez.com',
                            'Nuestro equipo técnico acusará recibo en el horario comercial indicado. También puede complementar su envío por canal directo:',
                            true
                        );
                        contactForm.reset();
                        contactForm.querySelectorAll('.service-checkbox-card.selected').forEach((card) => card.classList.remove('selected'));
                        return;
                    }
                } catch (_) {
                    // Sin conectividad o endpoint bloqueado; fallback transparente al usuario.
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = prevHtml || 'Enviar Solicitud Formal';
                    }
                }
            }

            renderFeedbackPanel(
                'Envío directo automático no disponible sin conexión o servidor activo',
                'No pudimos confirmar la entrega automática desde este navegador. Complete el envío usando Gmail/Outlook Web, su aplicación de correo, WhatsApp o copiando el texto:',
                false
            );
        });
    }
});
