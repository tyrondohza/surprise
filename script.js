const letterCard = document.querySelector(".letter-card");
const seal = document.querySelector(".seal");
const letterMessage = document.querySelector(".letter-message");
const backgroundSong = document.querySelector("#anniversary-song");
const musicToggle = document.querySelector(".music-toggle");
const musicToggleLabel = document.querySelector(".music-toggle-label");
const letterMusicToggle = document.querySelector(".letter-song-toggle");
const letterMusicToggleLabel = document.querySelector(".letter-song-label");
const musicStatus = document.querySelector("#music-status");
let pullStart = null;
let playbackAttempt = 0;
let playbackTimeout = null;

backgroundSong.volume = .38;

function updateMusicControl(isPlaying) {
  clearTimeout(playbackTimeout);
  musicToggle.setAttribute("aria-busy", "false");
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute("aria-label", isPlaying ? "Pause the anniversary song" : "Play the anniversary song");
  musicToggleLabel.textContent = isPlaying ? "Pause our song" : "Play our song";
  letterMusicToggle.setAttribute("aria-busy", "false");
  letterMusicToggle.setAttribute("aria-pressed", String(isPlaying));
  letterMusicToggle.setAttribute("aria-label", isPlaying ? "Pause the anniversary song" : "Play the anniversary song");
  letterMusicToggleLabel.textContent = isPlaying ? "Pause our song" : "Play our song";
  musicStatus.textContent = isPlaying ? "The anniversary song is playing." : "The anniversary song is paused.";
}

async function playBackgroundMusic() {
  const canPlaySource = [...backgroundSong.querySelectorAll("source")]
    .some(source => backgroundSong.canPlayType(source.type));
  if (!canPlaySource) {
    updateMusicControl(false);
    musicStatus.textContent = "This browser cannot play the supplied song formats.";
    return;
  }
  const attempt = ++playbackAttempt;
  musicToggle.setAttribute("aria-busy", "true");
  musicToggle.setAttribute("aria-pressed", "false");
  musicToggle.setAttribute("aria-label", "Starting the anniversary song");
  musicToggleLabel.textContent = "Starting...";
  letterMusicToggle.setAttribute("aria-busy", "true");
  letterMusicToggle.setAttribute("aria-pressed", "false");
  letterMusicToggle.setAttribute("aria-label", "Starting the anniversary song");
  letterMusicToggleLabel.textContent = "Starting...";
  musicStatus.textContent = "Starting the anniversary song.";
  playbackTimeout = setTimeout(() => {
    if (attempt !== playbackAttempt || backgroundSong.readyState >= 2) return;
    playbackAttempt++;
    backgroundSong.pause();
    updateMusicControl(false);
    musicStatus.textContent = "The song did not start. Use the music button to try again.";
  }, 8000);
  try {
    await backgroundSong.play();
    if (attempt !== playbackAttempt) return;
    if (!backgroundSong.paused && backgroundSong.readyState >= 2) {
      updateMusicControl(true);
    }
  } catch (error) {
    if (attempt !== playbackAttempt) return;
    updateMusicControl(false);
    musicStatus.textContent = "The song could not play. Use the music button to try again.";
    console.error("Could not start the anniversary song.", error);
  }
}

function toggleBackgroundMusic() {
  if (backgroundSong.paused) {
    playBackgroundMusic();
    return;
  }
  playbackAttempt++;
  backgroundSong.pause();
  updateMusicControl(false);
}

musicToggle.addEventListener("click", toggleBackgroundMusic);
letterMusicToggle.addEventListener("click", toggleBackgroundMusic);

backgroundSong.addEventListener("playing", () => updateMusicControl(true));
backgroundSong.addEventListener("pause", () => {
  playbackAttempt++;
  updateMusicControl(false);
});
backgroundSong.addEventListener("error", () => {
  playbackAttempt++;
  updateMusicControl(false);
  musicStatus.textContent = "The song file could not be loaded.";
  console.error("Could not load the anniversary song file.", backgroundSong.error);
});

