/* ───────────────────────────────────────────────
   CAMBODIA PROVINCES
─────────────────────────────────────────────── */
const PROVINCES = [
  { id:"phnom-penh",      name:"Phnom Penh",       lat:11.5564, lon:104.9282, capital:true },
  { id:"siem-reap",       name:"Siem Reap",         lat:13.3671, lon:103.8448 },
  { id:"sihanoukville",   name:"Sihanoukville",     lat:10.6098, lon:103.5228 },
  { id:"battambang",      name:"Battambang",        lat:13.1,    lon:103.2 },
  { id:"kampong-cham",    name:"Kampong Cham",      lat:12.0,    lon:105.45 },
  { id:"kampot",          name:"Kampot",            lat:10.6167, lon:104.1833 },
  { id:"kratie",          name:"Kratié",            lat:12.4881, lon:106.0188 },
  { id:"mondulkiri",      name:"Mondulkiri",        lat:12.4614, lon:107.188 },
  { id:"ratanakiri",      name:"Ratanakiri",        lat:13.7372, lon:107.0059 },
  { id:"kep",             name:"Kep",               lat:10.4833, lon:104.3167 },
  { id:"pailin",          name:"Pailin",            lat:12.8494, lon:102.6094 },
  { id:"preah-vihear",    name:"Preah Vihear",      lat:13.8,    lon:104.98 },
  { id:"prey-veng",       name:"Prey Veng",         lat:11.4833, lon:105.3167 },
  { id:"pursat",          name:"Pursat",            lat:12.5333, lon:103.9167 },
  { id:"stung-treng",     name:"Stung Treng",       lat:13.5235, lon:105.9697 },
  { id:"svay-rieng",      name:"Svay Rieng",        lat:11.0878, lon:105.7997 },
  { id:"takeo",           name:"Takéo",             lat:10.9903, lon:104.7997 },
  { id:"oddar-meanchey",  name:"Oddar Meanchey",    lat:14.1706, lon:103.5181 },
  { id:"koh-kong",        name:"Koh Kong",          lat:11.6147, lon:102.9897 },
  { id:"kampong-speu",    name:"Kampong Speu",      lat:11.45,   lon:104.5167 },
  { id:"kampong-thom",    name:"Kampong Thom",      lat:12.7111, lon:104.8903 },
  { id:"kampong-chhnang", name:"Kampong Chhnang",   lat:12.25,   lon:104.6667 },
  { id:"kandal",          name:"Kandal",            lat:11.2167, lon:104.95 },
  { id:"tboung-khmum",    name:"Tboung Khmum",      lat:11.95,   lon:105.6667 },
  { id:"banteay-meanchey",name:"Banteay Meanchey",  lat:13.75,   lon:102.9833 }
];

/* Featured chips */
const FEATURED = ["phnom-penh","siem-reap","sihanoukville","battambang","kampot","kep","kratie","mondulkiri"];

/* ── API ── */
const API_KEY = "bd5e378503939ddaee76f12ad7a97608";
const BASE    = "https://api.openweathermap.org/data/2.5";

/* ── STATE ── */
let currentProvince = PROVINCES[0];
let isDark = true;
let clockInterval;

/* ── DOM ── */
const $ = id => document.getElementById(id);

/* ── INIT ── */
window.addEventListener("DOMContentLoaded", () => {
  buildQuickPicks();
  buildDropdownList(PROVINCES);
  setupSearch();
  setupTheme();
  startClock();
  loadWeather();
});

/* ── CLOCK ── */
function startClock() {
  const update = () => {
    const now = new Date();
    const ict = new Date(now.toLocaleString("en-US",{timeZone:"Asia/Phnom_Penh"}));
    $("navTime").textContent =
      ict.toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"})
      + " · "
      + ict.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"});
  };
  update();
  clockInterval = setInterval(update, 30000);
}

/* ── THEME ── */
function setupTheme() {
  $("themeBtn").addEventListener("click", () => {
    isDark = !isDark;
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    $("themeBtn").textContent = isDark ? "☀️" : "🌙";
  });
}

