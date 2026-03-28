let player;
let platforms = [];
let spikes = [];
let gravity = 0.8;

function setup() {
  createCanvas(800, 450);
  player = new Player();

  // Ground and platforms
  platforms.push({ x: 0, y: 400, w: 2000, h: 50 }); // Long floor
  platforms.push({ x: 300, y: 300, w: 150, h: 20 });
  platforms.push({ x: 550, y: 220, w: 150, h: 20 });
  platforms.push({ x: 800, y: 300, w: 200, h: 20 });

  // Add some spikes (x, y)
  spikes.push({ x: 400, y: 380 });
  spikes.push({ x: 850, y: 280 });
}

function draw() {
  background(20, 20, 35); // Deep space blue

  let cameraX = -player.pos.x + width / 2;

  push();
  translate(cameraX, 0);

  // Draw Platforms
  fill(80, 80, 100);
  for (let p of platforms) {
    rect(p.x, p.y, p.w, p.h);
    player.checkCollision(p);
  }

  // Draw Spikes
  fill(255, 50, 50);
  for (let s of spikes) {
    triangle(s.x, s.y + 20, s.x + 10, s.y, s.x + 20, s.y + 20);
    player.checkSpike(s);
  }

  player.update();
  player.show();
  pop();

  // HUD
  fill(255);
  text("Arrows to Move | UP to Double Jump | SHIFT to Dash", 20, 30);
}

function keyPressed() {
  if (keyCode === UP_ARROW) player.jump();
  if (keyCode === SHIFT) player.dash();
}

class Player {
  constructor() {
    this.spawn();
    this.w = 30;
    this.h = 30;
    this.gravity = 0.8;
    this.jumpCount = 0;
    this.dashCooldown = 0;
  }

  spawn() {
    this.pos = createVector(50, 200);
    this.vel = createVector(0, 0);
  }

  show() {
    // Change color if dashing
    fill(this.dashCooldown > 0 ? [255, 255, 0] : [0, 180, 255]);
    rect(this.pos.x, this.pos.y, this.w, this.h);
  }

  update() {
    this.vel.y += this.gravity;
    this.pos.add(this.vel);
    
    // Horizontal friction
    this.vel.x *= 0.85;

    if (this.dashCooldown > 0) this.dashCooldown--;

    // Movement controls
    if (keyIsDown(LEFT_ARROW)) this.vel.x -= 1.5;
    if (keyIsDown(RIGHT_ARROW)) this.vel.x += 1.5;
  }

  jump() {
    if (this.jumpCount < 2) { // Double Jump Logic
      this.vel.y = -12;
      this.jumpCount++;
    }
  }

  dash() {
    if (this.dashCooldown === 0) {
      let direction = keyIsDown(LEFT_ARROW) ? -1 : 1;
      this.vel.x = direction * 40; // Sudden burst
      this.dashCooldown = 30; // 30 frame cooldown
    }
  }

  checkCollision(p) {
    if (this.pos.x + this.w > p.x && this.pos.x < p.x + p.w &&
        this.pos.y + this.h > p.y && this.pos.y + this.h < p.y + p.h + this.vel.y) {
      if (this.vel.y > 0) {
        this.pos.y = p.y - this.h;
        this.vel.y = 0;
        this.jumpCount = 0; // Reset double jump
      }
    }
  }

  checkSpike(s) {
    // Simple distance-based hit detection for spikes
    if (dist(this.pos.x + 15, this.pos.y + 15, s.x + 10, s.y + 10) < 20) {
      this.spawn(); // Respawn on death
    }
  }
}