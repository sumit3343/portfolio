(() => {
  const root = document.documentElement;
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const tickerTrack = document.getElementById("ticker-track");
  const yearEl = document.getElementById("year");

  // Year
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Seamless ticker duplication
  if (tickerTrack) {
    tickerTrack.innerHTML += tickerTrack.innerHTML;
  }

  // Multi-theme switcher
  const themePicker = document.getElementById("theme-picker");
  const themeMenuBtn = document.getElementById("theme-menu-btn");
  const themeMenu = document.getElementById("theme-menu");
  const activeThemeLabel = document.getElementById("active-theme-label");
  const themeOptions = Array.from(document.querySelectorAll(".theme-option"));

  const applyThemeUI = (themeValue) => {
    themeOptions.forEach((opt) => {
      const selected = opt.dataset.themeValue === themeValue;
      opt.setAttribute("aria-checked", String(selected));
      if (selected && activeThemeLabel) {
        activeThemeLabel.textContent = opt.dataset.themeName || themeValue;
      }
    });
  };

  const closeThemeMenu = () => {
    if (!themeMenu || !themeMenuBtn) return;
    themeMenu.classList.remove("open");
    themeMenuBtn.setAttribute("aria-expanded", "false");
  };

  let redrawCanvas = () => {};

  applyThemeUI(root.getAttribute("data-theme") || "gold-onyx");

  if (themeMenuBtn && themeMenu) {
    themeMenuBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const open = themeMenu.classList.toggle("open");
      themeMenuBtn.setAttribute("aria-expanded", String(open));
    });

    themeOptions.forEach((opt) => {
      opt.addEventListener("click", () => {
        const next = opt.dataset.themeValue || "gold-onyx";
        root.setAttribute("data-theme", next);
        localStorage.setItem("fx-sum1t-theme-v2", next);
        applyThemeUI(next);
        closeThemeMenu();
        // Repaint hero canvas immediately with the new theme palette
        requestAnimationFrame(() => redrawCanvas());
      });
    });

    document.addEventListener("click", (event) => {
      if (themePicker && !themePicker.contains(event.target)) {
        closeThemeMenu();
      }
    });
  }

  // Mobile nav
  const closeMenu = () => {
    if (!nav || !menuToggle) return;
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      closeThemeMenu();
    }
  });

  // Live IST clock + standard FX market session window (UTC)
  const istClockEl = document.getElementById("ist-clock");
  const fxSessionEl = document.getElementById("fx-session");

  const updateClock = () => {
    const now = new Date();
    if (istClockEl) {
      istClockEl.textContent = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(now);
    }

    if (fxSessionEl) {
      const day = now.getUTCDay();
      const hour = now.getUTCHours();
      const isWeekend = day === 0 || day === 6;

      let label = "OFF-HOURS";
      let cls = "val-ice";

      if (isWeekend) {
        label = "WEEKEND CLOSED";
        cls = "val-accent";
      } else if (hour >= 13 && hour < 17) {
        label = "LDN / NY OVERLAP";
        cls = "val-bull";
      } else if (hour >= 8 && hour < 13) {
        label = "LONDON OPEN";
        cls = "val-bull";
      } else if (hour >= 17 && hour < 22) {
        label = "NEW YORK OPEN";
        cls = "val-bull";
      } else {
        label = "ASIAN SESSION";
        cls = "val-ice";
      }

      fxSessionEl.textContent = label;
      fxSessionEl.className = cls;
    }
  };

  updateClock();
  setInterval(updateClock, 1000);

  // Subtle decorative theme-aware candlestick canvas in hero
  const canvas = document.getElementById("chart-canvas");
  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let offset = 0;
    let candles = [];
    const step = 22;

    const hexToRgba = (hex, alpha) => {
      const clean = hex.trim().replace("#", "");
      if (clean.length !== 6) return `rgba(245, 193, 90, ${alpha})`;
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const makeCandle = (prevClose) => {
      const open = prevClose;
      const drift = (Math.random() - 0.48) * 18;
      const close = Math.max(40, Math.min(height - 40, open + drift));
      const wickUp = Math.random() * 14 + 3;
      const wickDown = Math.random() * 14 + 3;
      return {
        open,
        close,
        high: Math.max(open, close) + wickUp,
        low: Math.min(open, close) - wickDown,
      };
    };

    const seedCandles = () => {
      candles = [];
      const count = Math.ceil(width / step) + 6;
      let price = height * 0.56;
      for (let i = 0; i < count; i += 1) {
        const c = makeCandle(price);
        candles.push(c);
        price = c.close;
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedCandles();
    };

    const draw = () => {
      const styles = getComputedStyle(root);
      const isLight = root.getAttribute("data-theme") === "daylight";
      const bullHex = styles.getPropertyValue("--bull");
      const bearHex = styles.getPropertyValue("--bear");
      const accentHex = styles.getPropertyValue("--accent");

      const gridColor = isLight ? "rgba(15, 23, 42, 0.07)" : "rgba(148, 163, 184, 0.08)";
      const bullColor = hexToRgba(bullHex, isLight ? 0.36 : 0.32);
      const bearColor = hexToRgba(bearHex, isLight ? 0.3 : 0.27);
      const maColor = hexToRgba(accentHex, isLight ? 0.45 : 0.48);

      ctx.clearRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = 40; y < height; y += 56) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      for (let x = 0; x < width; x += 72) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      ctx.stroke();

      // Candlesticks
      const maPoints = [];
      candles.forEach((c, i) => {
        const x = i * step - offset;
        const isBull = c.close <= c.open;
        const color = isBull ? bullColor : bearColor;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 1.4;

        ctx.beginPath();
        ctx.moveTo(x, c.low);
        ctx.lineTo(x, c.high);
        ctx.stroke();

        const top = Math.min(c.open, c.close);
        const bodyH = Math.max(3, Math.abs(c.close - c.open));
        ctx.fillRect(x - 5, top, 10, bodyH);

        if (i >= 4) {
          let sum = 0;
          for (let j = i - 4; j <= i; j += 1) sum += candles[j].close;
          maPoints.push({ x, y: sum / 5 });
        }
      });

      // Moving average line in current theme accent
      if (maPoints.length > 1) {
        ctx.strokeStyle = maColor;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        maPoints.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
      }
    };

    redrawCanvas = draw;

    const tick = () => {
      offset += 0.35;
      if (offset >= step) {
        offset -= step;
        candles.shift();
        const last = candles[candles.length - 1];
        candles.push(makeCandle(last.close));
      }
      draw();
      if (!reducedMotion) {
        requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener("resize", () => {
      resize();
      if (reducedMotion) draw();
    });

    if (reducedMotion) {
      draw();
    } else {
      requestAnimationFrame(tick);
    }
  }

  // Interactive Risk-Reward & Position Size Calculator
  const inputs = {
    balance: document.getElementById("calc-balance"),
    risk: document.getElementById("calc-risk"),
    entry: document.getElementById("calc-entry"),
    sl: document.getElementById("calc-sl"),
    tp: document.getElementById("calc-tp"),
  };

  const outputs = {
    riskAmt: document.getElementById("out-risk-amt"),
    rewardAmt: document.getElementById("out-reward-amt"),
    rr: document.getElementById("out-rr"),
    units: document.getElementById("out-units"),
    bias: document.getElementById("calc-bias"),
    slLabel: document.getElementById("bar-sl-label"),
    tpLabel: document.getElementById("bar-tp-label"),
    slBar: document.getElementById("rr-sl-bar"),
    tpBar: document.getElementById("rr-tp-bar"),
    note: document.getElementById("calc-note"),
  };

  const formatMoney = (num) =>
    "$" + num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const formatUnits = (num) => {
    if (num >= 100) return Math.round(num).toLocaleString("en-US");
    return num.toLocaleString("en-US", { maximumFractionDigits: 4 });
  };

  const recalc = () => {
    if (!inputs.balance || !outputs.rr) return;
    const balance = parseFloat(inputs.balance.value);
    const riskPct = parseFloat(inputs.risk.value);
    const entry = parseFloat(inputs.entry.value);
    const sl = parseFloat(inputs.sl.value);
    const tp = parseFloat(inputs.tp.value);

    const setInvalid = (msg) => {
      outputs.bias.textContent = "CHECK LEVELS";
      outputs.bias.className = "bias-pill mono bias-invalid";
      outputs.riskAmt.textContent = "—";
      outputs.rewardAmt.textContent = "—";
      outputs.rr.textContent = "—";
      outputs.units.textContent = "—";
      outputs.slLabel.textContent = "RISK · —";
      outputs.tpLabel.textContent = "REWARD · —";
      outputs.slBar.style.width = "50%";
      outputs.tpBar.style.width = "50%";
      outputs.note.textContent = msg;
    };

    if (
      [balance, riskPct, entry, sl, tp].some((v) => !Number.isFinite(v) || v < 0) ||
      balance <= 0 ||
      riskPct <= 0
    ) {
      setInvalid("Enter positive values for balance, risk %, entry, SL, and TP.");
      return;
    }

    const isLong = sl < entry && tp > entry;
    const isShort = sl > entry && tp < entry;

    if (!isLong && !isShort) {
      setInvalid("For a BUY, set SL < Entry < TP. For a SELL, set TP < Entry < SL.");
      return;
    }

    const riskDist = Math.abs(entry - sl);
    const rewardDist = Math.abs(tp - entry);
    const riskAmount = balance * (riskPct / 100);
    const rrRatio = rewardDist / riskDist;
    const rewardAmount = riskAmount * rrRatio;
    const units = riskAmount / riskDist;
    const riskShare = (1 / (1 + rrRatio)) * 100;
    const rewardShare = 100 - riskShare;

    outputs.bias.textContent = isLong ? "LONG / BUY" : "SHORT / SELL";
    outputs.bias.className = `bias-pill mono ${isLong ? "bias-long" : "bias-short"}`;
    outputs.riskAmt.textContent = formatMoney(riskAmount);
    outputs.rewardAmt.textContent = formatMoney(rewardAmount);
    outputs.rr.textContent = `1 : ${rrRatio.toFixed(2)}`;
    outputs.units.textContent = formatUnits(units);
    outputs.slLabel.textContent = `RISK · ${Math.round(riskShare)}%`;
    outputs.tpLabel.textContent = `REWARD · ${Math.round(rewardShare)}%`;
    outputs.slBar.style.width = `${riskShare.toFixed(1)}%`;
    outputs.tpBar.style.width = `${rewardShare.toFixed(1)}%`;
    outputs.note.textContent =
      "Educational utility only — always double-check contract/lot size, spread, and leverage with your broker.";
  };

  Object.values(inputs).forEach((el) => {
    if (el) el.addEventListener("input", recalc);
  });
  recalc();

  // Copy-to-clipboard with file:// fallback
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    return ok;
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      const original = btn.textContent;
      try {
        const ok = await copyText(value);
        btn.textContent = ok ? "Copied!" : value;
      } catch {
        btn.textContent = value;
      }
      setTimeout(() => {
        btn.textContent = original;
      }, 1600);
    });
  });

  // Contact dispatch (WhatsApp & Email)
  const contactForm = document.getElementById("contact-form");
  const sendWhatsappBtn = document.getElementById("send-whatsapp");
  const formStatus = document.getElementById("form-status");
  const nameInput = document.getElementById("sender-name");
  const messageInput = document.getElementById("sender-message");

  const getFormValues = () => {
    const name = (nameInput ? nameInput.value : "").trim();
    const message = (messageInput ? messageInput.value : "").trim();
    if (!name || !message) {
      if (formStatus) {
        formStatus.textContent = "Please enter your name and message first.";
        formStatus.className = "form-status mono error";
      }
      return null;
    }
    return { name, message };
  };

  if (sendWhatsappBtn) {
    sendWhatsappBtn.addEventListener("click", () => {
      const values = getFormValues();
      if (!values) return;
      const text = encodeURIComponent(
        `Hi Sumit, I'm ${values.name}.\n\n${values.message}`
      );
      window.open(`https://wa.me/919883722060?text=${text}`, "_blank", "noopener,noreferrer");
      if (formStatus) {
        formStatus.textContent = "Opening WhatsApp chat with your message...";
        formStatus.className = "form-status mono success";
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const values = getFormValues();
      if (!values) return;
      const subject = encodeURIComponent(`Portfolio Inquiry from ${values.name}`);
      const body = encodeURIComponent(`Hi Sumit,\n\n${values.message}\n\n— ${values.name}`);
      window.location.href = `mailto:sm4583797@gmail.com?subject=${subject}&body=${body}`;
      if (formStatus) {
        formStatus.textContent = "Opening your email app to send to sm4583797@gmail.com...";
        formStatus.className = "form-status mono success";
      }
    });
  }

  // Scroll reveal
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && reveals.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }

  // Active nav highlighting
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => navObserver.observe(s));
  }
})();