/* ── QUICK PICKS ── */
function buildQuickPicks() {
  const wrap = $("quickPicks");
  FEATURED.forEach(id => {
    const p = PROVINCES.find(x => x.id === id);
    if (!p) return;
    const chip = document.createElement("button");
    chip.className = "chip" + (p.id === currentProvince.id ? " active" : "");
    chip.textContent = (p.capital ? "🏛 " : "📍 ") + p.name;
    chip.dataset.id = p.id;
    chip.addEventListener("click", () => selectProvince(p));
    wrap.appendChild(chip);
  });
}

function updateChips() {
  document.querySelectorAll(".chip").forEach(c => {
    c.classList.toggle("active", c.dataset.id === currentProvince.id);
  });
}

/* ── DROPDOWN ── */
function buildDropdownList(list) {
  const wrap = $("dropdownList");
  wrap.innerHTML = "";
  $("dropdownHeader").textContent = `${list.length} CAMBODIAN PROVINCE${list.length!==1?"S":""}`;
  list.forEach(p => {
    const el = document.createElement("div");
    el.className = "dropdown-item" + (p.id === currentProvince.id ? " active" : "");
    el.innerHTML = `
      <span style="font-size:18px">${p.capital?"🏛️":"📍"}</span>
      <div>
        <div class="dropdown-item-name">${p.name}</div>
        <div class="dropdown-item-sub">${p.capital?"Capital City · ":""}${p.lat.toFixed(2)}°N, ${p.lon.toFixed(2)}°E</div>
      </div>
      ${p.id===currentProvince.id?'<span style="margin-left:auto;color:var(--accent);font-size:16px">✓</span>':""}
    `;
    el.addEventListener("click", () => {
      selectProvince(p);
      closeDropdown();
    });
    wrap.appendChild(el);
  });
}

function openDropdown() {
  $("searchBox").classList.add("focused");
  $("dropdown").classList.remove("hidden");
}
function closeDropdown() {
  $("searchBox").classList.remove("focused");
  $("dropdown").classList.add("hidden");
}

/* ── SEARCH ── */
function setupSearch() {
  const input = $("searchInput");
  const clearBtn = $("clearBtn");

  input.addEventListener("focus", () => openDropdown());
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    clearBtn.classList.toggle("hidden", !q);
    const filtered = q ? PROVINCES.filter(p => p.name.toLowerCase().includes(q)) : PROVINCES;
    buildDropdownList(filtered);
    openDropdown();
  });
  clearBtn.addEventListener("click", () => {
    input.value = "";
    clearBtn.classList.add("hidden");
    buildDropdownList(PROVINCES);
  });

  document.addEventListener("mousedown", e => {
    if (!document.querySelector(".search-wrap").contains(e.target)) closeDropdown();
  });
}

/* ── SELECT PROVINCE ── */
function selectProvince(p) {
  currentProvince = p;
  $("navCity").textContent = p.name;
  updateChips();
  buildDropdownList(PROVINCES);
  loadWeather();
}

/* ── WEATHER LOADING ── */
async function loadWeather() {
  showLoader();
  try {
    const [cur, fore] = await Promise.all([
      fetchJSON(`${BASE}/weather?lat=${currentProvince.lat}&lon=${currentProvince.lon}&appid=${API_KEY}&units=metric`),
      fetchJSON(`${BASE}/forecast?lat=${currentProvince.lat}&lon=${currentProvince.lon}&appid=${API_KEY}&units=metric&cnt=40`)
    ]);
    renderAll(cur, fore.list);
    showContent();
  } catch(e) {
    showError("Could not load weather data", e.message || "Check your connection and try again.");
  }
}

async function fetchJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

/* ── RENDER ── */
function renderAll(cur, foreList) {
  renderHero(cur);
  renderStats(cur);
  renderForecast(foreList);
  renderWind(cur);
  renderExtra(cur);
}

