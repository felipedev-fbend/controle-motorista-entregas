    // =========================================================================
    // DATA / HORA & MOEDA
    // =========================================================================
    function updateClock() {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const formatted = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      document.getElementById("liveClock").textContent = formatted;
    }

    function setNowDateTime(inputId = "dateTimeInput") {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const localISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      document.getElementById(inputId).value = localISO;
    }

    function isoToBRDateTime(isoVal) {
      if (!isoVal) {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      }
      const clean = isoVal.replace("T", " ");
      const [datePart, timePart = "00:00:00"] = clean.split(" ");
      const [y, m, d] = datePart.split("-");
      const timeWithSec = timePart.length === 5 ? `${timePart}:00` : timePart;
      return `${d}/${m}/${y} ${timeWithSec}`;
    }

    function brDateTimeToISO(brVal) {
      if (!brVal) return "";
      const parts = String(brVal).trim().split(" ");
      const dateParts = (parts[0] || "").split("/");
      if (dateParts.length !== 3) return "";
      const [d, m, y] = dateParts;
      const t = parts[1] || "00:00:00";
      const [hh = "00", mm = "00", ss = "00"] = t.split(":");
      return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    }

    function formatBRL(num) {
      const val = Number(num) || 0;
      return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function parseMoneyInput(str) {
      if (typeof str === "number") return str;
      const digits = String(str || "").replace(/\D/g, "");
      if (!digits) return 0;
      return parseInt(digits, 10) / 100;
    }

    function maskCurrencyInput(el) {
      const cents = String(el.value || "").replace(/\D/g, "");
      if (!cents) {
        el.value = "";
        return;
      }
      const num = parseInt(cents, 10) / 100;
      el.value = num.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function setMoneyInputValue(el, num) {
      const v = Number(num) || 0;
      el.value = v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    function escapeHtml(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    function brDateTimeToTimestamp(brVal) {
      const iso = brDateTimeToISO(brVal);
      if (!iso) return null;
      const t = new Date(iso).getTime();
      return isNaN(t) ? null : t;
    }

    // Preferências locais (somente tema e URL — nunca dados financeiros).
    function readPref(key, fallback) {
      try { return localStorage.getItem(key) ?? fallback; } catch (_) { return fallback; }
    }

    function writePref(key, value) {
      try {
        if (value) localStorage.setItem(key, value);
        else localStorage.removeItem(key);
      } catch (_) {}
    }
