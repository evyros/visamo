// The animation of the "how it works" window (check-demo.tsx): a document is
// dropped, checked, and an issue shows. Every part runs one animation as long
// as the whole story, so it can pause, jump to a step and replay as one. The
// markup is styled as the story ends: without the animation, the result shows.

/** How long the story is, in ms. */
const END = 7700;
/** When each step starts, and the end. */
const STEPS = [0, 2700, 5000, END];
/** With reduced motion: a still for each step, in place of playing it. */
const STILLS = [1350, 3600, END];

const OUT = "cubic-bezier(.16,1,.3,1)";
const IN_OUT = "cubic-bezier(.6,0,.25,1)";
const POP = "cubic-bezier(.34,1.56,.64,1)";

/** The styles at a moment of the story, and the easing from there on. */
type Moment = [ms: number, style: Keyframe, easing?: string];

export type DemoState = { step: number; control: "pause" | "play" | "replay" };

export type CheckDemoTimeline = {
  start: () => void;
  /** The button: pause, go on, or play again from the start. */
  toggle: () => void;
  goTo: (step: number) => void;
  stop: () => void;
};

const move = (transform: string): Keyframe => ({ transform });

/** `root` holds the stage and the steps' bars, each found by its `data-part`. */
export function checkDemoTimeline(root: HTMLElement, onChange: (state: DemoState) => void): CheckDemoTimeline {
  const part = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-part="${name}"]`)!;
  const stage = part("stage");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let parts: Animation[] = [];
  let frame = 0;
  let width = 0;

  const now = () => (parts.length ? Number(parts[0].currentTime) : END);
  const playing = () => parts[0]?.playState === "running";

  function animate(target: string | Element, moments: Moment[]) {
    const first = moments[0];
    const last = moments[moments.length - 1];
    const frames = moments.map(([ms, style, easing]): Keyframe => ({ ...style, offset: ms / END, ...(easing && { easing }) }));
    if (first[0] > 0) frames.unshift({ ...first[1], offset: 0 });
    if (last[0] < END) frames.push({ ...last[1], offset: 1 });
    const element = typeof target === "string" ? part(target) : target;
    parts.push(element.animate(frames, { duration: END, fill: "both" }));
  }

  /** Fades in at `from`, and out at `to`. */
  function show(target: string, from: number, to: number, start = "none") {
    animate(target, [
      [from, { transform: start, opacity: 0 }, OUT],
      [from + 280, { transform: "none", opacity: 1 }],
      [to, { transform: "none", opacity: 1 }],
      [to + 160, { transform: "none", opacity: 0 }],
    ]);
  }

  /** Where a part is inside the stage, whatever its size and the page's direction. */
  function box(name: string) {
    const outer = stage.getBoundingClientRect();
    const inner = part(name).getBoundingClientRect();
    return { x: inner.left - outer.left, y: inner.top - outer.top, w: inner.width, h: inner.height };
  }

  function clear() {
    cancelAnimationFrame(frame);
    for (const animation of parts) animation.cancel();
    parts = [];
  }

  function build() {
    clear();
    const rtl = getComputedStyle(root).direction === "rtl";
    /** Right in LTR, left in RTL. */
    const side = rtl ? -1 : 1;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    width = W;

    const fly = part("fly");
    const f = { w: fly.offsetWidth, h: fly.offsetHeight };
    const tile = box("tile");
    const zone = box("zone");
    const body = box("body");
    const finding = box("finding");
    const home = { x: tile.x + (tile.w - f.w) / 2, y: tile.y + (tile.h - f.h) / 2 };
    fly.style.transform = `translate(${home.x}px,${home.y}px)`;

    // The line from the seal to the issue: beside the document, or under it on a phone.
    const scale = f.w / 96;
    const x0 = (rtl ? home.x + f.w - 85 * scale : home.x + 85 * scale) - body.x;
    const y0 = home.y + 101 * scale - body.y;
    const under = finding.y > tile.y + tile.h;
    const nearEdge = rtl ? finding.x + finding.w : finding.x;
    const farEdge = rtl ? finding.x : finding.x + finding.w;
    if (under) {
      const x1 = farEdge - side * 34 - body.x;
      part("wire-line").setAttribute(
        "d",
        `M${x0} ${y0}H${x1 - side * 14}Q${x1} ${y0} ${x1} ${y0 + 14}V${finding.y - body.y}`,
      );
    } else {
      const x1 = nearEdge - body.x;
      const y1 = finding.y + finding.h - 24 - body.y;
      const bend = (x1 - x0) / 2;
      part("wire-line").setAttribute("d", `M${x0} ${y0}C${x0 + bend} ${y0} ${x1 - bend} ${y1} ${x1} ${y1}`);
    }

    // 1. The document is carried in from the side, dropped, and uploaded.
    type Point = { x: number; y: number };
    const across = (x: number, w: number) => (rtl ? W - x - w : x);
    const at = (p: Point, more = "") => move(`translate(${p.x}px,${p.y}px) ${more}`);
    const grab = (p: Point) => at({ x: p.x + f.w * (rtl ? 0.38 : 0.62), y: p.y + f.h * 0.62 });
    const drop = { x: zone.x + zone.w / 2 - f.w / 2, y: zone.y + zone.h / 2 - f.h / 2 };
    const off = { x: across(W * 0.86, f.w), y: H + 10 };
    const way = { x: across(W * 0.68, f.w), y: H * 0.5 };
    const over = { x: drop.x + side * 10, y: drop.y - 6 };
    animate("fly", [
      [250, at(off, `rotate(${side * 10}deg) scale(.8)`), OUT],
      [850, at(way, `rotate(${side * 7}deg) scale(.8)`), IN_OUT],
      [1300, at(over, `rotate(${side * -3}deg) scale(.8)`)],
      [1450, at(over, `rotate(${side * -3}deg) scale(.8)`), IN_OUT],
      [1600, at(drop, "scale(.72)"), IN_OUT],
      [2050, at(home)],
    ]);
    animate("cursor", [
      [250, { ...grab(off), opacity: 0 }, OUT],
      [850, { ...grab(way), opacity: 1 }, IN_OUT],
      [1300, { ...grab(over), opacity: 1 }],
      [1500, { ...grab(over), opacity: 1 }, IN_OUT],
      [1900, { ...at({ x: across(W * 0.62, 34), y: H * 0.8 }), opacity: 0 }],
    ]);
    animate("zone", [
      [0, { opacity: 1 }],
      [1620, { opacity: 1 }],
      [1900, { opacity: 0 }],
    ]);
    animate("zone-label", [
      [1000, { opacity: 1 }],
      [1200, { opacity: 0.25 }],
    ]);
    animate("zone-over", [
      [1000, { opacity: 0 }],
      [1150, { opacity: 1 }],
      [1500, { opacity: 1 }],
      [1650, { opacity: 0 }],
    ]);
    animate("tile", [
      [1700, { opacity: 0 }],
      [2000, { opacity: 1 }],
    ]);
    show("name", 1950, 5000, `translateX(${side * -8}px)`);
    show("upload", 2000, 2750);
    animate("upload-bar", [
      [2000, move("scaleX(0)"), IN_OUT],
      [2650, move("scaleX(1)")],
    ]);

    // 2. It's checked: a light passes over it twice.
    show("checking", 2850, 4950);
    animate("spinner", [
      [2850, move("rotate(0)")],
      [5100, move("rotate(1080deg)")],
    ]);
    const above = move("translateY(-40px)");
    const below = move(`translateY(${tile.h}px)`);
    animate("beam", [
      [2999, { ...above, opacity: 0 }],
      [3000, { ...above, opacity: 1 }, IN_OUT],
      [3950, { ...below, opacity: 1 }],
      [3951, { ...above, opacity: 1 }, IN_OUT],
      [4900, { ...below, opacity: 1 }],
      [4901, { ...below, opacity: 0 }],
    ]);

    // 3. The result: marked on the document, a line out of it, and the issue.
    animate("result", [
      [5100, { transform: "translateY(6px)", opacity: 0 }, OUT],
      [5400, { transform: "none", opacity: 1 }],
    ]);
    animate("mark", [
      [5400, { transform: "scale(.4)", opacity: 0 }],
      [5401, { transform: "scale(.4)", opacity: 1 }, POP],
      [5700, { transform: "none", opacity: 1 }],
    ]);
    animate("wire-line", [
      [5650, { strokeDashoffset: 1, opacity: 0 }],
      [5651, { strokeDashoffset: 1, opacity: 1 }, IN_OUT],
      [5950, { strokeDashoffset: 0, opacity: 1 }],
    ]);
    animate("finding", [
      [5850, { transform: "scale(.92)", opacity: 0 }, POP],
      [6200, { transform: "none", opacity: 1 }],
    ]);

    root.querySelectorAll('[data-part="step-bar"]').forEach((bar, i) =>
      animate(bar, [
        [STEPS[i], move("scaleX(0)")],
        [STEPS[i + 1], move("scaleX(1)")],
      ]),
    );
  }

  let reported = "";
  function tick() {
    const ms = now();
    const step = ms >= STEPS[2] ? 2 : ms >= STEPS[1] ? 1 : 0;
    const control = ms >= END ? "replay" : playing() ? "pause" : "play";
    if (reported !== `${step} ${control}`) {
      reported = `${step} ${control}`;
      onChange({ step, control });
    }
    if (control === "pause") frame = requestAnimationFrame(tick);
  }

  function set(ms: number, run: boolean) {
    if (!parts.length) build();
    for (const animation of parts) {
      animation.currentTime = ms;
      if (run) animation.play();
      else animation.pause();
    }
    cancelAnimationFrame(frame);
    tick();
  }

  const start = () => (still.matches ? set(END, false) : set(0, true));

  // Hidden, the page stops drawing: it waits where it is.
  const onHide = () => document.hidden && playing() && set(now(), false);
  document.addEventListener("visibilitychange", onHide);

  // Turning a phone moves everything: laid out again, at the same moment.
  const resize = new ResizeObserver(() => {
    if (!parts.length || stage.clientWidth === width) return;
    const ms = now();
    const run = playing();
    build();
    set(ms, run);
  });
  resize.observe(stage);

  return {
    start,
    toggle() {
      const ms = now();
      if (still.matches) set(ms >= END ? STILLS[0] : (STILLS.find((s) => s > ms) ?? END), false);
      else if (ms >= END) start();
      else set(ms, !playing());
    },
    goTo: (step) => (still.matches ? set(STILLS[step], false) : set(STEPS[step], true)),
    stop() {
      document.removeEventListener("visibilitychange", onHide);
      resize.disconnect();
      clear();
    },
  };
}
