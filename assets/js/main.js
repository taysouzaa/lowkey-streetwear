const WHATSAPP = '5500000000000';
const PRODUTOS = [
  {id:1, nome:'Jaqueta Jeans Preta', cat:'Jaqueta', cats:['jaquetas'], novo:true, preco:289.9, foto:'assets/img/jaqueta-jeans.jpg'},
  {id:2, nome:'Conjunto Moletom Tie-dye', cat:'Moletom', cats:['moletons','calcas'], novo:true, preco:359.9, foto:'assets/img/conjunto-tiedye.jpg'},
  {id:3, nome:'Calça Cargo Verde', cat:'Calça', cats:['calcas'], novo:true, preco:229.9, foto:'assets/img/cargo-verde.jpg'},
  {id:4, nome:'Camiseta Preta Estampa Costas', cat:'Camiseta', cats:['camisetas'], preco:119.9, foto:'assets/img/tee-costas.jpg'},
  {id:5, nome:'Camiseta Branca Oversized', cat:'Camiseta', cats:['camisetas'], novo:true, preco:99.9, foto:'assets/img/tee-branca.jpg'},
  {id:6, nome:'Moletom Preto Estampa Costas', cat:'Moletom', cats:['moletons'], preco:219.9, foto:'assets/img/moletom-costas.jpg'},
  {id:7, nome:'Jaqueta Utilitária Verde', cat:'Jaqueta', cats:['jaquetas','calcas'], preco:319.9, foto:'assets/img/jaqueta-utilitaria.jpg'},
  {id:8, nome:'Camiseta Boxy Verde Água', cat:'Camiseta', cats:['camisetas'], preco:109.9, foto:'assets/img/tee-boxy.jpg'},
];
const ABAS = [['todos','Tudo'],['novidades','Novidades'],['camisetas','Camisetas'],['moletons','Moletons'],['calcas','Calças'],['jaquetas','Jaquetas']];
let filtro = 'todos';

const TAMANHOS = ['P','M','G','GG'];
const brl = v => 'R$ ' + v.toFixed(2).replace('.',',');
function linkZap(peca,tam){
  const texto = `Olá! Tenho interesse na peça ${peca.nome}${tam?` (tamanho ${tam})`:''}. Gostaria de confirmar disponibilidade e formas de pagamento.`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}
function renderAbas(){
  document.getElementById('tabs').innerHTML = ABAS.map(([id,nome])=>
    `<button class="tab${id===filtro?' on':''}" type="button" role="tab" aria-selected="${id===filtro}" data-cat="${id}">${nome}</button>`).join('');
}
let ioProd=null;
function renderProdutos(){
  const lista = PRODUTOS.filter(p=> filtro==='todos' || (filtro==='novidades' ? p.novo : p.cats.includes(filtro)));
  const el=document.getElementById('produtosGrid');
  el.innerHTML = !lista.length ? '<p class="vazio">Em breve, novas peças nesta categoria.</p>' : lista.map((p,i)=>`
    <article class="prod" data-id="${p.id}" style="--d:${(i%4)*.1}s">
      <div class="swing">
        <div class="card">
          <div class="foto-wrap">
            <img src="${p.foto}" alt="${p.nome}" loading="lazy" decoding="async" width="675" height="900">
            ${p.novo?'<span class="badge">Novo</span>':''}
          </div>
          <div class="body">
            <div class="cat-label">${p.cat}</div>
            <div class="nome">${p.nome}</div>
            <div class="preco">${brl(p.preco)}</div>
            <div class="parc">ou 3x de ${brl(p.preco/3)} sem juros</div>
            <div class="tams" role="group" aria-label="Tamanho">${TAMANHOS.map(t=>`<button type="button" class="tam" data-tam="${t}" aria-pressed="false">${t}</button>`).join('')}</div>
            <div class="tams-msg">Escolha um tamanho</div>
            <button type="button" class="tenho add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>Adicionar ao carrinho</button>
          </div>
        </div>
      </div>
    </article>`).join('');
  if('IntersectionObserver' in window){
    ioProd&&ioProd.disconnect();
    ioProd=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');ioProd.unobserve(en.target)}}),{threshold:.25});
    el.querySelectorAll('.prod').forEach(x=>ioProd.observe(x));
  }
}
renderAbas();
renderProdutos();

