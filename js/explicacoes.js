document.addEventListener("DOMContentLoaded", () => {
  // 1. Playground da Porta Lógica XOR (com estado visual sincronizado)
  const btnA = document.getElementById("xor-a");
  const btnB = document.getElementById("xor-b");
  const outXor = document.getElementById("xor-out");
  let valA = 0;
  let valB = 0;

  function updateXor() {
    if (!btnA || !btnB || !outXor) return;
    const res = valA ^ valB;
    btnA.textContent = `A = ${valA}`;
    btnB.textContent = `B = ${valB}`;
    btnA.classList.toggle("active-pill", valA === 1);
    btnB.classList.toggle("active-pill", valB === 1);
    btnA.setAttribute("aria-pressed", String(valA === 1));
    btnB.setAttribute("aria-pressed", String(valB === 1));
    outXor.textContent = `S = ${res}`;
  }

  if (btnA && btnB) {
    btnA.addEventListener("click", () => { valA = valA ? 0 : 1; updateXor(); });
    btnB.addEventListener("click", () => { valB = valB ? 0 : 1; updateXor(); });
    updateXor();
  }

  // 2. Visualizador dos Estudos de Caso AS-i (4 casos Siemens + 1 exemplo do Relatório)
  const viewer = document.getElementById("exp-case-viewer");
  if (viewer) {
    const CASES = [
      {
        title: "Caso 1 — Endereço 20 na rede (Ligar Sensor 1 e Sensor 2)",
        addrDec: "20 decimal = 10100 em binário",
        master: "0 (ST) | 0 (CB) | 10100 (End. 20) | 00000 (Info) | 0 (PB) | 1 (EB)",
        masterNote: "Soma de bits 1 até I0 = 2 (par) → PB = 0.",
        slave: "0 (ST) | 0011 (Sensor 1 e Sensor 2 ligados) | 0 (PB) | 1 (EB)",
        slaveNote: "2 bits 1 na resposta (par) → PB = 0."
      },
      {
        title: "Caso 2 — Endereço 11 na rede (Sensor 1 desligado, Ligar Sensor 2)",
        addrDec: "11 decimal = 01011 em binário",
        master: "0 (ST) | 0 (CB) | 01011 (End. 11) | 00000 (Info) | 1 (PB) | 1 (EB)",
        masterNote: "3 bits 1 no endereço 01011 (ímpar) → acrescenta PB = 1 para fechar 4 bits 1.",
        slave: "0 (ST) | 0010 (Sensor 1 OFF, Sensor 2 ON) | 1 (PB) | 1 (EB)",
        slaveNote: "1 bit 1 na resposta (ímpar) → PB = 1."
      },
      {
        title: "Caso 3 — Endereço 11 na rede (Ligar Sensor 1, Desligar Sensor 2)",
        addrDec: "11 decimal = 01011 em binário",
        master: "0 (ST) | 0 (CB) | 01011 (End. 11) | 00000 (Info) | 1 (PB) | 1 (EB)",
        masterNote: "3 bits 1 no endereço 01011 (ímpar) → PB = 1.",
        slave: "0 (ST) | 0001 (Sensor 1 ON, Sensor 2 OFF) | 1 (PB) | 1 (EB)",
        slaveNote: "1 bit 1 na resposta (ímpar) → PB = 1 para manter paridade par."
      },
      {
        title: "Caso 4 — Endereço 11 na rede (Manter Sensor 1 ligado e Ligar Sensor 2)",
        addrDec: "11 decimal = 01011 em binário",
        master: "0 (ST) | 0 (CB) | 01011 (End. 11) | 00010 (Info) | 0 (PB) | 1 (EB)",
        masterNote: "3 bits 1 no endereço + 1 bit 1 na informação = 4 bits 1 (par) → PB = 0.",
        slave: "0 (ST) | 0011 (Sensor 1 e Sensor 2 ligados) | 0 (PB) | 1 (EB)",
        slaveNote: "2 bits 1 na resposta (par) → PB = 0."
      },
      {
        title: "Caso 5 (Relatório) — Endereço 3 (Acionar Saídas O0 e O2 / Ler 4 Entradas)",
        addrDec: "3 decimal = 00011 em binário · Saídas O0 e O2 = 0101 (5 bits: 00101)",
        master: "0 (ST) | 0 (CB) | 00011 (End. 3) | 00101 (Saídas O0/O2) | 0 (PB) | 1 (EB)",
        masterNote: "2 bits 1 no endereço + 2 bits 1 nas saídas = 4 bits 1 (par) → PB = 0.",
        slave: "0 (ST) | 1010 (Estado das 4 entradas digitais) | 0 (PB) | 1 (EB)",
        slaveNote: "2 bits 1 na resposta (1010, par) → PB = 0."
      }
    ];

    function showCase(idx) {
      const item = CASES[idx];
      viewer.innerHTML = `
        <strong class="hl-amber">${item.title}</strong><br>
        <span class="muted-text">${item.addrDec}</span><br><br>
        <strong>Pedido (14 bits):</strong> <span class="hl-cyan">${item.master}</span><br>
        <small>${item.masterNote}</small><br><br>
        <strong>Resposta (7 bits):</strong> <span class="hl-green">${item.slave}</span><br>
        <small>${item.slaveNote}</small>
      `;
    }

    document.querySelectorAll("[data-exp-case]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-exp-case]").forEach((b) => b.classList.remove("active-pill"));
        btn.classList.add("active-pill");
        showCase(Number(btn.getAttribute("data-exp-case")));
      });
    });

    showCase(0);
  }

  // 3. Visualizador de Quadros Modbus RTU (Requisição, Resposta e Exceção)
  const mbViewer = document.getElementById("exp-modbus-viewer");
  if (mbViewer) {
    const MB_CASES = [
      {
        title: "Requisição (Mestre → Escravo) · Função 0x03 (Read Holding Registers)",
        hex: "01 03 00 6B 00 02 B5 D7",
        lines: [
          "<li><span class='hl-amber'>01</span>: Endereço do Escravo (Slave ID = 1)</li>",
          "<li><span class='hl-purple'>03</span>: Código de Função (Read Holding Registers)</li>",
          "<li><span class='hl-cyan'>00 6B</span>: Endereço Inicial (0x006B = 107 decimal; registrador 40108 na notação Modicon)</li>",
          "<li><span class='hl-cyan'>00 02</span>: Quantidade de Registradores a ler (2 palavras de 16 bits)</li>",
          "<li><span class='hl-green'>B5 D7</span>: CRC-16 calculado sobre [01 03 00 6B 00 02] → valor 0xD7B5 (enviado em Little-Endian: Low 0xB5, High 0xD7)</li>"
        ]
      },
      {
        title: "Resposta Normal (Escravo → Mestre) · Retorno dos 2 Registradores",
        hex: "01 03 04 02 2B 00 64 8A 68",
        lines: [
          "<li><span class='hl-amber'>01</span>: Endereço do Escravo respondente (Slave ID = 1)</li>",
          "<li><span class='hl-purple'>03</span>: Código de Função ecoado sem erro (sem bit 0x80)</li>",
          "<li><span class='hl-cyan'>04</span>: Byte Count (4 bytes de dados = 2 registradores × 2 bytes)</li>",
          "<li><span class='hl-cyan'>02 2B</span>: 1º Registrador (end. 0x006B) = 0x022B = 555 decimal</li>",
          "<li><span class='hl-cyan'>00 64</span>: 2º Registrador (end. 0x006C) = 0x0064 = 100 decimal</li>",
          "<li><span class='hl-green'>8A 68</span>: CRC-16 calculado sobre [01 03 04 02 2B 00 64] → valor 0x688A (Low 0x8A, High 0x68)</li>"
        ]
      },
      {
        title: "Quadro de Exceção (Escravo → Mestre) · Erro de Endereço (0x02)",
        hex: "01 83 02 C0 F1",
        lines: [
          "<li><span class='hl-amber'>01</span>: Endereço do Escravo respondente (Slave ID = 1)</li>",
          "<li><span class='hl-red'>83</span>: Função original (0x03) somada a 0x80 indicando erro lógico</li>",
          "<li><span class='hl-red'>02</span>: Código de Exceção (0x01 = Função Ilegal · 0x02 = Endereço Ilegal · 0x03 = Valor Ilegal)</li>",
          "<li><span class='hl-green'>C0 F1</span>: CRC-16 sobre [01 83 02] → valor 0xF1C0 (Low 0xC0, High 0xF1)</li>"
        ]
      }
    ];

    function showMbCase(idx) {
      const item = MB_CASES[idx];
      mbViewer.innerHTML = `
        <strong class="hl-amber">${item.title}</strong><br>
        <strong>Quadro:</strong> <span class="hl-cyan">${item.hex}</span>
        <ul>${item.lines.join("")}</ul>
      `;
    }

    document.querySelectorAll("[data-mb-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-mb-exp]").forEach((b) => b.classList.remove("active-pill"));
        btn.classList.add("active-pill");
        showMbCase(Number(btn.getAttribute("data-mb-exp")));
      });
    });

    showMbCase(0);
  }
});
