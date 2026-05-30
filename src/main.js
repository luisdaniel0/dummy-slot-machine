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

  let speed = 0;
  let isSpinning = false;

  const group = new Container();

  const cellWidth = 120;
  const cellHeight = 100;

  for (let i = 0; i < 6; i++) {
    const sprite = new Sprite(texture);
    sprite.x = cellWidth + cellWidth / 2;
    sprite.y = i * cellHeight + cellHeight / 2;
    group.addChild(sprite);
  }

  app.ticker.add((ticker) => {
    group.y += speed;
    for (let i = 0; i < group.children.length; i++) {
      if (group.y + group.children[i].y > app.screen.height) {
        group.children[i].y = group.children[i].y - 6 * cellHeight;
      }
    }

    if (!isSpinning) {
      speed = speed * 0.95;
      if (speed < 0.05) {
        speed = 0;
      }
    }
  });

  app.ticker.start();

  const button = document.querySelector("#button");

  button.addEventListener("click", (e) => {
    if (!isSpinning) {
      isSpinning = true;
      speed = 10;
    } else {
      isSpinning = false;
    }
  });

  app.stage.addChild(group);
})();
