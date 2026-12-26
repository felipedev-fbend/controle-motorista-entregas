    // =========================================================================
    // ESTADO EM MEMÓRIA (SEM LOCALSTORAGE PARA DADOS FINANCEIROS)
    // =========================================================================
    let state = {
      items: [],
      formType: "Ganho",
      selectedCategory: "Uber",
      customCategory: "",
      formAmbito: "Trabalho",
      ambitoTouched: false,
      categoryTouched: false,
      filterType: "Todos",
      periodFilter: "mes",
      isDark: readPref(PREFS_KEYS.theme, "dark") !== "light",
      scriptUrl: readPref(PREFS_KEYS.scriptUrl, "") || DEFAULT_WEB_APP_URL,
      token: readPref(PREFS_KEYS.token, ""),
      sheetProtected: null,
      historyPage: 1,
      pageSize: [10, 20, 50].includes(Number(readPref(PREFS_KEYS.pageSize, 10))) ? Number(readPref(PREFS_KEYS.pageSize, 10)) : 10,
      isSyncing: false,
      lastSync: null,
    };

    let charts = {
      cashflow: null,
      origin: null,
      establishment: null,
    };

    // =========================================================================
    // TEMA BLACK & WHITE
    // =========================================================================
    function applyTheme(dark) {
      state.isDark = Boolean(dark);
      writePref(PREFS_KEYS.theme, state.isDark ? "dark" : "light");
      const htmlEl = document.documentElement;
      if (state.isDark) {
        htmlEl.classList.add("dark");
      } else {
        htmlEl.classList.remove("dark");
      }

      document.getElementById("themeLabel").textContent = state.isDark ? "White" : "Black";
      document.getElementById("themeIconWrap").innerHTML = state.isDark
        ? `<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
        : `<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

      renderCharts();
    }

    function toggleTheme() {
      applyTheme(!state.isDark);
    }


    // =========================================================================
    // FORMULÁRIO PRINCIPAL
    // =========================================================================
    function setFormType(type) {
      state.formType = type;
      const isGanho = type === "Ganho";

      const btnGanho = document.getElementById("btnTypeGanho");
      const btnGasto = document.getElementById("btnTypeGasto");

      if (isGanho) {
        btnGanho.className = "flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-all bg-emerald-600 text-white shadow-sm";
        btnGasto.className = "flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)]";
        state.selectedCategory = GANHO_ORIGENS[0].value;
      } else {
        btnGasto.className = "flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-all bg-red-600 text-white shadow-sm";
        btnGanho.className = "flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)]";
        state.selectedCategory = GASTO_ESTABELECIMENTOS[0].value;
      }
      state.customCategory = "";
      state.categoryTouched = false;
      state.ambitoTouched = false;
      document.getElementById("categoryCustomInput").value = "";
      document.getElementById("ambitoLabel").textContent = isGanho ? "Esse dinheiro veio de…" : "Esse gasto é de…";
      document.getElementById("ambitoHelp").textContent = isGanho
        ? "Trabalho: corridas e entregas. Pessoal: pix da família, presente, empréstimo recebido (entra no saldo, mas não no lucro do trabalho)."
        : "Trabalho: o que você gasta para rodar (combustível, carro, celular). Pessoal: sua vida fora do trabalho.";

      document.getElementById("categoryLabel").textContent = isGanho ? "Origem do Ganho" : "Tipo de Gasto";
      document.getElementById("descLabel").textContent = isGanho ? "Descrição da Rota / Corrida" : "O que comprou";
      document.getElementById("descInput").placeholder = isGanho
        ? "Ex.: Rota Zona Oeste / Corrida Centro"
        : "Ex.: Gasolina, almoço, troca de óleo, água...";
      document.getElementById("quickChipsBox").classList.toggle("hidden", isGanho);

      const submitBtn = document.getElementById("submitBtn");
      const submitBtnText = document.getElementById("submitBtnText");
      if (isGanho) {
        submitBtn.className = "mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60";
        submitBtnText.textContent = "Registrar Ganho na Planilha";
      } else {
        submitBtn.className = "mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60";
        submitBtnText.textContent = "Registrar Gasto na Planilha";
      }

      renderCategoryButtons();
      renderCategorySuggestions();
      syncAmbitoWithCategory();
    }

    // ---------------- Âmbito (Trabalho x Pessoal) ----------------
    function setFormAmbito(ambito, manual = true) {
      state.formAmbito = ambito === "Pessoal" ? "Pessoal" : "Trabalho";
      if (manual) state.ambitoTouched = true;
      const on = {
        Trabalho: "flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-all bg-sky-600 text-white shadow-sm",
        Pessoal: "flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-all bg-amber-500 text-zinc-950 shadow-sm",
      };
      const off = "flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)]";
      AMBITOS.forEach(a => {
        document.getElementById("btnAmbito" + a).className = a === state.formAmbito ? on[a] : off;
      });
      updateActiveBadge();
    }

    // Ao trocar o tipo de gasto, o âmbito acompanha o padrão (até a pessoa escolher manualmente).
    function syncAmbitoWithCategory() {
      if (!state.ambitoTouched) setFormAmbito(ambitoPadraoDaCategoria(getEffectiveCategory(), state.formType), false);
      else updateActiveBadge();
      updateCategoryHint();
    }

    // Aviso quando "Posto" é usado para algo que não parece combustível (ex.: padaria, sorvete).
    function updateCategoryHint() {
      const hint = document.getElementById("categoryHint");
      if (!hint) return;
      const desc = (document.getElementById("descInput").value || "").trim();
      const cat = getEffectiveCategory();
      const isPosto = state.formType === "Gasto" && cat === "Posto de Combustível";
      if (!isPosto || desc.length < 3 || pareceCombustivel(desc)) {
        hint.classList.add("hidden");
        return;
      }
      const key = normalizarChaveLogo(desc);
      const sugestao = GASTO_ESTABELECIMENTOS.find(x => x.logoKey === key && x.logoKey !== "posto")
        || GASTO_ESTABELECIMENTOS.find(x => x.value === "Outros Gastos");
      hint.innerHTML = `“${escapeHtml(desc)}” não parece combustível. Comprou outra coisa no posto?
        <button type="button" class="ml-1 font-semibold underline underline-offset-2" onclick="selectCategory('${escapeHtml(sugestao.value)}')">Mudar para ${escapeHtml(sugestao.label)}</button>`;
      hint.classList.remove("hidden");
    }

    // Atalhos de data para quem lança depois (ontem, anteontem).
    function setDateOffset(days) {
      const input = document.getElementById("dateTimeInput");
      const base = input.value ? new Date(input.value) : new Date();
      const d = new Date();
      d.setDate(d.getDate() - days);
      d.setHours(base.getHours(), base.getMinutes(), base.getSeconds(), 0);
      const pad = (n) => String(n).padStart(2, "0");
      input.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }

    // Sugestões para o campo de tipo livre: categorias já usadas que não estão na lista.
    function renderCategorySuggestions() {
      const dl = document.getElementById("categorySuggestions");
      if (!dl) return;
      const list = state.formType === "Ganho" ? GANHO_ORIGENS : GASTO_ESTABELECIMENTOS;
      const fixed = new Set(list.map(x => x.value));
      const usadas = [...new Set(state.items.filter(x => x.tipo === state.formType).map(x => x.categoria))]
        .filter(c => c && !fixed.has(c));
      dl.innerHTML = [...list.map(x => x.value), ...usadas].map(v => `<option value="${escapeHtml(v)}"></option>`).join("");
    }

    function renderCategoryButtons() {
      const list = state.formType === "Ganho" ? GANHO_ORIGENS : GASTO_ESTABELECIMENTOS;
      const grid = document.getElementById("categoryGrid");
      const select = document.getElementById("categorySelect");

      select.innerHTML = list.map(item => `<option value="${item.value}">${item.label}</option>`).join("");
      select.value = state.selectedCategory;

      grid.innerHTML = list.map(item => {
        const selected = !state.customCategory && item.value === state.selectedCategory;
        const activeRing = state.formType === "Ganho"
          ? "border-emerald-500 bg-emerald-500/10 text-[var(--text-primary)]"
          : "border-red-500 bg-red-500/10 text-[var(--text-primary)]";

        return `
          <button type="button" onclick="selectCategory('${item.value.replace(/'/g, "\\'")}')"
            class="flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-all ${
              selected
                ? activeRing
                : "border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }">
            <span class="shrink-0">${obterLogoSVG(item.logoKey, 18)}</span>
            <span class="min-w-0 truncate">${item.label}</span>
          </button>
        `;
      }).join("");
    }

    function getEffectiveCategory() {
      return state.customCategory.trim() || state.selectedCategory;
    }

    // Digitar um tipo que não está na lista (ex.: "Spotify") substitui a seleção.
    function handleCustomCategoryInput(el) {
      state.customCategory = el.value.replace(/\s+/g, " ").slice(0, 60);
      state.categoryTouched = Boolean(state.customCategory.trim());
      renderCategoryButtons();
      syncAmbitoWithCategory();
    }

    // Sugere o tipo a partir do que foi digitado na descrição, até a pessoa escolher um manualmente.
    function suggestCategoryFromDescription(text) {
      updateCategoryHint();
      if (state.categoryTouched || state.customCategory.trim()) return;
      const key = normalizarChaveLogo(text);
      if (key === "outros") return;
      const list = state.formType === "Ganho" ? GANHO_ORIGENS : GASTO_ESTABELECIMENTOS;
      const match = list.find(x => x.logoKey === key);
      if (match && match.value !== state.selectedCategory) {
        state.selectedCategory = match.value;
        document.getElementById("categorySelect").value = match.value;
        renderCategoryButtons();
        syncAmbitoWithCategory();
      }
    }

    function selectCategory(val, manual = true) {
      state.selectedCategory = val;
      state.customCategory = "";
      document.getElementById("categoryCustomInput").value = "";
      if (manual) state.categoryTouched = true;
      document.getElementById("categorySelect").value = val;
      renderCategoryButtons();
      syncAmbitoWithCategory();
    }

    function applyQuickExpense(establishment, itemDesc) {
      if (state.formType !== "Gasto") setFormType("Gasto");
      selectCategory(establishment);
      document.getElementById("descInput").value = itemDesc;
      document.getElementById("amountInput").focus();
    }

    function updateActiveBadge() {
      const badge = document.getElementById("activeBadge");
      const isGanho = state.formType === "Ganho";
      badge.className = isGanho
        ? "inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500"
        : "inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-500";
      const cat = getEffectiveCategory();
      document.getElementById("activeBadgeIcon").innerHTML = obterLogoSVG(cat, 14);
      const amb = state.formType === "Gasto" ? ` · ${state.formAmbito}` : "";
      document.getElementById("activeBadgeText").textContent = `${state.formType}${amb} · ${cat}`;
    }

    // =========================================================================
    // INTEGRAÇÃO COM GOOGLE PLANILHAS (FONTE DE VERDADE)
    // =========================================================================
    function setStatus(message, tone = "neutral") {
      const bar = document.getElementById("statusBar");
      const dot = document.getElementById("statusDot");
      const text = document.getElementById("statusText");
      const syncLbl = document.getElementById("lastSyncText");

      bar.classList.remove("hidden");
      bar.classList.add("flex");
      text.textContent = message;

      if (tone === "success") {
        dot.className = "h-2 w-2 rounded-full bg-emerald-500";
      } else if (tone === "error") {
        dot.className = "h-2 w-2 rounded-full bg-red-500";
      } else if (tone === "sync") {
        dot.className = "h-2 w-2 rounded-full bg-amber-500 animate-pulse";
      } else {
        dot.className = "h-2 w-2 rounded-full bg-zinc-400";
      }

      if (state.lastSync) {
        syncLbl.textContent = `Última leitura: ${state.lastSync}`;
      }
    }

    function updateConnectionUI() {
      const hasUrl = Boolean(state.scriptUrl && state.scriptUrl.trim());
      document.getElementById("setupBanner").classList.toggle("hidden", hasUrl);
      document.getElementById("configStatusLabel").textContent = hasUrl ? "Planilha Conectada" : "Conectar Planilha";
      document.getElementById("scriptUrlInput").value = state.scriptUrl || "";
    }

    function updateProtectionUI() {
      const elp = document.getElementById("protectionStatus");
      if (!elp) return;
      if (state.sheetProtected === true) {
        elp.className = "mt-1.5 text-[11px] font-medium text-emerald-500";
        elp.textContent = "✓ Planilha protegida por senha.";
      } else if (state.sheetProtected === false) {
        elp.className = "mt-1.5 text-[11px] font-medium text-amber-500";
        elp.textContent = "⚠ A planilha ainda está sem senha: qualquer pessoa com a URL consegue ler e alterar. Na planilha, use Controle Financeiro › Definir senha de acesso.";
      } else {
        elp.className = "mt-1.5 text-[11px] text-[var(--text-muted)]";
        elp.textContent = "Proteção: publique a versão nova do Apps Script para ativar a senha.";
      }
    }

    function saveToken() {
      state.token = document.getElementById("tokenInput").value.trim();
      writePref(PREFS_KEYS.token, state.token);
      closeConfigModal();
      syncFromSheet(true);
    }

    function openConfigModal() {
      document.getElementById("scriptUrlInput").value = state.scriptUrl || "";
      document.getElementById("tokenInput").value = state.token || "";
      updateProtectionUI();
      document.getElementById("configModal").classList.remove("hidden");
      document.getElementById("configModal").classList.add("flex");
    }

    function closeConfigModal() {
      document.getElementById("configModal").classList.add("hidden");
      document.getElementById("configModal").classList.remove("flex");
    }

    function saveScriptUrl() {
      const url = document.getElementById("scriptUrlInput").value.trim();
      if (url && !url.startsWith("https://script.google.com/")) {
        setStatus("Insira uma URL válida do Google Apps Script iniciando com https://script.google.com/", "error");
        return;
      }
      state.scriptUrl = url || DEFAULT_WEB_APP_URL;
      writePref(PREFS_KEYS.scriptUrl, url && url !== DEFAULT_WEB_APP_URL ? url : "");
      updateConnectionUI();
      closeConfigModal();
      if (state.scriptUrl) {
        syncFromSheet(true);
      } else {
        state.items = [];
        refreshAllViews();
        setStatus("URL removida. Nenhum dado local é mantido.", "neutral");
      }
    }

    let appsScriptCodeCache = "";

    async function loadAppsScriptCode() {
      const pre = document.getElementById("appsScriptCode");
      try {
        const res = await fetch(APPS_SCRIPT_PATH, { cache: "no-store" });
        if (!res.ok) throw new Error(res.status);
        appsScriptCodeCache = await res.text();
        pre.textContent = appsScriptCodeCache;
      } catch (_) {
        pre.textContent = `Não foi possível carregar ${APPS_SCRIPT_PATH} aqui.\nAbra o arquivo no repositório do GitHub e copie o conteúdo para o Apps Script.`;
      }
    }

    function copyAppsScriptCode() {
      if (!appsScriptCodeCache) {
        setStatus(`Abra ${APPS_SCRIPT_PATH} no GitHub para copiar o código.`, "error");
        return;
      }
      navigator.clipboard.writeText(appsScriptCodeCache).then(() => {
        setStatus("Código do Apps Script copiado para a área de transferência.", "success");
      });
    }

    function fetchSheetViaJSONP(url) {
      return new Promise((resolve, reject) => {
        const cbName = "gsheets_cb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
        const script = document.createElement("script");
        const timeout = setTimeout(() => {
          cleanup();
          reject(new Error("Tempo esgotado ao ler a planilha do Google."));
        }, 12000);

        function cleanup() {
          clearTimeout(timeout);
          delete window[cbName];
          if (script.parentNode) script.parentNode.removeChild(script);
        }

        window[cbName] = (data) => {
          cleanup();
          resolve(data);
        };

        script.onerror = () => {
          cleanup();
          reject(new Error("Falha ao carregar dados via Apps Script (verifique acesso 'Qualquer pessoa')."));
        };

        const sep = url.includes("?") ? "&" : "?";
        const tokenParam = state.token ? `&token=${encodeURIComponent(state.token)}` : "";
        script.src = `${url}${sep}callback=${cbName}${tokenParam}&t=${Date.now()}`;
        document.body.appendChild(script);
      });
    }

    async function postSheetAction(payload) {
      if (!state.scriptUrl) {
        throw new Error("Conecte a URL do Google Apps Script antes de salvar na planilha.");
      }
      await fetch(state.scriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ ...payload, token: state.token || "" }),
      });
    }

    async function syncFromSheet(showFeedback = false) {
      if (!state.scriptUrl) {
        refreshAllViews();
        return;
      }
      if (state.isSyncing) return;
      state.isSyncing = true;
      const icon = document.getElementById("refreshIcon");
      icon.classList.add("animate-spin");
      if (showFeedback) setStatus("Sincronizando lançamentos com a planilha...", "sync");

      try {
        const res = await fetchSheetViaJSONP(state.scriptUrl);
        if (res && res.code === "unauthorized") {
          state.items = [];
          refreshAllViews();
          openConfigModal();
          throw new Error("Senha de acesso da planilha inválida ou não informada. Digite a senha em Planilha › Senha de acesso.");
        }
        if (!res || res.ok === false) {
          throw new Error((res && res.error) || "Resposta inválida do Apps Script.");
        }
        state.sheetProtected = typeof res.protegido === "boolean" ? res.protegido : null;
        updateProtectionUI();
        state.items = (Array.isArray(res.items) ? res.items : []).map(x => ({ ...x, ambito: inferirAmbito(x) }));
        const now = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        state.lastSync = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
        refreshAllViews();
        if (showFeedback) {
          setStatus(`Planilha sincronizada (${state.items.length} registro(s)).`, "success");
        }
      } catch (err) {
        setStatus(err.message || "Erro ao sincronizar com a planilha.", "error");
      } finally {
        state.isSyncing = false;
        icon.classList.remove("animate-spin");
      }
    }

    // =========================================================================
    // CRIAR, EDITAR E REMOVER LANÇAMENTOS (DIRETO NA PLANILHA)
    // =========================================================================
    async function handleCreateSubmit(e) {
      e.preventDefault();
      if (!state.scriptUrl) {
        openConfigModal();
        setStatus("Configure primeiro a URL do Google Apps Script para salvar na planilha.", "error");
        return;
      }

      const desc = document.getElementById("descInput").value.trim();
      const amount = parseMoneyInput(document.getElementById("amountInput").value);
      const dtISO = document.getElementById("dateTimeInput").value;

      if (!desc || amount <= 0) {
        setStatus("Preencha uma descrição e um valor maior que R$ 0,00.", "error");
        return;
      }

      const newItem = {
        id: "tx-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        dataHora: isoToBRDateTime(dtISO),
        tipo: state.formType,
        categoria: getEffectiveCategory(),
        descricao: desc,
        valor: amount,
        ambito: state.formAmbito,
      };

      // Possível lançamento repetido (mesmo tipo, categoria e valor em até 2 dias).
      const ts = brDateTimeToTimestamp(newItem.dataHora);
      const repetido = state.items.find(x =>
        x.tipo === newItem.tipo && x.categoria === newItem.categoria &&
        Math.abs((Number(x.valor) || 0) - newItem.valor) < 0.005 &&
        Math.abs(brDateTimeToTimestamp(x.dataHora) - ts) <= 2 * 86400000);
      if (repetido && !confirm(`Já existe um lançamento parecido:\n${repetido.dataHora} · ${repetido.categoria} · ${formatBRL(repetido.valor)} · ${repetido.descricao}\n\nSalvar mesmo assim?`)) {
        setStatus("Lançamento não enviado (possível repetido).", "neutral");
        return;
      }

      const submitBtn = document.getElementById("submitBtn");
      submitBtn.disabled = true;
      setStatus("Enviando lançamento para a planilha...", "sync");

      try {
        await postSheetAction({ action: "insert", item: newItem });
        state.items.push(newItem);
        refreshAllViews();

        state.customCategory = "";
        state.categoryTouched = false;
        state.ambitoTouched = false;
        document.getElementById("categoryCustomInput").value = "";
        renderCategoryButtons();
        syncAmbitoWithCategory();
        document.getElementById("descInput").value = "";
        document.getElementById("amountInput").value = "";
        setNowDateTime("dateTimeInput");
        updateCategoryHint();

        setStatus("Lançamento salvo na planilha! Atualizando leitura oficial...", "success");
        setTimeout(() => syncFromSheet(false), 1400);
      } catch (err) {
        setStatus(err.message || "Erro ao salvar na planilha.", "error");
      } finally {
        submitBtn.disabled = false;
      }
    }

    function openEditModal(id) {
      const item = state.items.find(x => String(x.id) === String(id));
      if (!item) return;

      document.getElementById("editId").value = item.id;
      document.getElementById("editOriginalDateTime").value = item.dataHora;
      document.getElementById("editOriginalType").value = item.tipo;
      document.getElementById("editOriginalCategory").value = item.categoria;
      document.getElementById("editOriginalDesc").value = item.descricao;
      document.getElementById("editOriginalAmount").value = item.valor;

      document.getElementById("editType").value = item.tipo;
      populateEditCategories(item.categoria);
      document.getElementById("editAmbito").value = inferirAmbito(item);
      toggleEditAmbito();
      document.getElementById("editDesc").value = item.descricao;
      setMoneyInputValue(document.getElementById("editAmount"), item.valor);
      document.getElementById("editDateTime").value = brDateTimeToISO(item.dataHora);
      updateEditCategoryPreview();

      document.getElementById("editModal").classList.remove("hidden");
      document.getElementById("editModal").classList.add("flex");
    }

    function closeEditModal() {
      document.getElementById("editModal").classList.add("hidden");
      document.getElementById("editModal").classList.remove("flex");
    }

    function populateEditCategories(desiredValue = null) {
      const t = document.getElementById("editType").value;
      const list = t === "Ganho" ? GANHO_ORIGENS : GASTO_ESTABELECIMENTOS;
      const sel = document.getElementById("editCategory");
      const customInput = document.getElementById("editCategoryCustom");
      sel.innerHTML = list.map(x => `<option value="${escapeHtml(x.value)}">${escapeHtml(x.label)} (${escapeHtml(x.value)})</option>`).join("")
        + `<option value="${CUSTOM_CATEGORY}">Outro (digitar)…</option>`;
      if (desiredValue && list.some(x => x.value === desiredValue)) {
        sel.value = desiredValue;
        customInput.value = "";
      } else if (desiredValue) {
        // Tipo digitado livremente (ou que não existe na lista): mantém o texto.
        sel.value = CUSTOM_CATEGORY;
        customInput.value = desiredValue;
      } else {
        sel.value = list[0].value;
        customInput.value = "";
      }
      updateEditCategoryPreview();
    }

    const CUSTOM_CATEGORY = "__custom__";

    function toggleEditAmbito() {
      const isGasto = document.getElementById("editType").value === "Gasto";
      document.getElementById("editAmbitoLabel").textContent = isGasto ? "Gasto de" : "Dinheiro de";
      document.getElementById("editAmbitoPessoalOpt").textContent = isGasto ? "Pessoal" : "Pessoal (pix, presente, empréstimo)";
    }

    function onEditTypeChange() {
      populateEditCategories();
      toggleEditAmbito();
      document.getElementById("editAmbito").value = ambitoPadraoDaCategoria(getEditCategoryValue(), document.getElementById("editType").value);
    }

    function getEditCategoryValue() {
      const sel = document.getElementById("editCategory").value;
      if (sel !== CUSTOM_CATEGORY) return sel;
      return document.getElementById("editCategoryCustom").value.replace(/\s+/g, " ").trim().slice(0, 60);
    }

    function updateEditCategoryPreview() {
      const isCustom = document.getElementById("editCategory").value === CUSTOM_CATEGORY;
      const customInput = document.getElementById("editCategoryCustom");
      customInput.classList.toggle("hidden", !isCustom);
      customInput.required = isCustom;
      document.getElementById("editCategoryLogo").innerHTML = obterLogoSVG(getEditCategoryValue() || "outros", 20);
    }

    async function handleEditSubmit(e) {
      e.preventDefault();
      if (!state.scriptUrl) {
        setStatus("Conecte a URL do Google Apps Script para editar na planilha.", "error");
        return;
      }

      const id = document.getElementById("editId").value;
      const updatedItem = {
        id,
        tipo: document.getElementById("editType").value,
        categoria: getEditCategoryValue(),
        descricao: document.getElementById("editDesc").value.trim(),
        valor: parseMoneyInput(document.getElementById("editAmount").value),
        dataHora: isoToBRDateTime(document.getElementById("editDateTime").value),
      };
      updatedItem.ambito = document.getElementById("editAmbito").value === "Pessoal" ? "Pessoal" : "Trabalho";

      const originalItem = {
        id,
        tipo: document.getElementById("editOriginalType").value,
        categoria: document.getElementById("editOriginalCategory").value,
        descricao: document.getElementById("editOriginalDesc").value,
        valor: Number(document.getElementById("editOriginalAmount").value) || 0,
        dataHora: document.getElementById("editOriginalDateTime").value,
      };

      if (!updatedItem.descricao || updatedItem.valor <= 0) {
        setStatus("Informe descrição e valor válido.", "error");
        return;
      }

      closeEditModal();
      setStatus("Atualizando lançamento na planilha...", "sync");

      try {
        await postSheetAction({ action: "update", item: updatedItem, original: originalItem });
        state.items = state.items.map(x => (String(x.id) === String(id) ? { ...x, ...updatedItem } : x));
        refreshAllViews();
        setStatus("Lançamento atualizado na planilha! Conferindo dados...", "success");
        setTimeout(() => syncFromSheet(false), 1400);
      } catch (err) {
        setStatus(err.message || "Erro ao atualizar na planilha.", "error");
      }
    }

    async function handleDeleteItem(id) {
      if (!state.scriptUrl) {
        setStatus("Conecte a URL do Google Apps Script para remover da planilha.", "error");
        return;
      }
      const target = state.items.find(x => String(x.id) === String(id));
      if (!target) return;

      const confirmMsg = `Remover este lançamento da planilha?\n\n${target.tipo} · ${target.categoria}\n${target.descricao}\n${formatBRL(target.valor)} (${target.dataHora})`;
      if (!confirm(confirmMsg)) return;

      setStatus("Removendo lançamento da planilha...", "sync");
      try {
        await postSheetAction({ action: "delete", item: target });
        state.items = state.items.filter(x => String(x.id) !== String(id));
        refreshAllViews();
        setStatus("Lançamento removido da planilha! Conferindo dados...", "success");
        setTimeout(() => syncFromSheet(false), 1400);
      } catch (err) {
        setStatus(err.message || "Erro ao remover da planilha.", "error");
      }
    }

    // =========================================================================
    // KPIS, HISTÓRICO E GRÁFICOS (CHART.JS)
    // =========================================================================
    function setFilterType(type) {
      state.filterType = type;
      ["Todos", "Ganho", "GastoTrabalho", "GastoPessoal"].forEach(t => {
        const btn = document.getElementById("filter" + t);
        if (t === type) {
          btn.className = "rounded-md px-2.5 py-1 font-medium bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs";
        } else {
          btn.className = "rounded-md px-2.5 py-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]";
        }
      });
      state.historyPage = 1;
      renderHistory();
    }

    // ---------------- Paginação do histórico ----------------
    function onSearchInput() {
      state.historyPage = 1;
      renderHistory();
    }

    function goToHistoryPage(page) {
      state.historyPage = page;
      renderHistory();
      document.getElementById("historySection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function setPageSize(size) {
      state.pageSize = [10, 20, 50].includes(Number(size)) ? Number(size) : 10;
      writePref(PREFS_KEYS.pageSize, String(state.pageSize));
      state.historyPage = 1;
      renderHistory();
    }

    // Números de página compactos: 1 … 4 5 6 … 12
    function pageNumbers(current, total) {
      const set = new Set([1, total, current - 1, current, current + 1].filter(p => p >= 1 && p <= total));
      const sorted = [...set].sort((a, b) => a - b);
      const out = [];
      sorted.forEach((p, i) => {
        if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
        out.push(p);
      });
      return out;
    }

    function renderPagination(totalItems) {
      const box = document.getElementById("historyPagination");
      if (!box) return;
      const totalPages = Math.max(1, Math.ceil(totalItems / state.pageSize));
      if (totalItems === 0) {
        box.innerHTML = "";
        return;
      }
      const cur = state.historyPage;
      const ini = (cur - 1) * state.pageSize + 1;
      const fim = Math.min(cur * state.pageSize, totalItems);
      const btn = "inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-[var(--border-color)] px-2 text-xs font-medium transition";
      const on = "bg-[var(--text-primary)] text-[var(--bg-card)] border-transparent";
      const off = "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]";
      const dis = "cursor-not-allowed opacity-40";
      const nums = pageNumbers(cur, totalPages).map(p => p === "…"
        ? `<span class="px-1 text-xs text-[var(--text-muted)]">…</span>`
        : `<button type="button" onclick="goToHistoryPage(${p})" class="${btn} ${p === cur ? on : off}" ${p === cur ? 'aria-current="page"' : ""}>${p}</button>`
      ).join("");
      box.innerHTML = `
        <p class="text-xs text-[var(--text-muted)]">Mostrando <span class="font-mono text-[var(--text-secondary)]">${ini}–${fim}</span> de <span class="font-mono text-[var(--text-secondary)]">${totalItems}</span></p>
        <div class="flex items-center gap-1">
          <button type="button" onclick="goToHistoryPage(${cur - 1})" class="${btn} ${cur === 1 ? dis : off}" ${cur === 1 ? "disabled" : ""} aria-label="Página anterior">‹</button>
          ${nums}
          <button type="button" onclick="goToHistoryPage(${cur + 1})" class="${btn} ${cur === totalPages ? dis : off}" ${cur === totalPages ? "disabled" : ""} aria-label="Próxima página">›</button>
        </div>
        <label class="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          Por página
          <select onchange="setPageSize(this.value)" class="shadcn-input px-2 py-1 text-xs">
            ${[10, 20, 50].map(n => `<option value="${n}" ${n === state.pageSize ? "selected" : ""}>${n}</option>`).join("")}
          </select>
        </label>`;
    }

    const PERIOD_LABELS = { hoje: "Hoje", semana: "Últimos 7 dias", mes: "Este mês", tudo: "Todo o período" };

    function setPeriodFilter(period) {
      state.periodFilter = period;
      state.historyPage = 1;
      Object.keys(PERIOD_LABELS).forEach(p => {
        const btn = document.getElementById("period-" + p);
        if (!btn) return;
        btn.className = p === period
          ? "rounded-md px-2.5 py-1 font-medium bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs"
          : "rounded-md px-2.5 py-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]";
      });
      refreshAllViews();
    }

    function getPeriodItems() {
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      let start = null;
      if (state.periodFilter === "hoje") start = startOfToday;
      else if (state.periodFilter === "semana") start = new Date(startOfToday.getTime() - 6 * 86400000);
      else if (state.periodFilter === "mes") start = new Date(now.getFullYear(), now.getMonth(), 1);

      return state.items
        .map(item => ({ item, ts: brDateTimeToTimestamp(item.dataHora) }))
        .filter(({ ts }) => !start || (ts !== null && ts >= start.getTime()))
        .sort((a, b) => (a.ts ?? 0) - (b.ts ?? 0))
        .map(({ item }) => item);
    }

    function exportCSV() {
      const rows = getFilteredHistory();
      if (!rows.length) {
        setStatus("Nada para exportar no filtro atual.", "error");
        return;
      }
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const lines = [["Data e Hora", "Tipo", "Âmbito", "Origem / Estabelecimento", "Descrição", "Valor (R$)"].map(esc).join(";")];
      rows.forEach(r => {
        lines.push([r.dataHora, r.tipo, r.ambito, r.categoria, r.descricao, (Number(r.valor) || 0).toFixed(2).replace(".", ",")].map(esc).join(";"));
      });
      const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      const d = new Date();
      a.href = URL.createObjectURL(blob);
      a.download = `lancamentos-${state.periodFilter}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setStatus(`${rows.length} lançamento(s) exportado(s) em CSV.`, "success");
    }

    function refreshAllViews() {
      renderCategorySuggestions();
      renderKPIs();
      renderHistory();
      renderCharts();
    }

    function renderKPIs() {
      // Se a página estiver desatualizada (cache) e faltar algum elemento, ignora em vez de quebrar.
      const vazio = { textContent: "", className: "" };
      const el = (id) => document.getElementById(id) || vazio;
      const periodItems = getPeriodItems();
      const soma = (arr) => arr.reduce((acc, x) => acc + (Number(x.valor) || 0), 0);
      const ganhosItems = periodItems.filter(x => x.tipo === "Ganho" && x.ambito !== "Pessoal");
      const entradasItems = periodItems.filter(x => x.tipo === "Ganho" && x.ambito === "Pessoal");
      const trabalhoItems = periodItems.filter(x => x.tipo === "Gasto" && x.ambito !== "Pessoal");
      const pessoalItems = periodItems.filter(x => x.tipo === "Gasto" && x.ambito === "Pessoal");

      const totalGanhos = soma(ganhosItems);
      const totalTrabalho = soma(trabalhoItems);
      const totalPessoal = soma(pessoalItems);
      const totalEntradas = soma(entradasItems);
      const lucro = totalGanhos - totalTrabalho;
      const sobra = lucro + totalEntradas - totalPessoal;
      const margem = totalGanhos > 0 ? ((lucro / totalGanhos) * 100).toFixed(1) : "0.0";
      const corValor = (v) => (v >= 0 ? "text-emerald-500" : "text-red-500");
      const base = "mt-3 font-mono text-2xl font-bold tracking-tight tabular-nums";

      el("kpiGanhos").textContent = formatBRL(totalGanhos);
      el("kpiGanhosCount").textContent = totalEntradas > 0
        ? `${ganhosItems.length} lançamento(s) · + ${formatBRL(totalEntradas)} de entradas pessoais`
        : `${ganhosItems.length} lançamento(s) · ${PERIOD_LABELS[state.periodFilter]}`;

      el("kpiGastosTrabalho").textContent = formatBRL(totalTrabalho);
      el("kpiGastosTrabalhoCount").textContent = `${trabalhoItems.length} lançamento(s) · combustível, carro, celular…`;

      const lucroEl = el("kpiLucro");
      lucroEl.textContent = formatBRL(lucro);
      lucroEl.className = `${base} ${corValor(lucro)}`;
      el("kpiMargem").textContent = `Ganhos − gastos do trabalho · margem ${String(margem).replace(".", ",")}%`;

      el("kpiGastosPessoais").textContent = formatBRL(totalPessoal);
      el("kpiGastosPessoaisCount").textContent = `${pessoalItems.length} lançamento(s) · mercado, lazer, contas…`;

      // Saldo em destaque
      const positivo = sobra >= 0;
      el("kpiSaldo").textContent = formatBRL(sobra);
      el("kpiSaldo").className =
        `mt-3 font-mono text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl ${corValor(sobra)}`;
      el("saldoCard").className =
        `shadcn-card mb-4 overflow-hidden border-l-4 p-5 sm:p-6 ${positivo ? "border-l-emerald-500" : "border-l-red-500"}`;
      el("saldoIcon").className =
        `inline-flex h-8 w-8 items-center justify-center rounded-md ${positivo ? "bg-emerald-500/15 text-emerald-500" : "bg-red-500/15 text-red-500"}`;
      el("saldoPeriodo").textContent = PERIOD_LABELS[state.periodFilter];
      el("saldoGanhos").textContent = formatBRL(totalGanhos);
      el("saldoEntradas").textContent = formatBRL(totalEntradas);
      el("saldoTrabalho").textContent = formatBRL(totalTrabalho);
      el("saldoPessoal").textContent = formatBRL(totalPessoal);
      const status = el("kpiSaldoStatus");
      if (!periodItems.length) {
        status.textContent = "Sem lançamentos neste período";
        status.className = "mt-1 text-xs text-[var(--text-muted)]";
      } else {
        status.textContent = positivo
          ? "Sobrou no bolso depois de todos os gastos"
          : "Atenção: os gastos passaram dos ganhos";
        status.className = `mt-1 text-xs font-medium ${corValor(sobra)}`;
      }
    }

    function getFilteredHistory() {
      const query = (document.getElementById("searchInput").value || "").trim().toLowerCase();
      // Mais recentes primeiro pela data do lançamento (empate: o lançado por último vem antes).
      return getPeriodItems()
        .map((item, idx) => ({ item, idx, ts: brDateTimeToTimestamp(item.dataHora) || 0 }))
        .sort((a, b) => (b.ts - a.ts) || (b.idx - a.idx))
        .map(x => x.item)
        .filter(item => {
          if (state.filterType === "Ganho" && item.tipo !== "Ganho") return false;
          if (state.filterType === "GastoTrabalho" && !(item.tipo === "Gasto" && item.ambito === "Trabalho")) return false;
          if (state.filterType === "GastoPessoal" && !(item.tipo === "Gasto" && item.ambito === "Pessoal")) return false;
          if (!query) return true;
          const hay = `${item.dataHora} ${item.tipo} ${item.ambito} ${item.categoria} ${item.descricao} ${item.valor}`.toLowerCase();
          return hay.includes(query);
        });
    }

    function renderHistory() {
      const tbody = document.getElementById("historyBody");
      const filtered = getFilteredHistory();
      document.getElementById("historyCount").textContent = `${filtered.length} registro(s)`;

      // Página atual dentro dos limites (ex.: depois de excluir o último item da página).
      const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
      state.historyPage = Math.min(Math.max(1, state.historyPage || 1), totalPages);
      renderPagination(filtered.length);

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="py-10 text-center text-xs text-[var(--text-muted)]">
              ${state.scriptUrl ? "Nenhum lançamento encontrado na planilha para o filtro atual." : "Conecte a URL do Google Apps Script para visualizar e salvar seus lançamentos na planilha."}
            </td>
          </tr>
        `;
        return;
      }

      const inicio = (state.historyPage - 1) * state.pageSize;
      tbody.innerHTML = filtered.slice(inicio, inicio + state.pageSize).map(item => {
        const isGanho = item.tipo === "Ganho";
        const badgeClass = isGanho
          ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/30"
          : "bg-red-500/15 text-red-500 border-red-500/30";
        const valueClass = isGanho ? "text-emerald-500" : "text-red-500";
        const sign = isGanho ? "+" : "-";

        return `
          <tr class="transition hover:bg-[var(--bg-subtle)]">
            <td class="py-3 pr-4 font-mono text-xs whitespace-nowrap tabular-nums text-[var(--text-secondary)]">${escapeHtml(item.dataHora)}</td>
            <td class="py-3 px-3 whitespace-nowrap">
              <span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeClass}">${escapeHtml(item.tipo)}</span>
              ${isGanho && item.ambito !== "Pessoal" ? "" : `<span class="ml-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                item.ambito === "Pessoal" ? "border-amber-500/30 bg-amber-500/10 text-amber-500" : "border-sky-500/30 bg-sky-500/10 text-sky-500"
              }">${escapeHtml(item.ambito)}</span>`}
            </td>
            <td class="py-3 px-3 whitespace-nowrap">
              <div class="flex items-center gap-2">
                <span class="shrink-0">${obterLogoSVG(item.categoria, 20)}</span>
                <span class="text-xs font-medium">${escapeHtml(item.categoria)}</span>
              </div>
            </td>
            <td class="py-3 px-3 text-xs text-[var(--text-primary)]">${escapeHtml(item.descricao)}</td>
            <td class="py-3 px-3 text-right font-mono text-xs font-semibold whitespace-nowrap tabular-nums ${valueClass}">${sign} ${formatBRL(item.valor)}</td>
            <td class="py-3 pl-3 text-right whitespace-nowrap">
              <div class="inline-flex items-center gap-1.5">
                <button onclick="openEditModal('${escapeHtml(item.id)}')" title="Editar lançamento" class="shadcn-btn inline-flex items-center gap-1 bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                  <span>Editar</span>
                </button>
                <button onclick="handleDeleteItem('${escapeHtml(item.id)}')" title="Remover lançamento" class="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-500 transition hover:bg-red-500/20">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                  <span>Excluir</span>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }

    function renderCharts() {
      if (typeof Chart === "undefined") return;

      const textColor = state.isDark ? "#a1a1aa" : "#52525b";
      const gridColor = state.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";
      const tooltipBg = state.isDark ? "#09090b" : "#ffffff";
      const tooltipText = state.isDark ? "#fafafa" : "#09090b";
      const tooltipBorder = state.isDark ? "#27272a" : "#e4e4e7";

      // 1. Ganhos vs Gastos por Dia
      const dayMap = new Map();
      const periodItems = getPeriodItems();
      periodItems.forEach(item => {
        const day = String(item.dataHora || "").split(" ")[0] || "Sem data";
        if (!dayMap.has(day)) dayMap.set(day, { ganho: 0, trabalho: 0, pessoal: 0 });
        const entry = dayMap.get(day);
        const v = Number(item.valor) || 0;
        if (item.tipo === "Ganho") entry.ganho += v;
        else if (item.ambito === "Pessoal") entry.pessoal += v;
        else entry.trabalho += v;
      });

      const days = Array.from(dayMap.keys());
      const ganhosByDay = days.map(d => dayMap.get(d).ganho);
      const trabalhoByDay = days.map(d => dayMap.get(d).trabalho);
      const pessoalByDay = days.map(d => dayMap.get(d).pessoal);

      if (charts.cashflow) charts.cashflow.destroy();
      charts.cashflow = new Chart(document.getElementById("cashflowChart"), {
        type: "bar",
        data: {
          labels: days.length ? days : ["Hoje"],
          datasets: [
            {
              label: "Ganhos",
              data: days.length ? ganhosByDay : [0],
              backgroundColor: "#22c55e",
              borderRadius: 6,
            },
            {
              label: "Gastos do trabalho",
              data: days.length ? trabalhoByDay : [0],
              backgroundColor: "#ef4444",
              borderRadius: 6,
            },
            {
              label: "Gastos pessoais",
              data: days.length ? pessoalByDay : [0],
              backgroundColor: "#f59e0b",
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: tooltipBg,
              titleColor: tooltipText,
              bodyColor: tooltipText,
              borderColor: tooltipBorder,
              borderWidth: 1,
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: ${formatBRL(ctx.parsed.y)}`,
              },
            },
          },
          scales: {
            x: { ticks: { color: textColor, font: { family: "Geist Mono", size: 11 } }, grid: { display: false } },
            y: {
              ticks: {
                color: textColor,
                font: { family: "Geist Mono", size: 11 },
                callback: (v) => "R$ " + Number(v).toLocaleString("pt-BR"),
              },
              grid: { color: gridColor },
            },
          },
        },
      });

      // 2. Ganhos por Origem
      const originMap = new Map();
      periodItems.filter(x => x.tipo === "Ganho").forEach(item => {
        const k = item.categoria || "Outros";
        originMap.set(k, (originMap.get(k) || 0) + (Number(item.valor) || 0));
      });
      const originLabels = Array.from(originMap.keys());
      const originValues = originLabels.map(k => originMap.get(k));
      const greenPalette = ["#16a34a", "#22c55e", "#4ade80", "#15803d", "#86efac", "#059669", "#10b981"];

      if (charts.origin) charts.origin.destroy();
      charts.origin = new Chart(document.getElementById("originChart"), {
        type: "doughnut",
        data: {
          labels: originLabels.length ? originLabels : ["Sem ganhos"],
          datasets: [
            {
              data: originValues.length ? originValues : [1],
              backgroundColor: originValues.length ? greenPalette.slice(0, originLabels.length) : [gridColor],
              borderWidth: 1,
              borderColor: tooltipBg,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom", labels: { color: textColor, font: { family: "Geist", size: 11 }, boxWidth: 10 } },
            tooltip: {
              backgroundColor: tooltipBg,
              titleColor: tooltipText,
              bodyColor: tooltipText,
              borderColor: tooltipBorder,
              borderWidth: 1,
              callbacks: {
                label: (ctx) => `${ctx.label}: ${formatBRL(ctx.parsed)}`,
              },
            },
          },
        },
      });

      // 3. Gastos por Estabelecimento
      const estMap = new Map();
      periodItems.filter(x => x.tipo === "Gasto").forEach(item => {
        const k = item.categoria || "Outros";
        if (!estMap.has(k)) estMap.set(k, { Trabalho: 0, Pessoal: 0 });
        estMap.get(k)[item.ambito === "Pessoal" ? "Pessoal" : "Trabalho"] += Number(item.valor) || 0;
      });
      const estLabels = Array.from(estMap.keys())
        .sort((a, b) => (estMap.get(b).Trabalho + estMap.get(b).Pessoal) - (estMap.get(a).Trabalho + estMap.get(a).Pessoal));

      if (charts.establishment) charts.establishment.destroy();
      charts.establishment = new Chart(document.getElementById("establishmentChart"), {
        type: "bar",
        data: {
          labels: estLabels.length
            ? estLabels.map(k => (GASTO_ESTABELECIMENTOS.find(x => x.value === k) || { label: k }).label.slice(0, 18))
            : ["Sem gastos"],
          datasets: [
            {
              label: "Trabalho",
              data: estLabels.length ? estLabels.map(k => estMap.get(k).Trabalho) : [0],
              backgroundColor: "#ef4444",
              borderRadius: 4,
            },
            {
              label: "Pessoal",
              data: estLabels.length ? estLabels.map(k => estMap.get(k).Pessoal) : [0],
              backgroundColor: "#f59e0b",
              borderRadius: 4,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: tooltipBg,
              titleColor: tooltipText,
              bodyColor: tooltipText,
              borderColor: tooltipBorder,
              borderWidth: 1,
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: ${formatBRL(ctx.parsed.x)}`,
              },
            },
          },
          scales: {
            x: {
              stacked: true,
              ticks: {
                color: textColor,
                font: { family: "Geist Mono", size: 11 },
                callback: (v) => "R$ " + Number(v).toLocaleString("pt-BR"),
              },
              grid: { color: gridColor },
            },
            y: { stacked: true, ticks: { color: textColor, font: { family: "Geist", size: 11 } }, grid: { display: false } },
          },
        },
      });
    }


    // =========================================================================
    // INICIALIZAÇÃO
    // =========================================================================
    document.addEventListener("DOMContentLoaded", () => {
      document.getElementById("headerLogo").innerHTML = obterLogoSVG("entregas", 20);
      loadAppsScriptCode();

      updateClock();
      setInterval(updateClock, 1000);
      setNowDateTime("dateTimeInput");

      applyTheme(state.isDark);
      setPeriodFilter(state.periodFilter);
      setFormType("Ganho");
      updateConnectionUI();
      refreshAllViews();

      if (state.scriptUrl) {
        setStatus("Planilha conectada automaticamente. Carregando dados...", "sync");
        syncFromSheet(false);
      } else {
        setStatus("Modo conectado exclusivamente à planilha: configure a URL do Apps Script para carregar e salvar.", "neutral");
      }
    });
