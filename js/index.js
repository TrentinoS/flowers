document.addEventListener('DOMContentLoaded', () => {
  const nightSky = document.getElementById('nightSky');
  const mainTitle = document.getElementById('mainTitle');
  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const openBtn = document.getElementById('openBtn');
  const btnText = openBtn.querySelector('.btn-text');

  // 1. Generate Starscape
  const createStars = () => {
    const starCount = 60;
    for (let i = 0; i < starCount; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      
      // Random size
      const size = Math.random() * 2 + 1;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      
      // Random position
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 80}%`; // Keep stars mostly in upper sky
      
      // Random animation delay & duration
      star.style.animationDelay = `${Math.random() * 5}s`;
      star.style.animationDuration = `${Math.random() * 3 + 2}s`;
      
      nightSky.appendChild(star);
    }
  };
  createStars();

  // 2. Animate Title Text
  const titleText = "I Have Something For You";
  const setupTitle = () => {
    mainTitle.innerHTML = '';
    const words = titleText.split(' ');
    
    words.forEach((word, wordIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.style.display = 'inline-block';
      wordSpan.style.whiteSpace = 'nowrap';
      
      const letters = word.split('');
      letters.forEach((char, charIdx) => {
        const charSpan = document.createElement('span');
        charSpan.innerText = char;
        // Compute staggered delay
        const delay = (wordIdx * 3 + charIdx) * 0.08;
        charSpan.style.setProperty('--delay', `${delay}s`);
        wordSpan.appendChild(charSpan);
      });
      
      mainTitle.appendChild(wordSpan);
      
      // Add space between words
      if (wordIdx < words.length - 1) {
        const space = document.createElement('span');
        space.style.width = '0.5rem';
        space.style.display = 'inline-block';
        mainTitle.appendChild(space);
      }
    });
  };
  setupTitle();

  // 3. Handle Interactions
  let isEnvelopeOpen = false;

  const openEnvelope = () => {
    if (!isEnvelopeOpen) {
      envelopeWrapper.classList.add('open');
      btnText.innerText = "Enter the Garden";
      isEnvelopeOpen = true;
    } else {
      // Transition to next page
      document.body.classList.add('fade-out');
      setTimeout(() => {
        window.location.href = 'flower.html';
      }, 750);
    }
  };

  envelopeWrapper.addEventListener('click', openEnvelope);
  openBtn.addEventListener('click', openEnvelope);
});
