import React, { useState, useEffect } from 'react';

// ==========================================
// 1. ADVANCED GLOBAL STATIC CONSTANTS DATA
// ==========================================
const MODEL_PRICING = {
  Base: { 
    name: 'TESLA MODEL S PLAID', price: 89990, priceString: '$89,990', topSpeed: '322 km/h', acceleration: '2.1s', power: '1,020 hp',
    range: 637, batterySize: '100 kWh', weight: '2,162 kg', driveTrain: 'Tri-Motor AWD', deposit: 1000
  },
  Roadster: { 
    name: 'TESLA ROADSTER', price: 200000, priceString: '$200,000', topSpeed: '400+ km/h', acceleration: '1.9s', power: '1,200 hp',
    range: 998, batterySize: '200 kWh', weight: '1,850 kg', driveTrain: 'Quad-Motor AWD', deposit: 5000
  }
};

const COMPETITORS = {
  TeslaRoadster: { name: 'TESLA ROADSTER', topSpeed: '400 km/h', zeroToHundred: '1.90s', range: '998 km', pricing: '$200,000' },
  TeslaModelS: { name: 'TESLA MODEL S PLAID', topSpeed: '322 km/h', zeroToHundred: '2.10s', range: '637 km', pricing: '$89,990' },
  PorscheTaycan: { name: 'Porsche Taycan Turbo GT', topSpeed: '305 km/h', zeroToHundred: '2.30s', range: '555 km', pricing: '$230,000' },
  LucidAir: { name: 'Lucid Air Sapphire', topSpeed: '330 km/h', zeroToHundred: '1.95s', range: '684 km', pricing: '$249,000' }
};

const CAR_SPECS = {
  Performance: {
    unitLeft: 'Top Speed', unitCenter: 'Acceleration', unitRight: 'Peak Output',
    desc: 'Powered by Tesla’s advanced multi-motor powertrain with carbon-sleeved rotors. Delivering instantaneous torque, track-ready thermal endurance, and zero latency acceleration.'
  },
  Battery: {
    unitLeft: 'Range (EPA)', unitCenter: 'Supercharging', unitRight: 'Architecture',
    desc: 'Utilizing structural battery pack modules built with custom high-density cells, fully compatible with the global 250 kW Tesla Supercharger V4 network.'
  },
  Safety: {
    unitLeft: 'Autopilot', unitCenter: 'Vision Array', unitRight: 'FSD Computer',
    desc: 'Equipped with Tesla Vision processing real-time neural networks via an 8-camera system and dual AI inference computers for full proactive protection.'
  }
};

const FAQ_DATA = [
  { question: "What is the estimated delivery timeline?", answer: "Model S Plaid allocations are available immediately. Roadster reservation timestamps will prioritize early factory production queues as soon as production starts." },
  { question: "Can I customize the interior design configurations later?", answer: "Yes. Once your order vault log is confirmed, a Tesla Design Advisor will contact you to configure your custom interior layout, Yoke steering preference, and premium carbon trim options." },
  { question: "Are these configurations fully street legal?", answer: "Absolutely. Both the Model S Plaid and Roadster meet global safety standards while offering track-capable electric performance." },
  { question: "What home charging equipment is recommended?", answer: "Every vehicle is compatible with the Tesla Wall Connector supporting up to 11.5 kW AC charging. A standard 240V NEMA 14-50 outlet is highly recommended for optimal overnight charging speeds." }
];

