const products = [
  {id:1,name:'Chocolate Fit',category:'chocolate',tag:'Mais vendido',price:39.90,emoji:'🍫',tone:'tone-1',description:'Chocolate intenso, textura macia e cobertura leve.'},
  {id:2,name:'Banana & Canela',category:'frutas',tag:'Sem açúcar refinado',price:36.90,emoji:'🍌',tone:'tone-2',description:'Aromático, equilibrado e perfeito para o café.'},
  {id:3,name:'Red Berry Protein',category:'proteico',tag:'Proteico',price:44.90,emoji:'🍓',tone:'tone-3',description:'Frutas vermelhas com toque cremoso e proteico.'},
  {id:4,name:'Coco Cremoso',category:'frutas',tag:'Leve',price:37.90,emoji:'🥥',tone:'tone-4',description:'Coco suave, massa fofinha e final refrescante.'},
  {id:5,name:'Pasta de Amendoim',category:'proteico',tag:'Proteico',price:42.90,emoji:'🥜',tone:'tone-3',description:'Sabor marcante de amendoim com toque de cacau.'},
  {id:6,name:'Laranja Fit',category:'frutas',tag:'Clássico',price:35.90,emoji:'🍊',tone:'tone-2',description:'Cítrico, leve e perfeito para qualquer hora.'},
  {id:7,name:'Dark Cacau',category:'chocolate',tag:'Sem lactose',price:41.90,emoji:'🧁',tone:'tone-1',description:'Cacau intenso para quem ama chocolate de verdade.'},
  {id:8,name:'Café & Cacau',category:'chocolate',tag:'Novo',price:43.90,emoji:'☕',tone:'tone-4',description:'Combinação aromática de café e cacau.'}
];

let cart = JSON.parse(localStorage.getItem('fitbolo-cart') || '[]');

const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const saveCart = () => localStorage.setItem('fitbolo-cart', JSON.stringify(cart));

function renderProducts(){
  const grid = document.getElementById('productsGrid');
  const q = document.getElementById('searchInput').value.toLowerCase().trim();
  const cat = document.getElementById('categoryFilter').value;
  const filtered = products.filter(p => (cat==='all'||p.category===cat) && (p.name.toLowerCase().includes(q)||p.description.toLowerCase().includes(q)));
  grid.innerHTML = filtered.length ? filtered.map(p=>`
    <article class="product-card">
      <div class="product-image ${p.tone}">${p.emoji}</div>
      <div class="product-info">
        <span class="tag">${p.tag}</span>
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}">Adicionar</button></div>
      </div>
    </article>`).join('') : `<div class="empty-cart" style="grid-column:1/-1">Nenhum sabor encontrado.</div>`;
  document.querySelectorAll('[data-add]').forEach(btn=>btn.addEventListener('click',()=>addToCart(Number(btn.dataset.add))));
}

function addToCart(id){
  const item=cart.find(i=>i.id===id);
  if(item) item.qty++;
  else cart.push({id,qty:1});
  saveCart(); renderCart(); openCart();
}
function changeQty(id,delta){const item=cart.find(i=>i.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(i=>i.id!==id);saveCart();renderCart();}
function renderCart(){
  const wrap=document.getElementById('cartItems');
  const total=cart.reduce((sum,i)=>{const p=products.find(p=>p.id===i.id);return sum+p.price*i.qty},0);
  document.getElementById('cartCount').textContent=cart.reduce((s,i)=>s+i.qty,0);
  document.getElementById('cartTotal').textContent=money(total);
  wrap.innerHTML=cart.length?cart.map(i=>{const p=products.find(p=>p.id===i.id);return `<div class="cart-item"><div class="cart-item-image ${p.tone}">${p.emoji}</div><div><h4>${p.name}</h4><small>${money(p.price)} cada</small><div class="qty"><button data-q="${p.id}" data-d="-1">−</button><strong>${i.qty}</strong><button data-q="${p.id}" data-d="1">+</button></div></div><button class="remove" data-r="${p.id}">remover</button></div>`}).join(''):`<div class="empty-cart"><div style="font-size:44px;margin-bottom:12px">🛒</div><p>Seu carrinho está vazio.</p><a href="#produtos" class="btn btn-secondary" style="margin-top:16px" id="goProducts">Ver produtos</a></div>`;
  wrap.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>changeQty(Number(b.dataset.q),Number(b.dataset.d)));
  wrap.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{cart=cart.filter(i=>i.id!==Number(b.dataset.r));saveCart();renderCart();});
  const go=document.getElementById('goProducts');if(go)go.onclick=closeCart;
}
function openCart(){document.getElementById('cartPanel').classList.add('open');document.getElementById('overlay').classList.add('show');document.body.style.overflow='hidden'}
function closeCart(){document.getElementById('cartPanel').classList.remove('open');document.getElementById('overlay').classList.remove('show');document.body.style.overflow=''}

document.getElementById('openCart').onclick=openCart;
document.getElementById('closeCart').onclick=closeCart;
document.getElementById('overlay').onclick=closeCart;
document.getElementById('searchInput').addEventListener('input',renderProducts);
document.getElementById('categoryFilter').addEventListener('change',renderProducts);
document.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',()=>addToCart(Number(b.dataset.product))));
document.getElementById('menuToggle').onclick=()=>document.getElementById('mobileNav').classList.toggle('open');
document.querySelectorAll('.mobile-nav a').forEach(a=>a.onclick=()=>document.getElementById('mobileNav').classList.remove('open'));
document.getElementById('checkoutBtn').onclick=()=>{
  if(!cart.length){alert('Adicione pelo menos um produto ao carrinho.');return;}
  const summary=cart.map(i=>{const p=products.find(p=>p.id===i.id);return `${i.qty}x ${p.name}`}).join(', ');
  const total=cart.reduce((sum,i)=>sum+products.find(p=>p.id===i.id).price*i.qty,0);
  const phone='5500000000000';
  const text=encodeURIComponent(`Olá! Quero fazer um pedido na FitBolo.\n\n${summary}\n\nTotal: ${money(total)}\n\nMeu nome: `);
  window.open(`https://wa.me/${phone}?text=${text}`,'_blank');
};
document.getElementById('contactForm').addEventListener('submit',e=>{e.preventDefault();alert('Mensagem enviada! Em uma versão conectada, este formulário pode ser integrado ao seu WhatsApp, e-mail ou CRM.');e.target.reset();});
renderProducts();renderCart();
