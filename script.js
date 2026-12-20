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
      context.strokeStyle = `rgba(59,130,246,${particle.alpha * flicker})`;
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

createMatrix();