function App() {
  // ==========================================
  // 2. CORE REACT APPLICATION STATES
  // ==========================================
  const [activeTab, setActiveTab] = useState('Performance');
  const [selectedModel, setSelectedModel] = useState('Roadster');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [themeMode, setThemeMode] = useState('dark');
  const [formErrors, setFormErrors] = useState({ fullName: '', email: '', phone: '' });
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [selectedCompetitor, setSelectedCompetitor] = useState('TeslaRoadster');
  
  const closeModal = () => setIsModalOpen(false);
  
  // Simulator Feature States
  const [simSpeed, setSimSpeed] = useState(100); 
  const [simTemp, setSimTemp] = useState(25); 
  const [calculatedRange, setCalculatedRange] = useState(1000);
  const [simAC, setSimAC] = useState(true);

  // Video Custom Integration States
  const [dragCoefficient, setDragCoefficient] = useState(0.208);

  // NEW ORDER FEATURES STATE
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [orderForm, setOrderForm] = useState({ fullName: '', email: '', phone: '' });

  // ==========================================
  // 3. EFFECT HOOKS FOR REAL-TIME CALCULATION
  // ==========================================
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
      setScrollProgress(progress);
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  useEffect(() => {
    const sectionIds = ['overview', 'video-showcase', 'configurator', 'simulator', 'specs', 'matrix', 'faq'];
    const handleSectionScroll = () => {
      const currentScroll = window.scrollY + window.innerHeight * 0.35;
      let currentSection = 'overview';

      sectionIds.forEach((id) => {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= currentScroll) {
          currentSection = id;
        }
      });

      setActiveSection(currentSection);
    };

    window.addEventListener('scroll', handleSectionScroll);
    handleSectionScroll();

    return () => {
      window.removeEventListener('scroll', handleSectionScroll);
    };
  }, []);
  
  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
  }, [themeMode]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };

    if (isModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  useEffect(() => {
    const baseRange = MODEL_PRICING[selectedModel].range;
    const speedFactor = simSpeed > 100 ? (simSpeed - 100) * 2.2 : (100 - simSpeed) * 0.6;
    const tempFactor = simTemp < 15 ? (15 - simTemp) * 2.8 : simTemp > 35 ? (simTemp - 35) * 1.8 : 0;
    const acPenalty = simAC ? 50 : 0;
    
    const finalCalculatedResult = Math.round(baseRange - speedFactor - tempFactor - acPenalty);
    setCalculatedRange(finalCalculatedResult > 200 ? finalCalculatedResult : 200);
    
    const baseCd = selectedModel === 'Base' ? 0.208 : 0.200;
    const calculatedCd = baseCd + (simSpeed / 15000);
    setDragCoefficient(Number(calculatedCd.toFixed(3)));
  }, [simSpeed, simTemp, simAC, selectedModel]);

  // ==========================================
  // 4. HANDLER FUNCTIONS
  // ==========================================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrderForm(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const errors = { fullName: '', email: '', phone: '' };
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9+\-\s()]{6,20}$/;

    if (!orderForm.fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    if (!emailPattern.test(orderForm.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!phonePattern.test(orderForm.phone.trim())) {
      errors.phone = 'Enter a valid phone number.';
    }

    setFormErrors(errors);
    return !errors.fullName && !errors.email && !errors.phone;
  };

  const handleReservationSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsModalOpen(false);
      setShowToast(true);
      setOrderForm({ fullName: '', email: '', phone: '' });
      setTimeout(() => setShowToast(false), 5000);
    }, 2500);
  };

  const toggleTheme = () => {
    setThemeMode(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const closeMobileNav = () => setIsMobileNavOpen(false);

  const currentModelData = MODEL_PRICING[selectedModel];
  const deliveryFee = 1390;
  const taxRate = 0.05; 
  const calculatedTax = currentModelData.price * taxRate;
  const totalEstimatedPrice = currentModelData.price + deliveryFee + calculatedTax;

  return (
    <div className="page-shell">
      
      {/* SCROLL PROGRESS INDICATOR BAR */}
      <div className="scroll-progress-bar" style={{ '--scroll-progress': `${scrollProgress}%` }} />

      {/* NAVBAR COMPONENT */}
      <nav className="site-nav">
        <div className="nav-container">
          <span className="nav-brand">TESLA</span>
          <div className="nav-links">
            <a href="#overview" className={`nav-link ${activeSection === 'overview' ? 'active' : ''}`}>Overview</a>
            <a href="#video-showcase" className={`nav-link ${activeSection === 'video-showcase' ? 'active' : ''}`}>Aero Test</a>
            <a href="#configurator" className={`nav-link ${activeSection === 'configurator' ? 'active' : ''}`}>Models</a>
            <a href="#simulator" className={`nav-link ${activeSection === 'simulator' ? 'active' : ''}`}>Range Sim</a>
            <a href="#specs" className={`nav-link ${activeSection === 'specs' ? 'active' : ''}`}>Engineering</a>
            <a href="#matrix" className={`nav-link ${activeSection === 'matrix' ? 'active' : ''}`}>Market Matrix</a>
            <a href="#faq" className={`nav-link ${activeSection === 'faq' ? 'active' : ''}`}>FAQ</a>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="primary-cta"
          >
            Order Now
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header id="overview" className="hero-section">
        <span className="hero-tagline">
          The Pure Acceleration of EV Engineering
        </span>
        <h1 className="hero-title">
          {MODEL_PRICING[selectedModel].name}
        </h1>
        
        {/* IMAGE SHOWCASE CONTAINER - Latar belakang disamakan agar menyatu sempurna */}
        <div className="showcase-card">
          <img 
            src={selectedModel === 'Base' 
              ? "https://static-assets.tesla.com/configurator/compositor?context=design_studio_2&options=$MTS22,$PB00,$WS93,$IBE01&view=FRONT34&model=ms&size=1920&bkba_opt=2&crop=0,0,0,0&overlay=0"
              : "https://digitalassets.tesla.com/co1n/image/upload/f_auto,q_auto/prod/static_assets/roadster/roadster_side_view.png?&" 
            } 
            alt="Tesla Premium Fleet Showcase" 
            className="showcase-img"
          />
        </div>

        <p className="hero-copy">
          Unprecedented output metrics. Meticulously designed structural physics engineered to achieve absolute drag elimination, unparalleled battery autonomy, and continuous Ludicrous-level acceleration.
        </p>
      </header>

      {/* ADVANCED FEATURE 1: IMMERSIVE VIDEO BACKDROP LANDING PLAYER */}
      <section id="video-showcase" className="section-container">
        <div className="video-showcase-card">
          <iframe
            className="video-iframe"
            src="https://www.youtube.com/embed/azUbCdcAeFM?autoplay=1&mute=1&loop=1&playlist=azUbCdcAeFM&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1"
            title="Tesla Aerodynamic Optimization Wind Tunnel Simulation Feed"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>

          <div className="video-overlay" />
          
          <div className="video-panel">
            <div>
              <div className="video-badge">
                <span className="video-badge-dot" />
                <span className="video-badge-text">LIVE FEED</span>
              </div>
              <h3 className="text-lg font-light uppercase tracking-widest text-white">Tesla Wind Tunnel Prototype Feed</h3>
              <p className="text-xs text-zinc-400 font-light mt-1 max-w-xl">
                Realtime tunnel visualization of airflow and drag behavior from the latest Tesla prototype validation. Active Drag Coefficient calculation metrics: <span className="text-red-500 font-mono font-medium">{dragCoefficient} Cd</span>.
              </p>
            </div>
            
          </div>
        </div>
      </section>

      {/* CONFIGURATOR MODULE */}
      <section id="configurator" className="section-container border-t border-zinc-900">
        <div className="text-center mb-12">
          <h2 className="section-heading">Model Selection</h2>
          <p className="section-title">Configure Your Powertrain Tier</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {Object.keys(MODEL_PRICING).map((model) => (
            <div 
              key={model}
              onClick={() => setSelectedModel(model)}
              className={`model-card ${selectedModel === model ? 'model-card-active' : 'model-card-inactive'}`}
            >
              <div>
                <h3 className="text-sm tracking-wider uppercase font-medium">{model === 'Base' ? 'Model S Plaid Tier' : 'Roadster Tier'}</h3>
                <p className="text-xs text-zinc-500 mt-1">Starting factory custom track configuration</p>
              </div>
              <span className="text-base font-light tracking-wide">{MODEL_PRICING[model].priceString}</span>
            </div>
          ))}
        </div>

        <div className="spec-summary">
          <div>
            <span className="text-[9px] uppercase tracking-widest text-zinc-500 block mb-1">Max Velocity</span>
            <span className="text-xl font-light text-white">{MODEL_PRICING[selectedModel].topSpeed}</span>
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-widest text-zinc-500 block mb-1">0-100 km/h</span>
            <span className="text-xl font-light text-white">{MODEL_PRICING[selectedModel].acceleration}</span>
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-widest text-zinc-500 block mb-1">Peak Power</span>
            <span className="text-xl font-light text-white">{MODEL_PRICING[selectedModel].power}</span>
          </div>
        </div>
      </section>

      {/* ADVANCED FEATURE 2: INTERACTIVE LIVE RANGE SIMULATOR LAB */}
      <section id="simulator" className="section-container border-t border-zinc-900">
        <div className="text-center mb-12">
          <h2 className="section-heading">Telemetry Lab</h2>
          <p className="section-title">Predictive Battery Range Calculator</p>
        </div>

        <div className="simulator-card">
          <div className="simulator-stats">
            <span className="simulator-range">{calculatedRange}</span>
            <span className="text-xs font-light text-zinc-500 tracking-widest uppercase block mt-2">Est. Range (KM)</span>
          </div>

          <div className="range-panel">
            <div>
              <div className="range-row">
                <span>Cruising Speed</span>
                <span className="text-white font-mono">{simSpeed} km/h</span>
              </div>
              <input 
                type="range" min="60" max="180" step="5" value={simSpeed}
                onChange={(e) => setSimSpeed(Number(e.target.value))}
                className="range-input"
              />
            </div>

            <div>
              <div className="range-row">
                <span>Ambient Temperature</span>
                <span className="text-white font-mono">{simTemp}°C</span>
              </div>
              <input 
                type="range" min="-10" max="45" step="1" value={simTemp}
                onChange={(e) => setSimTemp(Number(e.target.value))}
                className="range-input"
              />
            </div>

            <div className="toggle-control">
              <span className="text-xs tracking-wider uppercase text-zinc-400">HVAC Climate Control (A/C Mode)</span>
              <button 
                onClick={() => setSimAC(!simAC)}
                className={simAC ? 'toggle-button-on' : 'toggle-button-off'}
              >
                {simAC ? 'Active (ON)' : 'Disabled (OFF)'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* TECHNICAL SPECIFICATIONS GRID */}
      <section id="specs" className="bg-zinc-900/20 border-y border-zinc-900 py-24 px-8 scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-[10px] font-bold tracking-[0.3em] text-zinc-500 uppercase mb-10 text-center">
            Technical Engineering & Hardware
          </h2>

          <div className="flex justify-center gap-6 md:gap-10 mb-14 border-b border-zinc-900 pb-2">
            {Object.keys(CAR_SPECS).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-xs tracking-[0.2em] uppercase pb-3 border-b-2 font-medium transition-all duration-300 ${
                  activeTab === tab 
                    ? 'border-red-600 text-white font-bold' 
                    : 'border-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="spec-grid">
            <div>
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest block mb-2">
                {CAR_SPECS[activeTab].unitLeft}
              </span>
              <span className="text-2xl font-light text-white tracking-wide">
                {activeTab === 'Performance' ? MODEL_PRICING[selectedModel].topSpeed : activeTab === 'Battery' ? `${calculatedRange} km` : 'Full Self-Driving Capable'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest block mb-2">
                {CAR_SPECS[activeTab].unitCenter}
              </span>
              <span className="text-2xl font-light text-white tracking-wide">
                {activeTab === 'Performance' ? MODEL_PRICING[selectedModel].acceleration : activeTab === 'Battery' ? '15 Mins (Max V3/V4)' : '8 Vision Cameras'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest block mb-2">
                {CAR_SPECS[activeTab].unitRight}
              </span>
              <span className="text-2xl font-light text-white tracking-wide">
                {activeTab === 'Performance' ? MODEL_PRICING[selectedModel].power : activeTab === 'Battery' ? MODEL_PRICING[selectedModel].batterySize : 'Hardware 4.0'}
              </span>
            </div>
            
            <div className="md:col-span-3 border-t border-zinc-900 pt-6 mt-2 text-center md:text-left">
              <p className="text-sm text-zinc-400 font-light leading-relaxed tracking-wide">
                {CAR_SPECS[activeTab].desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ADVANCED FEATURE 3: ANALYTICAL COMPETITOR SPEC COMPARISON MATRIX */}
      <section id="matrix" className="max-w-5xl mx-auto px-8 py-24 scroll-mt-20">
        <div className="text-center mb-12">
          <h2 className="text-[10px] font-bold tracking-[0.3em] text-zinc-500 uppercase mb-3">Market Matrix</h2>
          <p className="text-xl font-light text-zinc-300">Performance Comparison Benchmark</p>
        </div>

        <div className="market-matrix-card">
          <table className="market-matrix-table">
            <thead>
              <tr>
                <th>Model Variant</th>
                <th>Max Speed</th>
                <th>0-100 km/h</th>
                <th>Max Range</th>
                <th className="text-right">MSRP Valuation</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(COMPETITORS).map((key) => (
                <tr 
                  key={key} 
                  className={`market-matrix-row ${key.startsWith('Tesla') ? 'market-matrix-row-highlight' : ''}`}
                >
                  <td>{COMPETITORS[key].name}</td>
                  <td>{COMPETITORS[key].topSpeed}</td>
                  <td>{COMPETITORS[key].zeroToHundred}</td>
                  <td>{COMPETITORS[key].range}</td>
                  <td className="text-right">{COMPETITORS[key].pricing}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="max-w-3xl mx-auto px-8 py-24 scroll-mt-20 border-t border-zinc-900">
        <h2 className="text-[10px] font-bold tracking-[0.3em] text-zinc-500 uppercase mb-12 text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {FAQ_DATA.map((item, index) => (
            <div key={index} className="faq-item">
              <button 
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="faq-question"
              >
                <span>{item.question}</span>
                <span className="text-zinc-500 text-lg">{openFaq === index ? '−' : '+'}</span>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
                openFaq === index ? 'max-h-24 opacity-100 mt-3' : 'max-h-0 opacity-0'
              }`}>
                <p className="faq-answer">
                  {item.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-center py-10 text-[10px] tracking-widest text-zinc-600 border-t border-zinc-900 uppercase">
        <p>© 2026 TESLA MOTORS INC. — ALL RIGHTS RESERVED.</p>
      </footer>

      {/* RESERVATION MODAL WINDOW DOCK */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="modal-close-button" onClick={closeModal} aria-label="Close reservation modal">
              ×
            </button>
            {/* LEFT COLUMN: ORDER SUMMARY & BREAKDOWN */}
            <div className="modal-column modal-summary">
              <div>
                <span className="modal-heading">Vehicle Configuration</span>
                <h3 className="text-3xl font-light text-white uppercase tracking-wider mb-6">{currentModelData.name}</h3>
                
                <div className="space-y-4 mb-9 modal-text">
                  <div className="flex justify-between py-3 border-b border-white/10">
                    <span>Powertrain Architecture</span>
                    <span className="text-white font-mono">{currentModelData.driveTrain}</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-white/10">
                    <span>Battery Cell Architecture</span>
                    <span className="text-white font-mono">{currentModelData.batterySize} Pack</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-white/10">
                    <span>Factory Custom Order Allocation</span>
                    <span className="text-white font-medium">Priority Queue</span>
                  </div>
                </div>

                <span className="modal-heading">Pricing Structure</span>
                <div className="space-y-3 modal-text">
                  <div className="flex justify-between text-slate-300">
                    <span>Base MSRP Valuation</span>
                    <span className="font-mono">${currentModelData.price.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Destination & Documentation Fee</span>
                    <span className="font-mono">${deliveryFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Estimated Luxury Goods Tax (5%)</span>
                    <span className="font-mono">${calculatedTax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-white font-medium pt-3 border-t border-white/10">
                    <span>Total Order Valuation</span>
                    <span className="font-mono">${totalEstimatedPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="modal-box">
                <div className="modal-box-note">
                  <div>
                    <span className="text-[10px] font-bold tracking-wider uppercase text-white block">Due Today</span>
                    <span className="text-[11px] text-slate-400 font-light">Fully refundable order vault deposit</span>
                  </div>
                  <span className="text-3xl font-extralight text-white font-mono">${currentModelData.deposit.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: SECURE CHECKOUT FORM */}
            <div className="modal-column">
              <div>
                <h4 className="modal-heading">Customer Profile</h4>
                <p className="modal-subheading">Input verified credentials to log your production vault signature asset.</p>
                
                <form onSubmit={handleReservationSubmit} className="form-grid">
                  <div className="form-field">
                    <label className="form-label">Legal Full Name</label>
                    <input required type="text" name="fullName" value={orderForm.fullName} onChange={handleInputChange} className="form-input" placeholder="e.g. Muhammad Zaki" />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="form-field">
                      <label className="form-label">Email Address</label>
                      <input required type="email" name="email" value={orderForm.email} onChange={handleInputChange} className="form-input" placeholder="zaki@domain.com" />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Phone Number</label>
                      <input required type="tel" name="phone" value={orderForm.phone} onChange={handleInputChange} className="form-input" placeholder="+62 812..." />
                    </div>
                  </div>

                  <div className="form-field">
                    <label className="form-label">Secure Payment Engine</label>
                    <div className="payment-options">
                      <button type="button" onClick={() => setPaymentMethod('card')} className={`payment-option ${paymentMethod === 'card' ? 'payment-option-active' : ''}`}>
                        <span className="text-[10px] font-bold tracking-widest uppercase">Credit Card</span>
                        <span className="text-[8px] font-mono opacity-60">Visa, Mastercard, Amex</span>
                      </button>
                      <button type="button" onClick={() => setPaymentMethod('transfer')} className={`payment-option ${paymentMethod === 'transfer' ? 'payment-option-active' : ''}`}>
                        <span className="text-[10px] font-bold tracking-widest uppercase">Bank Network</span>
                        <span className="text-[8px] font-mono opacity-60">Corporate Virtual Account</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="submit-button"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2">
                          <svg className="animate-spin h-3 w-3 text-zinc-800" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                          </svg>
                          <span>Securing Protocol...</span>
                        </div>
                      ) : `Authorize $${currentModelData.deposit.toLocaleString()} Deposit`}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SYSTEM TOAST NOTIFICATION SUBPLATFORM */}
      {showToast && (
        <div className="toast-banner">
          <div className="toast-dot" />
          <div className="toast-text">
            <p className="text-[10px] font-bold tracking-widest uppercase text-white">Allocation Vault Secured</p>
            <p className="text-[11px] font-light text-slate-400 mt-0.5">Your luxury custom configuration has been logged.</p>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;