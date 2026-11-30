document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. CONVERSOR UNIVERSAL DE BASES (DEC <-> BIN <-> HEX)
     ========================================================= */
  const inDec = document.getElementById("in-dec");
  const inBin = document.getElementById("in-bin");
  const inHex = document.getElementById("in-hex");
  const baseError = document.getElementById("base-error");
  const magicBitsEl = document.getElementById("magic-bits");
  const stepDecBinEl = document.getElementById("step-dec-bin");
  const stepHexEl = document.getElementById("step-hex-nibbles");

  const WEIGHTS_8 = [128, 64, 32, 16, 8, 4, 2, 1];
  let currentValue = 70;

  function renderBaseConversion(num) {
    currentValue = num;
    baseError.textContent = "";
    const binRaw = num.toString(2);
    const padLen = Math.max(8, Math.ceil(binRaw.length / 4) * 4);
    const binPadded = binRaw.padStart(padLen, "0");
    const hexUpper = num.toString(16).toUpperCase().padStart(Math.ceil(padLen / 4), "0");

    // Tabela Mágica dos 8 Bits (interativa para 0..255)
    if (num <= 255) {
      const bits8 = num.toString(2).padStart(8, "0").split("");
      magicBitsEl.innerHTML = WEIGHTS_8.map((w, idx) => {
        const bit = bits8[idx];
        return `
          <div class="bit-cell clickable ${bit === "1" ? "on" : ""}" data-weight="${w}" title="Clique para alternar o bit ${w}">
            <span class="bit-pos">${idx + 1}º bit</span>
            <span class="bit-weight">${w}</span>
            <span class="bit-val">${bit}</span>
          </div>`;
      }).join("");

      magicBitsEl.querySelectorAll(".bit-cell.clickable").forEach((cell) => {
        cell.addEventListener("click", () => {
          const weight = Number(cell.getAttribute("data-weight"));
          const toggled = currentValue ^ weight;
          inDec.value = toggled;
          updateFromDec();
        });
      });
    } else {
      magicBitsEl.innerHTML = `<div style="grid-column:1/-1; color:var(--muted); font-size:.9rem; padding:.5rem 0;">
        Número acima de 255 (${binRaw.length} bits). Binário em blocos de 4 bits (nibbles):
        <strong class="hl-cyan">${binPadded.match(/.{1,4}/g).join(" ")}</strong>
      </div>`;
    }

    // Passo a passo Decimal <-> Binário
    if (num <= 255) {
      let rem = num;
      const steps = WEIGHTS_8.map((w) => {
        if (rem >= w) {
          const prev = rem;
          rem -= w;
          return `<li>${w} cabe em ${prev}? Sim → <span class="hl-cyan">1</span> (${prev} − ${w} = sobram ${rem})</li>`;
        }
        return `<li>${w} cabe em ${rem}? Não → <span class="hl-amber">0</span></li>`;
      }).join("");
      stepDecBinEl.innerHTML = `<strong>Subtrações sucessivas (${num} → ${binPadded}):</strong><ol>${steps}</ol>`;
    } else {
      const activePowers = [];
      binRaw.split("").forEach((b, i) => {
        if (b === "1") activePowers.push(Math.pow(2, binRaw.length - 1 - i));
      });
      stepDecBinEl.innerHTML = `<strong>Soma das potências de 2:</strong><br>${activePowers.join(" + ") || "0"} = <span class="hl-green">${num}</span>`;
    }

    // Passo a passo Hexadecimal & Nibbles
    const nibbles = binPadded.match(/.{1,4}/g) || [];
    const nibbleLines = nibbles.map((nib) => {
      const val = parseInt(nib, 2);
      const hexChar = val.toString(16).toUpperCase();
      return `<li>Bloco <span class="hl-cyan">${nib}</span> (8|4|2|1) = ${val} → <span class="hl-green">${hexChar}</span></li>`;
    }).join("");

    let divSteps = "";
    if (num === 0) {
      divSteps = "0 ÷ 16 = 0 (resto 0) → 0x00";
    } else {
      let q = num;
      const rows = [];
      while (q > 0) {
        const r = q % 16;
        const nextQ = Math.floor(q / 16);
        const rHex = r > 9 ? `${r} (${r.toString(16).toUpperCase()})` : `${r}`;
        rows.push(`${q} ÷ 16 = ${nextQ} (resto ${rHex})`);
        q = nextQ;
      }
      divSteps = rows.join(" | ");
    }

    stepHexEl.innerHTML = `
      <strong>Divisões sucessivas por 16:</strong><br>${divSteps}<br><br>
      <strong>Agrupamento em Nibbles (4 bits) → <span class="hl-green">0x${hexUpper}</span>:</strong>
      <ul>${nibbleLines}</ul>`;
  }

  function updateFromDec() {
    const valStr = inDec.value.trim();
    if (!/^\d+$/.test(valStr)) {
      baseError.textContent = "Digite um número inteiro decimal válido (ex: 70).";
      return;
    }
    const num = Number(valStr);
    if (num > 4294967295) {
      baseError.textContent = "Limite máximo de 32 bits (4.294.967.295).";
      return;
    }
    inBin.value = num <= 255 ? num.toString(2).padStart(8, "0") : num.toString(2);
    inHex.value = num.toString(16).toUpperCase().padStart(2, "0");
    renderBaseConversion(num);
  }

  function updateFromBin() {
    const clean = inBin.value.replace(/\s+/g, "");
    if (!/^[01]+$/.test(clean) || clean.length > 32) {
      baseError.textContent = "Digite apenas 0s e 1s (até 32 bits).";
      return;
    }
    const num = parseInt(clean, 2);
    inDec.value = num;
    inHex.value = num.toString(16).toUpperCase().padStart(2, "0");
    renderBaseConversion(num);
  }

  function updateFromHex() {
    const clean = inHex.value.trim().replace(/^0x/i, "");
    if (!/^[0-9a-fA-F]+$/.test(clean) || clean.length > 8) {
      baseError.textContent = "Digite dígitos hexadecimais válidos (0–9, A–F).";
      return;
    }
    const num = parseInt(clean, 16);
    inDec.value = num;
    inBin.value = num <= 255 ? num.toString(2).padStart(8, "0") : num.toString(2);
    renderBaseConversion(num);
  }

  inDec.addEventListener("input", updateFromDec);
  inBin.addEventListener("input", updateFromBin);
  inHex.addEventListener("input", updateFromHex);

  document.querySelectorAll("[data-dec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      inDec.value = btn.getAttribute("data-dec");
      updateFromDec();
    });
  });

  renderBaseConversion(70);

  /* =========================================================
     2. CALCULADORA IPv4, CIDR & OPERAÇÃO LÓGICA AND
     ========================================================= */
  const ipInput = document.getElementById("ip-addr");
  const cidrSelect = document.getElementById("ip-cidr");
  const ipError = document.getElementById("ip-error");
  const andTableBody = document.getElementById("and-table-body");

  for (let c = 1; c <= 32; c++) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = `/${c} (${32 - c} bits zero para hosts)`;
    if (c === 24) opt.selected = true;
    cidrSelect.appendChild(opt);
  }

  function calculateSubnet() {
    ipError.textContent = "";
    const parts = ipInput.value.trim().split(".");
    if (parts.length !== 4 || parts.some((p) => !/^\d+$/.test(p) || Number(p) < 0 || Number(p) > 255)) {
      ipError.textContent = "Informe um endereço IPv4 válido com 4 octetos entre 0 e 255.";
      return;
    }

    const ipOctets = parts.map(Number);
    const cidr = Number(cidrSelect.value);
    const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const ipInt = ((ipOctets[0] << 24) | (ipOctets[1] << 16) | (ipOctets[2] << 8) | ipOctets[3]) >>> 0;
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;

    const toOctets = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    const maskOctets = toOctets(maskInt);
    const netOctets = toOctets(netInt);
    const bcastOctets = toOctets(bcastInt);

    const zeroBits = 32 - cidr;
    const validHosts = zeroBits >= 2 ? Math.pow(2, zeroBits) - 2 : 0;

    document.getElementById("res-net").textContent = netOctets.join(".");
    document.getElementById("res-bcast").textContent = bcastOctets.join(".");
    document.getElementById("res-mask").textContent = maskOctets.join(".");
    document.getElementById("res-hosts").textContent = validHosts.toLocaleString("pt-BR");
    document.getElementById("res-formula").textContent = `2^${zeroBits} − 2 hosts válidos`;

    const fmtBin = (octs) => octs.map((o) => `<td><code>${o.toString(2).padStart(8, "0")}</code></td>`).join("");
    const fmtDec = (octs) => octs.map((o) => `<td><strong class="hl-green">${o}</strong></td>`).join("");

    andTableBody.innerHTML = `
      <tr><td>IP (${ipOctets.join(".")})</td>${fmtBin(ipOctets)}</tr>
      <tr><td>Máscara (/${cidr})</td>${fmtBin(maskOctets)}</tr>
      <tr><td>Resultado (AND)</td>${fmtBin(netOctets)}</tr>
      <tr><td>Endereço de Rede</td>${fmtDec(netOctets)}</tr>
    `;

    const firstHost = toOctets((netInt + 1) >>> 0).join(".");
    const lastHost = toOctets((bcastInt - 1) >>> 0).join(".");
    document.getElementById("ip-range-callout").innerHTML = zeroBits >= 2
      ? `<strong>Resumo da Sub-rede:</strong> Rede <code>${netOctets.join(".")}</code> · Broadcast <code>${bcastOctets.join(".")}</code> · Faixa de dispositivos válidos: <strong>${firstHost}</strong> até <strong>${lastHost}</strong> (${Math.pow(2, zeroBits)} endereços totais − 2 reservados).`
      : `<strong>Prefixo /${cidr}:</strong> ${Math.pow(2, zeroBits)} endereço(s) total(is) sem divisão tradicional de rede/broadcast.`;
  }

  ipInput.addEventListener("input", calculateSubnet);
  cidrSelect.addEventListener("change", calculateSubnet);

  document.querySelectorAll("[data-ip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ipInput.value = btn.getAttribute("data-ip");
      cidrSelect.value = btn.getAttribute("data-cidr");
      calculateSubnet();
    });
  });

  calculateSubnet();

  /* =========================================================
     3. SIMULADOR DE TELEGRAMA AS-I & PARIDADE PAR (LÓGICA XOR)
     ========================================================= */
  const asiAddrInput = document.getElementById("asi-addr");
  const asiSbSelect = document.getElementById("asi-sb");
  const masterFrameEl = document.getElementById("master-frame");
  const slaveFrameEl = document.getElementById("slave-frame");
  const masterParityEl = document.getElementById("master-parity-explain");
  const slaveParityEl = document.getElementById("slave-parity-explain");
  const asiAddrBadge = document.getElementById("asi-addr-badge");

  const masterInfoBits = [0, 0, 0, 0, 0]; // I4..I0
  const sensorStates = [1, 1, 0, 0];     // I0(S1), I1(S2), I2(IN3), I3(IN4)

  function syncMasterInfoButtons() {
    document.querySelectorAll("[data-mbit]").forEach((btn) => {
      const bitNum = Number(btn.getAttribute("data-mbit"));
      const idx = 4 - bitNum;
      btn.textContent = `I${bitNum}: ${masterInfoBits[idx]}`;
      btn.classList.toggle("active-pill", masterInfoBits[idx] === 1);
    });
  }

  function renderAsi() {
    let addr = parseInt(asiAddrInput.value, 10);
    if (isNaN(addr) || addr < 0) addr = 0;
    if (addr > 31) addr = 31;

    const sb = Number(asiSbSelect.value);
    const addrBits = addr.toString(2).padStart(5, "0").split("").map(Number);
    asiAddrBadge.textContent = `ADDR: ${addr} (${addrBits.join("")})`;

    // Pedido do Mestre: ST(0) + SB + A4..A0 + I4..I0 + PB + EB(1)
    const mPayload = [0, sb, ...addrBits, ...masterInfoBits];
    const mOnes = mPayload.reduce((acc, b) => acc + b, 0);
    const mPb = mOnes % 2 === 0 ? 0 : 1; // XOR acumulado -> paridade par
    const mLabels = ["ST", "SB", "A4", "A3", "A2", "A1", "A0", "I4", "I3", "I2", "I1", "I0", "PB", "EB"];
    const mClasses = ["st", "sb", "addr", "addr", "addr", "addr", "addr", "info", "info", "info", "info", "info", "pb", "eb"];
    const mFull = [...mPayload, mPb, 1];

    masterFrameEl.innerHTML = mFull.map((bit, i) => `
      <div class="f-bit ${mClasses[i]}">
        <span class="f-lbl">${mLabels[i]}</span>
        <span class="f-val">${bit}</span>
      </div>`).join("");

    masterParityEl.innerHTML = `
      <strong>Cálculo de Paridade Par (XOR) do Pedido:</strong>
      Bits <code>1</code> de ST até I0 = <span class="hl-amber">${mOnes}</span> (${mOnes % 2 === 0 ? "já é par" : "ímpar → acrescentar +1 para ficar par"}).
      Logo, <span class="hl-green">PB = ${mPb}</span> (total de ${mOnes + mPb} bits 1).`;

    // Resposta do Escravo: ST(0) + I3 I2 I1 I0 + PB + EB(1)
    const sInfo = [sensorStates[3], sensorStates[2], sensorStates[1], sensorStates[0]];
    const sPayload = [0, ...sInfo];
    const sOnes = sPayload.reduce((acc, b) => acc + b, 0);
    const sPb = sOnes % 2 === 0 ? 0 : 1;
    const sLabels = ["ST", "I3", "I2", "I1", "I0", "PB", "EB"];
    const sClasses = ["st", "info", "info", "info", "info", "pb", "eb"];
    const sFull = [...sPayload, sPb, 1];

    slaveFrameEl.innerHTML = sFull.map((bit, i) => `
      <div class="f-bit ${sClasses[i]}">
        <span class="f-lbl">${sLabels[i]}</span>
        <span class="f-val">${bit}</span>
      </div>`).join("");

    slaveParityEl.innerHTML = `
      <strong>Cálculo de Paridade Par (XOR) da Resposta:</strong>
      Sensor 1 (I0)=<span class="hl-cyan">${sensorStates[0]}</span>, Sensor 2 (I1)=<span class="hl-cyan">${sensorStates[1]}</span> |
      Bits <code>1</code> = <span class="hl-amber">${sOnes}</span> (${sOnes % 2 === 0 ? "par" : "ímpar → +1"}).
      Logo, <span class="hl-green">PB = ${sPb}</span>.`;
  }

  document.querySelectorAll("[data-mbit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = 4 - Number(btn.getAttribute("data-mbit"));
      masterInfoBits[idx] = masterInfoBits[idx] ? 0 : 1;
      syncMasterInfoButtons();
      renderAsi();
    });
  });

  document.querySelectorAll("[data-sensor]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sIdx = Number(btn.getAttribute("data-sensor"));
      sensorStates[sIdx] = sensorStates[sIdx] ? 0 : 1;
      btn.classList.toggle("active", sensorStates[sIdx] === 1);
      renderAsi();
    });
  });

  document.querySelectorAll("[data-asi-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = btn.getAttribute("data-asi-case");
      asiSbSelect.value = "0";
      masterInfoBits.fill(0);
      sensorStates[2] = 0;
      sensorStates[3] = 0;

      if (c === "1") { asiAddrInput.value = 20; sensorStates[0] = 1; sensorStates[1] = 1; }
      if (c === "2") { asiAddrInput.value = 11; sensorStates[0] = 0; sensorStates[1] = 1; }
      if (c === "3") { asiAddrInput.value = 11; sensorStates[0] = 1; sensorStates[1] = 0; }
      if (c === "4") { asiAddrInput.value = 11; masterInfoBits[3] = 1; sensorStates[0] = 1; sensorStates[1] = 1; }

      syncMasterInfoButtons();
      document.querySelectorAll("[data-sensor]").forEach((sbBtn) => {
        const idx = Number(sbBtn.getAttribute("data-sensor"));
        sbBtn.classList.toggle("active", sensorStates[idx] === 1);
      });
      renderAsi();
    });
  });

  asiAddrInput.addEventListener("input", renderAsi);
  asiSbSelect.addEventListener("change", renderAsi);

  syncMasterInfoButtons();
  renderAsi();
});
