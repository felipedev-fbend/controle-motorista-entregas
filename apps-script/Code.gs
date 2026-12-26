/**
 * Controle Financeiro — Motorista & Entregas
 * Backend em Google Apps Script: a planilha é o "banco de dados".
 *
 * Como publicar:
 *   1. Abra a planilha > Extensões > Apps Script.
 *   2. Cole este arquivo inteiro em Code.gs e salve.
 *   3. Implantar > Nova implantação > Tipo "App da Web".
 *      Executar como: Eu | Quem pode acessar: Qualquer pessoa.
 *   4. Copie a URL terminada em /exec e cole em assets/js/config.js
 *      (constante DEFAULT_WEB_APP_URL) ou no botão "Planilha" do site.
 *
 * Abas usadas:
 *   - "Lançamentos": um registro por linha (fonte de verdade).
 *   - "Resumo Mensal": gerada pelo menu, separa Trabalho x Pessoal para a consultora.
 *   - "Log": histórico de cada inclusão, edição e exclusão (para desfazer erros).
 *
 * Senha de acesso (recomendado):
 *   Menu Controle Financeiro › Definir senha de acesso. Depois digite a mesma senha
 *   no site em Planilha › Senha de acesso (uma vez em cada aparelho).
 *   Sem senha, qualquer pessoa com a URL /exec consegue ler e alterar os dados.
 *
 * Âmbito (coluna G):
 *   Gasto → Trabalho (custo para rodar) ou Pessoal.
 *   Ganho → Trabalho (corridas/entregas) ou Pessoal (pix de família, presente, empréstimo recebido).
 */

const SHEET_NAME = "Lançamentos";
const SUMMARY_SHEET_NAME = "Resumo Mensal";
const LOG_SHEET_NAME = "Log";
const HEADERS = ["Data e Hora", "Tipo", "Origem / Estabelecimento", "O que comprou / Descrição", "Valor (R$)", "ID", "Âmbito"];

// Gastos considerados de TRABALHO por padrão (o resto é PESSOAL). Ganhos são sempre Trabalho.
const CATEGORIAS_TRABALHO = [
  "Posto de Combustível", "Oficina / Autopeças", "Pedágio / Estacionamento", "Lava-Rápido",
  "Parcela / Aluguel do Carro", "Seguro / IPVA / Documentos", "Celular / Internet", "Outros Gastos do Trabalho",
];
// Origens de ganho que são PESSOAIS por padrão (não contam no lucro do trabalho).
const ORIGENS_PESSOAIS = ["Pix / Presente / Empréstimo"];
const COLS = HEADERS.length;

// ---------------------------------------------------------------------------
// Planilha
// ---------------------------------------------------------------------------
function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, COLS).setFontWeight("bold").setBackground("#18181b").setFontColor("#fafafa");
    sheet.setFrozenRows(1);
    sheet.getRange("A:A").setNumberFormat("@"); // data/hora como texto dd/mm/aaaa hh:mm:ss
    sheet.getRange("E:E").setNumberFormat("R$ #,##0.00");
    sheet.setColumnWidths(1, COLS, 170);
  }
  // Planilhas criadas antes da separação Trabalho x Pessoal ganham o cabeçalho da coluna G.
  if (String(sheet.getRange(1, COLS).getValue() || "").trim() === "") {
    sheet.getRange(1, COLS).setValue(HEADERS[COLS - 1]).setFontWeight("bold").setBackground("#18181b").setFontColor("#fafafa");
  }
  return sheet;
}

/**
 * (Re)cria a aba "Resumo Mensal" separando trabalho e pessoal:
 * Ganhos do trabalho | Gastos do trabalho | Lucro do trabalho | Entradas pessoais | Gastos pessoais | Saldo | Margem
 */
