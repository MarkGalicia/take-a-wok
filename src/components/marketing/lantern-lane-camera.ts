/**
 * Perspective 2.5D photographic projection camera ported directly from
 * Take-A-Wok-Antigravity-Handoff/prototype/camera.js.
 *
 * Positive Z advances down Lantern Lane; Y points downward.
 * Uses the 1672×941 entry photograph as the UV chart and projects aligned
 * rear depth planes (kitchen.webp), foreground counters, and hanging lanterns (lane.webp)
 * via exact CSS matrix3d homographies.
 */

export interface LaneSurface {
  el: HTMLDivElement;
  depth: (x: number, y: number) => number;
  mirror?: number;
}

export class LaneCamera {
  readonly surfaces: LaneSurface[] = [];
  readonly edges: ReadonlyArray<[number, number]>;
  readonly F = 1060;

  private X = 0;
  private Y = 0;
  private Z = 0;
  private cy = 1;
  private sy = 0;
  private cp = 1;
  private sp = 0;
  private fx = 1060;
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    container.innerHTML = "";

    const panel = (
      style: string,
      depth: (x: number, y: number) => number,
      outline: Array<[number, number]>,
      extraHtml = ""
    ) => {
      const el = document.createElement("div");
      el.className = `ll-surface ${style}`;
      el.style.clipPath = `polygon(${outline.map(([x, y]) => `${x}px ${y}px`).join(",")})`;
      if (extraHtml) el.innerHTML = extraHtml;
      container.appendChild(el);
      const surface: LaneSurface = { el, depth };
      this.surfaces.push(surface);
      return surface;
    };

    const flat = (z: number) => () => 1 / z;
    const floor = (_x: number, y: number) => (y - 412) / 1520;
    const rectangle = (a: number, b: number, c: number, d: number): Array<[number, number]> => [
      [a, b],
      [c, b],
      [c, d],
      [a, d],
    ];

    // Mesh seams meet on the floor and column edges at their true depths
    const edges: Array<[number, number]> = [
      [-1, 725],
      [465, 699],
      [570, 636],
      [1102, 636],
      [1207, 699],
      [1673, 725],
    ];
    this.edges = edges;

    panel("ll-rear", floor, [...edges, [1673, 942], [-1, 942]]);

    // Recessed side returns continue the kitchen past the entrance camera's field of view
    for (const side of [-1, 1]) {
      const origin = side < 0 ? 0 : 1672;
      const surf = panel(
        "ll-rear ll-extension",
        flat(1520 / 313),
        rectangle(origin - 260, 0, origin + 260, 941)
      );
      surf.mirror = origin;
    }

    for (let i = 0; i < edges.length - 1; i++) {
      const [x, y] = edges[i]!;
      const [u, v] = edges[i + 1]!;
      const depth = (h: number) => floor(h, y + ((h - x) * (v - y)) / (u - x));
      const flames = i === 2 ? '<div class="ll-fire"></div><div class="ll-sparks"></div>' : "";
      panel(
        "ll-rear",
        depth,
        [
          [x - 1, -1],
          [u + 1, -1],
          [u + 1, v + 1],
          [x - 1, y + 1],
        ],
        flames
      );
    }

    const left: Array<[number, number]> = [
      [0, 526],
      [34, 526],
      [43, 513],
      [30, 512],
      [33, 482],
      [51, 459],
      [80, 438],
      [121, 427],
      [168, 425],
      [208, 433],
      [243, 455],
      [253, 468],
      [288, 467],
      [317, 478],
      [340, 494],
      [337, 516],
      [350, 532],
      [353, 551],
      [362, 564],
      [347, 584],
      [426, 585],
      [425, 609],
      [407, 619],
      [407, 843],
      [315, 942],
      [0, 942],
    ];
    const right: Array<[number, number]> = [
      [1672, 459],
      [1655, 462],
      [1637, 472],
      [1616, 495],
      [1602, 497],
      [1578, 483],
      [1556, 465],
      [1535, 458],
      [1515, 459],
      [1476, 474],
      [1454, 490],
      [1428, 499],
      [1399, 515],
      [1380, 535],
      [1359, 543],
      [1351, 558],
      [1322, 570],
      [1321, 582],
      [1246, 582],
      [1246, 609],
      [1267, 621],
      [1267, 844],
      [1359, 942],
      [1672, 942],
    ];

