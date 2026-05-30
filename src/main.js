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
  let speed = 0;
  let isSpinning = false;

  let reels = [];
  for (let i = 0; i < 5; i++) {
    const reel = new Container();
    reels.push(reel);
    reel.x = i * spriteWidth; //why are we multiplying
    for (let j = 0; j < 3; j++) {
      const sprite = new Sprite(texture);
      sprite.y = j * spriteHeight;
      reel.addChild(sprite);
    }
  }

  app.ticker.add(() => {
    for (let i = 0; i < reels.length; i++) {
      for (let j = 0; j < reels[i].children.length; j++) {
        reels[i].children[j].y += speed;
        if (reels[i].children[j].y > app.screen.height) {
          reels[i].children[j].y -= app.screen.height + spriteHeight;
        }
      }
    }
    if (!isSpinning) {
      speed *= 0.95;
    }
  });

  app.ticker.start();

  const button = document.querySelector("#button");
  button.addEventListener("click", () => {
    if (!isSpinning) {
      isSpinning = true;
    } else {
      isSpinning = false;
    }
    if (isSpinning) {
      speed = 10;
    }
  });

  app.stage.addChild(...reels);
})();