function setupResumoMensal() {
  preencherAmbitoVazio();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const old = ss.getSheetByName(SUMMARY_SHEET_NAME);
  if (old) ss.deleteSheet(old);
  const s = ss.insertSheet(SUMMARY_SHEET_NAME);
  const L = "'" + SHEET_NAME + "'!";
  s.getRange("A1:H1")
    .setValues([["Mês (aaaa-mm)", "Ganhos do trabalho", "Gastos do trabalho", "Lucro do trabalho", "Entradas pessoais", "Gastos pessoais", "Saldo", "Margem do trabalho"]])
    .setFontWeight("bold").setBackground("#18181b").setFontColor("#fafafa");
  // A data pode estar como data do Sheets (número) ou como texto dd/mm/aaaa hh:mm:ss.
  const chaveMes = (rg) => `IF(ISNUMBER(${rg}),TEXT(${rg},"yyyy-mm"),MID(${rg},7,4)&"-"&MID(${rg},4,2))`;
  s.getRange("A2").setFormula(`=SORT(UNIQUE(FILTER(${chaveMes(L + "A2:A")},${L}A2:A<>"")),1,TRUE)`);
  const mes = (r) => `(${chaveMes(L + "$A$2:$A")}=A${r})`;
  const soma = (r, tipo, ambito) =>
    `SUMPRODUCT(${mes(r)}*(${L}$B$2:$B="${tipo}")*(${L}$G$2:$G="${ambito}")*${L}$E$2:$E)`;
  for (let r = 2; r <= 61; r++) {
    s.getRange(r, 2).setFormula(`=IF(A${r}="","",${soma(r, "Ganho", "Trabalho")})`);
    s.getRange(r, 3).setFormula(`=IF(A${r}="","",${soma(r, "Gasto", "Trabalho")})`);
    s.getRange(r, 4).setFormula(`=IF(A${r}="","",B${r}-C${r})`);
    s.getRange(r, 5).setFormula(`=IF(A${r}="","",${soma(r, "Ganho", "Pessoal")})`);
    s.getRange(r, 6).setFormula(`=IF(A${r}="","",${soma(r, "Gasto", "Pessoal")})`);
    s.getRange(r, 7).setFormula(`=IF(A${r}="","",D${r}+E${r}-F${r})`);
    s.getRange(r, 8).setFormula(`=IF(OR(A${r}="",B${r}=0),"",D${r}/B${r})`);
  }
  s.getRange("A:A").setNumberFormat("@");
  s.getRange("B:G").setNumberFormat("R$ #,##0.00");
  s.getRange("H:H").setNumberFormat("0.0%");
  s.setFrozenRows(1);
  s.setColumnWidths(1, 8, 150);
}

/** Preenche a coluna Âmbito das linhas antigas usando o padrão de cada categoria. */
function preencherAmbitoVazio() {
  const sheet = getOrCreateSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const range = sheet.getRange(2, 1, lastRow - 1, COLS);
  const values = range.getValues();
  let n = 0;
  const col = values.map(r => {
    const atual = String(r[6] || "").trim();
    if (atual === "Trabalho" || atual === "Pessoal") return [atual];
    n++;
    return [normalizeAmbito("", r[1], r[2])];
  });
  sheet.getRange(2, COLS, col.length, 1).setValues(col);
  return n;
}

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------
function pad(n) {
  return String(n).padStart(2, "0");
}

function formatDateTimeBR(val) {
  if (!val) return "";
  if (val instanceof Date && !isNaN(val.getTime())) {
    return `${pad(val.getDate())}/${pad(val.getMonth() + 1)}/${val.getFullYear()} ${pad(val.getHours())}:${pad(val.getMinutes())}:${pad(val.getSeconds())}`;
  }
  return String(val).trim();
}

function parseMoneyBR(val) {
  if (typeof val === "number") return isFinite(val) ? val : 0;
  const clean = String(val || "0")
    .replace(/[^\d,.-]/g, "")
    .replace(/\.(?=\d{3}(?:\D|$))/g, "")
    .replace(",", ".");
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}

