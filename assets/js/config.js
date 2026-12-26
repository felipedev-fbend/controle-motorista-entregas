// =========================================================================
// CONFIGURAÇÃO — Google Planilhas via Apps Script (sem banco de dados)
// =========================================================================
// URL /exec do Web App publicado a partir de apps-script/Code.gs.
// Trocou a implantação? Atualize aqui para valer em qualquer aparelho.
const DEFAULT_WEB_APP_URL =
  "https://script.google.com/macros/s/AKfycbwBQ15QboxOx9ABCPmXyFmyZcBHJPt8BxXHobWEroet4CrAPTq_F0SC51k4QoqCrEdGag/exec";

// Nome da aba na planilha (precisa ser igual ao SHEET_NAME do Code.gs).
const SHEET_TAB_NAME = "Lançamentos";

// Caminho do código do Apps Script exibido no modal "Planilha".
const APPS_SCRIPT_PATH = "apps-script/Code.gs";

// Chaves de preferências (apenas tema, URL e senha de acesso; dados financeiros ficam só na planilha).
const PREFS_KEYS = {
  theme: "cf.theme",
  scriptUrl: "cf.scriptUrl",
  token: "cf.token", // senha de acesso ao Apps Script (fica só neste aparelho)
  pageSize: "cf.pageSize", // itens por página no histórico
};
