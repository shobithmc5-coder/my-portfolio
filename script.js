const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const button = this.querySelector('button');
    button.innerHTML = '✓ &nbsp;Message noted';
    document.getElementById('form-note').hidden = false;
  });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function assembleName() {
  const nameElement = document.querySelector('.neon-name');
  if (!nameElement) return;
  const name = nameElement.getAttribute('aria-label') || 'SHOBITH MC';
  nameElement.dataset.glitch = name;
  nameElement.textContent = '';
  Array.from(name).forEach((character, index) => {
    const span = document.createElement('span');
    span.className = character === ' ' ? 'neon-name-space' : 'neon-name-char';
    span.textContent = character === ' ' ? '\u00a0' : character;
    span.style.setProperty('--i', index);
    span.setAttribute('aria-hidden', 'true');
    nameElement.appendChild(span);
  });
  nameElement.classList.add('is-ready');
}

function createMatrix() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  let particles = [];
  let width = 0;
  let height = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(72, Math.max(38, Math.round(width / 24)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      length: 12 + Math.random() * 75,
      speed: 0.16 + Math.random() * 0.55,
      alpha: 0.08 + Math.random() * 0.32,
      width: Math.random() > 0.82 ? 2 : 1
    }));
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    particles.forEach((particle) => {
      const flicker = 0.72 + Math.random() * 0.28;
      context.strokeStyle = `rgba(0,255,65,${particle.alpha * flicker})`;
      context.lineWidth = particle.width;
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(particle.x, particle.y + particle.length);
      context.stroke();
      particle.y += particle.speed;
      if (particle.y > height + particle.length) {
        particle.y = -particle.length;
        particle.x = Math.random() * width;
      }
    });
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  if (reducedMotion) {
    draw();
    return;
  }
  let frame;
  function animate() {
    draw();
    frame = window.requestAnimationFrame(animate);
  }
  animate();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.cancelAnimationFrame(frame);
    } else {
      animate();
    }
  });
}

function createNeonPortrait() {
  const canvas = document.getElementById('neon-photo');
  if (!canvas) return;
  const context = canvas.getContext('2d', { alpha: false });
  const image = new Image();
  image.src = 'assets/profile-photo.png';

  image.addEventListener('load', () => {
    const source = document.createElement('canvas');
    source.width = canvas.width;
    source.height = canvas.height;
    const sourceContext = source.getContext('2d', { willReadFrequently: true });
    sourceContext.clearRect(0, 0, source.width, source.height);
    const scale = Math.max(source.width / image.width, source.height / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    sourceContext.drawImage(image, (source.width - drawWidth) / 2, (source.height - drawHeight) / 2, drawWidth, drawHeight);

    const pixels = sourceContext.getImageData(0, 0, source.width, source.height).data;
    const blockSize = 12;
    const blocks = [];
    for (let y = 0; y < source.height; y += blockSize) {
      for (let x = 0; x < source.width; x += blockSize) {
        let luminance = 0;
        let alpha = 0;
        let samples = 0;
        for (let offsetY = 0; offsetY < blockSize; offsetY += 3) {
          for (let offsetX = 0; offsetX < blockSize; offsetX += 3) {
            const px = Math.min(x + offsetX, source.width - 1);
            const py = Math.min(y + offsetY, source.height - 1);
            const index = (py * source.width + px) * 4;
            luminance += pixels[index] * 0.2126 + pixels[index + 1] * 0.7152 + pixels[index + 2] * 0.0722;
            alpha += pixels[index + 3];
            samples += 1;
          }
        }
        const averageAlpha = alpha / samples;
        if (averageAlpha < 35) continue;
        const value = luminance / samples;
        let color = '#002408';
        if (value > 42) color = '#005d1b';
        if (value > 90) color = '#008f2a';
        if (value > 145) color = '#00d936';
        if (value > 205) color = '#00ff41';
        blocks.push({ x, y, size: blockSize, color });
      }
    }

    for (let i = blocks.length - 1; i > 0; i -= 1) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      [blocks[i], blocks[randomIndex]] = [blocks[randomIndex], blocks[i]];
    }

    const start = performance.now();
    function render(time) {
      context.fillStyle = '#010402';
      context.fillRect(0, 0, canvas.width, canvas.height);
      const progress = reducedMotion ? 1 : Math.min(1, (time - start) / 2100);
      const visibleBlocks = Math.floor(blocks.length * (0.08 + progress * 0.92));
      for (let i = 0; i < visibleBlocks; i += 1) {
        const block = blocks[i];
        context.fillStyle = block.color;
        context.fillRect(block.x, block.y, block.size, block.size);
      }
      if (!reducedMotion) {
        const scanY = (time * 0.11) % canvas.height;
        context.fillStyle = 'rgba(0,255,65,.18)';
        context.fillRect(0, scanY, canvas.width, 3);
        for (let i = 0; i < 14; i += 1) {
          const block = blocks[Math.floor(Math.random() * blocks.length)];
          if (block) {
            context.fillStyle = '#afffc1';
            context.fillRect(block.x, block.y, block.size, block.size);
          }
        }
      }
      if (!reducedMotion) window.requestAnimationFrame(render);
    }
    window.requestAnimationFrame(render);
  });
}

assembleName();
createMatrix();
createNeonPortrait();
