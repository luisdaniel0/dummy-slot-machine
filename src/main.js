import { Application, Assets, Container, Sprite } from "pixi.js";

const REEL_WIDTH = 160;
const SYMBOL_SIZE = 150;

(async () => {
  const app = new Application();

  await app.init({
    width: 800,
    height: 600,
    background: "#1099bb",
  });

  const pixiContainer = document.querySelector("#pixi-container");

  pixiContainer.appendChild(app.canvas);

  const assets = await Assets.load([
    "./assets/eggHead.png",
    "./assets/flowerTop.png",
    "./assets/helmlok.png",
    "./assets/skully.png",
  ]);

  const slotTextures = Object.values(assets);

  const reelContainer = new Container();

  let reels = [];
  for (let i = 0; i < 5; i++) {
    const rc = new Container();
    rc.x = i * REEL_WIDTH; //setting x positions for each reel
    reelContainer.addChild(rc); //reelContainer now has 5 rc children
    reels.push({
      container: rc,
      symbols: [],
      position: 0,
      previousPosition: 0,
    });
    for (let j = 0; j < 4; j++) {
      const symbol = new Sprite(
        slotTextures[Math.floor(Math.random() * slotTextures.length)],
      ); //logic to randomizes the textures

      symbol.scale.x = symbol.scale.y = Math.min(
        //formula to fit an img to fixed box
        SYMBOL_SIZE / symbol.width,
        SYMBOL_SIZE / symbol.height,
      );

      //find leftover space and push symbol right to that amount
      symbol.x = Math.round((SYMBOL_SIZE - symbol.width) / 2);
      symbol.y = j * SYMBOL_SIZE; // 0 * 150
      rc.addChild(symbol);
      reels[i].symbols.push(symbol);
    }
  }

  const margin = (app.screen.height - SYMBOL_SIZE * 3) / 2;
  reelContainer.y = margin;
  //centering formula: (total width - content width)/2
  reelContainer.x = Math.round((app.screen.width - REEL_WIDTH * 5) / 2);

  app.ticker.add(() => {
    for (let i = 0; i < reels.length; i++) {
      reels[i].position += 0.005;
      for (let j = 0; j < reels[i].symbols.length; j++) {
        reels[i].symbols[j].y =
          ((reels[i].position * SYMBOL_SIZE + j * SYMBOL_SIZE) %
            (4 * SYMBOL_SIZE)) -
          SYMBOL_SIZE;
      }
    }
  });

  app.stage.addChild(reelContainer);
})();