function openLetter() {
  if (letterCard.classList.contains("open")) return;
  letterCard.classList.remove("pulling");
  seal.classList.remove("dragging");
  seal.style.removeProperty("--pull-x");
  seal.style.removeProperty("--pull-y");
  letterCard.classList.add("open");
  seal.setAttribute("aria-expanded", "true");
  letterMessage.setAttribute("aria-hidden", "false");

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  loveHearts.appendChild(storm);
  storm.addEventListener("animationend", () => storm.remove());
  releaseHearts(document.querySelector(".letter-message p:nth-of-type(2)"), 80, true);
  releaseFallingHearts(180);
  releaseFlowers(180);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    letterMessage.querySelectorAll("p").forEach(paragraph => paragraph.classList.add("delivered"));
    return;
  }
  const messageBounds = letterMessage.getBoundingClientRect();
  loveBlaster.style.left = `${Math.max(12, Math.min(messageBounds.left + 12, document.documentElement.clientWidth - 132))}px`;
  loveBlaster.style.top = `${messageBounds.top + 10}px`;
  loveBlaster.classList.add("visible");
  setTimeout(() => {
    loveBlaster.classList.remove("visible");
    startCupidSequence();
  }, 5450);
}

seal.addEventListener("pointerdown", event => {
  if (letterCard.classList.contains("open") || !event.isPrimary) return;
  pullStart = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  seal.classList.add("dragging");
  seal.setPointerCapture(event.pointerId);
});

seal.addEventListener("pointermove", event => {
  if (!pullStart || event.pointerId !== pullStart.pointerId) return;
  const pullX = event.clientX - pullStart.x;
  const pullY = event.clientY - pullStart.y;
  seal.style.setProperty("--pull-x", `${pullX}px`);
  seal.style.setProperty("--pull-y", `${pullY}px`);
  letterCard.classList.add("pulling");
  if (Math.hypot(pullX, pullY) >= 90) {
    pullStart = null;
    openLetter();
  }
});

function resetRibbonPull() {
  pullStart = null;
  if (letterCard.classList.contains("open")) return;
  letterCard.classList.remove("pulling");
  seal.classList.remove("dragging");
  seal.style.removeProperty("--pull-x");
  seal.style.removeProperty("--pull-y");
}

seal.addEventListener("pointerup", resetRibbonPull);
seal.addEventListener("pointercancel", resetRibbonPull);
seal.addEventListener("click", openLetter);

const themeButtons = [...document.querySelectorAll(".theme-option")];
const themeColors = {
  pink: "#2a090e",
  gold: "#32220f",
  dark: "#1a1725",
  lavender: "#2d1c3c"
};
const availableThemes = Object.keys(themeColors);

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  themeButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.themeOption === theme));
  });
  document.querySelector('meta[name="theme-color"]').content = themeColors[theme];
}

try {
  const savedTheme = localStorage.getItem("anniversary-theme");
  if (availableThemes.includes(savedTheme)) applyTheme(savedTheme);
} catch {
  applyTheme("pink");
}

themeButtons.forEach(button => {
  button.addEventListener("click", () => {
    const theme = button.dataset.themeOption;
    applyTheme(theme);
    try {
      localStorage.setItem("anniversary-theme", theme);
    } catch {
      alert("The theme changed, but this browser could not save your preference.");
    }
  });
});

const loveNotes = [
  "Your smile can brighten even my hardest day.",
  "Your laugh is my favorite sound.",
  "You make every place feel more like home.",
  "You care so deeply for the people you love.",
  "You make the simplest moments feel special.",
  "You understand me in ways no one else can.",
  "Your kindness makes the world softer.",
  "You make me feel safe enough to be myself.",
  "You bring warmth wherever you go.",
  "You make me laugh when I need it most.",
  "You believe in me, even when I doubt myself.",
  "Your hugs make everything feel alright.",
  "You notice the little things that matter.",
  "You have the most beautiful heart.",
  "You make ordinary days worth looking forward to.",
  "You are patient with me, even when I am a handful.",
  "You make being together feel effortless.",
  "You inspire me to become a better person.",
  "You have a way of making everyone feel welcome.",
  "You make quiet moments feel full.",
  "You are thoughtful in a hundred little ways.",
  "You bring out the happiest parts of me.",
  "Your voice is one of my favorite comforts.",
  "You make every shared meal taste better.",
  "You are strong, tender, and wonderfully you.",
  "You make me feel chosen every day.",
  "You make even doing nothing together feel perfect.",
  "You fill our home with warmth.",
  "You are beautiful in ways that go far beyond what I see.",
  "You listen with your whole heart.",
  "You turn small kindnesses into big memories.",
  "You make me excited for all our tomorrows.",
  "You bring calm when life feels loud.",
  "You are my favorite person to tell everything to.",
  "You make love feel gentle and true.",
  "You let me be silly without ever making me feel foolish.",
  "You are generous with your time and your love.",
  "You make every challenge easier to face beside you.",
  "You make me proud just by being who you are.",
  "You are the first person I want to share good news with.",
  "You make our little routines feel precious.",
  "You have a gift for making people feel loved.",
  "You make me grateful for the life we share.",
  "You are lovely in every mood, every season, every day.",
  "You hold my hand and somehow steady my whole heart.",
  "You make me feel lucky in the most everyday ways.",
  "You care about doing what is right.",
  "You make the future feel bright.",
  "You are my comfort, my joy, and my favorite hello.",
  "I love you simply because you are Habibi."
];
let loveNoteIndex = 0;
const loveNoteButton = document.querySelector(".love-note-box");
const loveNoteText = document.querySelector(".love-note-text");
const loveNoteHint = document.querySelector(".love-note-hint");
const loveHearts = document.querySelector(".love-hearts");
const loveBlaster = document.querySelector(".love-blaster");
const cupids = [...document.querySelectorAll(".cupid")];
const cupidKiss = document.querySelector(".cupid-kiss");

