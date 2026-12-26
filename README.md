# Controle Financeiro — Motorista & Entregas

Painel para registrar **ganhos** (Uber, 99, Entregas, Mercado Livre, Shopee, Amazon…) e **gastos** (combustível, alimentação, oficina, estacionamento…) com gráficos e histórico.

**Sem banco de dados:** tudo é salvo direto em uma **planilha do Google** através de um Web App do Google Apps Script. Assim a consultora financeira acompanha os números na própria planilha.

## Funcionalidades

- Lançar, editar e excluir ganhos e gastos (gravados na aba `Lançamentos`)
- **Trabalho × Pessoal:** cada gasto é marcado como de trabalho (combustível, carro, celular…) ou pessoal (mercado, lazer, assinaturas…). Ganhos também: corridas e entregas são do trabalho, e pix da família, presente ou empréstimo recebido são **entradas pessoais**
- **Saldo em destaque:** ganhos do trabalho + entradas pessoais − gastos do trabalho − gastos pessoais. O **Lucro do trabalho** (com margem) considera só o trabalho
- Data do lançamento ajustável, com atalhos **Ontem** e **Anteontem**, para quem lança depois
- Avisos: "Posto" usado para algo que não é combustível e possível lançamento repetido
- Tipo de gasto livre (ex.: "Spotify") e sugestão automática do tipo pela descrição
- Resumo por período: Hoje, 7 dias, Este mês, Tudo
- Gráficos: ganhos vs. gastos por dia, ganhos por origem, gastos por estabelecimento
- Busca e filtros no histórico + **exportar CSV** (abre no Excel/Planilhas)
- Tema claro/escuro, funciona no celular e pode ser instalado na tela inicial
- Aba `Resumo Mensal` com fórmulas, separando trabalho e pessoal (menu **Controle Financeiro › Criar/atualizar aba Resumo Mensal** na planilha)
- Aba `Log` com o histórico de cada inclusão, edição e exclusão
- **Senha de acesso** opcional, mas recomendada, para a planilha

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

6. **Proteja com senha:** na planilha, menu **Controle Financeiro › Definir senha de acesso**. No site, abra **Planilha** e digite a mesma senha (uma vez em cada aparelho). Sem senha, qualquer pessoa que tiver a URL `/exec` consegue ler e alterar os lançamentos.

> Ao alterar o `Code.gs`, use **Implantar › Gerenciar implantações › Editar › Nova versão** para manter a mesma URL.

Colunas da aba `Lançamentos`: `Data e Hora | Tipo | Origem / Estabelecimento | O que comprou / Descrição | Valor (R$) | ID | Âmbito`.

A coluna `Âmbito` (Trabalho/Pessoal) vale para gastos e ganhos e é criada sozinha. Linhas antigas sem âmbito são classificadas pela categoria; para gravar isso na planilha use o menu **Controle Financeiro › Preencher Âmbito (Trabalho/Pessoal) vazio**.

## Publicar no GitHub Pages

**Settings › Pages › Deploy from a branch › `main` / root**. O site fica em `https://<usuário>.github.io/<repositório>/`.

## Rodar localmente

Qualquer servidor estático, por exemplo:

```bash
python3 -m http.server 8080
```

e abra http://localhost:8080.

## Privacidade

Os lançamentos não são guardados no navegador: a planilha é a única fonte de dados. O navegador guarda apenas o tema escolhido, a senha de acesso e, se você trocar, a URL do Apps Script.
