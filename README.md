# Controle Financeiro — Motorista & Entregas

Painel para registrar **ganhos** (Uber, 99, Entregas, Mercado Livre, Shopee, Amazon…) e **gastos** (combustível, alimentação, oficina, estacionamento…) com gráficos e histórico.

**Sem banco de dados:** tudo é salvo direto em uma **planilha do Google** através de um Web App do Google Apps Script. Assim a consultora financeira acompanha os números na própria planilha.

## Funcionalidades

- Lançar, editar e excluir ganhos e gastos (gravados na aba `Lançamentos`)
- Resumo por período: Hoje, 7 dias, Este mês, Tudo
- Gráficos: ganhos vs. gastos por dia, ganhos por origem, gastos por estabelecimento
- Busca e filtros no histórico + **exportar CSV** (abre no Excel/Planilhas)
- Tema claro/escuro, funciona no celular e pode ser instalado na tela inicial
- Aba opcional `Resumo Mensal` com fórmulas (menu **Controle Financeiro** na planilha)

## Estrutura

```
index.html               # Página (HTML + Tailwind via CDN)
assets/css/styles.css    # Tema e componentes
assets/js/config.js      # URL do Apps Script e nome da aba  ← edite aqui
assets/js/utils.js       # Datas, moeda, preferências
assets/js/logos.js       # Ícones das origens/estabelecimentos
assets/js/app.js         # Lógica da tela, sincronização e gráficos
apps-script/Code.gs      # Backend que roda dentro da planilha
manifest.webmanifest     # Instalação como app no celular
```

## Configurar a planilha (uma vez)

1. Crie (ou abra) a planilha no Google Planilhas.
2. Menu **Extensões › Apps Script**, apague o conteúdo e cole o arquivo [`apps-script/Code.gs`](apps-script/Code.gs). Salve.
3. **Implantar › Nova implantação › App da Web**
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
4. Autorize e copie a URL que termina em `/exec`.
5. Cole essa URL em `assets/js/config.js` (`DEFAULT_WEB_APP_URL`) e faça commit — ou use o botão **Planilha** no site (vale só para aquele aparelho).

> Ao alterar o `Code.gs`, use **Implantar › Gerenciar implantações › Editar › Nova versão** para manter a mesma URL.

Colunas da aba `Lançamentos`: `Data e Hora | Tipo | Origem / Estabelecimento | O que comprou / Descrição | Valor (R$) | ID`.

## Publicar no GitHub Pages

**Settings › Pages › Deploy from a branch › `main` / root**. O site fica em `https://<usuário>.github.io/<repositório>/`.

## Rodar localmente

Qualquer servidor estático, por exemplo:

```bash
python3 -m http.server 8080
```

e abra http://localhost:8080.

## Privacidade

Os lançamentos não são guardados no navegador: a planilha é a única fonte de dados. O navegador guarda apenas o tema escolhido e, se você trocar, a URL do Apps Script.