function releaseShotRibbons(count, origin) {
  for (let i = 0; i < count; i++) {
    const ribbon = document.createElement("span");
    ribbon.className = "shot-ribbon";
    ribbon.style.left = `${origin.x}px`;
    ribbon.style.top = `${origin.y}px`;
    ribbon.style.width = `${8 + Math.random() * 8}px`;
    ribbon.style.height = `${26 + Math.random() * 34}px`;
    ribbon.style.setProperty("--shot-x", `${(Math.random() - .5) * 200}px`);
    ribbon.style.setProperty("--shot-y", `${(Math.random() - .5) * 130}px`);
    ribbon.style.setProperty("--shot-rotation", `${(Math.random() - .5) * 500}deg`);
    ribbon.style.animationDelay = `${Math.random() * .14}s`;
    loveHearts.appendChild(ribbon);
    ribbon.addEventListener("animationend", () => ribbon.remove());
  }
}

function prepareCupidWordGroups(paragraphs) {
  const wordsPerArrow = 24;
  const groups = [];

  paragraphs.forEach(paragraph => {
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    const words = [];
    textNodes.forEach(textNode => {
      const replacement = document.createDocumentFragment();
      const pieces = textNode.textContent.match(/\s+|\S+/g) || [];
      pieces.forEach(piece => {
        if (/^\s+$/.test(piece)) {
          replacement.appendChild(document.createTextNode(piece));
        } else {
          const word = document.createElement("span");
          word.className = "letter-word";
          word.textContent = piece;
          replacement.appendChild(word);
          words.push(word);
        }
      });
      textNode.parentNode.replaceChild(replacement, textNode);
    });

    paragraph.classList.add("words-prepared");
    for (let index = 0; index < words.length; index += wordsPerArrow) {
      groups.push(words.slice(index, index + wordsPerArrow));
    }
  });

  return groups;
}

function deliverWordsWithArrow(archer, words, onLand = () => {}) {
  const cupidBounds = archer.getBoundingClientRect();
  const target = words[words.length - 1];
  const targetBounds = target.getBoundingClientRect();
  const startX = cupidBounds.left + (archer.classList.contains("cupid-girl") ? 28 : 140);
  const startY = cupidBounds.top + 54;
  const endX = targetBounds.left + Math.min(targetBounds.width * .76, targetBounds.width - 18);
  const endY = targetBounds.top + targetBounds.height / 2;
  const deltaX = endX - startX;
  const deltaY = endY - startY;
  const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
  const arrow = document.createElement("span");
  arrow.className = "cupid-arrow";
  arrow.style.left = `${startX}px`;
  arrow.style.top = `${startY}px`;
  arrow.style.transform = `rotate(${angle}deg)`;
  loveHearts.appendChild(arrow);
  releaseShotRibbons(9, { x: startX, y: startY });
  archer.classList.add("shooting");
  setTimeout(() => archer.classList.remove("shooting"), 320);

  requestAnimationFrame(() => {
    arrow.style.transform = `translate(${deltaX}px, ${deltaY}px) rotate(${angle}deg)`;
  });

  let landed = false;
  const landArrow = () => {
    if (landed) return;
    landed = true;
    words.forEach(word => word.classList.add("delivered"));
    arrow.classList.add("landed");
    const impact = document.createElement("span");
    impact.className = "cupid-heart-impact";
    impact.textContent = "♥";
    impact.style.left = `${endX}px`;
    impact.style.top = `${endY - 14}px`;
    loveHearts.appendChild(impact);
    impact.addEventListener("animationend", () => impact.remove());
    setTimeout(() => arrow.remove(), 220);
    onLand();
  };

  arrow.addEventListener("transitionend", landArrow, { once: true });
  setTimeout(landArrow, 900);
}

