(() => {
  // auth.js sets a root-relative Account link; correct it inside /blog/.
  const account = document.querySelector('.header a.action[href="account.html"]');
  if (account) account.href = "../account.html";
  const slug = document.body.dataset.slug;
  const articles = window.BLOG_DATA;
  const article = articles.find(a => a.slug === slug);
  if (!article) {
    document.querySelector(".article-main").innerHTML = "<p>Article not found.</p>";
    return;
  }
  const image = "../" + article.image;
  const resolveHref = href => href && href.startsWith("../") ? href : "../" + href;
  document.title = `${article.title} | Your Brand`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = article.description;
  document.querySelector(".article-cover").src = image;
  document.querySelector(".article-cover").alt = article.alt;
  document.querySelector(".article-category").textContent = article.category;
  document.querySelector(".article-title").textContent = article.title;
  document.querySelector(".article-date").textContent = article.date;
  document.querySelector(".article-dek").textContent = article.description;

  const body = document.querySelector(".article-body");
  body.innerHTML = `<p class="article-introduction">${article.introduction}</p>` + (article.sections || []).map(section => `
    <section>
      <h2>${section.heading}</h2>
      ${(section.paragraphs || []).map(p => `<p>${p}</p>`).join("")}
      ${(section.links || []).map(link => `<p><a class="article-link" href="${resolveHref(link.href)}">${link.text}</a></p>`).join("")}
      ${section.list ? `<ul class="article-checklist">${section.list.map(item => `<li>${item}</li>`).join("")}</ul>` : ""}
    </section>`).join("") +
    (article.cta ? `<aside class="article-cta"><h2>${article.cta.title}</h2><p>${article.cta.text}</p><a href="${resolveHref(article.cta.href)}">Browse scooters</a></aside><p>${article.closing || ""}</p>` : "");

  const articleIndex = articles.findIndex(a => a.slug === slug);
  const previous = articles[(articleIndex - 1 + articles.length) % articles.length];
  const next = articles[(articleIndex + 1) % articles.length];
  if (articles.length > 1) {
    const pagination = document.createElement("nav");
    pagination.className = "article-pagination";
    pagination.setAttribute("aria-label", "Article navigation");
    pagination.innerHTML = `
      <a href="${previous.slug}.html"><span>Previous article</span><strong>${previous.title}</strong></a>
      <a href="${next.slug}.html"><span>Next article</span><strong>${next.title}</strong></a>`;
    document.querySelector(".article-main").append(pagination);
  }

  const related = (article.related || []).map(id => articles.find(a => a.slug === id)).filter(Boolean).slice(0,3);
  document.querySelector(".related-grid").innerHTML = related.map(a => `
    <a class="related-card" href="${a.slug}.html"><img src="../${a.image}" alt="${a.alt}" loading="lazy"><h3>${a.title}</h3><p>${a.description}</p><span class="blog-meta">${a.date}</span><span class="read-link">Read more</span></a>`).join("");

  document.querySelector(".share-button").addEventListener("click", async () => {
    const shareData = { title: article.title, text: article.description, url: location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) { await navigator.clipboard.writeText(location.href); document.querySelector(".share-button").textContent = "Link copied"; }
      else window.prompt("Copy this link", location.href);
    } catch {}
  });

  const url = encodeURIComponent(location.href);
  const text = encodeURIComponent(article.title);
  const shareRow = document.createElement("div");
  shareRow.className = "share-row";
  shareRow.setAttribute("aria-label", "Share this article");
  shareRow.innerHTML = [
    ["WhatsApp", `https://wa.me/?text=${text}%20${url}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${url}`],
    ["X", `https://twitter.com/intent/tweet?text=${text}&url=${url}`],
    ["Email", `mailto:?subject=${text}&body=${url}`]
  ].map(([name, href]) => `<a href="${href}"${name === "Email" ? "" : ' target="_blank" rel="noopener noreferrer"'}>${name}</a>`).join("");
  const shareButton = document.querySelector(".share-button");
  shareButton.before(shareRow);
  shareRow.prepend(shareButton);

  const jsonLd = document.createElement("script");
  jsonLd.type = "application/ld+json";
  jsonLd.text = JSON.stringify({ "@context":"https://schema.org", "@type":"Article", headline:article.title, description:article.description, datePublished:new Date(article.date + " UTC").toISOString().slice(0, 10), image:new URL(image, location.href).href, author:{ "@type":"Organization", name:"Your Brand" } });
  document.head.append(jsonLd);
})();