const burger=document.getElementById('burger'), menu=document.getElementById('menu');
function abrirMenu(abrir){
  burger.setAttribute('aria-expanded',abrir);
  burger.setAttribute('aria-label',abrir?'Fechar menu':'Abrir menu');
  menu.classList.toggle('open',abrir);
  menu.setAttribute('aria-hidden',!abrir);
  document.body.classList.toggle('noscroll',abrir);
}
burger.addEventListener('click',()=>abrirMenu(burger.getAttribute('aria-expanded')!=='true'));
menu.addEventListener('click',e=>{ if(e.target.closest('a')) abrirMenu(false); });
addEventListener('keydown',e=>{ if(e.key==='Escape') abrirMenu(false); });
addEventListener('resize',()=>{ if(innerWidth>960) abrirMenu(false); });

function marcarNav(chave){
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('ativo',a.dataset.nav===chave));
}
function setFiltro(id,rolar){
  filtro=id; renderAbas(); renderProdutos();
  marcarNav(id==='todos'?'novidades':id);
  if(rolar) document.getElementById('novidades').scrollIntoView({behavior:'smooth'});
}
document.addEventListener('click',e=>{
  const t=e.target.closest('.tam');
  if(t){
    const card=t.closest('.prod'), on=!t.classList.contains('on');
    card.querySelectorAll('.tam').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed','false')});
    if(on){t.classList.add('on');t.setAttribute('aria-pressed','true')}
    card.classList.remove('erro');
    return;
  }
  const ad=e.target.closest('.add');
  if(ad){
    const card=ad.closest('.prod'), tam=card.querySelector('.tam.on');
    if(!tam){card.classList.add('erro');ad.classList.remove('erro');void ad.offsetWidth;ad.classList.add('erro');return}
    adicionar(+card.dataset.id,tam.dataset.tam); return;
  }
  const el=e.target.closest('[data-cat]');
  if(!el) return;
  e.preventDefault();
  setFiltro(el.dataset.cat,!el.classList.contains('tab'));
});
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(en=>{
    if(!en.isIntersecting) return;
    const id=en.target.id;
    marcarNav(id==='novidades' ? (filtro==='todos'?'novidades':filtro) : id==='categorias' ? '' : id);
  }),{rootMargin:'-45% 0px -50% 0px'});
  ['inicio','categorias','novidades','contato'].forEach(id=>io.observe(document.getElementById(id)));
}


