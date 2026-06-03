import { Application, Assets, Container, FillGradient, Graphics, Sprite, Text, TextStyle, BlurFilter } from "pixi.js";

const REEL_WIDTH = 160;
const SYMBOL_SIZE = 150;

(async () => {
  const app = new Application();

  await app.init({
    width: 800,
    height: 600,
    background: "#1099bb",
  });

  document.querySelector("#pixi-container").appendChild(app.canvas);

  // Load all 4 symbol textures
  const textures = await Assets.load([
    "./assets/eggHead.png",
    "./assets/flowerTop.png",
    "./assets/helmlok.png",
    "./assets/skully.png",
  ]);
  const slotTextures = Object.values(textures);

  // Build reels
  const reels = [];
  const reelContainer = new Container();

  for (let i = 0; i < 5; i++) {
    const rc = new Container();
    rc.x = i * REEL_WIDTH;
    reelContainer.addChild(rc);

    const blur = new BlurFilter();
    blur.strengthX = 0;
    blur.strengthY = 0;
    rc.filters = [blur];

    const reel = {
      container: rc,
      symbols: [],
      position: 0,
      previousPosition: 0,
      blur,
    };

    // 4 symbols per reel
    for (let j = 0; j < 4; j++) {
      const symbol = new Sprite(slotTextures[Math.floor(Math.random() * slotTextures.length)]);
      symbol.y = j * SYMBOL_SIZE;
      // Scale symbol to fit cell, keep aspect ratio
      symbol.scale.x = symbol.scale.y = Math.min(SYMBOL_SIZE / symbol.width, SYMBOL_SIZE / symbol.height);
      symbol.x = Math.round((SYMBOL_SIZE - symbol.width) / 2);
      reel.symbols.push(symbol);
      rc.addChild(symbol);
    }

    reels.push(reel);
  }

  app.stage.addChild(reelContainer);

  // Center reels vertically, push right
  const margin = (app.screen.height - SYMBOL_SIZE * 3) / 2;
  reelContainer.y = margin;
  reelContainer.x = Math.round(app.screen.width - REEL_WIDTH * 5) / 2;

  // Black cover strips to hide symbols above/below the 3-row window
  const topContainer = new Container();
  const topGraphic = new Graphics().rect(0, 0, app.screen.width, margin).fill(0x000000);
  topContainer.addChild(topGraphic);

  const bottomContainer = new Container();
  const bottomGraphic = new Graphics()
    .rect(0, SYMBOL_SIZE * 3 + margin, app.screen.width, margin + 20)
    .fill(0x000000);
  bottomContainer.addChild(bottomGraphic);

  // Vertical gradient fill for text (white → green)
  const fill = new FillGradient({
    end: { x: 0, y: 1 },
    colorStops: [
      { color: 0xffffff, offset: 0 },
      { color: 0x00ff99, offset: 1 },
    ],
  });

  const style = new TextStyle({
    fontFamily: "Arial",
    fontSize: 36,
    fontStyle: "italic",
    fontWeight: "bold",
    fill,
    stroke: { color: "#4a1850", width: 5 },
    dropShadow: {
      color: "#000000",
      blur: 4,
      angle: Math.PI / 6,
      distance: 6,
    },
  });

  const playText = new Text({ text: "Spin the wheels!", style });
  playText.x = Math.round((app.screen.width - playText.width) / 2);
  playText.y =
    app.screen.height - margin + Math.round((margin - playText.height) / 2);
  bottomContainer.addChild(playText);

  const headerText = new Text({ text: "PIXI MONSTER SLOTS!", style });
  headerText.x = Math.round((app.screen.width - headerText.width) / 2);
  headerText.y = Math.round((margin - headerText.height) / 2);
  topContainer.addChild(headerText);

  app.stage.addChild(topContainer);
  app.stage.addChild(bottomContainer);

  // Click the bottom strip to spin
  bottomContainer.eventMode = "static";
  bottomContainer.cursor = "pointer";

  let running = false;

  bottomContainer.on("pointerdown", () => {
    if (running) return;
    running = true;

    for (let i = 0; i < reels.length; i++) {
      const r = reels[i];
      const extra = Math.floor(Math.random() * 3);
      const target = r.position + 10 + i * 5 + extra;
      const time = 2500 + i * 600 + extra * 600;

      tweenTo(
        r,
        "position",
        target,
        time,
        backout(0.5),
        null,
        i === reels.length - 1 ? () => { running = false; } : null
      );
    }
  });

  // Ticker: update symbol positions and blur
  app.ticker.add(() => {
    for (let i = 0; i < reels.length; i++) {
      const r = reels[i];

      // Blur proportional to speed
      r.blur.strengthY = (r.position - r.previousPosition) * 8;
      r.previousPosition = r.position;

      for (let j = 0; j < r.symbols.length; j++) {
        const s = r.symbols[j];
        const prevY = s.y;

        // Modulo-based position — no manual wrapping needed
        s.y = ((r.position + j) % r.symbols.length) * SYMBOL_SIZE - SYMBOL_SIZE;

        // When symbol wraps from bottom to top, randomise its texture
        if (s.y < 0 && prevY > SYMBOL_SIZE) {
          s.texture = slotTextures[Math.floor(Math.random() * slotTextures.length)];
          s.scale.x = s.scale.y = Math.min(SYMBOL_SIZE / s.texture.width, SYMBOL_SIZE / s.texture.height);
          s.x = Math.round((SYMBOL_SIZE - s.width) / 2);
        }
      }
    }
  });
})();

// ── Tween system ─────────────────────────────────────────────────────────────

const tweening = [];

function tweenTo(object, property, target, time, easing, onchange, oncomplete) {
  const tween = {
    object,
    property,
    propertyBeginValue: object[property],
    target,
    easing,
    time,
    change: onchange,
    complete: oncomplete,
    start: Date.now(),
  };
  tweening.push(tween);
  return tween;
}

// Run tweens on every frame (registered outside the async block so it always runs)
import { Ticker } from "pixi.js";
Ticker.shared.add(() => {
  const now = Date.now();
  const remove = [];

  for (let i = 0; i < tweening.length; i++) {
    const t = tweening[i];
    const phase = Math.min(1, (now - t.start) / t.time);

    t.object[t.property] = lerp(t.propertyBeginValue, t.target, t.easing(phase));
    if (t.change) t.change(t);

    if (phase === 1) {
      t.object[t.property] = t.target;
      if (t.complete) t.complete(t);
      remove.push(t);
    }
  }

  for (let i = 0; i < remove.length; i++) {
    tweening.splice(tweening.indexOf(remove[i]), 1);
  }
});

function lerp(a1, a2, t) {
  return a1 * (1 - t) + a2 * t;
}

// Backout easing: spins past target then snaps back (like a real slot)
function backout(amount) {
  return (t) => --t * t * ((amount + 1) * t + amount) + 1;
}
