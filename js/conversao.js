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

  function formatHex(num) {
    const raw = num.toString(16).toUpperCase();
    const targetLen = raw.length <= 2 ? 2 : Math.ceil(raw.length / 2) * 2;
    return raw.padStart(targetLen, "0");
  }

  function renderBaseConversion(num) {
    currentValue = num;
    baseError.textContent = "";
    const binRaw = num.toString(2);
    const padLen = Math.max(8, Math.ceil(binRaw.length / 4) * 4);
    const binPadded = binRaw.padStart(padLen, "0");
    const hexUpper = formatHex(num);

    // Tabela Mágica dos 8 Bits (botões acessíveis via delegação)
    if (num <= 255) {
      const bits8 = num.toString(2).padStart(8, "0").split("");
      magicBitsEl.innerHTML = WEIGHTS_8.map((w, idx) => {
        const bit = bits8[idx];
        const isOn = bit === "1";
        return `
          <button type="button" class="bit-cell clickable ${isOn ? "on" : ""}" data-weight="${w}" aria-pressed="${isOn}" title="Clique para alternar o bit ${w}">
            <span class="bit-pos">${idx + 1}º bit</span>
            <span class="bit-weight">${w}</span>
            <span class="bit-val">${bit}</span>
          </button>`;
      }).join("");
    } else {
      magicBitsEl.innerHTML = `<div style="grid-column:1/-1;" class="muted-text">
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
      baseError.textContent = "Digite um número inteiro decimal válido (ex.: 70).";
      return;
    }
    const num = Number(valStr);
    if (num > 4294967295) {
      baseError.textContent = "Limite máximo de 32 bits (4.294.967.295).";
      return;
    }
    inBin.value = num <= 255 ? num.toString(2).padStart(8, "0") : num.toString(2);
    inHex.value = formatHex(num);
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
    inHex.value = formatHex(num);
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

  // Delegação de eventos para a Tabela Mágica dos 8 Bits
  magicBitsEl.addEventListener("click", (e) => {
    const cell = e.target.closest(".bit-cell.clickable");
    if (!cell) return;
    const weight = Number(cell.getAttribute("data-weight"));
    inDec.value = currentValue ^ weight;
    updateFromDec();
  });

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
    opt.textContent = `/${c} (${32 - c} ${32 - c === 1 ? "bit" : "bits"} zero para hosts)`;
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
    const maskInt = (0xffffffff << (32 - cidr)) >>> 0;
    const ipInt = ((ipOctets[0] << 24) | (ipOctets[1] << 16) | (ipOctets[2] << 8) | ipOctets[3]) >>> 0;
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;

    const toOctets = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    const maskOctets = toOctets(maskInt);
    const netOctets = toOctets(netInt);
    const bcastOctets = toOctets(bcastInt);

    const zeroBits = 32 - cidr;
    const totalAddresses = Math.pow(2, zeroBits);
    let validHostsLabel = "";
    let formulaLabel = "";

    if (zeroBits >= 2) {
      validHostsLabel = (totalAddresses - 2).toLocaleString("pt-BR");
      formulaLabel = `2^${zeroBits} − 2 hosts válidos`;
    } else if (zeroBits === 1) {
      validHostsLabel = "2 (P2P)";
      formulaLabel = "RFC 3021 · enlace ponto a ponto";
    } else {
      validHostsLabel = "1 (Host)";
      formulaLabel = "Rota de host único (/32)";
    }

    document.getElementById("res-net").textContent = netOctets.join(".");
    document.getElementById("res-bcast").textContent = zeroBits >= 2 ? bcastOctets.join(".") : "N/A";
    document.getElementById("res-mask").textContent = maskOctets.join(".");
    document.getElementById("res-hosts").textContent = validHostsLabel;
    document.getElementById("res-formula").textContent = formulaLabel;

    const fmtBin = (octs) => octs.map((o) => `<td><code>${o.toString(2).padStart(8, "0")}</code></td>`).join("");
    const fmtDec = (octs) => octs.map((o) => `<td><strong class="hl-green">${o}</strong></td>`).join("");

    andTableBody.innerHTML = `
      <tr><td>IP (${ipOctets.join(".")})</td>${fmtBin(ipOctets)}</tr>
      <tr><td>Máscara (/${cidr})</td>${fmtBin(maskOctets)}</tr>
      <tr><td>Resultado (AND)</td>${fmtBin(netOctets)}</tr>
      <tr><td>Endereço de Rede</td>${fmtDec(netOctets)}</tr>
    `;

    const callout = document.getElementById("ip-range-callout");
    if (zeroBits >= 2) {
      const firstHost = toOctets((netInt + 1) >>> 0).join(".");
      const lastHost = toOctets((bcastInt - 1) >>> 0).join(".");
      callout.innerHTML = `<strong>Resumo da Sub-rede:</strong> Rede <code>${netOctets.join(".")}</code> · Broadcast <code>${bcastOctets.join(".")}</code> · Faixa de dispositivos válidos: <strong>${firstHost}</strong> até <strong>${lastHost}</strong> (${totalAddresses.toLocaleString("pt-BR")} endereços totais − 2 reservados).`;
    } else if (zeroBits === 1) {
      callout.innerHTML = `<strong>Prefixo /31 (RFC 3021):</strong> 2 endereços utilizáveis (<code>${netOctets.join(".")}</code> e <code>${bcastOctets.join(".")}</code>) dedicados a enlaces ponto a ponto entre roteadores, sem reserva de rede/broadcast.`;
    } else {
      callout.innerHTML = `<strong>Prefixo /32:</strong> identifica um único dispositivo (<code>${netOctets.join(".")}</code>), comum em interfaces loopback e regras de firewall/roteamento.`;
    }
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
  const asiError = document.getElementById("asi-error");
  const masterFrameEl = document.getElementById("master-frame");
  const slaveFrameEl = document.getElementById("slave-frame");
  const masterParityEl = document.getElementById("master-parity-explain");
  const slaveParityEl = document.getElementById("slave-parity-explain");
  const asiAddrBadge = document.getElementById("asi-addr-badge");
  const masterInfoWrap = document.getElementById("master-info-toggles");
  const sensorGridWrap = document.querySelector(".sensor-grid");

  const masterInfoBits = [0, 0, 0, 0, 0]; // I4..I0
  const sensorStates = [1, 1, 0, 0];     // I0(S1), I1(S2), I2(IN3), I3(IN4)

  function syncMasterInfoButtons() {
    masterInfoWrap.querySelectorAll("[data-mbit]").forEach((btn) => {
      const bitNum = Number(btn.getAttribute("data-mbit"));
      const idx = 4 - bitNum;
      const isOn = masterInfoBits[idx] === 1;
      btn.textContent = `I${bitNum}: ${masterInfoBits[idx]}`;
      btn.classList.toggle("active-pill", isOn);
      btn.setAttribute("aria-pressed", String(isOn));
    });
  }

  function syncSensorButtons() {
    sensorGridWrap.querySelectorAll("[data-sensor]").forEach((btn) => {
      const idx = Number(btn.getAttribute("data-sensor"));
      const isOn = sensorStates[idx] === 1;
      btn.classList.toggle("active", isOn);
      btn.setAttribute("aria-pressed", String(isOn));
    });
  }

  function renderAsi(clampInput = false) {
    asiError.textContent = "";
    const raw = parseInt(asiAddrInput.value, 10);
    let addr = raw;

    if (isNaN(raw)) {
      addr = 0;
      asiError.textContent = "Informe um endereço AS-i entre 0 e 31.";
    } else if (raw < 0 || raw > 31) {
      addr = Math.max(0, Math.min(31, raw));
      asiError.textContent = "No AS-i padrão o endereço de 5 bits vai de 0 a 31 (ajustado automaticamente).";
      if (clampInput) asiAddrInput.value = addr;
    }

    const sb = Number(asiSbSelect.value);
    const addrBits = addr.toString(2).padStart(5, "0").split("").map(Number);
    asiAddrBadge.textContent = `ADDR: ${addr} (${addrBits.join("")})`;

    // Pedido do Mestre: ST(0) + CB/SB + A4..A0 + I4..I0 + PB + EB(1)
    const mPayload = [0, sb, ...addrBits, ...masterInfoBits];
    const mOnes = mPayload.reduce((acc, b) => acc + b, 0);
    const mPb = mOnes % 2 === 0 ? 0 : 1;
    const mLabels = ["ST", "CB", "A4", "A3", "A2", "A1", "A0", "I4", "I3", "I2", "I1", "I0", "PB", "EB"];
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
      IN4(I3)=<span class="hl-cyan">${sensorStates[3]}</span>, IN3(I2)=<span class="hl-cyan">${sensorStates[2]}</span>,
      IN2(I1)=<span class="hl-cyan">${sensorStates[1]}</span>, IN1(I0)=<span class="hl-cyan">${sensorStates[0]}</span> |
      Bits <code>1</code> = <span class="hl-amber">${sOnes}</span> (${sOnes % 2 === 0 ? "par" : "ímpar → +1"}).
      Logo, <span class="hl-green">PB = ${sPb}</span>.`;
  }

  masterInfoWrap.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mbit]");
    if (!btn) return;
    const idx = 4 - Number(btn.getAttribute("data-mbit"));
    masterInfoBits[idx] = masterInfoBits[idx] ? 0 : 1;
    syncMasterInfoButtons();
    renderAsi();
  });

  sensorGridWrap.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sensor]");
    if (!btn) return;
    const sIdx = Number(btn.getAttribute("data-sensor"));
    sensorStates[sIdx] = sensorStates[sIdx] ? 0 : 1;
    syncSensorButtons();
    renderAsi();
  });

  document.querySelectorAll("[data-asi-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = btn.getAttribute("data-asi-case");
      asiSbSelect.value = "0";
      masterInfoBits.fill(0);
      sensorStates.fill(0);

      if (c === "1") { asiAddrInput.value = 20; sensorStates[0] = 1; sensorStates[1] = 1; }
      if (c === "2") { asiAddrInput.value = 11; sensorStates[1] = 1; }
      if (c === "3") { asiAddrInput.value = 11; sensorStates[0] = 1; }
      if (c === "4") { asiAddrInput.value = 11; masterInfoBits[3] = 1; sensorStates[0] = 1; sensorStates[1] = 1; }
      if (c === "5") {
        // Exemplo do Relatório Técnico: End. 3 (00011), Saídas O0 e O2 (00101), Entradas (1010 -> I3=1, I2=0, I1=1, I0=0)
        asiAddrInput.value = 3;
        masterInfoBits[2] = 1; // I2
        masterInfoBits[4] = 1; // I0
        sensorStates[3] = 1;   // I3
        sensorStates[1] = 1;   // I1
      }

      syncMasterInfoButtons();
      syncSensorButtons();
      renderAsi(true);
    });
  });

  asiAddrInput.addEventListener("input", () => renderAsi(false));
  asiAddrInput.addEventListener("blur", () => renderAsi(true));
  asiSbSelect.addEventListener("change", () => renderAsi(true));

  syncMasterInfoButtons();
  syncSensorButtons();
  renderAsi(true);

  /* =========================================================
     4. SIMULADOR MODBUS RTU & CALCULADORA CRC-16 (0xA001)
     ========================================================= */
  const mbSlave = document.getElementById("mb-slave");
  const mbFunc = document.getElementById("mb-func");
  const mbAddr = document.getElementById("mb-addr");
  const mbParam = document.getElementById("mb-param");
  const mbParamLabel = document.getElementById("mb-param-label");
  const mbMode = document.getElementById("mb-mode");
  const mbError = document.getElementById("mb-error");
  const mbReqFrame = document.getElementById("mb-req-frame");
  const mbReqExplain = document.getElementById("mb-req-explain");
  const mbRespFrame = document.getElementById("mb-resp-frame");
  const mbRespExplain = document.getElementById("mb-resp-explain");
  const crcRawInput = document.getElementById("crc-raw-input");
  const crcRawResult = document.getElementById("crc-raw-result");

  function calcModbusCRC16(bytes) {
    let crc = 0xffff;
    for (const b of bytes) {
      crc ^= b & 0xff;
      for (let i = 0; i < 8; i++) {
        if (crc & 0x0001) {
          crc = (crc >>> 1) ^ 0xa001;
        } else {
          crc >>>= 1;
        }
      }
    }
    return crc & 0xffff;
  }

  const hex2 = (n) => (n & 0xff).toString(16).toUpperCase().padStart(2, "0");
  const hex4 = (n) => (n & 0xffff).toString(16).toUpperCase().padStart(4, "0");

  function renderModbusFrame(container, items) {
    container.innerHTML = items.map((it) => `
      <div class="f-bit ${it.cls}">
        <span class="f-lbl">${it.lbl}</span>
        <span class="f-val">${it.val}</span>
      </div>`).join("");
  }

  function updateModbusSimulator() {
    if (!mbSlave) return;
    mbError.textContent = "";

    let slave = parseInt(mbSlave.value, 10);
    const fn = parseInt(mbFunc.value, 16);
    let addr = parseInt(mbAddr.value, 10);
    let param = parseInt(mbParam.value, 10);

    if (isNaN(slave) || slave < 0 || slave > 247) {
      mbError.textContent = "Endereço Slave ID válido: 0 (Broadcast) ou 1 a 247.";
      return;
    }
    if (isNaN(addr) || addr < 0 || addr > 65535) {
      mbError.textContent = "Endereço inicial deve ficar entre 0 e 65535 (0x0000 a 0xFFFF).";
      return;
    }

    const isWriteSingle = fn === 0x05 || fn === 0x06;
    mbParamLabel.textContent = fn === 0x05
      ? "Valor da Bobina (0 = OFF, 1 = ON)"
      : fn === 0x06
        ? "Valor a Escrever (0–65535)"
        : "Quantidade a Ler (1–16)";

    if (isNaN(param) || param < 0 || (!isWriteSingle && (param < 1 || param > 16)) || (fn === 0x06 && param > 65535)) {
      mbError.textContent = isWriteSingle
        ? "Informe um valor válido para escrita."
        : "Informe uma quantidade entre 1 e 16 para visualização.";
      return;
    }

    const paramWord = fn === 0x05 ? (param ? 0xff00 : 0x0000) : param;
    const reqBytes = [
      slave,
      fn,
      (addr >>> 8) & 0xff,
      addr & 0xff,
      (paramWord >>> 8) & 0xff,
      paramWord & 0xff
    ];
    const reqCrc = calcModbusCRC16(reqBytes);
    const reqCrcLo = reqCrc & 0xff;
    const reqCrcHi = (reqCrc >>> 8) & 0xff;

    renderModbusFrame(mbReqFrame, [
      { lbl: "Silêncio", val: "≥3,5T", cls: "silent" },
      { lbl: "Slave ID", val: hex2(reqBytes[0]), cls: "mb-addr" },
      { lbl: "Função", val: hex2(reqBytes[1]), cls: "mb-fn" },
      { lbl: "End. Hi", val: hex2(reqBytes[2]), cls: "mb-data" },
      { lbl: "End. Lo", val: hex2(reqBytes[3]), cls: "mb-data" },
      { lbl: isWriteSingle ? "Val. Hi" : "Qtd. Hi", val: hex2(reqBytes[4]), cls: "mb-data" },
      { lbl: isWriteSingle ? "Val. Lo" : "Qtd. Lo", val: hex2(reqBytes[5]), cls: "mb-data" },
      { lbl: "CRC Lo", val: hex2(reqCrcLo), cls: "mb-crc" },
      { lbl: "CRC Hi", val: hex2(reqCrcHi), cls: "mb-crc" },
      { lbl: "Silêncio", val: "≥3,5T", cls: "silent" }
    ]);

    const fullReqHex = [...reqBytes, reqCrcLo, reqCrcHi].map(hex2).join(" ");
    const modiconRef = fn === 0x03 || fn === 0x06 ? ` (registrador ${40001 + addr} na notação Modicon)` : "";
    mbReqExplain.innerHTML = `
      <strong>Quadro em Hexadecimal:</strong> <span class="hl-cyan">${fullReqHex}</span><br>
      Slave <span class="hl-amber">${slave === 0 ? "0 (Broadcast)" : slave}</span> · Função <span class="hl-purple">0x${hex2(fn)}</span> ·
      End. inicial <code>0x${hex4(addr)}</code> (${addr} dec)${modiconRef} ·
      CRC-16 = <code>0x${hex4(reqCrc)}</code> → enviado em Little-Endian: <span class="hl-green">${hex2(reqCrcLo)} ${hex2(reqCrcHi)}</span>.`;

    // Resposta do Escravo
    if (slave === 0) {
      renderModbusFrame(mbRespFrame, [{ lbl: "Broadcast", val: "SEM RESPOSTA", cls: "silent" }]);
      mbRespExplain.innerHTML = `<strong>Modo Broadcast (Endereço 0x00):</strong> todos os escravos executam o comando, mas <strong>nenhum responde</strong> para evitar colisões no barramento RS-485.`;
      return;
    }

    const mode = mbMode.value;
    if (mode !== "ok") {
      const exCode = parseInt(mode, 16);
      const exFn = (fn | 0x80) & 0xff;
      const exBytes = [slave, exFn, exCode];
      const exCrc = calcModbusCRC16(exBytes);
      const exLo = exCrc & 0xff;
      const exHi = (exCrc >>> 8) & 0xff;
      const exNames = { 1: "Função Ilegal", 2: "Endereço de Dados Ilegal", 3: "Valor de Dados Ilegal" };

      renderModbusFrame(mbRespFrame, [
        { lbl: "Silêncio", val: "≥3,5T", cls: "silent" },
        { lbl: "Slave ID", val: hex2(slave), cls: "mb-addr" },
        { lbl: "Fn + 0x80", val: hex2(exFn), cls: "mb-err" },
        { lbl: "Exceção", val: hex2(exCode), cls: "mb-err" },
        { lbl: "CRC Lo", val: hex2(exLo), cls: "mb-crc" },
        { lbl: "CRC Hi", val: hex2(exHi), cls: "mb-crc" },
        { lbl: "Silêncio", val: "≥3,5T", cls: "silent" }
      ]);
      mbRespExplain.innerHTML = `
        <strong>Quadro de Exceção:</strong> <span class="hl-red">${[...exBytes, exLo, exHi].map(hex2).join(" ")}</span><br>
        O escravo soma <code>0x80</code> à função (<code>0x${hex2(fn)}</code> → <span class="hl-red">0x${hex2(exFn)}</span>) e informa o código <code>0x${hex2(exCode)}</code> (${exNames[exCode]}).`;
      return;
    }

    // Resposta normal simulada
    let respBytes = [];
    let respItems = [
      { lbl: "Silêncio", val: "≥3,5T", cls: "silent" },
      { lbl: "Slave ID", val: hex2(slave), cls: "mb-addr" },
      { lbl: "Função", val: hex2(fn), cls: "mb-fn" }
    ];
    let note = "";

    if (isWriteSingle) {
      respBytes = [...reqBytes];
      respItems.push(
        { lbl: "End. Hi", val: hex2(reqBytes[2]), cls: "mb-data" },
        { lbl: "End. Lo", val: hex2(reqBytes[3]), cls: "mb-data" },
        { lbl: "Val. Hi", val: hex2(reqBytes[4]), cls: "mb-data" },
        { lbl: "Val. Lo", val: hex2(reqBytes[5]), cls: "mb-data" }
      );
      note = "Em escritas simples (0x05/0x06), o escravo ecoa integralmente a requisição confirmando a gravação.";
    } else if (fn === 0x03 || fn === 0x04) {
      const sampleVals = [0x022b, 0x0064, 0x00ff, 0x0190]; // 555, 100, 255, 400
      const byteCount = param * 2;
      respBytes = [slave, fn, byteCount];
      respItems.push({ lbl: "Bytes", val: hex2(byteCount), cls: "mb-data" });
      const decoded = [];
      for (let i = 0; i < param; i++) {
        const v = sampleVals[i % sampleVals.length];
        const hi = (v >>> 8) & 0xff;
        const lo = v & 0xff;
        respBytes.push(hi, lo);
        respItems.push(
          { lbl: `R${i + 1} Hi`, val: hex2(hi), cls: "mb-data" },
          { lbl: `R${i + 1} Lo`, val: hex2(lo), cls: "mb-data" }
        );
        decoded.push(`Reg ${i + 1} (0x${hex4(addr + i)}) = <code>0x${hex4(v)}</code> (${v})`);
      }
      note = `Byte Count = ${byteCount} (${param} registrador${param > 1 ? "es" : ""} × 2 bytes). Valores simulados: ${decoded.join(" · ")}.`;
    } else {
      const byteCount = Math.ceil(param / 8);
      respBytes = [slave, fn, byteCount];
      respItems.push({ lbl: "Bytes", val: hex2(byteCount), cls: "mb-data" });
      for (let i = 0; i < byteCount; i++) {
        const v = i === 0 ? 0x05 : 0x01;
        respBytes.push(v);
        respItems.push({ lbl: `Bits ${i + 1}`, val: hex2(v), cls: "mb-data" });
      }
      note = `Leitura de ${param} bit(s) empacotado(s) em ${byteCount} byte(s) de resposta.`;
    }

    const respCrc = calcModbusCRC16(respBytes);
    const respLo = respCrc & 0xff;
    const respHi = (respCrc >>> 8) & 0xff;
    respItems.push(
      { lbl: "CRC Lo", val: hex2(respLo), cls: "mb-crc" },
      { lbl: "CRC Hi", val: hex2(respHi), cls: "mb-crc" },
      { lbl: "Silêncio", val: "≥3,5T", cls: "silent" }
    );
    renderModbusFrame(mbRespFrame, respItems);

    const fullRespHex = [...respBytes, respLo, respHi].map(hex2).join(" ");
    mbRespExplain.innerHTML = `
      <strong>Resposta em Hexadecimal:</strong> <span class="hl-green">${fullRespHex}</span><br>
      ${note}<br>
      CRC-16 = <code>0x${hex4(respCrc)}</code> → enviado em Little-Endian: <span class="hl-green">${hex2(respLo)} ${hex2(respHi)}</span>.`;
  }

  function updateRawCrc() {
    if (!crcRawInput || !crcRawResult) return;
    const tokens = crcRawInput.value.trim().split(/[\s,;-]+/).filter(Boolean);
    if (!tokens.length || tokens.some((t) => !/^[0-9a-fA-F]{1,2}$/.test(t))) {
      crcRawResult.innerHTML = `<span class="hl-red">Informe bytes hexadecimais separados por espaço (ex.: 01 03 00 6B 00 02).</span>`;
      return;
    }
    const bytes = tokens.map((t) => parseInt(t, 16));
    const crc = calcModbusCRC16(bytes);
    const lo = crc & 0xff;
    const hi = (crc >>> 8) & 0xff;
    crcRawResult.innerHTML = `
      <strong>Bytes analisados (${bytes.length}):</strong> <code>${bytes.map(hex2).join(" ")}</code><br>
      <strong>CRC-16 (polinômio 0xA001):</strong> <code>0x${hex4(crc)}</code> →
      <strong>Little-Endian (no barramento):</strong> <span class="hl-green">${hex2(lo)} ${hex2(hi)}</span><br>
      <strong>Quadro Completo:</strong> <span class="hl-cyan">${[...bytes, lo, hi].map(hex2).join(" ")}</span>`;
  }

  if (mbSlave) {
    [mbSlave, mbFunc, mbAddr, mbParam, mbMode].forEach((el) => {
      el.addEventListener("input", updateModbusSimulator);
      el.addEventListener("change", updateModbusSimulator);
    });

    document.querySelectorAll("[data-mb-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.getAttribute("data-mb-preset");
        mbMode.value = "ok";
        if (p === "read03") {
          mbSlave.value = 1; mbFunc.value = "03"; mbAddr.value = 107; mbParam.value = 2;
        } else if (p === "write06") {
          mbSlave.value = 1; mbFunc.value = "06"; mbAddr.value = 10; mbParam.value = 1500;
        } else if (p === "coil05") {
          mbSlave.value = 2; mbFunc.value = "05"; mbAddr.value = 0; mbParam.value = 1;
        } else if (p === "broadcast") {
          mbSlave.value = 0; mbFunc.value = "06"; mbAddr.value = 1; mbParam.value = 0;
        } else if (p === "exception") {
          mbSlave.value = 1; mbFunc.value = "03"; mbAddr.value = 9999; mbParam.value = 2; mbMode.value = "02";
        }
        updateModbusSimulator();
      });
    });

    crcRawInput.addEventListener("input", updateRawCrc);
    document.querySelectorAll("[data-crc-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        crcRawInput.value = btn.getAttribute("data-crc-sample");
        updateRawCrc();
      });
    });

    updateModbusSimulator();
    updateRawCrc();
  }
});
