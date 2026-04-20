// ─── State ───────────────────────────────────────────────
let allTools = [];
let activeLetter = "ALL";
let activeCategory = "ALL";
let searchQuery = "";

// ─── Logo helper ─────────────────────────────────────────
function logoHTML(tool) {
  // Use Google's favicon service as a reliable proxy
  const googleFavicon = `https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(tool.url)}`;
  const initial = tool.name[0].toUpperCase();
  return `
      <img
        class="tool-logo-img"
        src="${googleFavicon}"
        alt="${tool.name} logo"
        loading="lazy"
        onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"
      />
      <div class="tool-logo-fallback" style="display:none;background:${tool.catColor};color:${tool.color}">${initial}</div>
    `;
}

// ─── Render ───────────────────────────────────────────────
function renderTools() {
  const container = document.getElementById("toolsContainer");
  let filtered = allTools;

  if (searchQuery.length > 0) {
    const q = searchQuery.toLowerCase();
    filtered = allTools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q),
    );
  } else {
    if (activeLetter !== "ALL") {
      filtered = filtered.filter(
        (t) => t.name[0].toUpperCase() === activeLetter,
      );
    }
    if (activeCategory !== "ALL") {
      filtered = filtered.filter((t) => t.category === activeCategory);
    }
  }

  if (filtered.length === 0) {
    container.innerHTML = `
        <div class="no-results">
          <div class="emoji">🔭</div>
          <p class="text-xl font-semibold font-['Syne'] text-white mb-2">No tools found</p>
          <p class="text-sm text-slate-500">Try a different search term or filter</p>
        </div>`;
    return;
  }

  const grouped = {};
  filtered.forEach((tool) => {
    const letter = tool.name[0].toUpperCase();
    if (!grouped[letter]) grouped[letter] = [];
    grouped[letter].push(tool);
  });

  let html = "";
  Object.keys(grouped)
    .sort()
    .forEach((letter) => {
      const group = grouped[letter];
      html += `
        <div class="mb-12">
          <div class="flex items-center gap-3 mb-6 relative">
            <span class="section-letter">${letter}</span>
            <h2 class="text-3xl font-bold text-white/80 font-['Syne'] pl-2">${letter}</h2>
            <span class="count-badge">${group.length} tool${group.length !== 1 ? "s" : ""}</span>
            <div class="flex-1 h-px bg-gradient-to-r from-white/10 to-transparent ml-2"></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            ${group
              .map(
                (tool, i) => `
              <a href="${tool.url}" target="_blank" rel="noopener" class="tool-card" style="animation-delay:${i * 40}ms">
                <svg class="arrow-icon" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M7 17L17 7M17 7H7M17 7v10"/>
                </svg>
                <div class="flex items-start gap-3 mb-3">
                  <div class="tool-logo-wrap" style="border-color:${tool.catColor}">
                    ${logoHTML(tool)}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="tool-name truncate">${tool.name}</div>
                    <span class="tool-category" style="background:${tool.catColor};color:${tool.catText}">${tool.category}</span>
                  </div>
                </div>
                <p class="tool-desc">${tool.desc}</p>
              </a>
            `,
              )
              .join("")}
          </div>
        </div>`;
    });

  container.innerHTML = html;
}

// ─── Build UI controls ────────────────────────────────────
function buildControls() {
  // Stats
  const categories = [...new Set(allTools.map((t) => t.category))];
  document.getElementById("totalCount").textContent = allTools.length;
  document.getElementById("categoryCount").textContent = categories.length;

  // Alphabet buttons
  const letters = [
    ...new Set(allTools.map((t) => t.name[0].toUpperCase())),
  ].sort();
  const alphaContainer = document.getElementById("alphaButtons");
  letters.forEach((letter) => {
    const btn = document.createElement("button");
    btn.className = "alpha-btn";
    btn.dataset.letter = letter;
    btn.textContent = letter;
    alphaContainer.appendChild(btn);
  });

  // Category chips
  const chipContainer = document.getElementById("categoryChips");
  const allChip = document.createElement("button");
  allChip.className = "cat-chip active";
  allChip.dataset.cat = "ALL";
  allChip.textContent = "All Categories";
  chipContainer.appendChild(allChip);

  categories.sort().forEach((cat) => {
    const chip = document.createElement("button");
    chip.className = "cat-chip";
    chip.dataset.cat = cat;
    chip.textContent = cat;
    chipContainer.appendChild(chip);
  });
}

// ─── Event listeners ──────────────────────────────────────
document.getElementById("searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  if (searchQuery.length > 0) {
    activeLetter = "ALL";
    activeCategory = "ALL";
    document
      .querySelectorAll(".alpha-btn")
      .forEach((b) => b.classList.remove("active"));
    document
      .querySelector('.alpha-btn[data-letter="ALL"]')
      .classList.add("active");
    document
      .querySelectorAll(".cat-chip")
      .forEach((b) => b.classList.remove("active"));
    document.querySelector('.cat-chip[data-cat="ALL"]').classList.add("active");
  }
  renderTools();
});

document.addEventListener("click", (e) => {
  const alphaBtn = e.target.closest(".alpha-btn");
  if (alphaBtn) {
    activeLetter = alphaBtn.dataset.letter;
    searchQuery = "";
    document.getElementById("searchInput").value = "";
    document
      .querySelectorAll(".alpha-btn")
      .forEach((b) => b.classList.remove("active"));
    alphaBtn.classList.add("active");
    renderTools();
    return;
  }

  const catChip = e.target.closest(".cat-chip");
  if (catChip) {
    activeCategory = catChip.dataset.cat;
    searchQuery = "";
    document.getElementById("searchInput").value = "";
    document
      .querySelectorAll(".cat-chip")
      .forEach((b) => b.classList.remove("active"));
    catChip.classList.add("active");
    renderTools();
  }
});

// ─── Fetch data ───────────────────────────────────────────
async function init() {
  try {
    const res = await fetch("tools.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allTools = data.sort((a, b) => a.name.localeCompare(b.name));

    buildControls();

    // Hide loader, show content
    document.getElementById("loadingState").style.display = "none";
    document.getElementById("toolsContainer").classList.remove("hidden");
    renderTools();
  } catch (err) {
    document.getElementById("loadingState").innerHTML = `
        <div class="error-msg">
          <p class="font-semibold font-['Syne'] text-lg mb-1">Failed to load tools.json</p>
          <p class="text-sm opacity-70">Make sure <code>tools.json</code> is in the same folder as this HTML file.<br/>
          If opening locally, serve via a local server (e.g. <code>npx serve .</code> or VS Code Live Server).</p>
          <p class="text-xs mt-2 opacity-50">Error: ${err.message}</p>
        </div>`;
  }
}

init();
