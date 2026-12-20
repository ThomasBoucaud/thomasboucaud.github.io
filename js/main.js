/* ==========================================================================
   PORTFOLIO THOMAS BOUCAUD JOSEPH-MATHURIN — SCRIPT PRINCIPAL (JET SET RADIO)
   Sans framework, sans module ES, 100% compatible file://
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  /* ------------------------------------------------------------------------
     0. ANIMATION D'INTRODUCTION (~2s) : DISQUE VINYLE QUI TOURNE
     ------------------------------------------------------------------------ */
  var introOverlay = document.getElementById("jsr-intro-overlay");
  if (introOverlay) {
    document.body.classList.add("intro-lock");
    window.setTimeout(function () {
      introOverlay.classList.add("is-exiting");
      document.body.classList.remove("intro-lock");
      window.setTimeout(function () {
        if (introOverlay && introOverlay.parentNode) {
          introOverlay.parentNode.removeChild(introOverlay);
        }
      }, 480);
    }, 1550);
  }

  /* ------------------------------------------------------------------------
     1. LECTEUR AUDIO D'AMBIANCE (BGM.mp3 — Boucle sans délai)
     ------------------------------------------------------------------------ */
  var audioEl = document.getElementById("bg-music");
  var audioBtn = document.getElementById("audio-toggle");
  var isUserPlaying = false;

  if (audioEl && audioBtn) {
    audioEl.volume = 0.45;

    audioEl.addEventListener("timeupdate", function () {
      if (isUserPlaying && audioEl.duration > 0) {
        var bufferMargin = 0.08;
        if (audioEl.currentTime >= audioEl.duration - bufferMargin) {
          audioEl.currentTime = 0;
          audioEl.play();
        }
      }
    });

    audioEl.addEventListener("ended", function () {
      if (isUserPlaying) {
        audioEl.currentTime = 0;
        audioEl.play();
      }
    });

    audioBtn.addEventListener("click", function () {
      if (audioEl.paused) {
        var playPromise = audioEl.play();
        if (playPromise !== undefined) {
          playPromise
            .then(function () {
              isUserPlaying = true;
              audioBtn.classList.add("is-playing");
              audioBtn.setAttribute("aria-pressed", "true");
            })
            .catch(function () {
              isUserPlaying = false;
            });
        }
      } else {
        isUserPlaying = false;
        audioEl.pause();
        audioBtn.classList.remove("is-playing");
        audioBtn.setAttribute("aria-pressed", "false");
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. MENU MOBILE (Ouverture / Fermeture sur la droite)
     ------------------------------------------------------------------------ */
  var menuToggle = document.getElementById("menu-toggle");
  var mainNav = document.getElementById("main-nav");
  var navLinks = document.querySelectorAll(".nav-link");

  function closeMobileMenu() {
    if (!menuToggle || !mainNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("is-open");
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", function () {
      var isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mainNav.classList.toggle("is-open");
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      closeMobileMenu();
    });
  });

  document.addEventListener("click", function (e) {
    if (
      mainNav &&
      menuToggle &&
      mainNav.classList.contains("is-open") &&
      !mainNav.contains(e.target) &&
      !menuToggle.contains(e.target)
    ) {
      closeMobileMenu();
    }
  });

  /* ------------------------------------------------------------------------
     3. MISE EN ÉVIDENCE DU LIEN DE LA SECTION AFFICHÉE (Scroll Spy)
     ------------------------------------------------------------------------ */
  var sections = document.querySelectorAll(".page-section");

  function setActiveLink(sectionId) {
    navLinks.forEach(function (link) {
      if (link.getAttribute("data-section") === sectionId) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  function updateScrollSpy() {
    var nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    if (nearBottom && sections.length > 0) {
      setActiveLink(sections[sections.length - 1].id);
      return;
    }

    var scrollPos = window.scrollY + window.innerHeight * 0.4;
    sections.forEach(function (section) {
      if (
        scrollPos >= section.offsetTop &&
        scrollPos < section.offsetTop + section.offsetHeight
      ) {
        setActiveLink(section.id);
      }
    });
  }

  var isScrollSpyTicking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (!isScrollSpyTicking) {
        isScrollSpyTicking = true;
        requestAnimationFrame(function () {
          updateScrollSpy();
          isScrollSpyTicking = false;
        });
      }
    },
    { passive: true }
  );
  updateScrollSpy();

  /* ------------------------------------------------------------------------
     3B. ANIMATION D'APPARITION & DISPARITION DES PROJETS AU DÉFILEMENT
     Entrée : carrousel depuis la gauche, reste depuis la droite (ease-out)
     Sortie : carrousel part vers la gauche, reste part vers la droite (ease-out)
     ------------------------------------------------------------------------ */
  var projectBlocks = document.querySelectorAll(".project-block");

  if ("IntersectionObserver" in window && projectBlocks.length > 0) {
    var projectObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var activeVideo = entry.target.querySelector(".carousel-slide.is-active video");
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            if (activeVideo) {
              activeVideo.play().catch(function () {});
            }
          } else {
            entry.target.classList.remove("is-revealed");
            if (activeVideo) {
              activeVideo.pause();
            }
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "-20px 0px -20px 0px"
      }
    );

    projectBlocks.forEach(function (block) {
      projectObserver.observe(block);
    });
  } else {
    projectBlocks.forEach(function (block) {
      block.classList.add("is-revealed");
    });
  }

  /* ------------------------------------------------------------------------
     3C. FORMATAGE AUTOMATIQUE DES LISTES À PUCES ("- ") DANS LES DESCRIPTIONS
     Permet d'écrire directement des lignes "- ..." dans .project-description
     ------------------------------------------------------------------------ */
  var projectDescriptions = document.querySelectorAll(".project-description");
  projectDescriptions.forEach(function (descEl) {
    if (descEl.querySelector("ul, ol")) return;
    var rawText = descEl.textContent || "";
    var lines = rawText.split(/\r?\n/).map(function (l) {
      return l.trim();
    }).filter(function (l) {
      return l.length > 0;
    });

    var hasDashBullet = lines.some(function (l) {
      return /^[-–—]\s+/.test(l);
    });

    if (!hasDashBullet) return;

    var fragment = document.createDocumentFragment();
    var currentUl = null;

    lines.forEach(function (line) {
      if (/^[-–—]\s+/.test(line)) {
        if (!currentUl) {
          currentUl = document.createElement("ul");
          currentUl.className = "project-bullet-list";
          fragment.appendChild(currentUl);
        }
        var li = document.createElement("li");
        li.textContent = line.replace(/^[-–—]\s+/, "");
        currentUl.appendChild(li);
      } else {
        currentUl = null;
        var p = document.createElement("p");
        p.textContent = line;
        fragment.appendChild(p);
      }
    });

    descEl.innerHTML = "";
    descEl.appendChild(fragment);
  });

  /* ------------------------------------------------------------------------
     4. ANIMATION CHANGEMENT DE CHAÎNE TV / GLITCH RAPIDE
     ------------------------------------------------------------------------ */
  function triggerTvGlitchEffect(overlayEl) {
    if (!overlayEl) return;
    overlayEl.innerHTML = "";

    var staticLayer = document.createElement("div");
    staticLayer.className = "tv-static-noise";
    overlayEl.appendChild(staticLayer);

    var beamLine = document.createElement("div");
    beamLine.className = "tv-beam-line";
    overlayEl.appendChild(beamLine);

    var barsConfig = [
      { top: "14%", height: "10px", gx1: "-22px", gx2: "18px" },
      { top: "38%", height: "16px", gx1: "26px", gx2: "-20px" },
      { top: "66%", height: "12px", gx1: "-18px", gx2: "24px" },
      { top: "84%", height: "8px", gx1: "16px", gx2: "-14px" }
    ];

    barsConfig.forEach(function (cfg) {
      var bar = document.createElement("div");
      bar.className = "tv-glitch-bar";
      bar.style.top = cfg.top;
      bar.style.height = cfg.height;
      bar.style.setProperty("--gx1", cfg.gx1);
      bar.style.setProperty("--gx2", cfg.gx2);
      overlayEl.appendChild(bar);
    });

    window.setTimeout(function () {
      if (overlayEl) {
        overlayEl.innerHTML = "";
      }
    }, 280);
  }

  /* ------------------------------------------------------------------------
     5. CARROUSELS D'IMAGES/VIDÉOS + MODALE PLEIN ÉCRAN + LECTEUR VIDÉO
     ------------------------------------------------------------------------ */
  var lightbox = document.getElementById("wireframe-lightbox");
  var lightboxStage = document.getElementById("lightbox-stage");
  var lightboxRenderImg = document.getElementById("lightbox-render-img");
  var lightboxRenderVideo = document.getElementById("lightbox-render-video");
  var lightboxWireframeImg = document.getElementById("lightbox-wireframe-img");
  var lightboxWireframeVideo = document.getElementById("lightbox-wireframe-video");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxCounter = document.getElementById("lightbox-counter");
  var lightboxCloseBtn = document.getElementById("lightbox-close");
  var lightboxPrevBtn = document.getElementById("lightbox-prev");
  var lightboxNextBtn = document.getElementById("lightbox-next");
  var lightboxGlitch = document.getElementById("lightbox-glitch");
  var lensRing = document.getElementById("wireframe-lens-ring");
  var lensTag = document.getElementById("wireframe-lens-tag");
  var lensSliderWrap = document.getElementById("lightbox-lens-slider-wrap");
  var lensSlider = document.getElementById("lightbox-lens-slider");

  /* Contrôles vidéo style YouTube */
  var ytControlsBar = document.getElementById("lightbox-video-controls");
  var ytPlayToggle = document.getElementById("yt-play-toggle");
  var ytIconPlay = ytPlayToggle ? ytPlayToggle.querySelector(".yt-icon-play") : null;
  var ytIconPause = ytPlayToggle ? ytPlayToggle.querySelector(".yt-icon-pause") : null;
  var ytTimeline = document.getElementById("yt-timeline");
  var ytTimeDisplay = document.getElementById("yt-time-display");

  var activeCarouselController = null;
  var activeWireframeEl = null;
  var currentRenderIsVideo = false;
  var currentWireframeIsVideo = false;
  var isScrubbingTimeline = false;
  var lastPointerX = window.innerWidth / 2;
  var lastPointerY = window.innerHeight / 2;

  function formatIndex(num) {
    return num < 10 ? "0" + num : String(num);
  }

  function formatVideoTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
  }

  var customLensRadius = null;

  function getDefaultLensRadius() {
    return window.innerWidth <= 860 ? 90 : 135;
  }

  function getLensRadius() {
    return customLensRadius !== null ? customLensRadius : getDefaultLensRadius();
  }

  function positionLensSliderNextToMedia() {
    if (!lensSliderWrap || !lightbox || !lightbox.classList.contains("is-open")) return;
    var activeRenderEl = currentRenderIsVideo ? lightboxRenderVideo : lightboxRenderImg;
    if (!activeRenderEl) return;

    var rect = activeRenderEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (window.innerWidth <= 860) {
      var sliderHeight = lensSliderWrap.offsetHeight || 40;
      var controlsReserve = currentRenderIsVideo ? 86 : 24;
      var desiredTop = rect.bottom + 14;
      var maxTop = window.innerHeight - sliderHeight - controlsReserve;

      lensSliderWrap.style.left = "50%";
      lensSliderWrap.style.right = "auto";
      lensSliderWrap.style.bottom = "auto";
      lensSliderWrap.style.top = Math.min(desiredTop, maxTop) + "px";
      lensSliderWrap.style.transform = "translateX(-50%)";
      return;
    }

    var sliderWidth = lensSliderWrap.offsetWidth || 40;
    var nextBtnRightReserve = 76;
    var desiredLeft = rect.right + 12;
    var maxLeft = window.innerWidth - sliderWidth - nextBtnRightReserve;

    lensSliderWrap.style.right = "auto";
    lensSliderWrap.style.bottom = "auto";
    lensSliderWrap.style.left = Math.max(12, Math.min(desiredLeft, maxLeft)) + "px";
    lensSliderWrap.style.top = (rect.top + rect.height / 2) + "px";
    lensSliderWrap.style.transform = "translateY(-50%)";
  }

  function syncLensRingSize(radius) {
    if (!lensRing) return;
    var diameter = radius * 2;
    lensRing.style.width = diameter + "px";
    lensRing.style.height = diameter + "px";
  }

  function updateWireframeLens(clientX, clientY) {
    lastPointerX = clientX;
    lastPointerY = clientY;

    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (!activeWireframeEl || !lensRing) return;

    var radius = getLensRadius();
    syncLensRingSize(radius);
    lensRing.style.left = clientX + "px";
    lensRing.style.top = clientY + "px";
    lensRing.classList.add("is-active");

    var mediaRect = activeWireframeEl.getBoundingClientRect();
    var relX = clientX - mediaRect.left;
    var relY = clientY - mediaRect.top;

    var clipValue = "circle(" + radius + "px at " + relX + "px " + relY + "px)";
    activeWireframeEl.style.clipPath = clipValue;
    activeWireframeEl.style.webkitClipPath = clipValue;
  }

  function syncPlayPauseIcon(isPaused) {
    if (!ytIconPlay || !ytIconPause) return;
    if (isPaused) {
      ytIconPlay.style.display = "block";
      ytIconPause.style.display = "none";
    } else {
      ytIconPlay.style.display = "none";
      ytIconPause.style.display = "block";
    }
  }

  function toggleLightboxVideoPlayback() {
    if (!currentRenderIsVideo || !lightboxRenderVideo) return;

    if (lightboxRenderVideo.paused) {
      lightboxRenderVideo.play().catch(function () {});
      if (currentWireframeIsVideo && lightboxWireframeVideo) {
        lightboxWireframeVideo.currentTime = lightboxRenderVideo.currentTime;
        lightboxWireframeVideo.play().catch(function () {});
      }
      syncPlayPauseIcon(false);
    } else {
      lightboxRenderVideo.pause();
      if (currentWireframeIsVideo && lightboxWireframeVideo) {
        lightboxWireframeVideo.pause();
      }
      syncPlayPauseIcon(true);
    }
  }

  if (ytPlayToggle) {
    ytPlayToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      toggleLightboxVideoPlayback();
    });
  }

  if (lightboxRenderVideo) {
    lightboxRenderVideo.addEventListener("timeupdate", function () {
      if (!currentRenderIsVideo || isScrubbingTimeline) return;
      var dur = lightboxRenderVideo.duration || 0;
      var cur = lightboxRenderVideo.currentTime || 0;
      if (ytTimeline && dur > 0) {
        ytTimeline.value = String((cur / dur) * 100);
      }
      if (ytTimeDisplay) {
        ytTimeDisplay.textContent = formatVideoTime(cur) + " / " + formatVideoTime(dur);
      }
      if (
        currentWireframeIsVideo &&
        lightboxWireframeVideo &&
        Math.abs(lightboxWireframeVideo.currentTime - cur) > 0.15
      ) {
        lightboxWireframeVideo.currentTime = cur;
      }
    });

    lightboxRenderVideo.addEventListener("loadedmetadata", function () {
      if (ytTimeDisplay) {
        ytTimeDisplay.textContent =
          formatVideoTime(lightboxRenderVideo.currentTime) +
          " / " +
          formatVideoTime(lightboxRenderVideo.duration);
      }
    });
  }

  if (ytTimeline) {
    ytTimeline.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    ytTimeline.addEventListener("input", function (e) {
      e.stopPropagation();
      isScrubbingTimeline = true;
      if (!lightboxRenderVideo || !lightboxRenderVideo.duration) return;
      var pct = parseFloat(ytTimeline.value) / 100;
      var targetTime = pct * lightboxRenderVideo.duration;
      lightboxRenderVideo.currentTime = targetTime;
      if (currentWireframeIsVideo && lightboxWireframeVideo) {
        lightboxWireframeVideo.currentTime = targetTime;
      }
      if (ytTimeDisplay) {
        ytTimeDisplay.textContent =
          formatVideoTime(targetTime) + " / " + formatVideoTime(lightboxRenderVideo.duration);
      }
    });

    ytTimeline.addEventListener("change", function (e) {
      e.stopPropagation();
      isScrubbingTimeline = false;
    });
  }

  function renderLightboxSlide(slideEl, index, total, withGlitch) {
    if (!slideEl) return;

    var renderType = slideEl.getAttribute("data-render-type") || "image";
    var renderSrc = slideEl.getAttribute("data-render") || "";
    var wireframeType = slideEl.getAttribute("data-wireframe-type") || "image";
    var wireframeSrc = slideEl.getAttribute("data-wireframe") || renderSrc;
    var wireframeLabel = slideEl.getAttribute("data-wireframe-label") || "WIREFRAME";
    var captionText = slideEl.getAttribute("data-caption") || "";

    currentRenderIsVideo = renderType === "video";
    currentWireframeIsVideo = wireframeType === "video";

    if (currentRenderIsVideo) {
      if (lightboxRenderImg) {
        lightboxRenderImg.style.display = "none";
        lightboxRenderImg.src = "";
      }
      if (lightboxRenderVideo) {
        lightboxRenderVideo.style.display = "block";
        lightboxRenderVideo.src = renderSrc;
        lightboxRenderVideo.currentTime = 0;
        lightboxRenderVideo.play().catch(function () {});
      }
      if (ytControlsBar) {
        ytControlsBar.style.display = "flex";
      }
      if (ytTimeline) {
        ytTimeline.value = "0";
      }
      syncPlayPauseIcon(false);
    } else {
      if (lightboxRenderVideo) {
        lightboxRenderVideo.pause();
        lightboxRenderVideo.style.display = "none";
        lightboxRenderVideo.src = "";
      }
      if (lightboxRenderImg) {
        lightboxRenderImg.style.display = "block";
        lightboxRenderImg.src = renderSrc;
      }
      if (ytControlsBar) {
        ytControlsBar.style.display = "none";
      }
    }

    if (currentWireframeIsVideo) {
      if (lightboxWireframeImg) {
        lightboxWireframeImg.style.display = "none";
        lightboxWireframeImg.src = "";
      }
      if (lightboxWireframeVideo) {
        lightboxWireframeVideo.style.display = "block";
        lightboxWireframeVideo.src = wireframeSrc;
        lightboxWireframeVideo.currentTime = 0;
        lightboxWireframeVideo.play().catch(function () {});
        activeWireframeEl = lightboxWireframeVideo;
      }
    } else {
      if (lightboxWireframeVideo) {
        lightboxWireframeVideo.pause();
        lightboxWireframeVideo.style.display = "none";
        lightboxWireframeVideo.src = "";
      }
      if (lightboxWireframeImg) {
        lightboxWireframeImg.style.display = "block";
        lightboxWireframeImg.src = wireframeSrc;
        activeWireframeEl = lightboxWireframeImg;
      }
    }

    if (lensTag) {
      lensTag.textContent = wireframeLabel;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = captionText;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = formatIndex(index + 1) + " / " + formatIndex(total);
    }

    if (withGlitch) {
      triggerTvGlitchEffect(lightboxGlitch);
    }

    requestAnimationFrame(function () {
      positionLensSliderNextToMedia();
      updateWireframeLens(lastPointerX, lastPointerY);
    });
  }

  function openWireframeLightbox(carouselController, startIndex, startEvent) {
    if (!lightbox) return;

    activeCarouselController = carouselController;
    var slides = carouselController.getSlides();
    var targetSlide = slides[startIndex];

    renderLightboxSlide(targetSlide, startIndex, slides.length, false);

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("lightbox-open");
    document.body.classList.add("lightbox-open");

    if (lensSlider && customLensRadius === null) {
      lensSlider.value = String(getDefaultLensRadius());
    }
    var initX = startEvent && startEvent.clientX ? startEvent.clientX : window.innerWidth / 2;
    var initY = startEvent && startEvent.clientY ? startEvent.clientY : window.innerHeight / 2;

    requestAnimationFrame(function () {
      positionLensSliderNextToMedia();
      updateWireframeLens(initX, initY);
    });
  }

  function closeWireframeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("lightbox-open");
    document.body.classList.remove("lightbox-open");

    if (lightboxRenderVideo) {
      lightboxRenderVideo.pause();
    }
    if (lightboxWireframeVideo) {
      lightboxWireframeVideo.pause();
    }
    if (ytControlsBar) {
      ytControlsBar.style.display = "none";
    }
    if (lensRing) {
      lensRing.classList.remove("is-active");
    }
    if (activeWireframeEl) {
      activeWireframeEl.style.clipPath = "circle(0px at 50% 50%)";
      activeWireframeEl.style.webkitClipPath = "circle(0px at 50% 50%)";
    }
    activeCarouselController = null;
  }

  function navigateLightbox(delta) {
    if (!activeCarouselController) return;
    var newIndex = activeCarouselController.step(delta, true);
    var slides = activeCarouselController.getSlides();
    renderLightboxSlide(slides[newIndex], newIndex, slides.length, true);
  }

  if (lightboxStage) {
    lightboxStage.addEventListener("mousemove", function (e) {
      updateWireframeLens(e.clientX, e.clientY);
    });

    lightboxStage.addEventListener(
      "touchmove",
      function (e) {
        if (e.touches && e.touches.length > 0) {
          updateWireframeLens(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );

    lightboxStage.addEventListener("click", function () {
      closeWireframeLightbox();
    });
  }

  if (ytControlsBar) {
    ytControlsBar.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  }

  if (lightboxRenderImg) {
    lightboxRenderImg.addEventListener("load", positionLensSliderNextToMedia);
  }
  if (lightboxRenderVideo) {
    lightboxRenderVideo.addEventListener("loadedmetadata", positionLensSliderNextToMedia);
  }
  window.addEventListener("resize", positionLensSliderNextToMedia);

  if (lensSliderWrap) {
    lensSliderWrap.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  }

  if (lensSlider) {
    lensSlider.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    lensSlider.addEventListener("input", function (e) {
      e.stopPropagation();
      customLensRadius = parseInt(lensSlider.value, 10);
      updateWireframeLens(lastPointerX, lastPointerY);
    });
  }

  /* Molette de la souris : bloquer le scroll de la page et redimensionner la loupe (synchronisé avec le slider) */
  if (lightbox) {
    lightbox.addEventListener(
      "wheel",
      function (e) {
        if (!lightbox.classList.contains("is-open")) return;
        e.preventDefault();
        e.stopPropagation();

        var minRadius = lensSlider ? parseInt(lensSlider.min, 10) : 50;
        var maxRadius = lensSlider ? parseInt(lensSlider.max, 10) : 320;
        var step = 15;
        var current = getLensRadius();
        var delta = e.deltaY < 0 ? step : -step;
        var nextRadius = Math.max(minRadius, Math.min(maxRadius, current + delta));

        customLensRadius = nextRadius;
        if (lensSlider) {
          lensSlider.value = String(nextRadius);
        }
        updateWireframeLens(lastPointerX, lastPointerY);
      },
      { passive: false }
    );
  }


  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      navigateLightbox(-1);
    });
  }

  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      navigateLightbox(1);
    });
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      closeWireframeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      closeWireframeLightbox();
    } else if (e.key === "ArrowLeft") {
      navigateLightbox(-1);
    } else if (e.key === "ArrowRight") {
      navigateLightbox(1);
    } else if (e.key === " " && currentRenderIsVideo) {
      e.preventDefault();
      toggleLightboxVideoPlayback();
    }
  });

  var carousels = document.querySelectorAll("[data-carousel]");
  carousels.forEach(function (carousel) {
    var slides = carousel.querySelectorAll(".carousel-slide");
    var prevBtn = carousel.querySelector(".carousel-prev");
    var nextBtn = carousel.querySelector(".carousel-next");
    var counterEl = carousel.querySelector("[data-carousel-counter]");
    var dotsContainer = carousel.querySelector("[data-carousel-dots]");
    var glitchOverlay = carousel.querySelector(".tv-glitch-overlay");
    var currentIndex = 0;

    /* Génération automatique des pastilles selon le nombre de slides */
    var dots = [];
    if (dotsContainer) {
      dotsContainer.innerHTML = "";
      slides.forEach(function (_, idx) {
        var dotBtn = document.createElement("button");
        dotBtn.type = "button";
        dotBtn.className = idx === 0 ? "carousel-dot is-active" : "carousel-dot";
        dotBtn.setAttribute("data-slide-to", String(idx));
        dotBtn.setAttribute("aria-label", "Afficher le média " + (idx + 1));
        dotsContainer.appendChild(dotBtn);
        dots.push(dotBtn);
      });
    } else {
      dots = Array.prototype.slice.call(carousel.querySelectorAll(".carousel-dot"));
    }

    function showSlide(index, withGlitch) {
      if (slides.length === 0) return;
      var nextIndex = (index + slides.length) % slides.length;
      if (withGlitch && nextIndex !== currentIndex) {
        triggerTvGlitchEffect(glitchOverlay);
      }
      currentIndex = nextIndex;

      slides.forEach(function (slide, idx) {
        if (idx === currentIndex) {
          slide.classList.add("is-active");
          var vid = slide.querySelector("video");
          if (vid) {
            vid.play().catch(function () {});
          }
        } else {
          slide.classList.remove("is-active");
          var otherVid = slide.querySelector("video");
          if (otherVid) {
            otherVid.pause();
          }
        }
      });

      dots.forEach(function (dot, idx) {
        if (idx === currentIndex) {
          dot.classList.add("is-active");
        } else {
          dot.classList.remove("is-active");
        }
      });

      if (counterEl) {
        counterEl.textContent = formatIndex(currentIndex + 1) + " / " + formatIndex(slides.length);
      }

      return currentIndex;
    }

    var controller = {
      getSlides: function () {
        return slides;
      },
      getCurrentIndex: function () {
        return currentIndex;
      },
      step: function (delta, withGlitch) {
        return showSlide(currentIndex + delta, withGlitch);
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        showSlide(currentIndex - 1, true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        showSlide(currentIndex + 1, true);
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function (e) {
        e.stopPropagation();
        showSlide(idx, true);
      });
    });

    slides.forEach(function (slide, idx) {
      slide.addEventListener("click", function (e) {
        openWireframeLightbox(controller, idx, e);
      });
    });

    showSlide(0, false);
  });

  /* ------------------------------------------------------------------------
     5B. MODALE OVERLAY "PLUS SUR MOI" (Section Contact)
     ------------------------------------------------------------------------ */
  var aboutModal = document.getElementById("about-modal");
  var aboutModalOpenBtn = document.getElementById("about-modal-open");
  var aboutModalCloseBtn = document.getElementById("about-modal-close");
  var aboutModalBackdrop = document.getElementById("about-modal-backdrop");

  function openAboutModal() {
    if (!aboutModal) return;
    aboutModal.classList.add("is-open");
    aboutModal.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("about-modal-open");
    document.body.classList.add("about-modal-open");
  }

  function closeAboutModal() {
    if (!aboutModal) return;
    aboutModal.classList.remove("is-open");
    aboutModal.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("about-modal-open");
    document.body.classList.remove("about-modal-open");
  }

  if (aboutModalOpenBtn) {
    aboutModalOpenBtn.addEventListener("click", openAboutModal);
  }

  if (aboutModalCloseBtn) {
    aboutModalCloseBtn.addEventListener("click", closeAboutModal);
  }

  if (aboutModalBackdrop) {
    aboutModalBackdrop.addEventListener("click", closeAboutModal);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && aboutModal && aboutModal.classList.contains("is-open")) {
      closeAboutModal();
    }
  });

  /* ------------------------------------------------------------------------
     6. CURSEUR SPRAY & TRAÎNÉE DE PEINTURE ROUGE JET SET RADIO (#BC002C)
     ------------------------------------------------------------------------ */
  var cursorDot = document.getElementById("cursor-dot");
  var trailCanvas = document.getElementById("cursor-trail");
  var supportsFinePointer = window.matchMedia("(pointer: fine)").matches;

  if (cursorDot && trailCanvas && supportsFinePointer) {
    var ctx = trailCanvas.getContext("2d");
    var points = [];
    var maxPoints = 24;
    var mouseX = -100;
    var mouseY = -100;
    var isMouseActive = false;
    var isTrailRunning = false;

    function resizeCanvas() {
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function animateTrail() {
      ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

      if (points.length > 1) {
        for (var i = 1; i < points.length; i++) {
          var ratio = i / points.length;
          ctx.beginPath();
          ctx.moveTo(points[i - 1].x, points[i - 1].y);
          ctx.lineTo(points[i].x, points[i].y);
          ctx.strokeStyle = "rgba(188, 0, 44, " + (ratio * 0.9).toFixed(2) + ")";
          ctx.lineWidth = ratio * 10;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke();
        }
      }

      if (points.length > 0) {
        points.shift();
        requestAnimationFrame(animateTrail);
      } else {
        isTrailRunning = false;
      }
    }

    window.addEventListener("mousemove", function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + "px";
      cursorDot.style.top = mouseY + "px";

      if (!isMouseActive) {
        isMouseActive = true;
        cursorDot.classList.add("is-visible");
      }

      points.push({ x: mouseX, y: mouseY });
      if (points.length > maxPoints) {
        points.shift();
      }

      if (!isTrailRunning) {
        isTrailRunning = true;
        requestAnimationFrame(animateTrail);
      }
    });

    var interactiveElements = document.querySelectorAll("a, button, .carousel-slide");
    interactiveElements.forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        cursorDot.classList.add("is-hover");
      });
      el.addEventListener("mouseleave", function () {
        cursorDot.classList.remove("is-hover");
      });
    });
  }
});
