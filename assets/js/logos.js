    // =========================================================================
    // LOGOS SVG (99, UBER, MERCADO LIVRE, SHOPEE, AMAZON, ENTREGAS, ESTAB.)
    // =========================================================================
    const GANHO_ORIGENS = [
      { value: "Uber", label: "Uber", logoKey: "uber" },
      { value: "99", label: "99", logoKey: "99" },
      { value: "Entregas", label: "Entregas", logoKey: "entregas" },
      { value: "Mercado Livre", label: "Mercado Livre", logoKey: "ml" },
      { value: "Shopee", label: "Shopee", logoKey: "shopee" },
      { value: "Amazon", label: "Amazon", logoKey: "amazon" },
      { value: "Outros", label: "Outros", logoKey: "outros" },
      { value: "Pix / Presente / Empréstimo", label: "Pix pessoal", logoKey: "pix", ambito: "Pessoal" },
    ];

    const GASTO_ESTABELECIMENTOS = [
      { value: "Posto de Combustível", label: "Posto", logoKey: "posto", ambito: "Trabalho" },
      { value: "Restaurante / Lanchonete", label: "Restaurante", logoKey: "restaurante", ambito: "Pessoal" },
      { value: "Oficina / Autopeças", label: "Oficina", logoKey: "oficina", ambito: "Trabalho" },
      { value: "Pedágio / Estacionamento", label: "Estacionamento", logoKey: "estacionamento", ambito: "Trabalho" },
      { value: "Lava-Rápido", label: "Lava-Rápido", logoKey: "lavarapido", ambito: "Trabalho" },
      { value: "Parcela / Aluguel do Carro", label: "Parcela Carro", logoKey: "carro", ambito: "Trabalho" },
      { value: "Seguro / IPVA / Documentos", label: "Seguro / IPVA", logoKey: "seguro", ambito: "Trabalho" },
      { value: "Celular / Internet", label: "Celular", logoKey: "celular", ambito: "Trabalho" },
      { value: "Assinaturas / Streaming", label: "Assinaturas", logoKey: "assinatura", ambito: "Pessoal" },
      { value: "Mercado / Supermercado", label: "Mercado", logoKey: "supermercado", ambito: "Pessoal" },
      { value: "Mercado / Conveniência", label: "Conveniência", logoKey: "mercado", ambito: "Pessoal" },
      { value: "Moradia / Contas da Casa", label: "Moradia", logoKey: "moradia", ambito: "Pessoal" },
      { value: "Saúde / Farmácia", label: "Saúde", logoKey: "saude", ambito: "Pessoal" },
      { value: "Lazer / Diversão", label: "Lazer", logoKey: "lazer", ambito: "Pessoal" },
      { value: "Educação / Cursos", label: "Educação", logoKey: "educacao", ambito: "Pessoal" },
      { value: "Vestuário / Pessoal", label: "Vestuário", logoKey: "vestuario", ambito: "Pessoal" },
      { value: "Outros Gastos do Trabalho", label: "Outros (trab.)", logoKey: "outrostrabalho", ambito: "Trabalho" },
      { value: "Outros Gastos", label: "Outros", logoKey: "outros", ambito: "Pessoal" },
    ];

    // Âmbito:
    //   Gasto  → "Trabalho" (custo para rodar/entregar) ou "Pessoal" (vida pessoal).
    //   Ganho  → "Trabalho" (corridas, entregas) ou "Pessoal" (pix de família, presente, empréstimo recebido).
    // Entradas pessoais contam no Saldo, mas não no Lucro do trabalho.
    const AMBITOS = ["Trabalho", "Pessoal"];
    const AMBITO_POR_LOGO = {
      posto: "Trabalho", oficina: "Trabalho", estacionamento: "Trabalho", lavarapido: "Trabalho",
      carro: "Trabalho", seguro: "Trabalho", celular: "Trabalho", outrostrabalho: "Trabalho",
    };

    /** Âmbito padrão de uma categoria (lista ou texto livre). */
    function ambitoPadraoDaCategoria(categoria, tipo = "Gasto") {
      if (tipo === "Ganho") {
        const origem = GANHO_ORIGENS.find(x => x.value === categoria);
        if (origem) return origem.ambito || "Trabalho";
        return normalizarChaveLogo(categoria) === "pix" ? "Pessoal" : "Trabalho";
      }
      const item = GASTO_ESTABELECIMENTOS.find(x => x.value === categoria);
      if (item) return item.ambito;
      return AMBITO_POR_LOGO[normalizarChaveLogo(categoria)] || "Pessoal";
    }

    /** Âmbito de um lançamento: o salvo na planilha ou, se vazio, o padrão da categoria. */
    function inferirAmbito(item) {
      if (AMBITOS.includes(item.ambito)) return item.ambito;
      return ambitoPadraoDaCategoria(item.categoria, item.tipo);
    }

    /** Descrição que parece abastecimento (para avisar quando "Posto" foi usado para outra coisa). */
    function pareceCombustivel(texto = "") {
      return /etanol|gasolina|diesel|gnv|combust|abastec|[aá]lcool|[oó]leo|arla|aditivo|calibra/i.test(texto);
    }

    function normalizarChaveLogo(categoria = "") {
      const c = String(categoria).toLowerCase();
      if (c.includes("trabalho")) return "outrostrabalho";
      if (/spotify|netflix|prime video|disney|hbo|deezer|globoplay|youtube premium|assinatura|streaming|mensalidade|icloud|google one/.test(c)) return "assinatura";
      if (c.includes("uber")) return "uber";
      if (c.includes("99")) return "99";
      if (c.includes("mercado livre") || c === "ml") return "ml";
      if (c.includes("shopee")) return "shopee";
      if (c.includes("amazon")) return "amazon";
      if (c.includes("entrega")) return "entregas";
      if (/^pix\b|pix pessoal|presente|empr[eé]st/.test(c)) return "pix";
      if (c.includes("posto") || c.includes("combust") || c.includes("gasolina") || c.includes("etanol") || c.includes("diesel") || c.includes("gnv")) return "posto";
      if (c.includes("restaurante") || c.includes("lanche") || c.includes("almo") || c.includes("padaria") || c.includes("pão") || c.includes("pães") || c.includes("sorvete") || c.includes("pizza") || c.includes("açaí")) return "restaurante";
      if (c.includes("oficina") || c.includes("peça") || c.includes("mecân")) return "oficina";
      if (c.includes("carro") || c.includes("parcela") || c.includes("financiamento")) return "carro";
      if (c.includes("seguro") || c.includes("ipva") || c.includes("licenciamento") || c.includes("documento")) return "seguro";
      if (c.includes("celular") || c.includes("internet") || c.includes("recarga")) return "celular";
      if (c.includes("supermercado") || c.includes("compras do mês")) return "supermercado";
      if (c.includes("mercado") || c.includes("conveni")) return "mercado";
      if (c.includes("moradia") || c.includes("casa") || c.includes("aluguel") || c.includes("conta de luz") || c.includes("conta de água") || c.includes("condomínio")) return "moradia";
      if (c.includes("veterin") || c.includes("castra") || c.includes("saúde") || c.includes("saude") || c.includes("farmácia") || c.includes("farmacia") || c.includes("médic")) return "saude";
      if (c.includes("lazer") || c.includes("diversão") || c.includes("cinema")) return "lazer";
      if (c.includes("educa") || c.includes("curso")) return "educacao";
      if (c.includes("vestu") || c.includes("roupa") || c.includes("pessoal")) return "vestuario";
      if (c.includes("pedágio") || c.includes("estacion")) return "estacionamento";
      if (c.includes("lava")) return "lavarapido";
      return "outros";
    }

    function obterLogoSVG(categoriaOrKey, size = 20) {
      const key = GANHO_ORIGENS.some(x => x.logoKey === categoriaOrKey) || GASTO_ESTABELECIMENTOS.some(x => x.logoKey === categoriaOrKey) || categoriaOrKey === "outros"
        ? categoriaOrKey
        : normalizarChaveLogo(categoriaOrKey);

      switch (key) {
        case "uber":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Uber">
            <rect width="24" height="24" rx="5" fill="#09090b"/>
            <path d="M5.5 12H13.5M13.5 9.5A2.5 2.5 0 1 1 13.5 14.5A2.5 2.5 0 1 1 13.5 9.5Z" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
          </svg>`;

        case "99":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="99">
            <rect width="24" height="24" rx="5" fill="#FFCC00"/>
            <text x="12" y="15.5" text-anchor="middle" fill="#18181b" font-family="Geist, sans-serif" font-weight="800" font-size="11.5" letter-spacing="-0.6">99</text>
          </svg>`;

        case "ml":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Mercado Livre">
            <circle cx="12" cy="12" r="11" fill="#FFE600"/>
            <path d="M4.8 11.4C6.5 9.6 8.6 9.3 10.6 10.5L12 11.4L13.4 10.5C15.4 9.3 17.5 9.6 19.2 11.4" stroke="#2D3277" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M6.8 13.3L9.8 15.2C10.5 15.6 11.3 15.5 11.9 14.9L12.5 14.3" stroke="#2D3277" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M17.2 13.3L14.2 15.2C13.5 15.6 12.7 15.5 12.1 14.9L10.8 13.6" stroke="#2D3277" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "shopee":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Shopee">
            <rect width="24" height="24" rx="5" fill="#EE4D2D"/>
            <path d="M8.2 9.5V8.2a3.8 3.8 0 0 1 7.6 0v1.3M6.2 9.5h11.6l-.8 9.2a1.4 1.4 0 0 1-1.4 1.3H8.4a1.4 1.4 0 0 1-1.4-1.3l-.8-9.2Z" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M13.8 12.4c0-.9-.8-1.4-1.8-1.4s-1.8.5-1.8 1.3c0 1.8 3.6 1.2 3.6 3.1 0 .9-.8 1.5-1.9 1.5-1.1 0-1.9-.6-2-1.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
          </svg>`;

        case "amazon":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Amazon">
            <rect width="24" height="24" rx="5" fill="#18181b"/>
            <path d="M8.5 9.2c1.2-.8 2.8-.9 4-.2 1.1.6 1.5 1.8 1.2 3.1l-.4 1.9" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M6.2 16.2c3.4 2.2 8.2 2.3 11.8.2" stroke="#FF9900" stroke-width="2" stroke-linecap="round"/>
            <path d="M16.4 15.3l2 .8-.9 1.9" stroke="#FF9900" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "entregas":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Entregas">
            <rect width="24" height="24" rx="5" fill="#16a34a"/>
            <path d="M12 3.5L20 8v8l-8 4.5L4 16V8l8-4.5Z" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M4 8l8 4.5L20 8M12 12.5V20.5" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
          </svg>`;

        case "posto":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Posto de Combustível">
            <rect width="24" height="24" rx="5" fill="#dc2626"/>
            <path d="M6 19V6.5A1.5 1.5 0 0 1 7.5 5h6A1.5 1.5 0 0 1 15 6.5V19M5 19h11M8 8.5h4.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M15 9.5l2.5 2.5v4.5a1.5 1.5 0 0 0 3 0V10.8L18 8.3" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "restaurante":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Restaurante">
            <rect width="24" height="24" rx="5" fill="#ea580c"/>
            <path d="M7 5v6m2.5-6v6M7 8h2.5M8.25 11v8M16 5c0 3-1.5 4.5-1.5 7v7" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
          </svg>`;

        case "oficina":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Oficina">
            <rect width="24" height="24" rx="5" fill="#52525b"/>
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "mercado":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Mercado">
            <rect width="24" height="24" rx="5" fill="#2563eb"/>
            <path d="M5 7h2l1.8 8.5h8.7L19 9.5H8M10 19a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm6.5 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "estacionamento":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Estacionamento">
            <rect width="24" height="24" rx="5" fill="#0284c7"/>
            <path d="M9 17V7h4.2a3.3 3.3 0 0 1 0 6.6H9" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "lavarapido":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Lava-Rápido">
            <rect width="24" height="24" rx="5" fill="#0d9488"/>
            <path d="M12 4.5C12 4.5 6.5 11 6.5 15a5.5 5.5 0 0 0 11 0C17.5 11 12 4.5 12 4.5Z" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
          </svg>`;

        case "carro":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Parcela do Carro">
            <rect width="24" height="24" rx="5" fill="#7c3aed"/>
            <path d="M5 16v-3l1.6-4.2A1.5 1.5 0 0 1 8 8h8a1.5 1.5 0 0 1 1.4 1l1.6 4v3M5 16h14M5 16v2M19 16v2M5 13h14M8 13.5h.01M16 13.5h.01" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "seguro":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Seguro / IPVA">
            <rect width="24" height="24" rx="5" fill="#4f46e5"/>
            <path d="M12 4l7 3v5c0 4-3 6.5-7 8-4-1.5-7-4-7-8V7l7-3ZM9 12l2 2 4-4" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "assinatura":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Assinaturas">
            <rect width="24" height="24" rx="5" fill="#16a34a"/>
            <path d="M7 9.2c3.4-1 7.1-.7 10 .9M7.6 12.3c2.8-.8 5.8-.5 8.2.8M8.2 15.2c2.2-.6 4.5-.4 6.4.6" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
          </svg>`;

        case "celular":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Celular / Internet">
            <rect width="24" height="24" rx="5" fill="#0891b2"/>
            <path d="M8.5 4h7A1.5 1.5 0 0 1 17 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 18.5v-13A1.5 1.5 0 0 1 8.5 4ZM11 17h2" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "supermercado":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Supermercado">
            <rect width="24" height="24" rx="5" fill="#1d4ed8"/>
            <path d="M7 9h10l-1 9.5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 18.5L7 9ZM9.5 9V7.5a2.5 2.5 0 0 1 5 0V9" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "moradia":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Moradia">
            <rect width="24" height="24" rx="5" fill="#b45309"/>
            <path d="M4.5 11.5L12 5l7.5 6.5M6.5 10v9h11v-9M10 19v-5h4v5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "saude":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Saúde">
            <rect width="24" height="24" rx="5" fill="#e11d48"/>
            <path d="M12 6v12M6 12h12" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "pix":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Pix pessoal">
            <rect width="24" height="24" rx="5" fill="#0d9488"/>
            <path d="M12 4.8l7.2 7.2-7.2 7.2L4.8 12 12 4.8Z" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M9.2 12h5.6" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
          </svg>`;

        case "outrostrabalho":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Outros do trabalho">
            <rect width="24" height="24" rx="5" fill="#0284c7"/>
            <rect x="5" y="8.5" width="14" height="10" rx="1.6" stroke="#ffffff" stroke-width="1.8"/>
            <path d="M9.5 8.5V7a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 7v1.5M5 12.8h14" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
          </svg>`;

        case "lazer":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Lazer">
            <rect width="24" height="24" rx="5" fill="#db2777"/>
            <path d="M12 4.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.8l5-.7L12 4.5Z" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "educacao":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Educação">
            <rect width="24" height="24" rx="5" fill="#9333ea"/>
            <path d="M3.5 9.5L12 5.5l8.5 4-8.5 4-8.5-4ZM7 11.3v3.9c0 1.2 2.2 2.3 5 2.3s5-1.1 5-2.3v-3.9M20.5 9.5V14" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        case "vestuario":
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Vestuário">
            <rect width="24" height="24" rx="5" fill="#a16207"/>
            <path d="M9 4.5L5 6.5 3.5 10.5l3 1.2V19.5h11v-7.8l3-1.2L19 6.5l-4-2c-.4 1.4-1.6 2.2-3 2.2S9.4 5.9 9 4.5Z" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;

        default:
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Outros">
            <rect width="24" height="24" rx="5" fill="#3f3f46"/>
            <circle cx="8" cy="12" r="1.4" fill="#ffffff"/>
            <circle cx="12" cy="12" r="1.4" fill="#ffffff"/>
            <circle cx="16" cy="12" r="1.4" fill="#ffffff"/>
          </svg>`;
      }
    }