/* ---------- carrinho simulado ---------- */
const FRETE_GRATIS=299, FRETE_FIXO=19.9, CUPONS={LOWKEY10:.10};
let carrinho=[]; try{carrinho=JSON.parse(localStorage.getItem('lowkey-cart')||'[]').filter(i=>PRODUTOS.some(p=>p.id==i.id))}catch(e){}
let cupom=null, cepOk='';
const $=id=>document.getElementById(id);
const prodPor=id=>PRODUTOS.find(p=>p.id==id);
const salvar=()=>{try{localStorage.setItem('lowkey-cart',JSON.stringify(carrinho))}catch(e){}};
const maskCep=v=>{v=v.replace(/\D/g,'').slice(0,8);return v.length>5?v.slice(0,5)+'-'+v.slice(5):v};
function calc(){
  const sub=carrinho.reduce((a,i)=>a+prodPor(i.id).preco*i.qtd,0);
  const desc=cupom?sub*CUPONS[cupom]:0, base=sub-desc;
  const frete=!sub?0:(sub>=FRETE_GRATIS?0:(cepOk?FRETE_FIXO:null));
  return {sub,desc,base,frete,total:base+(frete||0),pix:base*.95+(frete||0)};
}
function pintarCarrinho(){
  const qtd=carrinho.reduce((a,i)=>a+i.qtd,0), c=calc();
  const badge=$('cartCount'); badge.hidden=!qtd; badge.textContent=qtd;
  $('drCount').textContent=qtd?'('+qtd+')':'';
  $('itens').innerHTML=carrinho.map((i,k)=>{const p=prodPor(i.id);return `<li><img src="${p.foto}" alt="${p.nome}"><div class="it"><b>${p.nome}</b><span>Tamanho ${i.tam}</span><div class="qt"><button type="button" data-q="-1" data-k="${k}" aria-label="Diminuir">−</button><em>${i.qtd}</em><button type="button" data-q="1" data-k="${k}" aria-label="Aumentar">+</button></div></div><div class="ip"><strong>${brl(p.preco*i.qtd)}</strong><button type="button" class="rm" data-rm="${k}">Remover</button></div></li>`}).join('');
  const vazio=!qtd; $('vazioCart').hidden=!vazio; $('drFoot').hidden=vazio; $('freteBar').hidden=vazio; $('itens').hidden=vazio;
  if(!vazio){
    $('freteMsg').innerHTML=c.sub>=FRETE_GRATIS?'<b>Você ganhou frete grátis!</b>':`Faltam <b>${brl(FRETE_GRATIS-c.sub)}</b> para o frete grátis`;
    $('freteFill').style.width=Math.min(100,c.sub/FRETE_GRATIS*100)+'%';
    $('tot').innerHTML=`<div><dt>Subtotal</dt><dd>${brl(c.sub)}</dd></div>`+(c.desc?`<div><dt>Cupom ${cupom}</dt><dd class="ok">− ${brl(c.desc)}</dd></div>`:'')+`<div><dt>Frete</dt><dd class="${c.frete===0?'ok':''}">${c.frete===null?'Calcule pelo CEP':c.frete===0?'Grátis':brl(c.frete)}</dd></div><div class="t"><dt>Total</dt><dd>${brl(c.total)}</dd></div>`;
    $('pixMsg').innerHTML=`No Pix: <b>${brl(c.pix)}</b> (5% off)<br>ou 3x de ${brl(c.total/3)} sem juros`;
  }
}
function vista(v){$('drawer').dataset.view=v;$('drTitle').firstChild.textContent=v==='checkout'?'Finalizar':v==='done'?'Pedido':'Carrinho'}
function abrirCarrinho(v){
  vista(v||'cart'); pintarCarrinho();
  $('drawer').classList.add('open');$('ov').classList.add('open');$('drawer').setAttribute('aria-hidden','false');document.body.classList.add('noscroll');
}
function fecharCarrinho(){
  $('drawer').classList.remove('open');$('ov').classList.remove('open');$('drawer').setAttribute('aria-hidden','true');document.body.classList.remove('noscroll');
}
function adicionar(id,tam){
  const it=carrinho.find(i=>i.id==id&&i.tam===tam);
  if(it) it.qtd=Math.min(9,it.qtd+1); else carrinho.push({id,tam,qtd:1});
  salvar(); abrirCarrinho();
  const b=$('cartCount'); b.classList.remove('pulo'); void b.offsetWidth; b.classList.add('pulo');
}
$('cartBtn').addEventListener('click',()=>abrirCarrinho());
$('drClose').addEventListener('click',fecharCarrinho);
$('ov').addEventListener('click',fecharCarrinho);
$('contCompra').addEventListener('click',fecharCarrinho);
$('verColecao').addEventListener('click',()=>{fecharCarrinho();$('novidades').scrollIntoView({behavior:'smooth'})});
addEventListener('keydown',e=>{if(e.key==='Escape') fecharCarrinho()});
$('itens').addEventListener('click',e=>{
  const q=e.target.closest('[data-q]'), r=e.target.closest('[data-rm]');
  if(q){const it=carrinho[+q.dataset.k]; it.qtd+=+q.dataset.q; if(it.qtd<1) carrinho.splice(+q.dataset.k,1); else it.qtd=Math.min(9,it.qtd)}
  else if(r) carrinho.splice(+r.dataset.rm,1);
  else return;
  salvar(); pintarCarrinho();
});
$('cupomForm').addEventListener('submit',e=>{
  e.preventDefault(); const v=$('cupomIn').value.trim().toUpperCase(), m=$('cupomMsg');
  if(!v){return}
  if(CUPONS[v]){cupom=v;m.className='msg ok';m.textContent='Cupom aplicado: 10% de desconto.'}
  else{cupom=null;m.className='msg erro';m.textContent='Cupom inválido.'}
  pintarCarrinho();
});
$('cepIn').addEventListener('input',e=>e.target.value=maskCep(e.target.value));
$('coCep').addEventListener('input',e=>e.target.value=maskCep(e.target.value));
$('cepForm').addEventListener('submit',e=>{
  e.preventDefault(); const d=$('cepIn').value.replace(/\D/g,''), m=$('cepMsg');
  if(d.length!==8){cepOk='';m.className='msg erro';m.textContent='Digite um CEP com 8 números.'}
  else{cepOk=d;m.className='msg ok';m.textContent='Entrega em 3 a 6 dias úteis.'}
  pintarCarrinho();
});
$('irCheckout').addEventListener('click',()=>{
  if(!carrinho.length) return;
  if(calc().frete===null&&!$('cepIn').value){const m=$('cepMsg');m.className='msg erro';m.textContent='Informe o CEP para calcular o frete.';$('cepIn').focus();return}
  if(!cepOk){const d=$('cepIn').value.replace(/\D/g,''); if(d.length===8) cepOk=d}
  $('coCep').value=maskCep(cepOk||$('cepIn').value); pintarCheckout(); vista('checkout');
});
$('voltaCarrinho').addEventListener('click',()=>{vista('cart');pintarCarrinho()});
function pagto(){return document.querySelector('#coForm [name=pg]:checked').value}
function pintarCheckout(){
  const c=calc(), pix=pagto()==='pix', fr=c.frete===null?FRETE_FIXO:c.frete, tot=pix?c.base*.95+fr:c.base+fr;
  $('coResumo').innerHTML=carrinho.map(i=>`<div><span>${i.qtd}x ${prodPor(i.id).nome} (${i.tam})</span><span>${brl(prodPor(i.id).preco*i.qtd)}</span></div>`).join('')+`<div><span>Frete</span><span>${fr?brl(fr):'Grátis'}</span></div>`+(pix?`<div><span>Desconto Pix</span><span>− ${brl(c.base*.05)}</span></div>`:'')+(c.desc?`<div><span>Cupom ${cupom}</span><span>− ${brl(c.desc)}</span></div>`:'')+`<div class="t"><span>Total</span><span>${brl(tot)}</span></div>`;
  return tot;
}
$('coForm').addEventListener('change',pintarCheckout);
$('coForm').addEventListener('submit',e=>{
  e.preventDefault(); const f=e.target, er=$('coErro');
  const nome=f.nome.value.trim(), tel=f.tel.value.replace(/\D/g,''), cep=f.cep.value.replace(/\D/g,''), end=f.end.value.trim();
  if(nome.length<3) return er.textContent='Informe seu nome completo.';
  if(tel.length<10) return er.textContent='Informe um WhatsApp válido, com DDD.';
  if(cep.length!==8) return er.textContent='Informe um CEP com 8 números.';
  if(end.length<5) return er.textContent='Informe o endereço completo.';
  er.textContent='';
  const tot=pintarCheckout(), num='LK-'+String(Math.floor(10000+Math.random()*89999)), pix=pagto()==='pix';
  const linhas=carrinho.map(i=>`- ${i.qtd}x ${prodPor(i.id).nome} (${i.tam}): ${brl(prodPor(i.id).preco*i.qtd)}`).join('\n');
  const texto=`Olá! Fiz o pedido #${num} no site.\n${linhas}\nTotal: ${brl(tot)} (${pix?'Pix':'cartão em até 3x'})\nNome: ${nome}\nEndereço: ${end}, CEP ${maskCep(cep)}`;
  $('doneView').innerHTML=`<div class="ck">✓</div><h3>Pedido #${num} recebido</h3><p>Obrigado, ${nome.split(' ')[0]}! Total de <b>${brl(tot)}</b> no ${pix?'Pix':'cartão'}. Envie o resumo no WhatsApp para confirmar o pagamento e combinar a entrega.</p><div class="nota">Pedido de demonstração. Nenhum pagamento é processado.</div><a class="btn" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">Enviar pedido pelo WhatsApp</a><button class="link" type="button" id="novaCompra">Continuar comprando</button>`;
  $('novaCompra').addEventListener('click',fecharCarrinho);
  carrinho=[]; cupom=null; salvar(); pintarCarrinho(); vista('done');
});
pintarCarrinho();
