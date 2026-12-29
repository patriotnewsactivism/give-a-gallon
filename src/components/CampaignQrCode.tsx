import { Download, QrCode } from "lucide-react";
import { useMemo } from "react";
import { Button } from "./ui/button";

// ISO/IEC 18004 EC-Level-L single-block parameters (Versions 1..5, up to 106 bytes)
const QR_VERSIONS = [
  { version: 1, size: 21, dataBytes: 19, ecBytes: 7, align: [] as number[] },
  { version: 2, size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
  { version: 3, size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
  { version: 4, size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
  { version: 5, size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] },
];

// GF(256) with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsEncode(data: Uint8Array, ecCount: number): Uint8Array {
  let gen = new Uint8Array([1]);
  for (let i = 0; i < ecCount; i++) {
    const next = new Uint8Array(gen.length + 1);
    const root = GF_EXP[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], root);
    }
    gen = next;
  }
  const rem = new Uint8Array(ecCount);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    for (let j = 0; j < ecCount - 1; j++) rem[j] = rem[j + 1];
    rem[ecCount - 1] = 0;
    for (let j = 0; j < ecCount; j++) {
      rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

export function encodeQrMatrix(text: string): boolean[][] | null {
  const bytes = new TextEncoder().encode(text);
  const spec = QR_VERSIONS.find((v) => bytes.length + 2 <= v.dataBytes);
  if (!spec) return null;

  // Build bit stream: Mode 0100 (Byte), 8-bit length, payload, terminator, pad bytes
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  const capacityBits = spec.dataBytes * 8;
  for (let i = 0; i < 4 && bits.length < capacityBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(spec.dataBytes);
  for (let i = 0; i < bits.length / 8; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i * 8 + b];
    data[i] = val;
  }
  const pads = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < spec.dataBytes; i++, p++) {
    data[i] = pads[p % 2];
  }

  const ec = rsEncode(data, spec.ecBytes);
  const codewords = new Uint8Array(data.length + ec.length);
  codewords.set(data, 0);
  codewords.set(ec, data.length);

  const n = spec.size;
  const mat: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const reserved: boolean[][] = Array.from({ length: n }, () =>
    Array(n).fill(false),
  );

  const setFn = (r: number, c: number, dark: boolean) => {
    if (r < 0 || c < 0 || r >= n || c >= n) return;
    mat[r][c] = dark;
    reserved[r][c] = true;
  };

  // Finder patterns + separators
  const drawFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || c < 0 || r >= n || c >= n) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark =
          inOuter &&
          (dr === 0 ||
            dr === 6 ||
            dc === 0 ||
            dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFn(r, c, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  // Alignment pattern (for V2..V5)
  if (spec.align.length > 0) {
    const center = spec.align[spec.align.length - 1];
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark =
          Math.max(Math.abs(dr), Math.abs(dc)) === 2 || (dr === 0 && dc === 0);
        setFn(center + dr, center + dc, dark);
      }
    }
  }

  // Dark module + reserve format info areas
  setFn(4 * spec.version + 9, 8, true);
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][n - 1 - i] = true;
    reserved[n - 1 - i][8] = true;
  }

  // Place data + EC bits in zigzag with Mask 0: (r + c) % 2 === 0
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let col = n - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < n; step++) {
      const r = upward ? n - 1 - step : step;
      for (const c of [col, col - 1]) {
        if (reserved[r][c]) continue;
        const bit =
          bitIdx < totalBits
            ? ((codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1
            : false;
        bitIdx++;
        mat[r][c] = (r + c) % 2 === 0 ? !bit : bit;
      }
    }
    upward = !upward;
  }

  // Write format info for EC-L (01) + Mask 0 (000) => 0x77C4
  const fmt = 0x77c4;
  const fmtBit = (i: number) => ((fmt >> i) & 1) === 1;
  const coords1: [number, number][] = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ];
  const coords2: [number, number][] = [
    [n - 1, 8],
    [n - 2, 8],
    [n - 3, 8],
    [n - 4, 8],
    [n - 5, 8],
    [n - 6, 8],
    [n - 7, 8],
    [8, n - 8],
    [8, n - 7],
    [8, n - 6],
    [8, n - 5],
    [8, n - 4],
    [8, n - 3],
    [8, n - 2],
    [8, n - 1],
  ];
  for (let i = 0; i < 15; i++) {
    const dark = fmtBit(14 - i);
    mat[coords1[i][0]][coords1[i][1]] = dark;
    mat[coords2[i][0]][coords2[i][1]] = dark;
  }

  return mat;
}

function buildSvgMarkup(matrix: boolean[][]): string {
  const n = matrix.length;
  const quiet = 4;
  const dim = n + quiet * 2;
  const rects: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="#ffffff"/><g fill="#111827">${rects.join("")}</g></svg>`;
}

export function CampaignQrCode({
  url,
  filename = "give-a-gallon-qr",
  size = 160,
}: {
  url: string;
  filename?: string;
  size?: number;
}) {
  const matrix = useMemo(() => encodeQrMatrix(url), [url]);
  const svgMarkup = useMemo(
    () => (matrix ? buildSvgMarkup(matrix) : null),
    [matrix],
  );

  if (!matrix || !svgMarkup) {
    return <p className="text-xs text-muted-foreground">This campaign link is too long for the QR code. Copy the campaign link instead.</p>;
  }

  const downloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `${filename}.svg`;
    a.click();
    URL.revokeObjectURL(href);
  };

  const downloadPng = () => {
    const canvas = document.createElement("canvas");
    const dim = matrix.length + 8;
    const scale = Math.floor(512 / dim);
    canvas.width = canvas.height = dim * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#111827";
    matrix.forEach((row, r) => row.forEach((dark, c) => {
      if (dark) ctx.fillRect((c + 4) * scale, (r + 4) * scale, scale, scale);
    }));
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${filename}.png`;
    a.click();
  };

  const dim = matrix.length + 8;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="rounded-xl bg-white p-2.5 border border-border/40 shadow-sm">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${dim} ${dim}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={`QR code linking to ${url}`}
        >
          <rect width={dim} height={dim} fill="#ffffff" />
          <g fill="#111827">
            {matrix.map((row, r) =>
              row.map((dark, c) =>
                dark ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c + 4}
                    y={r + 4}
                    width={1}
                    height={1}
                  />
                ) : null,
              ),
            )}
          </g>
        </svg>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          onClick={downloadPng}
        >
          <Download className="size-3.5" /> PNG
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          onClick={downloadSvg}
        >
          <QrCode className="size-3.5" /> SVG
        </Button>
      </div>
    </div>
  );
}
