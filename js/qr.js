const QR_L_SPECS = {
  1: [19, 7, 1, 19, 0, 0, []],
  2: [34, 10, 1, 34, 0, 0, [6, 18]],
  3: [55, 15, 1, 55, 0, 0, [6, 22]],
  4: [80, 20, 1, 80, 0, 0, [6, 26]],
  5: [108, 26, 1, 108, 0, 0, [6, 30]],
  6: [136, 18, 2, 68, 0, 0, [6, 34]],
  7: [156, 20, 2, 78, 0, 0, [6, 22, 38]],
  8: [194, 24, 2, 97, 0, 0, [6, 24, 42]],
  9: [232, 30, 2, 116, 0, 0, [6, 26, 46]],
  10: [274, 18, 2, 68, 2, 69, [6, 28, 50]]
};

const VERSION_INFO = {
  7: 0x07C94,
  8: 0x085BC,
  9: 0x09A99,
  10: 0x0A4D3
};

const EXP = new Array(512).fill(0);
const LOG = new Array(256).fill(0);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11D;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

function gfMul(a, b) {
  return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
}

function rsEncode(data, ecLen) {
  let gen = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(gen.length + 1).fill(0);
    const root = EXP[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], root);
    }
    gen = next;
  }
  const res = [...data, ...new Array(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function formatBits(eclBits, mask) {
  const data = (eclBits << 3) | mask;
  let rem = data << 10;
  for (let i = 4; i >= 0; i--) {
    if (rem & (1 << (i + 10))) rem ^= (0x537 << i);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

export function createQrMatrix(text) {
  const raw = new TextEncoder().encode(text);
  let ver = 10;
  for (let v = 1; v <= 10; v++) {
    const cap = QR_L_SPECS[v][0];
    const lenBits = v <= 9 ? 8 : 16;
    const maxBytes = Math.floor((cap * 8 - 4 - lenBits) / 8);
    if (raw.length <= maxBytes) {
      ver = v;
      break;
    }
  }

  const [totalData, ecLen, g1Blocks, g1Len, g2Blocks, g2Len, align] = QR_L_SPECS[ver];
  const bits = [];
  const pushBits = (val, n) => {
    for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4);
  pushBits(raw.length, ver <= 9 ? 8 : 16);
  for (const b of raw) pushBits(b, 8);

  const remCap = totalData * 8 - bits.length;
  pushBits(0, Math.min(4, Math.max(0, remCap)));
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }
  const padBytes = [0xEC, 0x11];
  let pIdx = 0;
  while (codewords.length < totalData) {
    codewords.push(padBytes[pIdx % 2]);
    pIdx++;
  }

  const blocks = [];
  const ecBlocks = [];
  let pos = 0;
  for (let i = 0; i < g1Blocks; i++) {
    const blk = codewords.slice(pos, pos + g1Len);
    pos += g1Len;
    blocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecLen));
  }
  for (let i = 0; i < g2Blocks; i++) {
    const blk = codewords.slice(pos, pos + g2Len);
    pos += g2Len;
    blocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecLen));
  }

  const finalCw = [];
  const maxDlen = Math.max(g1Len, g2Len);
  for (let i = 0; i < maxDlen; i++) {
    for (const blk of blocks) if (i < blk.length) finalCw.push(blk[i]);
  }
  for (let i = 0; i < ecLen; i++) {
    for (const eblk of ecBlocks) finalCw.push(eblk[i]);
  }

  const size = ver * 4 + 17;
  const grid = Array.from({ length: size }, () => new Array(size).fill(0));
  const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

  const setFunc = (r, c, val) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r][c] = val ? 1 : 0;
      isFunc[r][c] = true;
    }
  };

  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const rr = r0 + dr, cc = c0 + dc;
        if (rr >= 0 && rr < size && cc >= 0 && cc < size) {
          const v = (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
                    (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
                    (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
          setFunc(rr, cc, v);
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  for (const r of align) {
    for (const c of align) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setFunc(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunc(8, size - 1 - i, false);
    setFunc(size - 1 - i, 8, false);
  }
  setFunc(size - 8, 8, true);

  if (ver >= 7) {
    const vbits = VERSION_INFO[ver];
    for (let i = 0; i < 18; i++) {
      const bit = (vbits >> i) & 1;
      const r = Math.floor(i / 3), c = size - 11 + (i % 3);
      setFunc(r, c, bit);
      setFunc(c, r, bit);
    }
  }

  const dataBits = [];
  for (const cw of finalCw) {
    for (let b = 7; b >= 0; b--) dataBits.push((cw >> b) & 1);
  }

  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step++) {
      const r = up ? (size - 1 - step) : step;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (!isFunc[r][c]) {
          let bval = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
          if ((r + c) % 2 === 0) bval ^= 1;
          grid[r][c] = bval;
        }
      }
    }
    up = !up;
  }

  const fb = formatBits(0b01, 0);
  for (let i = 0; i < 6; i++) setFunc(8, i, (fb >> (14 - i)) & 1);
  setFunc(8, 7, (fb >> 8) & 1);
  setFunc(8, 8, (fb >> 7) & 1);
  setFunc(7, 8, (fb >> 6) & 1);
  for (let i = 9; i < 15; i++) setFunc(14 - i, 8, (fb >> (14 - i)) & 1);

  for (let i = 0; i < 8; i++) setFunc(8, size - 1 - i, (fb >> i) & 1);
  for (let i = 0; i < 7; i++) setFunc(size - 7 + i, 8, (fb >> (14 - i)) & 1);
  setFunc(size - 8, 8, true);

  return grid;
}

export function renderQrSvg(url) {
  const grid = createQrMatrix(url);
  const n = grid.length;
  const margin = 3;
  const total = n + margin * 2;
  let path = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c]) path += `M${c + margin},${r + margin}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" class="qr-svg" aria-label="QR Code">
    <rect width="${total}" height="${total}" fill="#ffffff"/>
    <path d="${path}" fill="#1a1917"/>
  </svg>`;
}