/* Hero */
function renderHero(d) {
  const w = d.weather[0];
  const code = w.id;
  const icon = w.icon;

  // Choose gradient
  let grad;
  if (code < 300)       grad = "linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)";
  else if (code < 400)  grad = "linear-gradient(135deg,#0f172a,#1e3a8a,#155e75)";
  else if (code < 600)  grad = "linear-gradient(135deg,#1e3a8a,#1d4ed8,#0e7490)";
  else if (code < 700)  grad = "linear-gradient(135deg,#e2e8f0,#94a3b8,#64748b)";
  else if (code === 800 && icon.endsWith("d")) grad = "linear-gradient(135deg,#f97316,#fb923c,#fbbf24)";
  else if (code === 800) grad = "linear-gradient(135deg,#0f172a,#1e3a8a,#312e81)";
  else grad = "linear-gradient(135deg,#334155,#475569,#64748b)";

  $("heroCard").style.background = grad;
  $("heroLocation").innerHTML = `📍 ${currentProvince.name} &nbsp;·&nbsp; Cambodia 🇰🇭`;
  $("heroTemp").textContent = Math.round(d.main.temp);
  $("heroDesc").textContent = w.description;
  $("heroSub").textContent = `Feels like ${Math.round(d.main.feels_like)}°C · H: ${Math.round(d.main.temp_max)}° · L: ${Math.round(d.main.temp_min)}°`;
  $("heroIcon").src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  $("heroIcon").alt = w.description;

  $("heroStats").innerHTML = [
    { icon:"💧", label:"Humidity",   val:`${d.main.humidity}%` },
    { icon:"🌡️", label:"Pressure",   val:`${d.main.pressure} hPa` },
    { icon:"👁️", label:"Visibility", val:`${(d.visibility/1000).toFixed(1)} km` },
    { icon:"☁️", label:"Cloud cover",val:`${d.clouds.all}%` }
  ].map(s=>`
    <div class="hero-stat">
      <div class="hero-stat-label">${s.icon} ${s.label}</div>
      <div class="hero-stat-val">${s.val}</div>
    </div>`).join("");

  // Particles
  buildParticles(code, $("particles"));
}

/* Particles */
function buildParticles(code, wrap) {
  wrap.innerHTML = "";
  const isRain = code >= 200 && code < 700;
  const isThunder = code < 300;
  if (!isRain) return;
  const count = isThunder ? 8 : 20;
  for (let i = 0; i < count; i++) {
    const d = document.createElement("div");
    d.className = "drop";
    d.style.cssText = `
      left:${Math.random()*100}%;
      width:${isThunder?3:1.5}px;
      height:${isThunder?18:10}px;
      background:${isThunder?"rgba(255,220,60,0.7)":"rgba(140,210,255,0.6)"};
      animation-duration:${0.5+Math.random()*0.9}s;
      animation-delay:${Math.random()*1.5}s;
      border-radius:2px;
    `;
    wrap.appendChild(d);
  }
}

/* Stat cards */
function renderStats(d) {
  const items = [
    { icon:"🌡️", label:"Feels Like",  val:Math.round(d.main.feels_like), unit:"°C" },
    { icon:"💧", label:"Humidity",    val:d.main.humidity, unit:"%" },
    { icon:"🌬️", label:"Wind Speed",  val:Math.round(d.wind.speed*3.6), unit:"km/h" },
    { icon:"📊", label:"Pressure",    val:d.main.pressure, unit:"hPa" },
    { icon:"👁️", label:"Visibility",  val:(d.visibility/1000).toFixed(1), unit:"km" },
    { icon:"☁️", label:"Cloud Cover", val:d.clouds.all, unit:"%" }
  ];
  $("statsRow").innerHTML = items.map((s,i)=>`
    <div class="stat-card" style="animation-delay:${i*0.07}s">
      <div class="stat-icon">${s.icon}</div>
      <div class="stat-label">${s.label}</div>
      <div><span class="stat-val">${s.val}</span><span class="stat-unit"> ${s.unit}</span></div>
    </div>`).join("");
}

/* Forecast */
function renderForecast(list) {
  const days = groupByDay(list);
  $("forecastRow").innerHTML = days.map((d,i)=>{
    const date = new Date(d.dt*1000);
    const dayName = i===0?"Today": date.toLocaleDateString("en-US",{weekday:"short"});
    const pop = Math.round((d.pop||0)*100);
    const range = d.temp_max - d.temp_min || 1;
    const barW = Math.round(((d.temp_avg - d.temp_min)/range)*100);
    return `
    <div class="forecast-card${i===0?" today":""}" style="animation-delay:${i*0.08}s">
      <div class="forecast-day">${dayName}</div>
      <div style="font-size:10px;color:var(--t3)">${date.toLocaleDateString("en-US",{month:"short",day:"numeric"})}</div>
      <img class="forecast-icon" src="https://openweathermap.org/img/wn/${d.icon}@2x.png" alt="${d.desc}"/>
      <div class="forecast-desc">${d.desc}</div>
      <div class="forecast-temps">
        <span class="forecast-high">${Math.round(d.temp_max)}°</span>
        <span class="forecast-low">${Math.round(d.temp_min)}°</span>
      </div>
      <div class="forecast-bar-wrap"><div class="forecast-bar" style="width:${barW}%"></div></div>
      ${pop>0?`<div class="forecast-rain">💧 ${pop}%</div>`:""}
    </div>`;
  }).join("");
}

