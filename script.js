/* script.js — menu rendering, filters, cart, nav, smooth scroll */
document.addEventListener('DOMContentLoaded', ()=>{
  const menu = [
    {id:1,name:'Vegetable Samosa',cat:'appetizers',desc:'Crispy pastry filled with spiced potatoes and peas. Served with tamarind chutney.',price:60,img:'https://images.unsplash.com/photo-1604908177522-7b3f1719f7b4?q=80&w=800&auto=format&fit=crop'},
    {id:2,name:'Paneer Tikka',cat:'appetizers',desc:'Grilled cottage cheese marinated in yogurt and spices.',price:250,img:'https://images.unsplash.com/photo-1601924582971-4d2c6c5f9b29?q=80&w=800&auto=format&fit=crop'},
    {id:3,name:'Tandoori Chicken',cat:'mains',desc:'Chicken roasted in a clay oven with smoky spices and yogurt.',price:420,img:'https://images.unsplash.com/photo-1604908177522-7b3f1719f7b4?q=80&w=800&auto=format&fit=crop'},
    {id:4,name:'Hyderabadi Biryani',cat:'mains',desc:'Fragrant long-grain rice cooked with marinated meat and saffron.',price:340,img:'https://images.unsplash.com/photo-1547592180-5dd1d50d3f0f?q=80&w=800&auto=format&fit=crop'},
    {id:5,name:'Butter Chicken',cat:'mains',desc:'Creamy tomato-based curry with tender chicken pieces.',price:360,img:'https://images.unsplash.com/photo-1606756794134-9e5a0d4f3c12?q=80&w=800&auto=format&fit=crop'},
    {id:6,name:'Garlic Naan',cat:'breads',desc:'Leavened flatbread topped with garlic and butter.',price:45,img:'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop'},
    {id:7,name:'Roti',cat:'breads',desc:'Whole wheat flatbread, soft and warm.',price:25,img:'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=800&auto=format&fit=crop'},
    {id:8,name:'Gulab Jamun',cat:'desserts',desc:'Fried milk dumplings soaked in saffron syrup.',price:120,img:'https://images.unsplash.com/photo-1604908177522-7b3f1719f7b4?q=80&w=800&auto=format&fit=crop'},
    {id:9,name:'Mango Lassi',cat:'beverages',desc:'Creamy mango yogurt drink, chilled.',price:110,img:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop'}
  ];

  const menuGrid = document.getElementById('menuGrid');
  const filters = document.querySelectorAll('.filter-btn');
  const cartCount = document.getElementById('cartCount');
  const cartModal = document.getElementById('cartModal');
  const openCart = document.getElementById('openCart');
  const closeCart = document.getElementById('closeCart');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');

  let cart = [];

  // Interactive hero: rotating background images + simple parallax
  const hero = document.querySelector('.hero');
  const heroIndicators = document.getElementById('heroIndicators');
  const heroImages = [
    'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?q=80&w=1500&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1543353071-873f17a7a088?q=80&w=1500&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1500&auto=format&fit=crop'
  ];
  let heroIdx = 0;
  function setHeroImage(i){
    if(!hero) return;
    hero.style.backgroundImage = `url(${heroImages[i]})`;
    // update indicators
    if(heroIndicators){
      heroIndicators.querySelectorAll('button').forEach((b,idx)=>b.classList.toggle('active', idx===i));
    }
  }
  // create indicators
  if(heroIndicators){
    heroImages.forEach((_,i)=>{
      const b = document.createElement('button');
      b.addEventListener('click', ()=>{ heroIdx=i; setHeroImage(i); });
      heroIndicators.appendChild(b);
    })
  }
  setHeroImage(heroIdx);
  setInterval(()=>{ heroIdx = (heroIdx+1) % heroImages.length; setHeroImage(heroIdx); }, 5500);

  // subtle parallax on mouse move
  if(hero){
    hero.addEventListener('mousemove', e=>{
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.backgroundPosition = `${x}% ${y}%`;
    });
    hero.addEventListener('mouseleave', ()=>{ hero.style.backgroundPosition = 'center center' });
  }

  function formatINR(n){return '₹' + n}

  function renderMenu(items){
    menuGrid.innerHTML = '';
    items.forEach(it=>{
      const card = document.createElement('article');
      card.className = 'menu-card';
      card.innerHTML = `
        <img src="${it.img}" alt="${it.name}">
        <div class="menu-info">
          <h4>${it.name}</h4>
          <p>${it.desc}</p>
          <div class="menu-footer">
            <div class="price">${formatINR(it.price)}</div>
            <div><button class="btn" data-id="${it.id}">Add</button></div>
          </div>
        </div>`;
      menuGrid.appendChild(card);
    })
  }

  function filterCategory(cat){
    filters.forEach(b=>b.classList.toggle('active', b.dataset.cat===cat || (cat==='all' && b.dataset.cat==='all')));
    if(cat==='all') renderMenu(menu);
    else renderMenu(menu.filter(i=>i.cat===cat));
  }

  // initial render
  renderMenu(menu);

  // filter buttons
  filters.forEach(b=>b.addEventListener('click', ()=>filterCategory(b.dataset.cat)));

  // add to cart (event delegation)
  menuGrid.addEventListener('click', e=>{
    const btn = e.target.closest('button[data-id]');
    if(!btn) return;
    const id = Number(btn.dataset.id);
    const item = menu.find(m=>m.id===id);
    addToCart(item);
  })

  function addToCart(item){
    const found = cart.find(c=>c.id===item.id);
    if(found) found.qty++;
    else cart.push({...item, qty:1});
    updateCartUI();
  }

  function updateCartUI(){
    cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);
    cartItemsEl.innerHTML = '';
    const total = cart.reduce((s,i)=>s + i.price * i.qty,0);
    cart.forEach(ci=>{
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `<div>${ci.name} × ${ci.qty}</div><div>${formatINR(ci.price*ci.qty)} <button data-id="${ci.id}" class="btn">−</button></div>`;
      cartItemsEl.appendChild(div);
    })
    cartTotalEl.textContent = formatINR(total);
  }

  // reduce item from cart
  cartItemsEl.addEventListener('click', e=>{
    const btn = e.target.closest('button[data-id]');
    if(!btn) return;
    const id = Number(btn.dataset.id);
    const idx = cart.findIndex(c=>c.id===id);
    if(idx>-1){
      cart[idx].qty--;
      if(cart[idx].qty<=0) cart.splice(idx,1);
      updateCartUI();
    }
  })

  // cart modal
  openCart.addEventListener('click', ()=>{cartModal.setAttribute('aria-hidden','false')});
  closeCart.addEventListener('click', ()=>{cartModal.setAttribute('aria-hidden','true')});
  cartModal.addEventListener('click', e=>{ if(e.target===cartModal) cartModal.setAttribute('aria-hidden','true') })

  checkoutBtn.addEventListener('click', ()=>{
    if(cart.length===0){alert('Your cart is empty');return}
    // Simple checkout flow placeholder
    alert('Thank you! Your order has been placed.');
    cart = [];
    updateCartUI();
    cartModal.setAttribute('aria-hidden','true');
  })

  // mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', ()=> navLinks.classList.toggle('show'));

  // smooth scroll — ensure links collapse mobile nav
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      // Let browser smooth scroll; close mobile nav
      if(navLinks.classList.contains('show')) navLinks.classList.remove('show');
    })
  })

  // Order Now button scrolls to menu and opens nav highlight
  const orderNow = document.getElementById('orderNow');
  if(orderNow){
    orderNow.addEventListener('click', ()=>{
      document.getElementById('menu').scrollIntoView({behavior:'smooth'});
      // small highlight effect
      const menuSec = document.getElementById('menu');
      menuSec.style.transition = 'box-shadow 300ms';
      menuSec.style.boxShadow = '0 8px 40px rgba(120,40,20,0.12)';
      setTimeout(()=> menuSec.style.boxShadow = '', 900);
    })
  }

  // contact form handler
  document.getElementById('contactForm').addEventListener('submit', e=>{
    e.preventDefault();
    alert('Thanks — we will get back to you.');
    e.target.reset();
  })

  // set year
  document.getElementById('year').textContent = new Date().getFullYear();
});
