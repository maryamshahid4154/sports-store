(() => {
  const articles = window.BLOG_DATA.filter(a => a.published);
  const featured = articles.find(a => a.featured) || articles[0];
  const grid = document.querySelector("#blog-grid");
  const categories = document.querySelector("#blog-categories");
  const search = document.querySelector("#blog-search");
  const loadMore = document.querySelector("#blog-load-more");
  let activeCategory = "All";
  let visible = 6;

  document.querySelector("#featured-blog").innerHTML = `
    <a class="featured-card" href="blog/${featured.slug}.html">
      <span class="featured-media"><img src="${featured.image}" alt="${featured.alt}"></span>
      <div class="featured-copy"><span class="blog-category">${featured.category}</span><h2>${featured.title}</h2><p>${featured.description}</p><span class="blog-meta">${featured.date}</span><span class="featured-cta">Read article</span></div>
    </a>`;

  const categoryNames = ["All", ...new Set(articles.map(a => a.category))];
  categories.innerHTML = categoryNames.map(name => `<button type="button" aria-pressed="${name === activeCategory}" data-category="${name}">${name}</button>`).join("");
  categories.addEventListener("click", e => {
    const button = e.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    categories.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === button));
    visible = 6;
    render();
  });
  search.addEventListener("input", () => { visible = 6; render(); });

  function render() {
    const term = search.value.trim().toLowerCase();
    const matches = articles.filter(a => a !== featured)
      .filter(a => activeCategory === "All" || a.category === activeCategory)
      .filter(a => !term || `${a.title} ${a.description} ${a.category}`.toLowerCase().includes(term));
    grid.innerHTML = matches.slice(0, visible).map(a => `
      <a class="blog-card" href="blog/${a.slug}.html">
        <span class="blog-card-image"><img src="${a.image}" alt="${a.alt}" loading="lazy"></span>
        <span class="blog-card-copy"><span class="blog-category">${a.category}</span><h2>${a.title}</h2><span class="blog-meta">${a.date}</span><p>${a.description}</p><span class="read-link">Read article</span></span>
      </a>`).join("");
    if (!matches.length) grid.innerHTML = `<p class="blog-empty">${term && `${featured.title} ${featured.description} ${featured.category}`.toLowerCase().includes(term) ? "The match for your search is the featured article above." : "No articles match your search."}</p>`;
    loadMore.hidden = matches.length <= visible;
  }
  loadMore.addEventListener("click", () => { visible += 6; render(); });
  render();
})();
