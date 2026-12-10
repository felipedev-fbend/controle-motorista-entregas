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
    ];

    const GASTO_ESTABELECIMENTOS = [
      { value: "Posto de Combustível", label: "Posto", logoKey: "posto" },
      { value: "Restaurante / Lanchonete", label: "Restaurante", logoKey: "restaurante" },
      { value: "Oficina / Autopeças", label: "Oficina", logoKey: "oficina" },
      { value: "Mercado / Conveniência", label: "Mercado", logoKey: "mercado" },
      { value: "Pedágio / Estacionamento", label: "Estacionamento", logoKey: "estacionamento" },
      { value: "Lava-Rápido", label: "Lava-Rápido", logoKey: "lavarapido" },
    ];

    function normalizarChaveLogo(categoria = "") {
      const c = String(categoria).toLowerCase();
      if (c.includes("uber")) return "uber";
      if (c.includes("99")) return "99";
      if (c.includes("mercado livre") || c === "ml") return "ml";
      if (c.includes("shopee")) return "shopee";
      if (c.includes("amazon")) return "amazon";
      if (c.includes("entrega")) return "entregas";
      if (c.includes("posto") || c.includes("combust")) return "posto";
      if (c.includes("restaurante") || c.includes("lanche") || c.includes("almo")) return "restaurante";
      if (c.includes("oficina") || c.includes("peça") || c.includes("mecân")) return "oficina";
      if (c.includes("mercado") || c.includes("conveni")) return "mercado";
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

        default:
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-label="Outros">
            <rect width="24" height="24" rx="5" fill="#3f3f46"/>
            <circle cx="8" cy="12" r="1.4" fill="#ffffff"/>
            <circle cx="12" cy="12" r="1.4" fill="#ffffff"/>
            <circle cx="16" cy="12" r="1.4" fill="#ffffff"/>
          </svg>`;
      }
    }
