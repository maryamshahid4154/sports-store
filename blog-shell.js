(() => {
  const inBlogFolder = location.pathname.includes("/blog/");
  const base = inBlogFolder ? "../" : "";
  const header = document.querySelector("#site-header");
  const footer = document.querySelector("#site-footer");

  if (header) header.innerHTML = `
  <div class="ticker" role="region" aria-label="Announcements">
    <button type="button" data-ticker="-1" aria-label="Previous announcement">‹</button>
    <div class="ticker-track"><p class="ticker-item is-active">Built for the game</p><p class="ticker-item">New season performance gear</p><p class="ticker-item">Train without limits</p></div>
    <button type="button" data-ticker="1" aria-label="Next announcement">›</button>
  </div>
  <header class="header">
    <a class="logo" href="${base}index.html">YOUR BRAND</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
    <form class="search" role="search" onsubmit="return false">
      <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></svg>
      <input type="search" name="q" placeholder="Search for gear" aria-label="Search products">
    </form>
    <nav id="menu" class="menu" aria-label="Main"><ul><li class="has-mega"><button type="button" aria-expanded="false">Shop by Category</button><div class="mega"><div><p>Gym & Fitness</p><ul><li><a href="${base}free-weights.html">Free Weights</a></li><li><a href="${base}weight-plates.html">Weight Plates</a></li><li><a href="${base}kettlebells.html">Kettlebells</a></li><li><a href="${base}benches-and-racks.html">Benches & Racks</a></li><li><a href="${base}multi-gyms.html">Multi-Gyms</a></li><li><a href="${base}cardio-machines.html">Cardio Machines</a></li><li><a href="${base}strength-accessories.html">Strength Accessories</a></li><li><a href="${base}core-and-balance-trainers.html">Core & Balance Trainers</a></li><li><a href="${base}jump-ropes.html">Jump Ropes</a></li></ul></div><div><p>Ball Sports</p><ul><li><a href="${base}football-soccer.html">Football / Soccer</a></li><li><a href="${base}basketball.html">Basketball</a></li><li><a href="${base}volleyball.html">Volleyball</a></li><li><a href="${base}tennis.html">Tennis</a></li><li><a href="${base}badminton.html">Badminton</a></li><li><a href="${base}table-tennis.html">Table Tennis</a></li><li><a href="${base}darts.html">Darts</a></li><li><a href="${base}air-pumps-and-needles.html">Air Pumps & Needles</a></li></ul></div><div><p>Boxing</p><ul><li><a href="${base}boxing-gloves.html">Boxing Gloves</a></li><li><a href="${base}punching-bags.html">Punching Bags</a></li><li><a href="${base}protective-gear.html">Protective Gear</a></li></ul></div><div><p>Swimming & Pool</p><ul><li><a href="${base}pools-and-floats.html">Pools & Floats</a></li><li><a href="${base}swimming-goggles.html">Swimming Goggles</a></li><li><a href="${base}swim-training-gear.html">Swim Training Gear</a></li><li><a href="${base}pool-care.html">Pool Care</a></li></ul></div><div><p>Scooters & Kids</p><ul><li><a href="${base}scooters.html">Scooters</a></li><li><a href="${base}roller-skates.html">Roller Skates</a></li><li><a href="${base}skateboards.html">Skateboards</a></li><li><a href="${base}tricycles-and-ride-ons.html">Tricycles & Ride-Ons</a></li><li><a href="${base}helmets-and-protection.html">Helmets & Protection</a></li><li><a href="${base}kids-games-and-toys.html">Kids Games & Toys</a></li></ul></div><div><p>Yoga & Recovery</p><ul><li><a href="${base}yoga.html">Yoga</a></li><li><a href="${base}bands-and-pilates.html">Bands & Pilates</a></li><li><a href="${base}massage-and-recovery.html">Massage & Recovery</a></li><li><a href="${base}support-and-recovery.html">Support & Recovery</a></li></ul></div></div></li><li><a href="${base}best-sellers.html">Best Sellers</a></li><li><a href="${base}new-arrivals.html">New Arrivals</a></li><li><a href="${base}under-50.html">Under 50 QAR</a></li><li><a href="${base}store-location.html">Store Location</a></li><li><a href="${base}blog.html">Blog</a></li><li><a href="${base}contact.html">Contact</a></li></ul></nav>
    <div class="actions"><a class="action" href="${base}account.html" aria-label="Account"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/></svg><span>Account</span></a><a class="action" href="${base}wishlist.html" aria-label="Wishlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3 14.5 3 8.5C3 4 9 3 12 7c3-4 9-3 9 1.500 0 6-9 11.500-9 11.500Z"/></svg><span>Wishlist</span></a><a class="action" href="${base}cart.html" aria-label="Cart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Zm4 2V6a3 3 0 0 1 6 0v4"/></svg><span>Cart</span></a></div>
  </header>`;

  if (footer) footer.innerHTML = `
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand"><a class="logo" href="${base}index.html">YOUR BRAND</a><p>Performance gear for the gym, the pitch and the pool. Built for the game.</p></div>
      <nav aria-label="Shop"><h2>Shop</h2><ul><li><a href="${base}best-sellers.html">Best Sellers</a></li><li><a href="${base}new-arrivals.html">New Arrivals</a></li><li><a href="${base}under-50.html">Under 50</a></li></ul></nav>
      <nav aria-label="Help"><h2>Help</h2><ul><li><a href="${base}contact.html">Contact</a></li><li><a href="${base}store-location.html">Store Location</a></li></ul></nav>
      <nav aria-label="Company"><h2>Company</h2><ul><li><a href="${base}index.html">Home</a></li><li><a href="${base}blog.html">Blog</a></li></ul></nav>
    </div>
    <div class="footer-base"><p>&copy; 2026 Your Brand. All rights reserved.</p><p>Free installation on gym equipment anywhere in Doha</p></div>
  </footer>`;
})();