function sanitizeText(val, max) {
  // Evita injeção de fórmula na planilha (=, +, -, @ no início).
  let s = String(val || "").trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function normalizeAmbito(val, tipo, categoria) {
  const v = String(val || "").trim();
  if (v === "Trabalho" || v === "Pessoal") return v;
  const c = String(categoria || "").toLowerCase();
  if (normalizeTipo(tipo) === "Ganho") {
    if (ORIGENS_PESSOAIS.some(x => x.toLowerCase() === c)) return "Pessoal";
    return /^pix\b|presente|empr[eé]st/.test(c) && !/uber|99|entrega|amazon|corrida/.test(c) ? "Pessoal" : "Trabalho";
  }
  if (CATEGORIAS_TRABALHO.some(x => x.toLowerCase() === c)) return "Trabalho";
  if (/trabalho|posto|combust|gasolina|etanol|oficina|estacion|pedágio|lava|carro|parcela|seguro|ipva|celular|internet/.test(c)) return "Trabalho";
  return "Pessoal";
}

function normalizeTipo(val) {
  return String(val || "").trim() === "Gasto" ? "Gasto" : "Ganho";
}

function rowFromItem(item, id) {
  return [
    sanitizeText(item.dataHora, 19),
    normalizeTipo(item.tipo),
    sanitizeText(item.categoria, 80),
    sanitizeText(item.descricao, 200),
    Math.abs(parseMoneyBR(item.valor)),
    id,
    normalizeAmbito(item.ambito, item.tipo, item.categoria),
  ];
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------------------------------------------------------------------------
// Senha de acesso e histórico
// ---------------------------------------------------------------------------
function getToken() {
  return PropertiesService.getScriptProperties().getProperty("TOKEN") || "";
}

/** Sem senha definida, aceita tudo (compatibilidade). Com senha, exige a mesma. */
function isAuthorized(given) {
  const token = getToken();
  if (!token) return true;
  const g = String(given || "");
  if (g.length !== token.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i++) diff |= token.charCodeAt(i) ^ g.charCodeAt(i);
  return diff === 0;
}

function definirSenhaDeAcesso() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt(
    "Senha de acesso",
    "Digite uma senha (mín. 8 caracteres). Depois digite a mesma no site em Planilha › Senha de acesso.\nDeixe vazio para REMOVER a senha.",
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const senha = res.getResponseText().trim();
  const props = PropertiesService.getScriptProperties();
  if (!senha) {
    props.deleteProperty("TOKEN");
    ui.alert("Senha removida. Atenção: qualquer pessoa com a URL consegue ler e alterar os dados.");
    return;
  }
  if (senha.length < 8) {
    ui.alert("Use pelo menos 8 caracteres.");
    return;
  }
  props.setProperty("TOKEN", senha);
  ui.alert("Senha definida! Agora digite a mesma senha no site (Planilha › Senha de acesso) em cada aparelho.");
}

function logChange(acao, antes, depois) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let log = ss.getSheetByName(LOG_SHEET_NAME);
    if (!log) {
      log = ss.insertSheet(LOG_SHEET_NAME);
      log.appendRow(["Quando", "Ação", "Antes", "Depois"]);
      log.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#18181b").setFontColor("#fafafa");
      log.setFrozenRows(1);
    }
    const quando = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
    log.appendRow([quando, acao, antes ? antes.join(" | ") : "", depois ? depois.join(" | ") : ""]);
  } catch (_) {
    // O histórico nunca deve impedir o lançamento.
  }
}