function startCupidSequence() {
  const paragraphs = [...letterMessage.querySelectorAll("p")];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const arrowGroups = prepareCupidWordGroups(paragraphs);
  let nextGroup = 0;
  const messageBounds = letterMessage.getBoundingClientRect();
  const cupidTop = Math.max(12, Math.min(messageBounds.top + messageBounds.height * .38, window.innerHeight - 112));
  cupids.forEach(cupid => { cupid.style.top = `${cupidTop}px`; });
  cupidKiss.style.top = `${Math.min(cupidTop + 20, window.innerHeight - 54)}px`;

  const celebrateCupids = () => {
    cupids.forEach(cupid => {
      cupid.classList.remove("crossing");
      void cupid.offsetWidth;
      cupid.classList.add("reuniting");
    });
    setTimeout(() => {
      cupids.forEach(cupid => cupid.classList.add("kissing"));
      cupidKiss.classList.add("visible");
    }, 900);
    setTimeout(() => {
      cupidKiss.classList.remove("visible");
      cupids.forEach(cupid => {
        cupid.classList.remove("kissing");
        cupid.classList.add("bowing");
      });
    }, 2700);
    setTimeout(() => {
      cupids.forEach(cupid => cupid.classList.add("disappearing"));
      setTimeout(() => {
        cupids.forEach(cupid => cupid.classList.remove("reuniting", "kissing", "bowing", "disappearing"));
      }, 850);
    }, 3500);
  };

  const startCrossing = () => {
    cupids.forEach(cupid => {
      cupid.classList.remove("crossing");
      void cupid.offsetWidth;
      cupid.classList.add("crossing");
    });
    let volleysThisCrossing = 0;

    const shootNextVolley = () => {
      if (nextGroup >= arrowGroups.length || volleysThisCrossing >= 3) return;
      volleysThisCrossing++;
      let arrowsToLand = Math.min(cupids.length, arrowGroups.length - nextGroup);
      cupids.forEach(archer => {
        if (nextGroup >= arrowGroups.length) return;
        const words = arrowGroups[nextGroup++];
        deliverWordsWithArrow(archer, words, () => {
          arrowsToLand--;
          if (arrowsToLand === 0 && nextGroup < arrowGroups.length && volleysThisCrossing < 3) {
            setTimeout(shootNextVolley, 80);
          }
        });
      });
    };

    setTimeout(shootNextVolley, 800);
    setTimeout(() => {
      if (nextGroup < arrowGroups.length) startCrossing();
      else celebrateCupids();
    }, 4800);
  };

  if (arrowGroups.length) startCrossing();
}

function releaseHearts(origin, count, large = false) {
  const bounds = origin.getBoundingClientRect();
  const spread = Math.min(260, Math.max(140, window.innerWidth * .44));
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "love-heart";
    heart.textContent = i % 4 === 0 ? "♥" : "♡";
    const size = large ? 54 + Math.random() * 36 : 14 + Math.random() * 18;
    const startX = large
      ? bounds.left + Math.random() * bounds.width - size / 2
      : bounds.left + bounds.width / 2 + (Math.random() - .5) * spread;
    heart.style.left = `${startX}px`;
    const startY = large
      ? bounds.top + Math.random() * bounds.height
      : bounds.top + bounds.height / 2 + (Math.random() - .5) * 70;
    heart.style.top = `${startY}px`;
    heart.style.fontSize = `${size}px`;
    heart.style.setProperty("--heart-drift", `${(Math.random() - .5) * (large ? 100 : 130)}px`);
    heart.style.setProperty("--heart-rise-distance", `${Math.max(160, startY + 60)}px`);
    heart.style.animationDelay = `${Math.random() * .45}s`;
    loveHearts.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove());
  }
}

function releaseFlowers(count) {
  const screenWidth = document.documentElement.clientWidth;
  for (let i = 0; i < count; i++) {
    const flower = document.createElement("span");
    flower.className = "falling-flower";
    flower.textContent = ["✿", "❀", "✽"][i % 3];
    flower.style.left = `${Math.random() * screenWidth}px`;
    flower.style.top = `${Math.random() * window.innerHeight * .55 - window.innerHeight * .2}px`;
    flower.style.fontSize = `${30 + Math.random() * 30}px`;
    flower.style.setProperty("--flower-drift", `${(Math.random() - .5) * 180}px`);
    flower.style.animationDuration = `${3.4 + Math.random() * 1.4}s`;
    flower.style.animationDelay = `${Math.random() * .55}s`;
    loveHearts.appendChild(flower);
    flower.addEventListener("animationend", () => flower.remove());
  }
}

