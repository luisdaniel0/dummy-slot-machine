import { Application, Container, Sprite, Assets } from "pixi.js";

(async () => {
  const app = new Application();

  //intialize pixiJS with a fixed canvas size and bg color
  await app.init({
    width: 800,
    height: 600,
    backgroundColor: 0x1099bb,
  });

  //grab container div and mount the canvas into it
  const pixiCanvas = document.querySelector("#pixi-container");
  pixiCanvas.appendChild(app.canvas);

  const texture = await Assets.load("./assets/bunny.png");
  const spriteWidth = 180;
  const spriteHeight = 130;

  let reels = [];
  for (let i = 0; i < 5; i++) {
    const reel = new Container();
    reels.push({ container: reel, isSpinning: false, speed: 0 });
    reel.x = i * spriteWidth;
    for (let j = 0; j < 3; j++) {
      const sprite = new Sprite(texture);
      sprite.y = j * spriteHeight;
      reel.addChild(sprite);
    }
  }

  app.ticker.add(() => {
    for (let i = 0; i < reels.length; i++) {
      for (let j = 0; j < reels[i].container.children.length; j++) {
        reels[i].container.children[j].y += reels[i].speed;
        if (reels[i].container.children[j].y > app.screen.height) {
          reels[i].container.children[j].y -= app.screen.height + spriteHeight;
        }
      }
      if (!reels[i].isSpinning) {
        reels[i].speed *= 0.95;
      }
    }
  });

  app.ticker.start();

  const button = document.querySelector("#button");
  button.addEventListener("click", () => {
    const alreadySpinning = reels[0].isSpinning;
    if (!alreadySpinning) {
      reels.forEach((reel) => {
        reel.isSpinning = true;
        reel.speed = 10;
      });
    } else {
      for (let i = 0; i < reels.length; i++) {
        setTimeout(() => {
          reels[i].isSpinning = false;
        }, i * 300);
      }
    }
  });

  app.stage.addChild(...reels.map((r) => r.container));
})();
