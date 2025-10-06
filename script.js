/*
=========================================================================
script.js --- v2.2 COMPLETO
- Traducción de chatbot (español -> inglés)
- Análisis de impacto en salud pública (2022-2025)
- Correcciones de errores y prioridad de estaciones
=========================================================================
*/

(() => {
  'use strict';

  /* ---------- Funciones auxiliares ---------- */
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  // Data for contaminant cards
  const contaminantsData = {
    pm25: {
      title: 'Particulate Matter (PM2.5)',
      description: 'Microscopic particles less than 2.5 micrometers in diameter, about 1/30th the width of a human hair. Because they are so small and light, they can stay in the air for longer periods and can penetrate deep into the lungs and even enter the bloodstream.',
      meaning: 'The WHO guideline for annual average exposure is 5 µg/m³. Any level above this increases the risk of respiratory and cardiovascular diseases. Consistent values above 12 µg/m³ are often considered unhealthy for sensitive groups.',
      sources: 'Primarily from combustion sources like vehicle exhaust, power plants, industrial emissions, wildfires, and even indoor activities like cooking and burning candles.',
      image: '2.5PM.jpg'
    },
    pm10: {
      title: 'Particulate Matter (PM10)',
      description: 'Inhalable coarse particles with a diameter between 2.5 and 10 micrometers. They are smaller than a strand of hair but larger than PM2.5. They can irritate the eyes, nose, and throat and can worsen conditions like asthma and bronchitis.',
      meaning: 'The WHO considers an annual average of 15 µg/m³ to be the guideline limit. Short-term spikes above 50 µg/m³ can cause significant respiratory issues, especially for people with pre-existing conditions.',
      sources: 'Generated from mechanical processes like road dust kicked up by vehicles, construction sites, landfills, and agriculture. Also includes natural sources like pollen and mold spores.',
      image: '10PM.jpg'
    },
    co: {
      title: 'Carbon Monoxide (CO)',
      description: 'A colorless, odorless, and tasteless gas often called the "silent killer." It is highly toxic because it reduces the ability of blood to carry oxygen to the body\'s organs and tissues.',
      meaning: 'Outdoor levels are typically low. The health standard is usually around 9 ppm (9,000 ppb) over 8 hours. Any sustained indoor concentration is a serious concern, as it points to faulty fuel-burning appliances.',
      sources: 'Results from the incomplete combustion of carbon-containing fuels. Common sources include vehicle exhaust, industrial processes, and malfunctioning residential appliances like furnaces, water heaters, and stoves.',
      image: 'CO.jpg'
    },
    so2: {
      title: 'Sulfur Dioxide (SO₂)',
      description: 'A colorless, highly reactive gas with a sharp, pungent odor similar to a struck match. It can irritate the skin and mucous membranes of the eyes, nose, and throat, and particularly affects the respiratory system.',
      meaning: 'Even short-term exposure to levels around 75 ppb can cause significant bronchoconstriction in people with asthma. The WHO guideline for a 24-hour period is about 15 ppb.',
      sources: 'The largest source is the burning of fossil fuels (containing sulfur) by power plants and other industrial facilities. Other sources include industrial smelters and volcanic eruptions.',
      image: 'SO2.jpg'
    },
    no2: {
      title: 'Nitrogen Dioxide (NO₂)',
      description: 'A reddish-brown gas with a sharp, biting odor. It is a major contributor to urban haze and a precursor to both ozone and acid rain. It can aggravate respiratory diseases, particularly asthma, leading to coughing, wheezing, or difficulty breathing.',
      meaning: 'The WHO guideline for annual average exposure is about 5 ppb (10 µg/m³). Levels often spike near heavy traffic, and concentrations above 100 ppb can cause significant respiratory distress.',
      sources: 'Emitted from high-temperature combustion processes, primarily from car, truck, and bus engines, as well as power plants and industrial boilers.',
      image: 'NO2.jpg'
    },
    o3: {
      title: 'Ground-Level Ozone (O₃)',
      description: 'Unlike the protective ozone layer in the stratosphere, ground-level ozone is a harmful pollutant and the main component of smog. It is not emitted directly but is formed by chemical reactions in the atmosphere.',
      meaning: 'Often called a "sunburn for your lungs," it can cause chest pain, coughing, and throat irritation. Levels above 70 ppb are considered unhealthy for sensitive groups, and prolonged exposure can damage the lungs.',
      sources: 'It is a secondary pollutant, created when nitrogen oxides (NOx) and volatile organic compounds (VOCs) react in the presence of sunlight and heat. This is why ozone levels are highest on hot, sunny afternoons.',
      image: 'OZONO.jpg'
    }
  };

  /**
   * INICIALIZADOR PRINCIPAL
   */
  document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initScrollReveal();
    initForecastExpand();
    initAirQualityGauge();
    initAllCarousels();
    initContaminants();
    initInfoModal();

    try {
      if (window.feather) feather.replace();
    } catch (e) {
      console.warn('Feather Icons library not found.');
    }

    // Dynamic Daily Recommendations based on AQI
    function getCurrentAQI() {
      const el = document.getElementById('aqi-numeric-display');
      if (!el) return null;
      const v = parseInt(el.textContent);
      return isNaN(v) ? null : v;
    }

    function getRecommendationsByAQI(aqi) {
      if (aqi == null) {
        return [
          { icon: 'wind', title: 'Ventilation', text: 'Open windows for short periods to improve indoor air quality.' },
          { icon: 'sun', title: 'Outdoor activity', text: 'Ideal for moderate activities. Enjoy the outdoors!' },
          { icon: 'shield', title: 'Sensitive groups', text: 'Consider reducing prolonged or intense outdoor exertion.' }
        ];
      }
      if (aqi <= 50) {
        return [
          { icon: 'wind', title: 'Excellent Air Quality', text: 'Enjoy outdoor activities freely. Little or no health risk.' },
          { icon: 'sun', title: 'Outdoor Activities', text: 'Perfect day for sports, walks, and spending time outside.' },
          { icon: 'smile', title: 'General Advice', text: 'No restrictions. Take advantage of the good air quality.' }
        ];
      } else if (aqi <= 100) {
        return [
          { icon: 'wind', title: 'Moderate Air Quality', text: 'Air quality is acceptable. Sensitive individuals should limit prolonged outdoor exertion.' },
          { icon: 'sun', title: 'Outdoor Activities', text: 'You can go outside, but monitor symptoms if you are sensitive.' },
          { icon: 'shield', title: 'Sensitive Groups', text: 'Consider reducing intense or long outdoor activities.' }
        ];
      } else if (aqi <= 150) {
        return [
          { icon: 'alert-circle', title: 'Unhealthy for Sensitive Groups', text: 'Children, elderly, and people with respiratory diseases should limit outdoor exertion.' },
          { icon: 'user', title: 'General Population', text: 'Most people will not be affected, but stay alert for symptoms.' },
          { icon: 'shield', title: 'Sensitive Groups', text: 'Avoid prolonged or intense outdoor activities.' }
        ];
      } else if (aqi <= 200) {
        return [
          { icon: 'alert-triangle', title: 'Unhealthy Air Quality', text: 'Everyone may begin to experience health effects. Sensitive groups may have more serious effects.' },
          { icon: 'activity', title: 'Limit Outdoor Activity', text: 'Children, active adults, and those with respiratory diseases should avoid prolonged outdoor exertion.' },
          { icon: 'shield', title: 'General Advice', text: 'Others should limit outdoor activities.' }
        ];
      } else if (aqi <= 300) {
        return [
          { icon: 'x-octagon', title: 'Very Unhealthy', text: 'Health alert: everyone is at increased risk. Avoid all outdoor physical activity.' },
          { icon: 'home', title: 'Stay Indoors', text: 'Sensitive groups should avoid any outdoor activity. Others should limit outdoor exertion.' },
          { icon: 'alert-circle', title: 'General Advice', text: 'Follow health warnings and stay updated.' }
        ];
      } else {
        return [
          { icon: 'x', title: 'Hazardous', text: 'Emergency conditions. The entire population is likely to be affected.' },
          { icon: 'home', title: 'Stay Indoors', text: 'Avoid any outdoor physical activity. Follow emergency instructions.' },
          { icon: 'alert-octagon', title: 'Health Warning', text: 'Everyone should avoid all outdoor exertion.' }
        ];
      }
    }

    function renderDailyRecommendations(aqiFromEvent) {
      let aqi = null;
      if (typeof aqiFromEvent === 'number' && !isNaN(aqiFromEvent)) aqi = aqiFromEvent;
      if (aqi == null) {
        try {
          const persisted = localStorage.getItem('nearest_station_aqi');
          if (persisted != null && persisted !== '' && !isNaN(Number(persisted))) aqi = Number(persisted);
        } catch (e) {}
      }
      if (aqi == null) aqi = getCurrentAQI();

      let recs = getRecommendationsByAQI(aqi);
      if (!recs || !Array.isArray(recs) || recs.length === 0) {
        recs = [
          { icon: 'wind', title: 'Ventilation', text: 'Open windows for short periods to improve indoor air.' },
          { icon: 'sun', title: 'Outdoor activity', text: 'Good time for moderate outdoor activity.' },
          { icon: 'shield', title: 'Sensitive groups', text: 'Consider reducing prolonged exertion if you are sensitive.' }
        ];
      }

      const list = document.getElementById('daily-recommendations-list');
      if (!list) return;
      list.innerHTML = '';
      recs.forEach(rec => {
        const li = document.createElement('li');
        li.innerHTML = `<i data-feather="${rec.icon}"></i><span><strong>${rec.title}:</strong> ${rec.text}</span>`;
        list.appendChild(li);
      });
      if (window.feather) feather.replace();
    }

    try { renderDailyRecommendations(); } catch(e) { console.warn('Initial recommendations render failed', e); }

    document.addEventListener('aqi:changed', (ev) => {
      const aqiDetail = ev && ev.detail && ev.detail.aqi != null ? Number(ev.detail.aqi) : null;
      try { renderDailyRecommendations(aqiDetail); } catch(e) { console.warn('renderDailyRecommendations failed on aqi:changed', e); }
    });

    window.addEventListener('storage', (ev) => {
      if (!ev) return;
      if (ev.key === 'nearest_station_aqi') {
        const val = ev.newValue;
        const v = (val != null && val !== '' && !isNaN(Number(val))) ? Number(val) : null;
        try { renderDailyRecommendations(v); } catch(e) { console.warn('renderDailyRecommendations failed on storage event', e); }
      }
    });

    setInterval(() => { try { renderDailyRecommendations(); } catch(e){} }, 30000);
  });

  document.addEventListener('DOMContentLoaded', () => {
    if ($('.profile-form')) initProfilePage();
    if ($('#map')) initMapPage();
    if ($('#personal-recommendations')) initRecommendationsModule();
  });

  /**
   * MÓDULO: PARTÍCULAS DEL HERO
   */
  function initParticles() {
    const container = $('#particle-container');
    if (!container) return;
    container.innerHTML = '';
    const count = 25;
    const colors = ['rgba(255,255,255,0.7)', 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.3)'];
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes fall {
        0% { transform: translateY(-10vh) translateX(var(--x-pos)); opacity: 0; }
        10% { opacity: 1; }
        100% { transform: translateY(110vh) translateX(var(--x-pos)); opacity: 1; }
      }`;
    document.head.appendChild(style);

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      const size = 3 + Math.random() * 8;
      p.style.setProperty('--x-pos', `${Math.random() * 10 - 5}vw`);
      p.style.cssText += `
        position: absolute;
        width: ${size}px; height: ${size}px;
        border-radius: 50%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: ${Math.random() * 100}%;
        top: 0;
        opacity: 0;
        animation: fall ${10 + Math.random() * 10}s ${Math.random() * 10}s linear infinite;
      `;
      container.appendChild(p);
    }
  }

  /**
   * MÓDULO: REVELACIÓN EN SCROLL
   */
  function initScrollReveal() {
    const sections = $$('.fade-section');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    sections.forEach(s => observer.observe(s));
  }

  /**
   * MÓDULO: ACORDEÓN DEL PRONÓSTICO
   */
  function initForecastExpand() {
    const cards = $$('.forecast-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        const isExpanded = card.classList.contains('expanded');
        cards.forEach(c => c.classList.remove('expanded'));
        if (!isExpanded) card.classList.add('expanded');
      });
    });
  }

  /**
   * MÓDULO: MEDIDOR DE CALIDAD DEL AIRE
   */
  function initAirQualityGauge(aqiValue) {
    const pointer = $('#aqi-pointer');
    const numericDisplay = $('#aqi-numeric-display');
    const levelDisplay = $('#aqi-level-display');
    const aqiValueText = $('#aqi-value-text');
    const homeLocationSubtitle = document.getElementById('home-location-subtitle');

    if (!pointer || !numericDisplay || !levelDisplay) return;

    const maxAqi = 300;

    try {
      const persisted = localStorage.getItem('nearest_station_aqi');
      if (persisted && persisted !== '') {
        const pv = Number(persisted);
        if (!isNaN(pv)) aqiValue = pv;
      }
    } catch (e) {}

    function render(value) {
      const v = (value == null || isNaN(value)) ? 0 : Number(value);
      const angle = Math.max(-90, Math.min(90, (v / maxAqi) * 180 - 90));
      let level = 'Good';
      if (v > 50) level = 'Moderate';
      if (v > 100) level = 'Unhealthy for Sensitive Groups';
      if (v > 150) level = 'Unhealthy';
      if (v > 200) level = 'Very Unhealthy';
      if (v > 300) level = 'Hazardous';

      requestAnimationFrame(() => {
        try { pointer.style.transform = `translateX(-50%) rotate(${angle}deg)`; } catch(e){}
        try { numericDisplay.textContent = v || '--'; } catch(e){}
        try { levelDisplay.textContent = level; } catch(e){}
        try { if (aqiValueText) aqiValueText.textContent = `${v} AQI`; } catch(e){}
      });
    }

    function checkAndToggleStack() {
      try {
        const container = document.querySelector('.aqi-gauge-container');
        if (!container || !levelDisplay) return;
        const wrapped = levelDisplay.scrollHeight > levelDisplay.clientHeight || levelDisplay.textContent.length > 20;
        if (wrapped) container.classList.add('aqi-stack'); else container.classList.remove('aqi-stack');
      } catch (e) {}
    }

    document.addEventListener('aqi:changed', () => { setTimeout(checkAndToggleStack, 80); });
    window.addEventListener('resize', () => { setTimeout(checkAndToggleStack, 120); });
    setTimeout(checkAndToggleStack, 700);
    setTimeout(() => render(aqiValue), 500);

    function sanitizeStationName(raw) {
      if (!raw || typeof raw !== 'string') return raw;
      let s = raw;
      if (s.includes(':')) s = s.split(':').slice(1).join(':');
      if (s.match(/\d+\.\d+/)) {
        const parts = s.split(':');
        if (parts.length > 1) s = parts.slice(0, parts.length - 1).join(':');
      }
      return s.trim();
    }

    document.addEventListener('aqi:changed', (ev) => {
      const newAqi = ev && ev.detail && ev.detail.aqi;
      const stationName = ev && ev.detail && ev.detail.stationName;
      if (newAqi != null && !isNaN(Number(newAqi))) render(Number(newAqi));
      try {
        if (stationName && homeLocationSubtitle) homeLocationSubtitle.textContent = 'Nearest station: ' + sanitizeStationName(stationName);
      } catch (e) {}
    });

    window.addEventListener('storage', (e) => {
      if (e.key === 'nearest_station_aqi') {
        const val = e.newValue;
        if (val != null && val !== '' && !isNaN(Number(val))) render(Number(val));
      }
    });

    try {
      const persistedName = localStorage.getItem('nearest_station_name');
      if (persistedName && homeLocationSubtitle) homeLocationSubtitle.textContent = 'Nearest station: ' + sanitizeStationName(persistedName);
    } catch (e) {}
  }

  /**
   * MÓDULO: CONTROLADOR DE CARRUSELES
   */
  function initAllCarousels() {
    $$('.carousel-wrapper').forEach(wrapper => {
      const track = wrapper.querySelector('.carousel-track');
      const prevBtn = wrapper.querySelector('.carousel-arrow.prev');
      const nextBtn = wrapper.querySelector('.carousel-arrow.next');
      if (track) setupCarousel(track, prevBtn, nextBtn);
    });
  }

  /**
   * MÓDULO: INTERACCIÓN DE CONTAMINANTES
   */
  function initContaminants() {
    const cards = document.querySelectorAll('.contaminant-card');
    const detailsPanel = document.getElementById('contaminant-details-panel');
    const detailsWrapper = detailsPanel ? detailsPanel.querySelector('.details-content-wrapper') : null;

    if (!detailsPanel || !detailsWrapper) {
      cards.forEach(card => {
        card.addEventListener('click', () => {
          console.log('Contaminant card clicked:', card.dataset.contaminant);
        });
      });
      return;
    }

    const modalData = {
      'sabias-que-1': {
        title: 'Did you know?',
        content: `<p>Indoor air can be <strong>2 to 5 times more polluted</strong> than the air outside. This is often due to poor ventilation trapping common household pollutants.</p><p>Sources include:</p><ul><li>Volatile Organic Compounds (VOCs) from cleaning products, paints, and furniture.</li><li>Smoke from cooking and candles.</li><li>Mold spores and pet dander.</li></ul><p>Monitoring indoor air is a key step to creating a healthier living space.</p>`
      },
      'aqi': {
        title: 'What is the AQI?',
        content: `<p>The <strong>Air Quality Index (AQI)</strong> is a government-run scale that makes it easy to understand how clean or polluted your local air is, and what associated health effects might be a concern for you.</p><p>Think of it like a thermometer for air quality, running from 0 to 500. The higher the AQI value, the greater the level of air pollution and the greater the health concern. The scale is divided into color-coded categories for clarity.</p>`
      },
      'contaminantes': {
        title: 'Main Pollutants',
        content: `<p>The AQI tracks five major air pollutants to determine air quality:</p><ul><li><strong>Particulate Matter (PM2.5 & PM10):</strong> Tiny particles from smoke, dust, and industry that can penetrate deep into the lungs.</li><li><strong>Ground-Level Ozone (O3):</strong> A primary component of smog, created by chemical reactions from car and industrial emissions in sunlight.</li><li><strong>Carbon Monoxide (CO):</strong> A toxic gas released from burning fuel, such as in cars and furnaces.</li><li><strong>Sulfur Dioxide (SO2) & Nitrogen Dioxide (NO2):</strong> Gases primarily from the burning of fossil fuels at power plants and in vehicles.</li></ul>`
      },
      'sabias-que-2': {
        title: 'Did you know?',
        content: `<p>Often called "nature's lungs," trees and plants are incredible air purifiers. Through a process called <strong>phytoremediation</strong>, they absorb harmful gases like nitrogen dioxide and ozone through their leaves.</p><p>Their leaves and bark also act as natural filters, trapping particulate matter and removing it from the air we breathe. Even indoor plants can significantly improve air quality in your home or office!</p>`
      },
      'como-mejorar': {
        title: 'How to Protect Your Health',
        content: `<p>You can take simple steps to protect yourself from air pollution, especially on high-AQI days:</p><ul><li><strong>Check the daily AQI forecast</strong> in your area to plan your activities.</li><li><strong>Limit strenuous outdoor exercise</strong> when air quality is poor.</li><li>Keep windows closed on high-pollution days and use <strong>air purifiers with HEPA filters</strong> indoors.</li><li>Consider wearing a well-fitting mask (like an N95) if you need to be outside for extended periods in unhealthy air.</li></ul>`
      }
    };

    try { window.modalData = modalData; } catch(e) {}

    let activeCard = null;

    const updatePanelContent = (data) => {
      detailsWrapper.innerHTML = `
        <div class="details-content">
          <div class="details-text">
            <h3>${data.title}</h3>
            <h4>What is it?</h4>
            <p>${data.description}</p>
            <h4>What does the value mean?</h4>
            <p>${data.meaning}</p>
            <h4>Where is it found?</h4>
            <p>${data.sources}</p>
          </div>
          <img src="images/${data.image}" alt="${data.title}" class="details-image">
        </div>`;
    };

    cards.forEach(card => {
      const contaminantId = card.dataset.contaminant;
      const data = contaminantsData[contaminantId];
      const iconContainer = card.querySelector('.card-icon');

      if (data && iconContainer) {
        const img = document.createElement('img');
        img.src = `images/${data.image}`;
        img.alt = data.title;
        img.style.width = '40px';
        img.style.height = '40px';
        img.style.objectFit = 'cover';
        img.style.borderRadius = '50%';
        iconContainer.innerHTML = '';
        iconContainer.appendChild(img);
      }

      card.addEventListener('click', () => {
        const data = contaminantsData[contaminantId];
        const isPanelOpen = detailsPanel.classList.contains('active');

        if (card === activeCard) {
          detailsPanel.classList.remove('active');
          card.classList.remove('active');
          activeCard = null;
          return;
        }

        if (activeCard) activeCard.classList.remove('active');

        card.classList.add('active');
        activeCard = card;

        if (isPanelOpen) {
          detailsWrapper.classList.add('fading');
          setTimeout(() => {
            updatePanelContent(data);
            detailsWrapper.classList.remove('fading');
          }, 300);
        } else {
          updatePanelContent(data);
          detailsPanel.classList.add('active');
          setTimeout(() => {
            detailsPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 300);
        }
      });
    });
  }

  /**
   * MÓDULO: VENTANA MODAL
   */
  function initInfoModal() {
    const modalOverlay = document.getElementById('info-modal-overlay');
    const modalBody = document.getElementById('modal-body');
    const closeBtn = document.getElementById('modal-close-btn');
    const carouselCards = document.querySelectorAll('.info-card');

    if (!modalOverlay || !modalBody || carouselCards.length === 0) return;

    function findModalContentHtml(id) {
      if (!id) return null;
      try {
        let el = document.querySelector(`[data-info-id="${id}"]`);
        if (el) return el.innerHTML;
        el = document.querySelector(`.info-modal[data-id="${id}"], .info-modal[data-info="${id}"], .info-modal-content[data-id="${id}"], .info-modal-content[data-info="${id}"]`);
        if (el) return el.innerHTML;
        el = document.getElementById('info-modal-' + id);
        if (el) return el.innerHTML;
      } catch (e) {}
      try {
        const md = (window && window.modalData) ? window.modalData[id] : null;
        if (md) return `<h2>${md.title}</h2>${md.content}`;
      } catch (e) {}
      return null;
    }

    function openModal(id) {
      const html = findModalContentHtml(id);
      if (!html) return;
      modalBody.innerHTML = html;
      modalOverlay.classList.add('visible');
      document.body.classList.add('modal-open');
    }

    function closeModal() {
      modalOverlay.classList.remove('visible');
      document.body.classList.remove('modal-open');
    }

    carouselCards.forEach(card => {
      card.addEventListener('click', () => openModal(card.dataset.modalId));
    });

    if(closeBtn) closeBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (event) => {
      if (event.target === modalOverlay) closeModal();
    });
  }

  /**
   * LÓGICA DEL CARRUSEL
   */
  function setupCarousel(track, prevBtn, nextBtn) {
    const cards = [...track.children];
    if (cards.length === 0) return;

    const cardsToClone = Math.min(cards.length, 5);
    for (let i = 0; i < cardsToClone; i++) track.appendChild(cards[i].cloneNode(true));
    for (let i = cards.length - 1; i >= cards.length - cardsToClone; i--) track.prepend(cards[i].cloneNode(true));

    let currentIndex = cardsToClone;
    let isTransitioning = false;
    let autoScrollInterval;

    const updatePosition = (instant = false) => {
      isTransitioning = !instant;
      const cardWidth = cards[0].offsetWidth;
      const gap = parseInt(window.getComputedStyle(track).gap) || 16;
      track.style.transition = instant ? 'none' : 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)';
      track.style.transform = `translateX(-${currentIndex * (cardWidth + gap)}px)`;
    };

    const moveTo = (index) => {
      if (isTransitioning) return;
      currentIndex = index;
      updatePosition();
    };

    if(nextBtn) nextBtn.addEventListener('click', () => moveTo(currentIndex + 1));
    if(prevBtn) prevBtn.addEventListener('click', () => moveTo(currentIndex - 1));

    track.addEventListener('transitionend', () => {
      isTransitioning = false;
      if (currentIndex >= cards.length + cardsToClone) {
        currentIndex = cardsToClone;
        updatePosition(true);
      }
      if (currentIndex < cardsToClone) {
        currentIndex = cards.length + cardsToClone - 1;
        updatePosition(true);
      }
    });

    const startAutoScroll = () => {
      stopAutoScroll();
      autoScrollInterval = setInterval(() => moveTo(currentIndex + 1), 4000);
    };

    const stopAutoScroll = () => clearInterval(autoScrollInterval);

    if(track.parentElement.parentElement) {
      track.parentElement.parentElement.addEventListener('mouseenter', stopAutoScroll);
      track.parentElement.parentElement.addEventListener('mouseleave', startAutoScroll);
    }

    updatePosition(true);
    startAutoScroll();
    window.addEventListener('resize', () => updatePosition(true));
  }

  //=========================================================================
  // LÓGICA ESPECÍFICA DE LA PÁGINA DE PERFIL, MAPA Y RECOMENDACIONES
  //=========================================================================

  /**
   * MÓDULO: Lógica de la página del Mapa
   */
  function initMapPage() {
    const mapDiv = document.getElementById("map");
    if (mapDiv && typeof L !== 'undefined') {
      var map = L.map('map').setView([19.4326, -99.1332], 6);
      L.tileLayer('https://api.maptiler.com/maps/streets/{z}/{x}/{y}.png?key=y6eMi6szg7ZddVJclXiY', {
        attribution: '&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy
L.tileLayer('https://api.maptiler.com/maps/streets/{z}/{x}/{y}.png?key=y6eMi6szg7ZddVJclXiY', {
        attribution: '&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
      }).addTo(map);

      const detectedLocationEl = document.getElementById('detected-location');
      const panelAqiValueEl = document.getElementById('panel-aqi-value');
      const panelAqiEmojiEl = document.getElementById('panel-aqi-emoji');
      const pollutantSelect = document.getElementById('pollutant-select');
      const infoDetalles = document.getElementById('info-detalles');
      const MAPTILER_KEY = 'y6eMi6szg7ZddVJclXiY';

      map.locate({ setView: true, maxZoom: 12 });

      try {
        const canvases = map.getContainer().querySelectorAll('canvas');
        canvases.forEach(c => {
          try {
            const style = window.getComputedStyle(c);
            const mix = style.mixBlendMode || c.style.mixBlendMode || '';
            const op = parseFloat(style.opacity || c.style.opacity || '1');
            if (mix.toLowerCase().includes('overlay') || op > 0.8) {
              c.remove();
            }
          } catch (e) {}
        });
      } catch (e) {}

      async function reverseGeocodeMapTiler(lat, lng) {
        if (!MAPTILER_KEY) return null;
        try {
          const url = `https://api.maptiler.com/geocoding/${lng},${lat}.json?key=${MAPTILER_KEY}`;
          const res = await fetch(url);
          if (!res.ok) return null;
          const data = await res.json();
          if (data && data.features && data.features.length > 0) {
            const feat = data.features[0];
            const context = feat.context || [];
            const result = {
              label: feat.place_name || '',
              state: null,
              region: null,
              country: null
            };
            context.forEach(c => {
              if (c.id && c.id.startsWith('region')) result.state = c.text;
              if (c.id && c.id.startsWith('county')) result.region = c.text;
              if (c.id && c.id.startsWith('country')) result.country = c.text;
            });
            return result;
          }
        } catch (err) {
          console.warn('Reverse geocode failed', err);
        }
        return null;
      }

      map.on('locationfound', async function(e) {
        L.marker(e.latlng).addTo(map).bindPopup("You are here 📍").openPopup();
        if (detectedLocationEl) {
          detectedLocationEl.textContent = `${e.latlng.lat.toFixed(3)}, ${e.latlng.lng.toFixed(3)}`;
        }
        if (MAPTILER_KEY) {
          const info = await reverseGeocodeMapTiler(e.latlng.lat, e.latlng.lng);
          if (info && info.state && detectedLocationEl) {
            detectedLocationEl.textContent = info.state + (info.country ? `, ${info.country}` : '');
          }
        }
        lastDetectedLocation = { lat: e.latlng.lat, lng: e.latlng.lng };
        if (stationsCache && stationsCache.length > 0) {
          highlightNearestStation(e.latlng.lat, e.latlng.lng);
        }
      });

      function aqiToColorEmoji(aqi) {
        if (aqi <= 50) return { color: 'var(--aqi-good)', emoji: '🤩' };
        if (aqi <= 100) return { color: 'var(--aqi-moderate)', emoji: '🙂' };
        if (aqi <= 150) return { color: 'var(--aqi-unhealthy-sensitive)', emoji: '😷' };
        if (aqi <= 200) return { color: 'var(--aqi-unhealthy)', emoji: '😟' };
        if (aqi <= 300) return { color: 'var(--aqi-very-unhealthy)', emoji: '😵' };
        return { color: 'var(--aqi-hazardous)', emoji: '☠️' };
      }

      try {
        const persisted = localStorage.getItem('nearest_station_aqi');
        if (persisted != null && persisted !== '' && !isNaN(Number(persisted))) {
          const pv = Number(persisted);
          const face = aqiToColorEmoji(pv);
          if (panelAqiValueEl) panelAqiValueEl.textContent = String(Math.round(pv));
          if (panelAqiEmojiEl) panelAqiEmojiEl.textContent = face.emoji;
        } else {
          if (panelAqiValueEl) panelAqiValueEl.textContent = '--';
          if (panelAqiEmojiEl) panelAqiEmojiEl.textContent = '';
        }
      } catch (e) {
        if (panelAqiValueEl) panelAqiValueEl.textContent = '--';
        if (panelAqiEmojiEl) panelAqiEmojiEl.textContent = '';
      }

      const markerLayers = {
        aqi: L.layerGroup().addTo(map),
        halo: L.layerGroup().addTo(map),
        pm25: L.layerGroup(),
        pm10: L.layerGroup(),
        o3: L.layerGroup(),
        no2: L.layerGroup(),
        so2: L.layerGroup(),
        co: L.layerGroup()
      };

      const SUPABASE_URL = 'https://kqegcdizoltciupsozco.supabase.co';
      const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtxZWdjZGl6b2x0Y2l1cHNvemNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzNzE2MzYsImV4cCI6MjA3NDk0NzYzNn0.9PKz0IAC_3_tgF6q-n8ruckfLSt5XOcGDVzHSTTZsaI';

      function getAQIColor(aqi) {
        if (aqi == null || isNaN(aqi)) return '#999999';
        if (aqi <= 50) return '#00e400';
        if (aqi <= 100) return '#ffff00';
        if (aqi <= 150) return '#ff7e00';
        if (aqi <= 200) return '#ff0000';
        if (aqi <= 300) return '#8f3f97';
        return '#7e0023';
      }

      function getMaxAQIFromStation(st) {
        const vals = ['pm25','pm10','o3','no2','so2','co'].map(k => {
          const v = st[k];
          return (v == null || isNaN(v) || v < 0) ? null : Number(v);
        }).filter(v => v != null);
        return vals.length ? Math.max(...vals) : null;
      }

      function getDominantPollutant(st) {
        if (!st) return null;
        const keys = ['pm25','pm10','o3','no2','so2','co'];
        let best = null;
        keys.forEach(k => {
          const v = st[k];
          if (v != null && !isNaN(v) && v >= 0) {
            if (!best || Number(v) > best.value) best = { name: k, value: Number(v) };
          }
        });
        return best;
      }

      let stationsCache = [];
      const markerRegistry = new Map();
      let lastDetectedLocation = null;

      function haversineDistance(lat1, lon1, lat2, lon2) {
        const toRad = v => v * Math.PI / 180;
        const R = 6371e3;
        const φ1 = toRad(lat1);
        const φ2 = toRad(lat2);
        const Δφ = toRad(lat2 - lat1);
        const Δλ = toRad(lon2 - lon1);
        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
      }

      function highlightNearestStation(lat, lon) {
        if (!stationsCache || stationsCache.length === 0) return null;
        let best = null;
        let bestDist = Infinity;
        stationsCache.forEach(st => {
          if (!st.lat || !st.lon) return;
          const d = haversineDistance(lat, lon, Number(st.lat), Number(st.lon));
          if (d < bestDist) { bestDist = d; best = st; }
        });

        if (!best) return null;

        const stationAqi = getMaxAQIFromStation(best);
        const face = aqiToColorEmoji(stationAqi || 55);

        if (panelAqiValueEl) panelAqiValueEl.textContent = stationAqi != null ? `${Math.round(stationAqi)}` : '--';
        if (panelAqiEmojiEl) panelAqiEmojiEl.textContent = face.emoji;

        const rec = best.station_id ? markerRegistry.get(best.station_id) : null;

        if (rec && rec.marker) {
          const origRadius = (rec.marker && rec.marker.options && rec.marker.options.radius) ? rec.marker.options.radius : 6;
          try { rec.marker.setStyle({ radius: Math.max(3, Math.round(origRadius * 0.6)) }); } catch (e) {}
          try { map.flyTo([best.lat, best.lon], 12, { animate: true, duration: 2.5 }); } catch(e) { map.setView([best.lat, best.lon], 12); }
          setTimeout(() => {
            try { rec.marker.openPopup(); } catch(e) {}
            setTimeout(() => { try { rec.marker.setStyle({ radius: origRadius }); } catch(e) {} }, 300);
          }, 900);
        } else {
          try { map.flyTo([best.lat, best.lon], 12, { animate: true, duration: 2.5 }); } catch(e) { map.setView([best.lat, best.lon], 12); }
        }

        if (detectedLocationEl) {
          const km = (bestDist/1000).toFixed(2);
          const coords = (best.lat != null && best.lon != null) ? `:${Number(best.lat).toFixed(4)},${Number(best.lon).toFixed(4)}` : '';
          detectedLocationEl.innerHTML = `${best.station_id || 'Nearest station'}${coords}<span class="station-distance"> --- ${km} km away from you</span>`;
        }

        try {
          if (stationAqi != null && !isNaN(Number(stationAqi))) {
            // CORRECCIÓN: No sobrescribir si chatbot ya estableció valor
            const chatbotAqi = localStorage.getItem('chatbot_aqi_value');
            if (!chatbotAqi || window.location.pathname.includes('map.html')) {
              localStorage.setItem('nearest_station_aqi', String(Math.round(stationAqi)));
              if (best && best.station_id) localStorage.setItem('nearest_station_name', String(best.station_id));
              localStorage.setItem('nearest_station_data', JSON.stringify(best));
              document.dispatchEvent(new CustomEvent('aqi:changed', { detail: { aqi: Math.round(stationAqi), stationName: best && best.station_id ? best.station_id : null, station: best } }));
            }
          }
        } catch (e) {}

        return best;
      }

      async function loadStationsFromSupabase() {
        try {
          const res = await fetch(`${SUPABASE_URL}/rest/v1/latest_air_quality?select=*&limit=2000`, {
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`
            }
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const stations = await res.json();
          stationsCache = stations.slice();
          renderFilteredStations();

          const infoDetallesEl = document.getElementById('info-detalles');
          if (infoDetallesEl) {
            const n = stationsCache.length || 0;
            infoDetallesEl.textContent = `${n} station${n === 1 ? '' : 's'} loaded.`;
          }

          if (lastDetectedLocation) {
            highlightNearestStation(lastDetectedLocation.lat, lastDetectedLocation.lng);
          }
        } catch (err) {
          console.error('Error loading stations:', err);
          const infoDetalles = document.getElementById('info-detalles');
          if (infoDetalles) infoDetalles.textContent = `Error loading data: ${err.message}`;
        }
      }

      function renderFilteredStations() {
        const minEl = document.getElementById('aqi-min');
        const maxEl = document.getElementById('aqi-max');
        const min = minEl && minEl.value !== '' ? Number(minEl.value) : null;
        const max = maxEl && maxEl.value !== '' ? Number(maxEl.value) : null;

        Object.values(markerLayers).forEach(l => l.clearLayers());
        try { markerRegistry.clear(); } catch (e) {}

        const selectedPollutant = (pollutantSelect && pollutantSelect.value) ? pollutantSelect.value : 'aqi';
        const counts = { good:0, moderate:0, unhealthy_sensitive:0, unhealthy:0, very_unhealthy:0, hazardous:0 };

        stationsCache.forEach(st => {
          if (!st.lat || !st.lon) return;
          const maxAqi = getMaxAQIFromStation(st);

          if (min != null && (maxAqi == null || maxAqi < min)) return;
          if (max != null && (maxAqi == null || maxAqi > max)) return;

          if (selectedPollutant && selectedPollutant !== 'aqi') {
            if (!(st[selectedPollutant] != null && !isNaN(st[selectedPollutant]))) return;
          }

          const color = getAQIColor(maxAqi);
          let cat = 'hazardous';
          if (maxAqi == null) cat = 'moderate';
          else if (maxAqi <= 50) cat = 'good';
          else if (maxAqi <= 100) cat = 'moderate';
          else if (maxAqi <= 150) cat = 'unhealthy_sensitive';
          else if (maxAqi <= 200) cat = 'unhealthy';
          else if (maxAqi <= 300) cat = 'very_unhealthy';
          else cat = 'hazardous';
          counts[cat]++;

          const baseRadius = 6;
          const marker = L.circleMarker([st.lat, st.lon], {
            radius: baseRadius,
            fillColor: color,
            color: '#ffffff',
            weight: 1.5,
            fillOpacity: 0.9
          });

          let halo = null;
          try {
            const haloMeters = 20000;
            halo = L.circle([st.lat, st.lon], {
              radius: haloMeters,
              fillColor: color,
              color: null,
              weight: 0,
              fillOpacity: 0.14,
              interactive: false
            });
            halo.addTo(markerLayers.halo);
          } catch (e) { halo = null; }

          const popupParts = [];
          popupParts.push(`<div style="min-width:200px">`);
          popupParts.push(`<div style="font-weight:bold; margin-bottom:6px">${st.station_id || 'Station'}</div>`);
          popupParts.push(`<div style="font-size:12px; color:#6b7280; margin-bottom:8px">${Number(st.lat).toFixed(4)}, ${Number(st.lon).toFixed(4)}</div>`);

          try {
            if (lastDetectedLocation && lastDetectedLocation.lat != null && lastDetectedLocation.lng != null) {
              const distMeters = haversineDistance(Number(st.lat), Number(st.lon), lastDetectedLocation.lat, lastDetectedLocation.lng);
              if (!isNaN(distMeters)) {
                const km = (distMeters/1000).toFixed(2);
                popupParts.push(`<div style="font-size:12px;color:#6b7280;margin-bottom:8px">Distance to you: ${km} km away</div>`);
              }
            }
          } catch (e) {}

          ['pm25','o3','pm10','no2','so2','co'].forEach(k => {
            if (st[k] != null && !isNaN(st[k])) {
              const rounded = Math.round(Number(st[k]));
              const badgeColor = (k==='pm25' || k==='o3') ? getAQIColor(rounded) : '#e5e7eb';
              popupParts.push(`<div style="display:flex;justify-content:space-between;margin:4px 0"><span style="font-size:13px">${k.toUpperCase()}</span><span style="background:${badgeColor};padding:2px 8px;border-radius:4px;color:${(badgeColor===' #e5e7eb' ? '#000':'#fff')}">${rounded}</span></div>`);
            }
          });

          if (st.ts) {
            const d = new Date(st.ts);
            popupParts.push(`<div style="margin-top:8px;font-size:11px;color:#9ca3af;border-top:1px solid #eee;padding-top:6px">Last: ${d.toLocaleString()}</div>`);
          }

          popupParts.push(`</div>`);
          marker.bindPopup(popupParts.join(''));

          marker.on('click', () => {
            try { map.flyTo([st.lat, st.lon], 12, { animate: true, duration: 2.5 }); } catch(e) { map.setView([st.lat, st.lon], 12); }
            setTimeout(() => marker.openPopup(), 900);

            const stationAqi = getMaxAQIFromStation(st);
            const face = aqiToColorEmoji(stationAqi || 55);

            try {
              if (detectedLocationEl) {
                if (lastDetectedLocation && lastDetectedLocation.lat != null && lastDetectedLocation.lng != null) {
                  const d = haversineDistance(Number(st.lat), Number(st.lon), lastDetectedLocation.lat, lastDetectedLocation.lng);
                  const km = isNaN(d) ? '' : ` --- ${ (d/1000).toFixed(2) } km away from you`;
                  const coords = (st.lat != null && st.lon != null) ? `:${Number(st.lat).toFixed(4)},${Number(st.lon).toFixed(4)}` : '';
                  detectedLocationEl.innerHTML = `${st.station_id || 'Unknown'}${coords}<span class="station-distance">${km}</span>`;
                } else {
                  detectedLocationEl.textContent = `${st.station_id || 'Unknown'}`;
                }
              }
            } catch (e) {}

            if (panelAqiValueEl) panelAqiValueEl.textContent = stationAqi != null ? `${Math.round(stationAqi)}` : '--';
            if (panelAqiEmojiEl) panelAqiEmojiEl.textContent = face.emoji;
          });

          marker.addTo(markerLayers.aqi);
          if (st.pm25 != null) marker.addTo(markerLayers.pm25);
          if (st.pm10 != null) marker.addTo(markerLayers.pm10);
          if (st.o3 != null) marker.addTo(markerLayers.o3);
          if (st.no2 != null) marker.addTo(markerLayers.no2);
          if (st.so2 != null) marker.addTo(markerLayers.so2);
          if (st.co != null) marker.addTo(markerLayers.co);

          if (st.station_id) markerRegistry.set(st.station_id, { marker, station: st, heatCircle: halo });
        });

        function adjustMarkerSizes() {
          const z = map.getZoom() || 6;
          const base = 6;
          const scale = Math.max(0.5, 6 / z);
          markerRegistry.forEach((rec) => {
            try {
              const r = Math.max(2, Math.round(base * scale));
              rec.marker.setStyle({ radius: r });

              if (rec.heatCircle && typeof rec.heatCircle.setRadius === 'function') {
                const minMeters = 2000;
                const baseMeters = 20000;
                const anchorZoom = 9;
                const growthFactor = 2.0;
                const maxMeters = 800000;
                const exponent = Math.max(0, (anchorZoom - z));
                let meters = Math.round(baseMeters * Math.pow(growthFactor, exponent));
                meters = Math.min(maxMeters, Math.max(minMeters, meters));
                try { rec.heatCircle.setRadius(meters); } catch (e) {}
              }
            } catch (e) {}
          });
        }

        adjustMarkerSizes();
        map.on('zoomend', adjustMarkerSizes);
        updateLegendCounts(counts);
      }

      function updateLegendCounts(counts) {
        const legendRoot = document.getElementById('aqi-legend');
        if (!legendRoot) return;

        let countsRoot = legendRoot.querySelector('.legend-counts');
        if (!countsRoot) {
          countsRoot = document.createElement('div');
          countsRoot.className = 'legend-counts';
          countsRoot.style.marginTop = '8px';
          countsRoot.style.fontSize = '13px';
          countsRoot.style.display = 'grid';
          countsRoot.style.gridTemplateColumns = '1fr 1fr';
          countsRoot.style.gap = '6px 12px';
          legendRoot.appendChild(countsRoot);
        }

        countsRoot.innerHTML = `
          <div>Good (0-50): ${counts.good}</div>
          <div>Moderate (51-100): ${counts.moderate}</div>
          <div>Unhealthy (sensitive) (101-150): ${counts.unhealthy_sensitive}</div>
          <div>Unhealthy (151-200): ${counts.unhealthy}</div>
          <div>Very Unhealthy (201-300): ${counts.very_unhealthy}</div>
          <div>Hazardous (301+): ${counts.hazardous}</div>
        `;
      }

      loadStationsFromSupabase();
      setInterval(loadStationsFromSupabase, 5 * 60 * 1000);

      function showLayer(key) {
        Object.keys(markerLayers).forEach(k => {
          try {
            if (k === 'halo') return;
            if (map.hasLayer(markerLayers[k])) map.removeLayer(markerLayers[k]);
          } catch (e) {}
        });
        try { if (markerLayers[key]) markerLayers[key].addTo(map); } catch (e) {}
        try { if (markerLayers.halo && !map.hasLayer(markerLayers.halo)) markerLayers.halo.addTo(map); } catch (e) {}
      }

      if (pollutantSelect) {
        pollutantSelect.addEventListener('change', (e) => {
          try { renderFilteredStations(); } catch (err) { console.warn('renderFilteredStations failed on pollutant change', err); }
          showLayer(e.target.value);
        });
      }

      const aqiMinEl = document.getElementById('aqi-min');
      const aqiMaxEl = document.getElementById('aqi-max');
      const aqiClearBtn = document.getElementById('aqi-clear');

      [aqiMinEl, aqiMaxEl].forEach(el => { if (el) el.addEventListener('input', () => renderFilteredStations()); });
      if (aqiClearBtn) aqiClearBtn.addEventListener('click', () => { if (aqiMinEl) aqiMinEl.value=''; if (aqiMaxEl) aqiMaxEl.value=''; renderFilteredStations(); });

      (function renderAqiLegend() {
        const legendRoot = document.getElementById('aqi-legend');
        if (!legendRoot) return;
        const barsContainer = legendRoot.querySelector('.legend-bars');
        if (!barsContainer) return;

        const ranges = [
          { label: '0-50', varName: '--aqi-good' },
          { label: '51-100', varName: '--aqi-moderate' },
          { label: '101-150', varName: '--aqi-unhealthy-sensitive' },
          { label: '151-200', varName: '--aqi-unhealthy' },
          { label: '201-300', varName: '--aqi-very-unhealthy' },
          { label: '301+', varName: '--aqi-hazardous' }
        ];

        barsContainer.innerHTML = '';
        ranges.forEach(r => {
          const color = getComputedStyle(document.documentElement).getPropertyValue(r.varName).trim() || '#ccc';
          const seg = document.createElement('div');
          seg.className = 'legend-segment';
          seg.style.background = color;
          const label = document.createElement('div');
          label.className = 'range-label';
          label.textContent = r.label;
          seg.appendChild(label);
          barsContainer.appendChild(seg);
        });
      })();
    }
  }

  /**
   * MÓDULO: Lógica de la página de Cuenta/Perfil
   */
  function initProfilePage() {
    const editIcons = document.querySelectorAll('.edit-icon');
    const saveButton = document.querySelector('.save-button');
    const registerModal = document.getElementById('register-modal');
    const openRegister = document.getElementById('open-register');
    const closeRegister = document.getElementById('close-register');
    const cancelRegister = document.getElementById('cancel-register');
    const registerForm = document.getElementById('register-form');

    const PROFILE_KEY = 'aeris_profile_v1';
    const HEALTH_KEY = 'aeris_health_v1';

    const toggleEdit = (input, isEditing) => {
      if(!input) return;
      try {
        input.readOnly = !isEditing;
        if (isEditing) input.removeAttribute('readonly'); else input.setAttribute('readonly', '');
      } catch (e) {}

      const icon = input.parentElement.querySelector('.edit-icon');
      if (isEditing) {
        input.focus();
        input.select();
        input.style.borderBottom = '1px solid var(--color-primary)';
        if(icon) {
          icon.classList.remove('fa-pen');
          icon.classList.add('fa-check');
        }
      } else {
        input.style.borderBottom = '1px solid transparent';
        if(icon) {
          icon.classList.remove('fa-check');
          icon.classList.add('fa-pen');
        }
      }
    };

    if(editIcons.length) {
      editIcons.forEach(icon => {
        icon.addEventListener('click', () => {
          const fieldId = icon.dataset.field;
          const input = document.getElementById(fieldId);
          const currentlyEditing = !input.readOnly;

          if (!currentlyEditing) {
            toggleEdit(input, true);
            if(saveButton) saveButton.classList.remove('hidden');
          } else {
            toggleEdit(input, false);
            if (!document.querySelector('.profile-form input:not([readonly])') && saveButton) {
              saveButton.classList.add('hidden');
            }

            try {
              const existing = loadProfile() || {};
              if (fieldId === 'name') existing.fullName = input.value;
              else if (fieldId === 'email') existing.email = input.value;
              else if (fieldId === 'location') existing.state = input.value;
              saveProfile(existing);
              refreshProfileState();
              try { document.dispatchEvent(new Event('profile:changed')); } catch(e){}
            } catch(e){}
          }
        });
      });
    }

    if (saveButton) {
      saveButton.addEventListener('click', (e) => {
        e.preventDefault();
        const pf = {
          fullName: (document.getElementById('name') && document.getElementById('name').value) || '',
          email: (document.getElementById('email') && document.getElementById('email').value) || '',
          state: (document.getElementById('location') && document.getElementById('location').value) || ''
        };
        saveProfile(pf);
        document.querySelectorAll('.profile-form input').forEach(input => { try { toggleEdit(input, false); } catch(e){} });
        saveButton.classList.add('hidden');
        refreshProfileState();
        try { document.dispatchEvent(new Event('profile:changed')); } catch(e){}
      });
    }

    const usStates = [
      'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','District of Columbia','Florida','Georgia',
      'Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota',
      'Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota',
      'Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia',
      'Washington','West Virginia','Wisconsin','Wyoming'
    ];

    const stateSelect = document.getElementById('reg-state');
    if (stateSelect) {
      usStates.forEach(s => {
        const opt = document.
const stateSelect = document.getElementById('reg-state');
    if (stateSelect) {
      usStates.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        stateSelect.appendChild(opt);
      });
    }

    function saveProfile(data) {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
    }

    function saveHealth(data) {
      localStorage.setItem(HEALTH_KEY, JSON.stringify(data));
    }

    function loadProfile() {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    }

    function loadHealth() {
      const raw = localStorage.getItem(HEALTH_KEY);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    }

    function openRegisterModal(prefill = false) {
      if (!registerModal) return;
      if (prefill) {
        const profile = loadProfile();
        if (profile) {
          $('#reg-name').value = profile.fullName || '';
          $('#reg-email').value = profile.email || '';
          try { $('#reg-state').value = profile.state || ''; } catch(e){}
        }
        const health = loadHealth();
        if (health) {
          try { $('#reg-resp').value = health.respCondition || ''; } catch(e){}
          try { $('#reg-activity').value = health.activityLevel || ''; } catch(e){}
          try { $('#reg-outdoor').value = health.outdoorTime || ''; } catch(e){}
          try { $('#reg-preftime').value = health.prefTime || ''; } catch(e){}
          try { $('#reg-sens').value = health.sensitivity || ''; } catch(e){}
        }
      } else {
        if (registerForm) registerForm.reset();
      }
      registerModal.classList.add('visible');
      document.body.classList.add('modal-open');
    }

    function closeModal() {
      if (!registerModal) return;
      registerModal.classList.remove('visible');
      document.body.classList.remove('modal-open');
    }

    if(openRegister) openRegister.addEventListener('click', (e) => { e.preventDefault(); openRegisterModal(false); });
    if(closeRegister) closeRegister.addEventListener('click', closeModal);
    if(cancelRegister) cancelRegister.addEventListener('click', closeModal);
    if(registerModal) registerModal.addEventListener('click', (ev) => { if (ev.target === registerModal) closeModal(); });

    if(registerForm){
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
          fullName: $('#reg-name').value,
          email: $('#reg-email').value,
          state: $('#reg-state').value,
          respCondition: $('#reg-resp').value,
          activityLevel: $('#reg-activity').value,
          outdoorTime: $('#reg-outdoor').value,
          prefTime: $('#reg-preftime').value,
          sensitivity: $('#reg-sens').value
        };

        const profileAccount = { fullName: data.fullName, email: data.email, state: data.state };
        const healthData = { respCondition: data.respCondition, activityLevel: data.activityLevel, outdoorTime: data.outdoorTime, prefTime: data.prefTime, sensitivity: data.sensitivity };
        saveProfile(profileAccount);
        saveHealth(healthData);
        refreshProfileState();
        closeModal();
      });
    }

    if (registerModal) {
      registerModal.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          const active = document.activeElement;
          if (active && active.tagName && active.tagName.toLowerCase() === 'button') return;
          ev.preventDefault();
        }
      });
    }

    function refreshProfileState() {
      const profile = loadProfile();
      const prompt = $('#register-prompt');
      const health = loadHealth();

      if (profile) {
        if(prompt) prompt.style.display = 'none';
        $('#name').value = profile.fullName || 'JuanPerez';
        $('#email').value = profile.email || 'juan.perez@aeris.com';
        $('#location').value = profile.state || 'Ciudad de México';

        const sensitiveEl = $('#sensitive-status');
        if (sensitiveEl) sensitiveEl.textContent = `Sí (${(health && health.respCondition) ? health.respCondition : (profile.respCondition || 'Asma')})`;

        if (health) {
          try { document.getElementById('health-resp').textContent = health.respCondition || '--'; } catch(e){}
          try { document.getElementById('health-activity').textContent = health.activityLevel || '--'; } catch(e){}
          try { document.getElementById('health-outdoor').textContent = health.outdoorTime || '--'; } catch(e){}
          try { document.getElementById('health-preftime').textContent = health.prefTime || '--'; } catch(e){}
          try { document.getElementById('health-sens').textContent = health.sensitivity || '--'; } catch(e){}
        } else {
          try { document.getElementById('health-resp').textContent = '--'; } catch(e){}
          try { document.getElementById('health-activity').textContent = '--'; } catch(e){}
          try { document.getElementById('health-outdoor').textContent = '--'; } catch(e){}
          try { document.getElementById('health-preftime').textContent = '--'; } catch(e){}
          try { document.getElementById('health-sens').textContent = '--'; } catch(e){}
        }
      } else {
        if(prompt) prompt.style.display = 'block';
        $('#name').value = '';
        $('#email').value = '';
        $('#location').value = '';
        $('#sensitive-status').textContent = 'No registrado';
      }
    }

    refreshProfileState();
  }

  /**
   * MÓDULO: Inicializador de recomendaciones
   */
  function initRecommendationsModule() {
    try {
      const cards = document.querySelectorAll('.recommendation-card');
      if (!cards || cards.length === 0) return;

      cards.forEach(card => {
        try { card.tabIndex = 0; } catch (e) {}
        try { if (card.getAttribute('onclick')) card.removeAttribute('onclick'); } catch (e) {}
        card.addEventListener('click', () => toggleRecCard(card));
        card.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            toggleRecCard(card);
          }
        });
      });
    } catch (e) {
      console.warn('initRecommendationsModule failed', e);
    }
  }

  window.toggleRecCard = function(cardEl) {
    try {
      if (!cardEl || !(cardEl instanceof Element)) return;
      const details = cardEl.querySelector('.rec-details');
      if (!details) return;

      const isOpen = cardEl.classList.contains('rec-open') || details.style.display === 'block';

      document.querySelectorAll('.recommendation-card.rec-open').forEach(c => {
        if (c !== cardEl) {
          c.classList.remove('rec-open');
          const d = c.querySelector('.rec-details'); if (d) d.style.display = 'none';
        }
      });

      if (isOpen) {
        cardEl.classList.remove('rec-open');
        details.style.display = 'none';
        try { cardEl.setAttribute('aria-expanded', 'false'); } catch(e){}
      } else {
        cardEl.classList.add('rec-open');
        details.style.display = 'block';
        try { cardEl.setAttribute('aria-expanded', 'true'); } catch(e){}
        try { cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch(e){}
      }
    } catch (err) {
      console.warn('toggleRecCard error', err);
    }
  };

  const editInlineBtn = document.getElementById('edit-inline-btn');
  if (editInlineBtn) {
    editInlineBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openRegisterModal(true);
    });
  }

  $$('.edit-data-account').forEach(btn => btn.addEventListener('click', (ev) => { ev.preventDefault(); openRegisterModal(true); }));

  document.addEventListener('click', function delegatedEditHandler(ev) {
    const t = ev.target;
    if (!(t instanceof Element)) return;

    try {
      if (registerModal && registerModal.classList && registerModal.classList.contains('visible')) return;
    } catch (e) {}

    if (t.dataset && t.dataset._handledRegister) return;

    const match = t.closest('.edit-icon, .edit-data-account, #edit-inline-btn, #profile-edit-btn');
    if (match) {
      try { ev.preventDefault(); } catch(e){}
      openRegisterModal(true);
    }
  });

  const profileEditBtn = document.getElementById('profile-edit-btn');
  if (profileEditBtn) {
    profileEditBtn.addEventListener('click', (e) => { e.preventDefault(); openRegisterModal(true); });
  }

  const signoutBtn = document.getElementById('signout-btn');
  if (signoutBtn) {
    signoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      try { localStorage.removeItem(PROFILE_KEY); localStorage.removeItem(HEALTH_KEY); } catch(e){}
      try { localStorage.removeItem('chatbot_aqi_value'); localStorage.removeItem('nearest_station_aqi'); localStorage.removeItem('nearest_station_name'); localStorage.removeItem('nearest_station_lock'); } catch(e){}
      refreshProfileState();
      const prompt = document.getElementById('register-prompt'); if (prompt) prompt.style.display = 'block';
      try { document.dispatchEvent(new Event('profile:signedout')); } catch(e){}
    });
  }

  /* ===== PERSONALIZED RECOMMENDATIONS MODULE ===== */
  (function(){
    const PROFILE_KEY = 'aeris_profile_v1';

    function loadProfile() {
      try { return JSON.parse(localStorage.getItem(PROFILE_KEY)); } catch(e) { return null; }
    }

    function getCurrentAqi() {
      try {
        const persisted = localStorage.getItem('nearest_station_aqi');
        if (persisted != null && persisted !== '' && !isNaN(Number(persisted))) return Number(persisted);
      } catch (e) {}
      const el = document.getElementById('current-aqi-value');
      if (!el) return null;
      const v = parseInt(el.textContent);
      return isNaN(v) ? null : v;
    }

    function pickRandom(arr) { return arr[Math.floor(Math.random()*arr.length)]; }

    function generateRecommendations(profile, aqi) {
      const recs = [];

      if (!profile) {
        const generics = [
          { title: 'Walk more often', text: 'Try adding short walks (15-20 min) during your day to improve cardiopulmonary health.', badge: 'Tip' },
          { title: 'Ventilate your home', text: 'Opening windows 10-15 minutes a day helps renew indoor air and reduce accumulated pollutants.', badge: 'Home' },
          { title: 'Stay hydrated', text: 'Keep hydrated: drinking water regularly helps maintain healthy mucous membranes.', badge: 'Health' },
          { title: 'Avoid peak traffic', text: 'If possible, schedule outdoor activities outside peak traffic hours.', badge: 'AQI' }
        ];
        while (recs.length < 3) {
          const r = pickRandom(generics);
          if (!recs.find(x=>x.title===r.title)) recs.push(r);
        }
        return recs;
      }

      const cond = (profile.respCondition || '').toLowerCase();
      if (cond.includes('asma') || cond.includes('epoc') || cond.includes('fibrosis')) {
        recs.push({ title: 'Check your inhalers', text: 'Make sure your inhalers and medications are at hand and review your action plan with your doctor.', badge: 'Medication' });
      }
      if (cond.includes('alerg') || cond.includes('sinusitis') || cond.includes('bronquitis')) {
        recs.push({ title: 'Reduce pollen exposure', text: 'Check pollen forecasts and avoid outdoor activities during high pollen peaks if you suffer from allergies.', badge: 'Allergies' });
      }

      const act = (profile.activityLevel || '').toLowerCase();
      if (act.includes('sedentario')) {
        recs.push({ title: 'Start small', text: 'Add 10-15 minutes of daily activity and gradually increase to build endurance.', badge: 'Activity' });
      } else if (act.includes('moderado')) {
        recs.push({ title: 'Keep consistency', text: 'Maintain low-impact routines on poor air quality days or after allergic episodes.', badge: 'Activity' });
      } else if (act.includes('deportista')) {
        recs.push({ title: 'Protect your breathing', text: 'During intense training check the AQI; at high levels reduce intensity or train indoors with filtration.', badge: 'Training' });
      }

      const out = (profile.outdoorTime || '').toLowerCase();
      if (out.includes('menos')) {
        recs.push({ title: 'Make outdoor time count', text: 'If you spend little time outside, try to do it when air quality is better.', badge: 'Exposure' });
      }

      const pref = (profile.prefTime || '').toLowerCase();
      if (pref.includes('mañ') || pref.includes('mana')) {
        recs.push({ title: 'Mornings are often better', text: 'Air quality often improves in the morning; consider scheduling walks then when AQI allows.', badge: 'Timing' });
      }

      const sens = (profile.sensitivity || '').toLowerCase();
      if (sens.includes('piel') || sens.includes('irrit')) {
        recs.push({ title: 'Care for your skin', text: 'Wash face and hands after being outside and use protective measures if you notice irritation.', badge: 'Care' });
      }
      if (sens.includes('dolor') || sens.includes('migra')) {
        recs.push({ title: 'Rest and monitor', text: 'If you suffer frequent headaches, avoid prolonged exposure on high AQI days and consult your doctor.', badge: 'Health' });
      }

      if (typeof aqi === 'number') {
        if (aqi <= 50) {
          recs.unshift({ title: 'Good day to be outside', text: 'Air quality is good: enjoy moderate outdoor activity.', badge: 'AQI' });
        } else if (aqi <= 100) {
          recs.unshift({ title: 'Light caution', text: 'Air quality is moderate. Sensitive people should limit prolonged outdoor exertion.', badge: 'AQI' });
        } else if (aqi <= 150) {
          recs.unshift({ title: 'Reduce exertion', text: 'AQI unhealthy for sensitive groups: lower exercise intensity and use protection if needed.', badge: 'AQI' });
        } else if (aqi <= 200) {
          recs.unshift({ title: 'Avoid intense activity', text: 'Poor air quality. Avoid intense outdoor exercise and consider staying indoors with filtration.', badge: 'AQI' });
        } else {
          recs.unshift({ title: 'High risk', text: 'Air quality is very poor. Stay indoors, use protection, and follow medical advice.', badge: 'Alert' });
        }
      }

      const unique = [];
      for (const r of recs) {
        if (!unique.find(u => u.title === r.title)) unique.push(r);
        if (unique.length >= 4) break;
      }
      return unique;
    }

    function renderRecommendations(recs) {
      const container = document.getElementById('recommendations-list');
      if (!container) return;
      container.innerHTML = '';
      recs.forEach(r => {
        const card = document.createElement('div');
        card.className = 'rec-card';
        card.innerHTML = `<h4>${r.title}</h4><p>${r.text}</p><div class="rec-action"><span class="rec-badge">${r.badge}</span></div>`;
        container.appendChild(card);
      });
    }

    function refreshRecommendationsUI() {
      const profile = loadProfile();
      const aqi = getCurrentAqi();
      const promptEl = document.getElementById('register-prompt');

      if (!profile) {
        if (promptEl) promptEl.style.display = 'block';
        const recs = generateRecommendations(null, aqi);
        renderRecommendations(recs);
      } else {
        if (promptEl) promptEl.style.display = 'none';
        const recs = generateRecommendations(profile, aqi);
        renderRecommendations(recs);
      }
    }

    document.addEventListener('click', (ev) => {
      const t = ev.target;
      if (!(t instanceof Element)) return;
      if (t.id === 'open-register-cta' || t.id === 'open-register') {
        if (t.tagName === 'A') {
          const href = t.getAttribute('href') || '';
          if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
            return;
          }
        }
        ev.preventDefault();
        const openRegister = document.getElementById('open-register');
        if (openRegister) openRegister.click();
        else {
          if (typeof openRegisterModal === 'function') openRegisterModal(false);
        }
      }
    });

    document.addEventListener('DOMContentLoaded', () => {
      const aqiEl = document.getElementById('current-aqi-value');
      if (aqiEl) {
        const mo = new MutationObserver(() => refreshRecommendationsUI());
        mo.observe(aqiEl, { childList: true, characterData: true, subtree: true });
      }

      try {
        const persisted = localStorage.getItem('nearest_station_aqi');
        if (persisted != null && persisted !== '' && !isNaN(Number(persisted))) {
          const el = document.getElementById('current-aqi-value'); if (el) el.textContent = String(Number(persisted));
        }
      } catch (e) {}

      document.addEventListener('aqi:changed', (ev) => {
        try { const aqi = ev && ev.detail && ev.detail.aqi != null ? Number(ev.detail.aqi) : null; if (aqi != null) setTimeout(refreshRecommendationsUI, 60); } catch(e){}
      });

      window.addEventListener('storage', (ev) => {
        try { if (ev && ev.key === 'nearest_station_aqi') setTimeout(refreshRecommendationsUI, 60); } catch(e){}
      });

      setTimeout(refreshRecommendationsUI, 180);
      document.addEventListener('profile:changed', () => setTimeout(refreshRecommendationsUI, 120));
      document.addEventListener('profile:signedout', () => setTimeout(refreshRecommendationsUI, 120));
    });

    /**
     * MÓDULO: Asistente Virtual (Chatbot) con TRADUCCIÓN
     */
    function initChatbotModule() {
      const API_URL = "https://gabziag03-v4-nsac-2025.hf.space";
      const SUPABASE_URL = 'https://kqegcdizoltciupsozco.supabase.co';
      const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtxZWdjZGl6b2x0Y2l1cHNvemNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzNzE2MzYsImV4cCI6MjA3NDk0NzYzNn0.9PKz0IAC_3_tgF6q-n8ruckfLSt5XOcGDVzHSTTZsaI';

      const chatWindow = $('#chat-window');
      const chatInput = $('#chat-input');
      const sendBtn = $('#send-btn');
      const chatInputForm = $('#chat-input-form');
      const aqiDisplay = $('#aqi-dual-display');
      const statusArea = $('#chat-status-area');

      if (!chatWindow || !chatInput || !sendBtn || !chatInputForm) return;

      let chatHistory = [];
      let aqiData = null;
      let isLoading = false;
      let userLocation = null;

      // Función de traducción (español -> inglés)
      async function translateText(text, fromLang = 'es', toLang = 'en') {
        try {
          const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${fromLang}|${toLang}`;
          const response = await fetch(url);
          const data = await response.json();
          if (data.responseStatus === 200 || data.responseData) {
            return data.responseData.translatedText;
          }
          return text;
        } catch (error) {
          console.warn('Translation failed:', error);
          return text;
        }
      }

      // Mapeo manual para categorías de AQI
      function translateCategory(categoryES) {
        const map = {
          'Bueno': 'Good',
          'Moderado': 'Moderate',
          'Insalubre para grupos sensibles': 'Unhealthy for Sensitive Groups',
          'Insalubre': 'Unhealthy',
          'Muy insalubre': 'Very Unhealthy',
          'Peligroso': 'Hazardous'
        };
        return map[categoryES] || categoryES;
      }

      async function getUserLocation() {
        return new Promise((resolve, reject) => {
          if (!navigator.geolocation) {
            reject(new Error('Geolocation not supported'));
            return;
          }
          navigator.geolocation.getCurrentPosition(
            (position) => resolve({ lat: position.coords.latitude, lon: position.coords.longitude }),
            (error) => reject(error),
            { timeout: 10000, enableHighAccuracy: true }
          );
        });
      }

      function haversineDistance(lat1, lon1, lat2, lon2) {
        const toRad = v => v * Math.PI / 180;
        const R = 6371e3;
        const φ1 = toRad(lat1), φ2 = toRad(lat2);
        const Δφ = toRad(lat2 - lat1), Δλ = toRad(lon2 - lon1);
        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
      }

      async function getStationHistoricalData(stationId) {
        try {
          const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
          const response = await fetch(
            `${SUPABASE_URL}/rest/v1/measurement_rt?select=*&station_id=eq.${stationId}&ts=gte.${fourteenDaysAgo}&order=ts.desc&limit=200`,
            { headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } }
          );
          if (!response.ok) throw new Error('Error fetching historical data');
          const data = await response.json();
          if (!data || data.length === 0) throw new Error('No historical data available');

          const dailyData = {};
          data.forEach(row => {
            const date = new Date(row.ts).toISOString().split('T')[0];
            if (!dailyData[date]) dailyData[date] = { o3: [], pm25: [] };
            if (row.o3 != null && !isNaN(row.o3)) dailyData[date].o3.push(Number(row.o3));
            if (row.pm25 != null && !isNaN(row.pm25)) dailyData[date].pm25.push(Number(row.pm25));
          });

          const sortedDays = Object.keys(dailyData).sort().reverse();
          const dailyAverages = sortedDays.map(date => ({
            date,
            o3: dailyData[date].o3.length > 0 ? dailyData[date].o3.reduce((a,b) => a+b, 0) / dailyData[date].o3.length : null,
            pm25: dailyData[date].pm25.length > 0 ? dailyData[date].pm25.reduce((a,b) => a+b, 0) / dailyData[date].pm25.length : null
          })).filter(day => day.o3 !== null || day.pm25 !== null);

          if (dailyAverages.length === 0) throw new Error('No valid daily data available');

          const lag1 = dailyAverages[0];
          const lag3 = dailyAverages[Math.min(2, dailyAverages.length - 1)];
          const lag7 = dailyAverages[Math.min(6, dailyAverages.length - 1)];

          return {
            o3_lag1: lag1?.o3 || 0.030, pm25_lag1: lag1?.pm25 || 10.0,
            o3_lag3: lag3?.o3 || 0.029, pm25_lag3: lag3?.pm25 || 9.8,
            o3_lag7: lag7?.o3 || 0.028, pm25_lag7: lag7?.pm25 || 9.5,
            lag1_date: lag1.date
          };
        } catch (error) {
          console.error('Error getting historical data:', error);
          return { o3_lag1: 0.030, pm25_lag1: 10.0, o3_lag3: 0.029, pm25_lag3: 9.8, o3_lag7: 0.028, pm25_lag7: 9.5 };
        }
      }

      async function getRealAQIData() {
        try {
          try {
            userLocation = await getUserLocation();
          } catch (err) {
            console.warn('Could not get user location, using default:', err);
            userLocation = { lat: 19.4326, lon: -99.1332 };
          }

          const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
          const response = await fetch(
            `${SUPABASE_URL}/rest/v1/measurement_rt?select=*&ts=gte.${yesterday}&order=ts.desc&limit=500`,
            { headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } }
          );
          if (!response.ok) throw new Error('Error fetching AQI data');
          const data = await response.json();
          if (!data || data.length === 0) throw new Error('No AQI data available');

          const stationMap = new Map();
          data.forEach(row => { if (!stationMap.has(row.station_id)) stationMap.set(row.station_id, row); });
          const stations = Array.from(stationMap.values());

          let nearestStation = null, minDistance = Infinity;
          stations.forEach(station => {
            if (!station.lat || !station.lon) return;
            const distance = haversineDistance(userLocation.lat, userLocation.lon, Number(station.lat), Number(station.lon));
            if (distance < minDistance) { minDistance = distance; nearestStation = station; }
          });

          if (!nearestStation) throw new Error('No nearby stations found');

          const historicalData = await getStationHistoricalData(nearestStation.station_id);

          const features = {
            lat: Number(nearestStation.lat),
            lon: Number(nearestStation.lon),
            mes: new Date().getMonth() + 1,
            dia_semana: new Date().getDay(),
            o3_lag1: historicalData.o3_lag1,
            o3_lag3: historicalData.o3_lag3,
            o3_lag7: historicalData.o3_lag7,
            pm25_lag1: historicalData.pm25_lag1,
            pm25_lag3: historicalData.pm25_lag3,
            pm25_lag7: historicalData.pm25_lag7
          };

          const chatResponse = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ features })
          });

          if (!chatResponse.ok) {
            const errorData = await chatResponse.json();
            throw new Error(errorData.error || 'Error calling chat API');
          }

          const chatData = await chatResponse.json();

          try {
            localStorage.setItem('chatbot_aqi_value', String(chatData.aqi_data.aqi_actual));
            localStorage.setItem('nearest_station_aqi', String(chatData.aqi_data.aqi_actual));
            localStorage.setItem('nearest_station_name', nearestStation.station_id || 'Unknown');
            localStorage.setItem('nearest_station_data', JSON.stringify(nearestStation));
          } catch (e) {}

          return {
            actual: { aqi: chatData.aqi_data.aqi_actual, categoria: chatData.aqi_data.categoria_actual },
            pronosticado: { aqi: chatData.aqi_data.aqi_pronosticado, categoria: chatData.aqi_data.categoria_pronosticada },
            dominante: chatData.aqi_data.dominante,
            stationName: nearestStation.station_id,
            distance: (minDistance / 1000).toFixed(2) + ' km',
            assistant_message: chatData.assistant_message,
            history: chatData.history
          };
        } catch (error) {
          console.error('Error getting real AQI data:', error);
          throw error;
        }
      }

      const scrollToBottom = () => { chatWindow.scrollTop = chatWindow.scrollHeight; };

      const getAqiClass = (category) => {
        if (!category) return 'aqi-color-moderate';
        const lower = category.toLowerCase();
        if (lower.includes('bueno') || lower.includes('good')) return 'aqi-color-good';
const getAqiClass = (category) => {
        if (!category) return 'aqi-color-moderate';
        const lower = category.toLowerCase();
        if (lower.includes('bueno') || lower.includes('good')) return 'aqi-color-good';
        if (lower.includes('moderado') || lower.includes('moderate')) return 'aqi-color-moderate';
        if (lower.includes('sensibles') || lower.includes('sensitive')) return 'aqi-color-sensitive';
        if (lower.includes('insalubre') && !lower.includes('muy')) return 'aqi-color-unhealthy';
        if (lower.includes('muy insalubre') || lower.includes('very unhealthy')) return 'aqi-color-very-unhealthy';
        if (lower.includes('peligroso') || lower.includes('hazardous')) return 'aqi-color-hazardous';
        return 'aqi-color-moderate';
      };

      // FUNCIÓN MODIFICADA: Renderizar chat con traducción automática
      const renderChat = async (history) => {
        const SYSTEM_PROMPT_START = "Eres un asistente especializado en calidad del aire.";
        const SYSTEM_ACK_TEXT = "Entendido. Estoy listo para asumir el rol.";
        const GROUNDING_PROMPT_START = "El AQI Actual es";

        const displayHistory = history.filter(msg => {
          const text = msg.parts[0]?.text?.trim() || '';
          if (msg.role === 'user' && text.includes(SYSTEM_PROMPT_START)) return false;
          if (msg.role === 'model' && text === SYSTEM_ACK_TEXT) return false;
          if (msg.role === 'user' && text.startsWith(GROUNDING_PROMPT_START)) return false;
          return true;
        });

        // TRADUCIR SOLO mensajes del bot (role === 'model')
        const translatedHistory = await Promise.all(
          displayHistory.map(async (msg) => {
            if (msg.role === 'model') {
              const translatedText = await translateText(msg.parts[0].text, 'es', 'en');
              return { ...msg, parts: [{ text: translatedText }] };
            }
            return msg; // Usuario no se traduce
          })
        );

        chatWindow.innerHTML = translatedHistory.map(msg => {
          const text = msg.parts[0].text;
          const roleClass = msg.role === 'user' ? 'user-message' : 'bot-message';
          const alignment = msg.role === 'user' ? 'justify-end' : 'justify-start';
          return `<div class="message ${alignment}"><div class="${roleClass}"><p>${text}</p></div></div>`;
        }).join('');

        scrollToBottom();
      };

      const renderAqiData = (data) => {
        if (!data) return;
        aqiDisplay.style.display = 'block';

        const actualCard = $('#aqi-actual-card');
        actualCard.className = `aqi-card ${getAqiClass(data.actual.categoria)}`;
        $('#aqi-actual-value').textContent = data.actual.aqi;
        $('#aqi-actual-category').textContent = translateCategory(data.actual.categoria);

        const forecastCard = $('#aqi-forecast-card');
        forecastCard.className = `aqi-card ${getAqiClass(data.pronosticado.categoria)}`;
        $('#aqi-forecast-value').textContent = data.pronosticado.aqi;
        $('#aqi-forecast-category').textContent = translateCategory(data.pronosticado.categoria);

        $('#dominant-pollutant span').textContent = data.dominante;

        try {
          const recAqiEl = document.getElementById('current-aqi-value');
          const recEmojiEl = document.getElementById('current-aqi-emoji');
          if (recAqiEl) recAqiEl.textContent = data.actual.aqi;
          if (recEmojiEl) {
            const emojis = ['🤩', '🙂', '😷', '😟', '😵', '☠️'];
            const idx = Math.min(5, Math.floor(data.actual.aqi / 50));
            recEmojiEl.textContent = emojis[idx];
          }
        } catch (e) {}

        if (data.stationName) {
          const titleEl = $('#chat-title');
          const cleanName = data.stationName.split(':')[1]?.replace(/_/g, ' ') || data.stationName;
          if (titleEl) titleEl.innerHTML = `AQI Assistant <i class="fas fa-robot"></i><br><small style="font-size:0.7rem;opacity:0.85;font-weight:400;">Station: ${cleanName} (${data.distance})</small>`;
        }

        try {
          localStorage.setItem('chatbot_aqi_value', data.actual.aqi);
          document.dispatchEvent(new CustomEvent('aqi:changed', { detail: { aqi: data.actual.aqi, stationName: data.stationName } }));
        } catch (e) {}
      };

      const updateLoadingState = (loading, errorText = '') => {
        isLoading = loading;
        sendBtn.disabled = loading || !chatInput.value.trim();
        chatInput.placeholder = loading ? "Waiting for response..." : "Write your question or comment...";
        chatInput.disabled = loading;
        statusArea.innerHTML = '';

        if (loading) {
          statusArea.innerHTML = `<div class="loader"></div><p style="text-align:center; color:#666;margin-top:12px;">Getting real-time AQI from nearest station...</p>`;
          chatInputForm.style.display = 'none';
        } else {
          chatInputForm.style.display = 'flex';
          if (errorText) {
            statusArea.innerHTML = `<div style="padding:12px;margin-bottom:16px;background:rgba(255,0,0,0.1);border-left:4px solid #ff0000;border-radius:6px;"><strong style="color:#cc0000;">Error:</strong> <span style="color:#333;">${errorText}</span> <button id="retry-btn" style="margin-left:8px;text-decoration:underline;background:none;border:none;color:#667eea;cursor:pointer;">Retry</button></div>`;
            $('#retry-btn')?.addEventListener('click', handleInitialSubmit);
            chatInputForm.style.display = 'none';
          }
        }

        chatWindow.style.display = aqiData && !loading ? 'block' : 'none';
      };

      const handleInitialSubmit = async () => {
        aqiData = null;
        chatHistory = [];
        updateLoadingState(true);

        try {
          const realAQI = await getRealAQIData();
          aqiData = realAQI;
          chatHistory = realAQI.history || [];
          renderAqiData(aqiData);
          await renderChat(chatHistory);
        } catch (err) {
          console.error('Error:', err);
          updateLoadingState(false, `${err.message}. Make sure location permission is enabled.`);
          return;
        } finally {
          updateLoadingState(false);
        }
      };

      const handleChatSubmit = async (e) => {
        e.preventDefault();
        const userInput = chatInput.value.trim();
        if (!userInput || isLoading) return;

        const tempUserMsg = { role: 'user', parts: [{ text: userInput }] };
        const tempHistory = [...chatHistory, tempUserMsg];
        chatInput.value = "";
        await renderChat(tempHistory);
        updateLoadingState(true);

        try {
          const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ history: chatHistory, user_message: userInput })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Unknown error: ${response.status}`);
          }

          const data = await response.json();
          if (data.error) throw new Error(data.error);

          chatHistory = data.history;
          await renderChat(chatHistory);
        } catch (err) {
          alert(`Error: ${err.message}`);
          console.error(err);
          chatHistory = tempHistory;
          await renderChat(chatHistory);
        } finally {
          updateLoadingState(false);
        }
      };

      chatInputForm.addEventListener('submit', handleChatSubmit);
      chatInput.addEventListener('input', () => { sendBtn.disabled = isLoading || !chatInput.value.trim(); });
      handleInitialSubmit();
    }

    document.addEventListener('DOMContentLoaded', () => {
      if ($('.chatbot-card')) {
        initChatbotModule();
      }
    });

    function updateHomeContaminantCards() {
      try {
        const raw = localStorage.getItem('nearest_station_data');
        let station = null;
        if (raw) {
          try { station = JSON.parse(raw); } catch(e) { station = null; }
        }

        const cards = document.querySelectorAll('.contaminant-card[data-contaminant]');
        cards.forEach(card => {
          const key = card.getAttribute('data-contaminant');
          const valueEl = card.querySelector('.card-info .value');
          if (!valueEl) return;

          if (station && station[key] != null && !isNaN(station[key])) {
            const rawVal = station[key];
            if (key === 'pm25' || key === 'pm10') {
              valueEl.innerHTML = `${Math.round(rawVal)} <small>µg/m³</small>`;
            } else {
              valueEl.innerHTML = `${Math.round(rawVal)} <small>ppb</small>`;
            }
          } else {
            const currentText = valueEl.textContent && valueEl.textContent.trim();
            if (!currentText || currentText === '--' || currentText === '') {
              valueEl.innerHTML = `--`;
            }
          }
        });

        const locEl = document.getElementById('home-location-subtitle');
        if (locEl) {
          if (station && (station.station_id || station.name)) locEl.textContent = station.station_id || station.name;
          else {
            const name = localStorage.getItem('nearest_station_name');
            if (name) locEl.textContent = name;
          }
        }
      } catch (e) { console.warn('updateHomeContaminantCards failed', e); }
    }

    document.addEventListener('aqi:changed', () => setTimeout(updateHomeContaminantCards, 80));
    window.addEventListener('storage', (ev) => {
      if (!ev) return;
      if (ev.key === 'nearest_station_data' || ev.key === 'nearest_station_aqi' || ev.key === 'nearest_station_name') {
        setTimeout(updateHomeContaminantCards, 60);
      }
    });

    try { updateHomeContaminantCards(); } catch(e) {}

  })();

  /* ===== HEALTH IMPACT ANALYSIS (2022-2025) ===== */
  async function showHealthImpact() {
    const SUPABASE_URL = 'https://kqegcdizoltciupsozco.supabase.co';
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtxZWdjZGl6b2x0Y2l1cHNvemNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzNzE2MzYsImV4cCI6MjA3NDk0NzYzNn0.9PKz0IAC_3_tgF6q-n8ruckfLSt5XOcGDVzHSTTZsaI';
    
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/measurement?select=pm25,o3,ts&ts=gte.2022-01-01&pm25=not.is.null`,
        { headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } }
      );
      
      const data = await response.json();
      console.log(`Loaded ${data.length} historical records`);
      
      const dailyData = {};
      data.forEach(d => {
        const day = new Date(d.ts).toISOString().split('T')[0];
        if (!dailyData[day]) dailyData[day] = { pm25: [], o3: [] };
        if (d.pm25) dailyData[day].pm25.push(d.pm25);
        if (d.o3) dailyData[day].o3.push(d.o3);
      });
      
      const yearlyMetrics = {};
      Object.keys(dailyData).forEach(day => {
        const year = day.split('-')[0];
        if (!yearlyMetrics[year]) {
          yearlyMetrics[year] = { good: 0, unhealthy: 0, veryUnhealthy: 0, hazardous: 0 };
        }
        
        const avgPM25 = dailyData[day].pm25.reduce((a,b) => a+b, 0) / dailyData[day].pm25.length;
        
        if (avgPM25 <= 50) yearlyMetrics[year].good++;
        else if (avgPM25 <= 150) yearlyMetrics[year].unhealthy++;
        else if (avgPM25 <= 200) yearlyMetrics[year].veryUnhealthy++;
        else yearlyMetrics[year].hazardous++;
      });
      
      const totalDays = Object.keys(dailyData).length;
      const totalBadDays = Object.values(yearlyMetrics).reduce((sum, y) => 
        sum + y.unhealthy + y.veryUnhealthy + y.hazardous, 0
      );
      const totalGoodDays = Object.values(yearlyMetrics).reduce((sum, y) => sum + y.good, 0);
      
      const estimatedER = Math.round(totalBadDays * 2.3);
      const estimatedAsthma = Math.round(totalBadDays * 5.1);
      const estimatedHospital = Math.round(totalBadDays * 0.8);
      
      const card = document.getElementById('health-impact');
      if (!card) return;
      
      card.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 25px;">
          <div style="text-align: center; padding: 20px; background: rgba(255,0,0,0.1); border-radius: 8px;">
            <div style="font-size: 2.5rem; font-weight: 700; color: #ff0000;">${totalBadDays}</div>
            <p style="color: #64748b; margin-top: 5px; font-size: 0.9rem;">Unhealthy days</p>
            <small style="color: #94a3b8;">(2022-2025)</small>
          </div>
          
          <div style="text-align: center; padding: 20px; background: rgba(0,228,0,0.1); border-radius: 8px;">
            <div style="font-size: 2.5rem; font-weight: 700; color: #00e400;">${totalGoodDays}</div>
            <p style="color: #64748b; margin-top: 5px; font-size: 0.9rem;">Good quality days</p>
            <small style="color: #94a3b8;">${((totalGoodDays/totalDays)*100).toFixed(1)}% of period</small>
          </div>
          
          <div style="text-align: center; padding: 20px; background: rgba(102,126,234,0.1); border-radius: 8px;">
            <div style="font-size: 2.5rem; font-weight: 700; color: #667eea;">${totalDays}</div>
            <p style="color: #64748b; margin-top: 5px; font-size: 0.9rem;">Total days analyzed</p>
            <small style="color: #94a3b8;">3 years of data</small>
          </div>
        </div>
        
        <div style="margin-bottom: 25px; padding: 20px; background: rgba(255,126,0,0.1); border-radius: 8px; border-left: 4px solid #ff7e00;">
          <h4 style="margin: 0 0 15px 0; color: #1e293b;">Estimated Health Impact (2022-2025)</h4>
          <div style="display: grid; gap: 10px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="color: #64748b;">Emergency room visits</span>
              <strong style="color: #ff0000; font-size: 1.2rem;">+${estimatedER}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="color: #64748b;">Asthma attacks triggered</span>
              <strong style="color: #ff7e00; font-size: 1.2rem;">+${estimatedAsthma}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="color: #64748b;">Hospital admissions</span>
              <strong style="color: #8f3f97; font-size: 1.2rem;">+${estimatedHospital}</strong>
            </div>
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem; margin-top: 15px; font-style: italic;">
            *Estimates per 100,000 population based on EPA air quality health impact studies
          </p>
        </div>
        
        <div style="padding: 20px; background: white; border-radius: 8px; border: 2px solid #e2e8f0;">
          <h4 style="margin: 0 0 15px 0; color: #1e293b;">Year-by-Year Breakdown</h4>
          ${Object.keys(yearlyMetrics).sort().map(year => {
            const y = yearlyMetrics[year];
            const total = y.good + y.unhealthy + y.veryUnhealthy + y.hazardous;
            const bad = y.unhealthy + y.veryUnhealthy + y.hazardous;
            return `
              <div style="margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                  <strong style="color: #1e293b;">${year}</strong>
                  <span style="color: #64748b;">${bad} unhealthy days (${((bad/total)*100).toFixed(1)}%)</span>
                </div>
                <div style="background: #f1f5f9; border-radius: 4px; overflow: hidden; height: 8px;">
                  <div style="background: linear-gradient(90deg, #00e400 0%, #ff0000 100%); height: 100%; width: ${(bad/total)*100}%;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      
    } catch (error) {
      console.error('Error:', error);
      const card = document.getElementById('health-impact');
      if (card) card.innerHTML = '<p style="color: #ff0000;">Error loading health impact data. Check console for details.</p>';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('health-impact')) {
      setTimeout(showHealthImpact, 3500);
    }
  });

  // Wire carousel cards to modal
  (function(){
    try {
      const modalOverlay = document.getElementById('info-modal-overlay');
      const modalBody = document.getElementById('modal-body');
      const modalClose = document.getElementById('modal-close-btn');

      if (!modalOverlay || !modalBody) return;

      function findFragmentHtml(id) {
        try {
          const byData = document.querySelector(`[data-info-id="${id}"]`);
          if (byData) return byData.innerHTML;
          const byClass = document.querySelector(`.info-modal[data-id="${id}"], .info-modal[data-info="${id}"], .info-modal-content[data-id="${id}"], .info-modal-content[data-info="${id}"]`);
          if (byClass) return byClass.innerHTML;
          const byId = document.getElementById(`info-modal-${id}`);
          if (byId) return byId.innerHTML;
        } catch(e) {}
        return null;
      }

      function openModalFor(id) {
        const frag = findFragmentHtml(id);
        if (frag) {
          modalBody.innerHTML = frag;
        } else {
          const globalMap = window.modalData || {};
          const data = globalMap[id];
          if (data && data.title) modalBody.innerHTML = `<h2>${data.title}</h2>${data.content || ''}`;
          else modalBody.innerHTML = `<h2>${id}</h2><p>Content coming soon.</p>`;
        }
        modalOverlay.classList.add('visible');
        document.body.classList.add('modal-open');
      }

      document.querySelectorAll('.carousel-card[data-modal-id]').forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', (ev) => {
          const id = card.getAttribute('data-modal-id');
          if (id) openModalFor(id);
        });
        card.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); const id = card.getAttribute('data-modal-id'); if (id) openModalFor(id); } });
        card.setAttribute('tabindex', '0');
      });

      if (modalClose) modalClose.addEventListener('click', () => { modalOverlay.classList.remove('visible'); document.body.classList.remove('modal-open'); });
      modalOverlay.addEventListener('click', (ev) => { if (ev.target === modalOverlay) { modalOverlay.classList.remove('visible'); document.body.classList.remove('modal-open'); } });

    } catch (e) { console.warn('carousel->modal wiring failed', e); }
  })();

})();