function releaseFallingHearts(count) {
  const screenWidth = document.documentElement.clientWidth;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "falling-heart";
    heart.textContent = i % 3 === 0 ? "♥" : "♡";
    heart.style.left = `${Math.random() * screenWidth}px`;
    heart.style.top = `${Math.random() * window.innerHeight * .55 - window.innerHeight * .2}px`;
    heart.style.fontSize = `${24 + Math.random() * 30}px`;
    heart.style.setProperty("--fall-drift", `${(Math.random() - .5) * 200}px`);
    heart.style.animationDuration = `${3.2 + Math.random() * 1.5}s`;
    heart.style.animationDelay = `${Math.random() * .6}s`;
    loveHearts.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove());
  }
}

loveNoteButton.addEventListener("click", () => {
  loveNoteText.textContent = loveNotes[loveNoteIndex];
  loveNoteHint.textContent = "and another whenever you like";
  loveNoteIndex = (loveNoteIndex + 1) % loveNotes.length;

  releaseHearts(loveNoteButton, 14);
});

const scratchSection = document.querySelector(".scratch-reveal");
const scratchCard = document.querySelector(".scratch-card");
const scratchCanvas = document.querySelector(".scratch-foil");
const scratchContext = scratchCanvas.getContext("2d", { willReadFrequently: true });
const scratchMessage = document.querySelector("#scratch-message");
const scratchInstruction = document.querySelector("#scratch-instruction");
const scratchRevealButton = document.querySelector(".scratch-reveal-button");
const scratchStatus = document.querySelector("#scratch-status");
let isScratching = false;
let scratchPoint = null;
let scratchMoveCount = 0;
let scratchRevealed = false;

function paintScratchFoil() {
  const bounds = scratchCard.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(bounds.width * pixelRatio));
  const height = Math.max(1, Math.round(bounds.height * pixelRatio));
  scratchCanvas.width = width;
  scratchCanvas.height = height;
  scratchContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const foil = scratchContext.createLinearGradient(0, 0, bounds.width, bounds.height);
  foil.addColorStop(0, "#ad774b");
  foil.addColorStop(.28, "#f5dfa8");
  foil.addColorStop(.55, "#c89a61");
  foil.addColorStop(.78, "#f7e7bd");
  foil.addColorStop(1, "#aa754d");
  scratchContext.fillStyle = foil;
  scratchContext.fillRect(0, 0, bounds.width, bounds.height);

  scratchContext.textAlign = "center";
  scratchContext.textBaseline = "middle";
  scratchContext.fillStyle = "rgba(255,255,255,.72)";
  scratchContext.font = "16px Georgia, serif";
  for (let index = 0; index < 24; index++) {
    const x = Math.random() * bounds.width;
    const y = Math.random() * bounds.height;
    scratchContext.fillText(index % 3 === 0 ? "✦" : "✧", x, y);
  }
  scratchContext.fillStyle = "#573b2c";
  scratchContext.shadowColor = "rgba(255,255,255,.65)";
  scratchContext.shadowBlur = 8;
  scratchContext.font = "600 12px sans-serif";
  scratchContext.fillText("SCRATCH TO REVEAL", bounds.width / 2, bounds.height / 2 - 9);
  scratchContext.font = "italic 15px Georgia, serif";
  scratchContext.fillText("a little wish, just for you", bounds.width / 2, bounds.height / 2 + 17);
  scratchContext.shadowBlur = 0;
}

function revealScratchMessage() {
  if (scratchRevealed) return;
  scratchRevealed = true;
  isScratching = false;
  scratchSection.classList.add("revealed");
  scratchMessage.setAttribute("aria-hidden", "false");
  scratchInstruction.textContent = "A little wish, uncovered with love.";
  scratchRevealButton.textContent = "Your wish is revealed";
  scratchRevealButton.disabled = true;
  scratchStatus.textContent = "Your secret anniversary wish has been revealed.";
}