    panel("ll-near", (x) => this.nearL(x), left);
    panel("ll-near", (x) => this.nearR(x), right);

    const silk: Array<[number, number]> = [
      [537, 0],
      [627, 0],
      [647, 23],
      [654, 56],
      [644, 83],
      [616, 103],
      [604, 109],
      [602, 144],
      [587, 154],
      [589, 230],
      [571, 230],
      [573, 150],
      [551, 146],
      [551, 106],
      [525, 91],
      [507, 66],
      [508, 37],
      [518, 16],
    ];
    panel("ll-near", flat(3.7), silk);
    panel(
      "ll-near",
      flat(3.7),
      silk.map(([x, y]) => [x + 519, y])
    );

    // Populate subtle rising wok embers on the central Yang Chao burner
    const sparksEl = container.querySelector<HTMLElement>(".ll-sparks");
    if (sparksEl) {
      let html = "";
      for (let i = 0; i < 20; i++) {
        const leftPct = (52 + ((i * 7) % 40) / 10).toFixed(1);
        const dx = (((i * 29) % 70) - 35).toFixed(1);
        const delay = (-((i * 17) % 30) / 10).toFixed(2);
        const dur = (1.1 + ((i * 13) % 15) / 10).toFixed(2);
        html += `<em style="left:${leftPct}%;--dx:${dx}px;animation-delay:${delay}s;animation-duration:${dur}s"></em>`;
      }
      sparksEl.innerHTML = html;
    }
  }

  nearL(x: number): number {
    return 0.283 + (407 - x) * 0.00034;
  }

  nearR(x: number): number {
    return this.nearL(1672 - x);
  }

  point(x: number, y: number, d: number): [number, number, number] {
    const a = (x - 836) / this.F - this.X * d;
    const b = (y - 412) / this.F - this.Y * d;
    const c = 1 - this.Z * d;
    const h = a * this.cy - c * this.sy;
    const z = a * this.sy + c * this.cy;
    const k = b * this.cp - z * this.sp;
    const w = b * this.sp + z * this.cp;
    return [this.fx * h + 836 * w, this.fx * k + 412 * w, w];
  }

  draw(X: number, Y: number, Z: number, yaw: number, pitch: number, lens: number): void {
    this.X = X;
    this.Y = Y;
    this.Z = Z;
    this.cy = Math.cos(yaw);
    this.sy = Math.sin(yaw);
    this.cp = Math.cos(pitch);
    this.sp = Math.sin(pitch);
    this.fx = this.F * lens;

    for (const { el, depth, mirror } of this.surfaces) {
      const p = this.point(0, 0, depth(0, 0));
      const r = this.point(1672, 0, depth(1672, 0));
      const s = this.point(0, 941, depth(0, 941));
      const [a, b, c] = [(r[0] - p[0]) / 1672, (r[1] - p[1]) / 1672, (r[2] - p[2]) / 1672];
      const [u, v, w] = [(s[0] - p[0]) / 941, (s[1] - p[1]) / 941, (s[2] - p[2]) / 941];
      const matrix = [a, b, 0, c, u, v, 0, w, 0, 0, 1, 0, p[0], p[1], 0, p[2]];
      el.style.transform =
        `matrix3d(${matrix.join(",")})` +
        (mirror == null ? "" : ` translateX(${mirror * 2}px) scaleX(-1)`);
    }
  }

  destroy(): void {
    this.container.innerHTML = "";
    this.surfaces.length = 0;
  }
}