// ---------------------------------------------------------------------------
// Leitura (GET via JSONP: ?callback=nome)
// ---------------------------------------------------------------------------
function doGet(e) {
  const callback = e && e.parameter && e.parameter.callback;
  let payload;
  try {
    if (!isAuthorized(e && e.parameter && e.parameter.token)) {
      throw Object.assign(new Error("Senha de acesso inválida."), { code: "unauthorized" });
    }
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    const rows = [];

    if (lastRow > 1) {
      const data = sheet.getRange(2, 1, lastRow - 1, COLS).getValues();
      data.forEach((r, idx) => {
        const dataHora = formatDateTimeBR(r[0]);
        const tipo = String(r[1] || "").trim();
        const categoria = String(r[2] || "").trim();
        const descricao = String(r[3] || "").trim();
        const valor = parseMoneyBR(r[4]);
        const id = String(r[5] || "").trim() || `row-${idx + 2}`;
        const ambito = normalizeAmbito(r[6], tipo, categoria);
        if (dataHora || tipo || categoria || descricao || valor > 0) {
          rows.push({ id, rowNumber: idx + 2, dataHora, tipo: normalizeTipo(tipo), categoria, descricao, valor, ambito });
        }
      });
    }
    payload = JSON.stringify({ ok: true, items: rows, protegido: Boolean(getToken()), updatedAt: new Date().toISOString() });
  } catch (err) {
    payload = JSON.stringify({ ok: false, error: err.message, code: err.code || "" });
  }

  if (callback && /^[A-Za-z_$][\w$]*$/.test(callback)) {
    return ContentService.createTextOutput(`${callback}(${payload});`).setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(payload).setMimeType(ContentService.MimeType.JSON);
}

// ---------------------------------------------------------------------------
// Escrita (POST text/plain com JSON: { action, item, original })
// ---------------------------------------------------------------------------
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const body = JSON.parse(raw);
    if (!isAuthorized(body.token)) {
      return jsonResponse({ ok: false, error: "Senha de acesso inválida.", code: "unauthorized" });
    }
    const action = body.action || "insert";
    const sheet = getOrCreateSheet();

    if (action === "insert") {
      const item = body.item || {};
      const rowId = sanitizeText(item.id, 60) || Utilities.getUuid();
      if (findMatchingRow(sheet, rowId, null) > 1) {
        return jsonResponse({ ok: true, action: "insert", id: rowId, duplicated: true });
      }
      const row = rowFromItem(item, rowId);
      sheet.appendRow(row);
      logChange("insert", null, row);
      return jsonResponse({ ok: true, action: "insert", id: rowId });
    }

    if (action === "update") {
      const item = body.item || {};
      const orig = body.original || {};
      const id = item.id || orig.id;
      const rowIndex = findMatchingRow(sheet, id, orig);
      if (rowIndex > 1) {
        const antes = sheet.getRange(rowIndex, 1, 1, COLS).getDisplayValues()[0];
        const depois = rowFromItem(item, id || Utilities.getUuid());
        sheet.getRange(rowIndex, 1, 1, COLS).setValues([depois]);
        logChange("update", antes, depois);
        return jsonResponse({ ok: true, action: "update", rowIndex });
      }
      return jsonResponse({ ok: false, error: "Linha não encontrada para atualizar." });
    }

    if (action === "delete") {
      const target = body.item || {};
      const rowIndex = findMatchingRow(sheet, target.id, target);
      if (rowIndex > 1) {
        const antes = sheet.getRange(rowIndex, 1, 1, COLS).getDisplayValues()[0];
        sheet.deleteRow(rowIndex);
        logChange("delete", antes, null);
        return jsonResponse({ ok: true, action: "delete", rowIndex });
      }
      return jsonResponse({ ok: false, error: "Linha não encontrada para remover." });
    }

    if (action === "setupResumo") {
      setupResumoMensal();
      return jsonResponse({ ok: true, action: "setupResumo" });
    }

    return jsonResponse({ ok: false, error: "Ação inválida: " + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function findMatchingRow(sheet, targetId, fallbackObj) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const values = sheet.getRange(2, 1, lastRow - 1, COLS).getValues();

  if (targetId) {
    const t = String(targetId).trim();
    for (let i = 0; i < values.length; i++) {
      if (String(values[i][5] || "").trim() === t) return i + 2;
    }
    // Linhas antigas sem ID recebem "row-N" na leitura.
    const m = /^row-(\d+)$/.exec(t);
    if (m && Number(m[1]) <= lastRow && !String(values[Number(m[1]) - 2][5] || "").trim()) {
      return Number(m[1]);
    }
  }

  if (fallbackObj) {
    const fDt = String(fallbackObj.dataHora || "").trim();
    const fTipo = String(fallbackObj.tipo || "").trim();
    const fCat = String(fallbackObj.categoria || "").trim();
    const fDesc = String(fallbackObj.descricao || "").trim();
    const fVal = parseMoneyBR(fallbackObj.valor);
    for (let i = 0; i < values.length; i++) {
      if (
        (!fDt || formatDateTimeBR(values[i][0]) === fDt) &&
        (!fTipo || String(values[i][1] || "").trim() === fTipo) &&
        (!fCat || String(values[i][2] || "").trim() === fCat) &&
        (!fDesc || String(values[i][3] || "").trim() === fDesc) &&
        Math.abs(parseMoneyBR(values[i][4]) - fVal) < 0.001
      ) {
        return i + 2;
      }
    }
  }
  return -1;
}

/** Menu na própria planilha para a consultora criar o resumo. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Controle Financeiro")
    .addItem("Criar/atualizar aba Resumo Mensal", "setupResumoMensal")
    .addItem("Preencher Âmbito (Trabalho/Pessoal) vazio", "preencherAmbitoVazio")
    .addSeparator()
    .addItem("Definir senha de acesso", "definirSenhaDeAcesso")
    .addToUi();
}