function checkScratchProgress() {
  const pixels = scratchContext.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
  let cleared = 0;
  let sampled = 0;
  for (let index = 3; index < pixels.length; index += 48) {
    if (pixels[index] < 32) cleared++;
    sampled++;
  }
  if (sampled && cleared / sampled >= .32) revealScratchMessage();
}

function scratchAt(event) {
  const bounds = scratchCanvas.getBoundingClientRect();
  const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  scratchContext.globalCompositeOperation = "destination-out";
  scratchContext.lineWidth = 42;
  scratchContext.lineCap = "round";
  scratchContext.lineJoin = "round";
  scratchContext.beginPath();
  if (scratchPoint) {
    scratchContext.moveTo(scratchPoint.x, scratchPoint.y);
    scratchContext.lineTo(point.x, point.y);
    scratchContext.stroke();
  }
  scratchContext.beginPath();
  scratchContext.arc(point.x, point.y, 21, 0, Math.PI * 2);
  scratchContext.fill();
  scratchPoint = point;

  scratchMoveCount++;
  if (scratchMoveCount % 8 === 0) checkScratchProgress();
}

if (scratchContext) {
  paintScratchFoil();
  scratchCanvas.addEventListener("pointerdown", event => {
    if (scratchRevealed || !event.isPrimary) return;
    event.preventDefault();
    isScratching = true;
    scratchPoint = null;
    scratchCanvas.setPointerCapture(event.pointerId);
    scratchAt(event);
  });
  scratchCanvas.addEventListener("pointermove", event => {
    if (isScratching && event.isPrimary) scratchAt(event);
  });
  scratchCanvas.addEventListener("pointerup", () => {
    isScratching = false;
    scratchPoint = null;
    checkScratchProgress();
  });
  scratchCanvas.addEventListener("pointercancel", () => {
    isScratching = false;
    scratchPoint = null;
  });
} else {
  scratchCanvas.hidden = true;
  scratchInstruction.textContent = "Use the button below to reveal your wish.";
}

scratchRevealButton.addEventListener("click", revealScratchMessage);

const readingRibbon = document.querySelector(".reading-ribbon");
let scrollUpdatePending = false;

function updateReadingRibbon() {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  requestAnimationFrame(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0
      ? Math.min(100, Math.max(0, window.scrollY / scrollableHeight * 100))
      : 0;
    const roundedProgress = Math.round(progress);
    readingRibbon.style.setProperty("--scroll-progress", `${progress}%`);
    readingRibbon.setAttribute("aria-valuenow", String(roundedProgress));
    readingRibbon.setAttribute("aria-valuetext", `${roundedProgress}% of page read`);
    readingRibbon.classList.toggle("is-visible", roundedProgress > 0);
    scrollUpdatePending = false;
  });
}

window.addEventListener("scroll", updateReadingRibbon, { passive: true });
window.addEventListener("resize", updateReadingRibbon);
updateReadingRibbon();

const constellationStars = [...document.querySelectorAll(".constellation-star")];
const constellationDate = document.querySelector(".constellation-memory-date");
const constellationMemory = document.querySelector(".constellation-memory-copy");

constellationStars.forEach(star => {
  star.addEventListener("click", () => {
    constellationStars.forEach(option => {
      option.setAttribute("aria-pressed", String(option === star));
    });
    constellationDate.textContent = star.dataset.date;
    constellationMemory.textContent = star.dataset.memory;
  });
});

const surpriseCover = document.querySelector(".surprise-cover");
const surpriseCoverButton = document.querySelector(".surprise-cover-open");
const pageContent = document.querySelector("#page-content");
const pageFooter = document.querySelector("footer");
const pageFocusTarget = document.querySelector(".hero h1");
let pageRevealed = false;

function finishPageReveal() {
  surpriseCover.hidden = true;
  document.body.classList.remove("surprise-locked");
  pageContent.inert = false;
  pageContent.removeAttribute("aria-hidden");
  pageFooter.inert = false;
  pageFooter.removeAttribute("aria-hidden");
  window.scrollTo(0, 0);
  pageFocusTarget.focus({ preventScroll: true });
  updateReadingRibbon();
}

function revealWholePage() {
  if (pageRevealed) return;
  pageRevealed = true;
  surpriseCoverButton.disabled = true;
  surpriseCoverButton.textContent = "Opening...";
  surpriseCover.classList.add("is-opening");

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishPageReveal();
    return;
  }
  setTimeout(finishPageReveal, 650);
}

surpriseCoverButton.addEventListener("click", revealWholePage);
surpriseCoverButton.focus({ preventScroll: true });
