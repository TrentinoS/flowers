document.addEventListener('DOMContentLoaded', () => {
  // Page Elements
  const body = document.body;
  const canvas = document.getElementById('firefliesCanvas');
  const ctx = canvas.getContext('2d');
  
  // Greeting Card Elements
  const cardOverlay = document.getElementById('cardOverlay');
  const loveMessage = document.getElementById('loveMessage');
  const closeCardBtn = document.getElementById('closeCardBtn');
  const openCardFloatBtn = document.getElementById('openCardFloatBtn');
  
  // Customizer Panel Elements
  const customizerToggle = document.getElementById('customizerToggle');
  const customizerPanel = document.getElementById('customizerPanel');
  const closeCustomizerBtn = document.getElementById('closeCustomizerBtn');
  const customMessageInput = document.getElementById('customMessageInput');
  const presetBtns = document.querySelectorAll('.preset-btn');
  const musicSelect = document.getElementById('musicSelect');
  const fireflyCountSlider = document.getElementById('fireflyCountSlider');
  const downloadPageBtn = document.getElementById('downloadPageBtn');

  // Music Player Elements
  const bgAudio = document.getElementById('bgAudio');
  const musicPlayBtn = document.getElementById('musicPlayBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const volumeSlider = document.getElementById('volumeSlider');
  const trackTitle = document.getElementById('trackTitle');

  // Current State
  let customText = `If every thought of you was a flower, this garden would stretch beyond the stars. I made this small digital sanctuary for you as a reminder that my love for you is alive, glowing, and growing deeper with every beat of my heart.`;
  let currentTheme = 'pink';
  let activeTrackIndex = '1';
  let fireflyCount = 70;
  let audioContextUnlocked = false;

  // Initialize soft default volume
  bgAudio.volume = 0.25;

  // 1. Initialise Flower Bloom Trigger
  setTimeout(() => {
    body.classList.remove('not-loaded');
    // Automatically open love message after bloom (6 seconds)
    setTimeout(() => {
      openGreetingCard();
    }, 6500);
  }, 1000);

  // 2. Typewriter Message Animation
  let typingTimer;
  const typeMessage = (text, element, speed = 40) => {
    element.innerHTML = '';
    let index = 0;
    
    clearInterval(typingTimer);
    
    function appendChar() {
      if (index < text.length) {
        // Handle linebreaks
        if (text[index] === '\n') {
          element.innerHTML += '<br>';
        } else {
          element.innerHTML += text[index];
        }
        index++;
        typingTimer = setTimeout(appendChar, speed);
      }
    }
    appendChar();
  };

  const openGreetingCard = () => {
    cardOverlay.classList.add('active');
    openCardFloatBtn.classList.add('hidden');
    typeMessage(customText, loveMessage, 30);
  };

  const closeGreetingCard = () => {
    cardOverlay.classList.remove('active');
    openCardFloatBtn.classList.remove('hidden');
    clearInterval(typingTimer);
  };

  closeCardBtn.addEventListener('click', closeGreetingCard);
  openCardFloatBtn.addEventListener('click', openGreetingCard);

  // 3. Audio & Track Logic
  const tracks = {
    '1': { title: "Satie - Gymnopédie No. 1", url: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Gymnopedie_No._1_%28ISRC_USUAN1100787%29.mp3" },
    '2': { title: "Chopin - Nocturne (Op. 9 No. 2)", url: "https://upload.wikimedia.org/wikipedia/commons/8/82/Nocturne_in_E_flat_major%2C_Op._9_no._2.mp3" },
    '3': { title: "Satie - Gymnopédie No. 3", url: "https://upload.wikimedia.org/wikipedia/commons/1/18/Gymnopedie_No._3_%28ISRC_USUAN1100785%29.mp3" }
  };

  const tryPlayAudio = () => {
    bgAudio.play().then(() => {
      playIcon.classList.add('hidden');
      pauseIcon.classList.remove('hidden');
    }).catch(err => {
      console.log("Autoplay blocked. Awaiting user interaction.", err);
    });
  };

  const toggleMusic = () => {
    if (bgAudio.paused) {
      bgAudio.play();
      playIcon.classList.add('hidden');
      pauseIcon.classList.remove('hidden');
    } else {
      bgAudio.pause();
      playIcon.classList.remove('hidden');
      pauseIcon.classList.add('hidden');
    }
  };

  musicPlayBtn.addEventListener('click', toggleMusic);
  
  volumeSlider.addEventListener('input', (e) => {
    bgAudio.volume = e.target.value;
  });

  // Track select in customizer
  musicSelect.addEventListener('change', (e) => {
    activeTrackIndex = e.target.value;
    const track = tracks[activeTrackIndex];
    trackTitle.innerText = track.title;
    
    // Change audio source
    const wasPlaying = !bgAudio.paused;
    bgAudio.src = track.url;
    bgAudio.load();
    if (wasPlaying) {
      bgAudio.play();
    }
  });

  // Unlock audio context on first user click anywhere
  const unlockAudio = () => {
    if (!audioContextUnlocked) {
      tryPlayAudio();
      audioContextUnlocked = true;
      document.removeEventListener('click', unlockAudio);
    }
  };
  document.addEventListener('click', unlockAudio);

  // 4. Fireflies Canvas Simulation
  let fireflies = [];
  const mouse = { x: null, y: null, radius: 100 };

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Firefly {
    constructor() {
      this.init();
    }

    init() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height + canvas.height; // Spawns from bottom
      this.size = Math.random() * 2 + 1;
      this.speedX = Math.random() * 0.8 - 0.4;
      this.speedY = -(Math.random() * 1.2 + 0.4); // Moves upward
      this.alpha = Math.random() * 0.5 + 0.3;
      this.amplitude = Math.random() * 20 + 5;
      this.phase = Math.random() * Math.PI * 2;
      this.phaseSpeed = Math.random() * 0.02 + 0.01;
    }

    update() {
      // Float upward and drift side-to-side
      this.phase += this.phaseSpeed;
      this.x += this.speedX + Math.sin(this.phase) * 0.3;
      this.y += this.speedY;

      // Mouse Avoidance/Repulsion
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouse.radius) {
          const force = (mouse.radius - distance) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          this.x += Math.cos(angle) * force * 3;
          this.y += Math.sin(angle) * force * 3;
        }
      }

      // If firefly leaves top or sides of screen, recycle it
      if (this.y < -50 || this.x < -50 || this.x > canvas.width + 50) {
        this.init();
        this.y = canvas.height + 20; // reset to bottom
      }
    }

    draw() {
      ctx.beginPath();
      // Glowing aura
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 3.5);
      grad.addColorStop(0, `rgba(255, 243, 100, ${this.alpha})`);
      grad.addColorStop(0.3, `rgba(255, 235, 80, ${this.alpha * 0.5})`);
      grad.addColorStop(1, 'rgba(255, 240, 100, 0)');
      
      ctx.fillStyle = grad;
      ctx.arc(this.x, this.y, this.size * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const initFireflies = () => {
    fireflies = [];
    for (let i = 0; i < fireflyCount; i++) {
      fireflies.push(new Firefly());
    }
  };
  initFireflies();

  const animateFireflies = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fireflies.forEach(firefly => {
      firefly.update();
      firefly.draw();
    });
    requestAnimationFrame(animateFireflies);
  };
  animateFireflies();

  // Mouse tracking
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // 5. Customizer Dashboard Functionality
  customMessageInput.value = customText;

  customizerToggle.addEventListener('click', () => {
    customizerPanel.classList.toggle('open');
  });

  closeCustomizerBtn.addEventListener('click', () => {
    customizerPanel.classList.remove('open');
  });

  // Real-time message update
  customMessageInput.addEventListener('input', (e) => {
    customText = e.target.value;
    if (cardOverlay.classList.contains('active')) {
      // update text but don't re-trigger typewriter unless requested
      loveMessage.innerText = customText;
    }
  });

  // Fireflies Density control
  fireflyCountSlider.addEventListener('input', (e) => {
    fireflyCount = parseInt(e.target.value);
    initFireflies();
  });

  // Flower Color Themes
  const themes = {
    'pink': {
      '--fl-1-top': '#ffccd8', '--fl-1-bottom': '#ff5e97', '--fl-1-glow': 'rgba(255, 94, 151, 0.7)',
      '--fl-2-top': '#e2ccff', '--fl-2-bottom': '#a855f7', '--fl-2-glow': 'rgba(168, 85, 247, 0.7)',
      '--fl-3-top': '#ccf6ff', '--fl-3-bottom': '#06b6d4', '--fl-3-glow': 'rgba(6, 182, 212, 0.7)'
    },
    'violet': {
      '--fl-1-top': '#e2ccff', '--fl-1-bottom': '#a855f7', '--fl-1-glow': 'rgba(168, 85, 247, 0.7)',
      '--fl-2-top': '#ccdfff', '--fl-2-bottom': '#557af7', '--fl-2-glow': 'rgba(85, 122, 247, 0.7)',
      '--fl-3-top': '#ffd2e8', '--fl-3-bottom': '#ff5e97', '--fl-3-glow': 'rgba(255, 94, 151, 0.7)'
    },
    'gold': {
      '--fl-1-top': '#fff3cc', '--fl-1-bottom': '#f59e0b', '--fl-1-glow': 'rgba(245, 158, 11, 0.7)',
      '--fl-2-top': '#ffecd2', '--fl-2-bottom': '#fc7a1e', '--fl-2-glow': 'rgba(252, 122, 30, 0.7)',
      '--fl-3-top': '#fff2cc', '--fl-3-bottom': '#e6b800', '--fl-3-glow': 'rgba(230, 184, 0, 0.7)'
    },
    'cyan': {
      '--fl-1-top': '#ccfcf0', '--fl-1-bottom': '#10b981', '--fl-1-glow': 'rgba(16, 185, 129, 0.7)',
      '--fl-2-top': '#ccf6ff', '--fl-2-bottom': '#06b6d4', '--fl-2-glow': 'rgba(6, 182, 212, 0.7)',
      '--fl-3-top': '#d1fae5', '--fl-3-bottom': '#059669', '--fl-3-glow': 'rgba(5, 150, 105, 0.7)'
    }
  };

  presetBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      currentTheme = btn.dataset.theme;
      const selectedThemeVariables = themes[currentTheme];
      
      // Apply variables to document root
      Object.keys(selectedThemeVariables).forEach(property => {
        document.documentElement.style.setProperty(property, selectedThemeVariables[property]);
      });
    });
  });

  // 6. Standalone Custom HTML Download Builder
  // This generates a single self-contained HTML page that embeds everything!
  downloadPageBtn.addEventListener('click', () => {
    // We can fetch the raw elements and construct a packaged single-page HTML output
    // representing the flower scene with their custom configuration baked in!
    const activePreset = currentTheme;
    const themeStyles = themes[activePreset];
    let cssVariablesText = '';
    Object.keys(themeStyles).forEach(key => {
      cssVariablesText += `\n    ${key}: ${themeStyles[key]};`;
    });

    const activeMusicTrack = tracks[activeTrackIndex];

    // Build the package HTML dynamically using the current page elements
    const flowerGardenHTML = document.getElementById('flowerGarden').innerHTML;
    const htmlOutput = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>A Magical Garden for You</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
  <style>
    /* Embedded Custom Preset Variables */
    :root {${cssVariablesText}
    }
  </style>
  <link rel="stylesheet" href="css/flower.css">
</head>
<body class="not-loaded">
  <div class="night"></div>
  <canvas id="firefliesCanvas"></canvas>
  <main class="flowers" id="flowerGarden">
    ${flowerGardenHTML}
  </main>

  <section class="music-player" id="musicPlayer">
    <button class="music-btn" id="musicPlayBtn" aria-label="Toggle Background Music">
      <svg class="music-icon music-icon-play" viewBox="0 0 24 24" id="playIcon">
        <path d="M8 5v14l11-7z"></path>
      </svg>
      <svg class="music-icon music-icon-pause hidden" viewBox="0 0 24 24" id="pauseIcon">
        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path>
      </svg>
    </button>
    <div class="music-info">
      <p class="track-title" id="trackTitle">${activeMusicTrack.title}</p>
      <input type="range" class="volume-slider" id="volumeSlider" min="0" max="1" step="0.05" value="0.25">
    </div>
    <audio id="bgAudio" loop preload="auto" src="${activeMusicTrack.url}"></audio>
  </section>

  <section class="card-overlay" id="cardOverlay">
    <div class="glass-card">
      <button class="close-card-btn" id="closeCardBtn">&times;</button>
      <div class="card-content">
        <h2 class="card-title">My Love For You</h2>
        <div class="love-message-box">
          <p id="loveMessage"></p>
        </div>
        <p class="card-signature">Forever & Always ❤️</p>
      </div>
    </div>
  </section>

  <button class="open-card-floating-btn hidden" id="openCardFloatBtn">
    <svg viewBox="0 0 24 24" width="24" height="24">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"></path>
    </svg>
  </button>

  <script>
    // Injected Configured JavaScript
    const customText = \`${customText.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`;
    const fireflyCount = ${fireflyCount};
    
    document.addEventListener('DOMContentLoaded', () => {
      const bgAudioObj = document.getElementById('bgAudio');
      if (bgAudioObj) {
        bgAudioObj.volume = 0.25;
      }
    });
  </script>
  <script src="js/main.js"></script>
</body>
</html>`;

    // Download file
    const blob = new Blob([htmlOutput], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'magical-flower-garden.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
});
