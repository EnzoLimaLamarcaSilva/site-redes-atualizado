document.addEventListener("DOMContentLoaded", () => {
  // 1. Playground da Porta Lógica XOR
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
    outXor.textContent = `S = ${res}`;
  }

  if (btnA && btnB) {
    btnA.addEventListener("click", () => { valA = valA ? 0 : 1; updateXor(); });
    btnB.addEventListener("click", () => { valB = valB ? 0 : 1; updateXor(); });
    updateXor();
  }

  // 2. Visualizador dos 4 Estudos de Caso do PDF AS-i
  const viewer = document.getElementById("exp-case-viewer");
  if (!viewer) return;

  const CASES = [
    {
      title: "Caso 1 — Endereço 20 na rede (Ligar Sensor 1 e Sensor 2)",
      addrDec: "20 decimal = 10100 em binário",
      master: "0 (ST) | 0 (SB) | 10100 (End. 20) | 00000 (Info) | 0 (PB) | 1 (EB)",
      masterNote: "Soma de bits 1 até I0 = 2 (par) → PB = 0.",
      slave: "0 (ST) | 0011 (Sensor 1 e Sensor 2 ligados) | 0 (PB) | 1 (EB)",
      slaveNote: "2 bits 1 na resposta (par) → PB = 0."
    },
    {
      title: "Caso 2 — Endereço 11 na rede (Sensor 1 desligado, Ligar Sensor 2)",
      addrDec: "11 decimal = 01011 em binário",
      master: "0 (ST) | 0 (SB) | 01011 (End. 11) | 00000 (Info) | 1 (PB) | 1 (EB)",
      masterNote: "3 bits 1 no endereço 01011 (ímpar) → acrescenta PB = 1 para fechar 4 bits 1.",
      slave: "0 (ST) | 0010 (Sensor 1 OFF, Sensor 2 ON) | 1 (PB) | 1 (EB)",
      slaveNote: "1 bit 1 na resposta (ímpar) → PB = 1."
    },
    {
      title: "Caso 3 — Endereço 11 na rede (Ligar Sensor 1, Desligar Sensor 2)",
      addrDec: "11 decimal = 01011 em binário",
      master: "0 (ST) | 0 (SB) | 01011 (End. 11) | 00000 (Info) | 1 (PB) | 1 (EB)",
      masterNote: "3 bits 1 no endereço 01011 (ímpar) → PB = 1.",
      slave: "0 (ST) | 0001 (Sensor 1 ON, Sensor 2 OFF) | 1 (PB) | 1 (EB)",
      slaveNote: "1 bit 1 na resposta (ímpar) → PB = 1 para manter paridade par."
    },
    {
      title: "Caso 4 — Endereço 11 na rede (Manter Sensor 1 ligado e Ligar Sensor 2)",
      addrDec: "11 decimal = 01011 em binário",
      master: "0 (ST) | 0 (SB) | 01011 (End. 11) | 00010 (Info) | 0 (PB) | 1 (EB)",
      masterNote: "3 bits 1 no endereço + 1 bit 1 na informação = 4 bits 1 (par) → PB = 0.",
      slave: "0 (ST) | 0011 (Sensor 1 e Sensor 2 ligados) | 0 (PB) | 1 (EB)",
      slaveNote: "2 bits 1 na resposta (par) → PB = 0."
    }
  ];

  function showCase(idx) {
    const item = CASES[idx];
    viewer.innerHTML = `
      <strong class="hl-amber">${item.title}</strong><br>
      <span style="color:var(--muted);">${item.addrDec}</span><br><br>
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
});