function groupByDay(list) {
  const map = {};
  list.forEach(item => {
    const key = new Date(item.dt*1000).toDateString();
    if (!map[key]) map[key] = [];
    map[key].push(item);
  });
  return Object.values(map).slice(0,5).map(items => {
    const temps = items.map(i=>i.main.temp);
    const mid = items[Math.floor(items.length/2)];
    return {
      dt: mid.dt,
      temp_max: Math.max(...temps),
      temp_min: Math.min(...temps),
      temp_avg: temps.reduce((a,b)=>a+b,0)/temps.length,
      icon: mid.weather[0].icon,
      desc: mid.weather[0].description,
      pop: Math.max(...items.map(i=>i.pop||0))
    };
  });
}

/* Wind */
function renderWind(d) {
  const dirs = ["N","NE","E","SE","S","SW","W","NW"];
  const dir = dirs[Math.round(d.wind.deg/45)%8];
  $("compassArrow").style.transform = `rotate(${d.wind.deg}deg)`;
  $("windDetails").innerHTML = [
    { label:"Direction", val:dir },
    { label:"Speed",     val:`${Math.round(d.wind.speed*3.6)} km/h` },
    { label:"Gust",      val:d.wind.gust?`${Math.round(d.wind.gust*3.6)} km/h`:"—" },
    { label:"Beaufort",  val:beaufort(d.wind.speed) }
  ].map(s=>`
    <div>
      <div style="font-size:10px;color:var(--t3);letter-spacing:.5px;text-transform:uppercase">${s.label}</div>
      <div style="font-size:15px;font-weight:700;color:var(--t1)">${s.val}</div>
    </div>`).join("");
}

function beaufort(ms) {
  if (ms<0.3) return "0 – Calm";
  if (ms<1.5) return "1 – Light air";
  if (ms<3.3) return "2 – Light breeze";
  if (ms<5.5) return "3 – Gentle";
  if (ms<7.9) return "4 – Moderate";
  if (ms<10.7)return "5 – Fresh";
  if (ms<13.8)return "6 – Strong";
  return "7+ – Near gale";
}

/* Extra row */
function renderExtra(d) {
  const hum = d.main.humidity;
  const humDesc = hum<30?"Dry":hum<60?"Comfortable":hum<80?"Humid":"Very Humid";
  const vis = d.visibility/1000;
  const visDesc = vis>=10?"Clear":vis>=5?"Moderate":"Poor";
  $("extraRow").innerHTML = [
    { icon:"💦", label:"Humidity Level", val:humDesc,    sub:`${hum}% relative humidity` },
    { icon:"🌫️", label:"Visibility",     val:visDesc,    sub:`${vis.toFixed(1)} km range` },
    { icon:"🌡️", label:"Dew Point",      val:`${Math.round(d.main.temp - ((100-hum)/5))}°C`, sub:"Dew point estimate" },
    { icon:"☀️", label:"UV Index",        val:"Moderate", sub:"Typical for Cambodia" },
  ].map((s,i)=>`
    <div class="stat-card" style="animation-delay:${i*0.06}s">
      <div class="stat-icon">${s.icon}</div>
      <div class="stat-label">${s.label}</div>
      <div class="stat-val" style="font-size:17px">${s.val}</div>
      <div style="font-size:11px;color:var(--t3);margin-top:2px">${s.sub}</div>
    </div>`).join("");
}

/* ── UI STATE ── */
function showLoader() {
  $("loader").classList.remove("hidden");
  $("content").classList.add("hidden");
  $("errorCard").classList.add("hidden");
}
function showContent() {
  $("loader").classList.add("hidden");
  $("errorCard").classList.add("hidden");
  $("content").classList.remove("hidden");
}
function showError(title, msg) {
  $("loader").classList.add("hidden");
  $("content").classList.add("hidden");
  $("errorCard").classList.remove("hidden");
  $("errorTitle").textContent = title;
  $("errorMsg").textContent = msg;
}