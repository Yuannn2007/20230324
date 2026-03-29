let seagrasses = [];
let bubbles = [];
const colors = ['#072ac8', '#1e96fc', '#a2d6f9', '#fcf300', '#ffc600'];

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style('position', 'fixed');
  cnv.style('top', '0');
  cnv.style('left', '0');
  cnv.style('z-index', '1');
  cnv.style('pointer-events', 'none'); // 關鍵：讓滑鼠點擊穿透畫布，才能操作下方的網頁

  let ifrm = createElement('iframe');
  ifrm.attribute('src', 'https://www.et.tku.edu.tw');
  ifrm.style('width', '100%');
  ifrm.style('height', '100%');
  ifrm.style('border', 'none');
  ifrm.style('position', 'fixed');
  ifrm.style('top', '0');
  ifrm.style('left', '0');
  ifrm.style('z-index', '0');

  initSeagrasses();
}

function initSeagrasses() {
  seagrasses = [];
  for (let i = 0; i < 80; i++) {
    let c = color(random(colors)); 
    c.setAlpha(160); // 設定顏色屬性（包含透明度）
    seagrasses.push({
      x: random(width), // 位置 (Position)
      h: random(height * 0.2, height * 0.45), // 高度 (Height)
      thickness: random(40, 50), // 粗細 (Thickness)
      color: c, // 顏色 (Color)
      frequency: random(0.01, 0.03), // 搖晃頻率 (Frequency)
      noiseOffset: random(1000) // 隨機雜訊偏移量，讓動作更自然
    });
  }
}

function createBubble() {
  return {
    x: random(width),
    y: height + 20,
    size: random(10, 25),
    speed: random(1.5, 3.5),
    burstY: random(height * 0.2, height * 0.7), // 到達此高度會破掉
    isPopping: false,
    popTimer: 0
  };
}

function draw() {
  clear(); // 必須先清除，否則半透明背景會因為每一幀累加而變回不透明
  background(227, 242, 253, 76.5); // #e3f2fd 的 RGB 為 (227, 242, 253)，76.5 是 0.3 的透明度 (255 * 0.3)
  blendMode(BLEND); // 使用標準混合模式，搭配透明度產生重疊效果

  // 1. 更新與繪製水泡
  if (random(1) < 0.15) bubbles.push(createBubble()); // 提高產生頻率，產生更多氣泡

  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    
    if (!b.isPopping) {
      b.y -= b.speed;
      b.x += sin(frameCount * 0.05 + b.x) * 0.5; // 輕微左右晃動
      
      drawBubble(b);

      if (b.y < b.burstY) b.isPopping = true;
    } else {
      drawPopEffect(b);
      b.popTimer += 1;
      if (b.popTimer > 10) bubbles.splice(i, 1); // 破裂動畫結束後移除
    }
  }

  // 2. 繪製水草
  noFill();
  for (let grass of seagrasses) {
    stroke(grass.color);
    strokeWeight(grass.thickness);

    let segments = 20; // 分段數
    beginShape();
    for (let i = 0; i <= segments; i++) {
      let y = height - (i * (grass.h / segments));
      
      // 使用每條水草專屬的 frequency 與 noiseOffset
      let nx = noise(i * 0.1, frameCount * grass.frequency + grass.noiseOffset);
      let sway = map(nx, 0, 1, -150, 150); // 搖晃幅度
      
      let intensity = map(i, 0, segments, 0, 1);
      let x = grass.x + sway * intensity;

      if (i === 0) curveVertex(x, y); 
      curveVertex(x, y);
      if (i === segments) curveVertex(x, y);
    }
    endShape();
  }
}

function drawBubble(b) {
  // 水泡主體：白色透明度 0.5 (約 127/255)
  stroke(255, 127);
  strokeWeight(1.5);
  noFill();
  circle(b.x, b.y, b.size);

  // 左上角反光圓圈：白色透明度 0.8 (約 204/255)
  fill(255, 204);
  noStroke();
  let highlightSize = b.size * 0.2;
  circle(b.x - b.size * 0.25, b.y - b.size * 0.25, highlightSize);
}

function drawPopEffect(b) {
  // 破裂效果：快速擴張並淡出的圓環
  noFill();
  let alpha = map(b.popTimer, 0, 10, 127, 0);
  let popSize = b.size + b.popTimer * 4;
  stroke(255, alpha);
  strokeWeight(1);
  circle(b.x, b.y, popSize);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initSeagrasses(); // 視窗縮放時重新計算高度比例與位置
}
