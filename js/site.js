// Crase · comportamento compartilhado por todas as páginas
{
  // >>> Número do WhatsApp da Crase: só dígitos, com 55 + DDD (ex.: 5551999999999).
  // Enquanto estiver vazio, os botões abrem o direct do Instagram.
  const WHATSAPP = '';
  const IG = 'https://ig.me/m/crase.ag';

  window.dataLayer = window.dataLayer || [];
  const store = (k, v) => { try { v === undefined ? (v = localStorage.getItem(k)) : localStorage.setItem(k, v) } catch (e) {} return v };

  // Guarda UTMs e IDs de clique para levar a origem até a conversa
  const q = new URLSearchParams(location.search);
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','gbraid','wbraid','fbclid']
    .forEach(k => { if (q.get(k)) store('crase_' + k, q.get(k)) });
  const origem = () => { const c = store('crase_utm_campaign'), s = store('crase_utm_source'); return c || s ? ` [origem: ${[s, c].filter(Boolean).join(' / ')}]` : '' };

  // Botões de WhatsApp: mensagem pronta conforme o botão clicado
  document.querySelectorAll('.wa').forEach(a => {
    const link = () => WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent((a.dataset.msg || 'Olá! Vim pelo site da Crase.') + origem())}` : IG;
    a.href = link(); a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', () => {
      a.href = link();
      window.dataLayer.push({ event: 'whatsapp_click', local: a.dataset.local || '', pagina: location.pathname, event_id: Date.now() + '-' + Math.random().toString(36).slice(2, 8) });
    });
  });

  // Menu: abre no celular e o submenu de serviços
  const header = document.querySelector('header.topo');
  const abre = document.querySelector('.abre');
  abre && abre.addEventListener('click', () => {
    const on = header.toggleAttribute('data-menu');
    abre.setAttribute('aria-expanded', on); abre.textContent = on ? 'Fechar' : 'Menu';
  });
  document.querySelectorAll('.dd').forEach(dd => {
    const b = dd.querySelector('button');
    const set = on => { on ? dd.setAttribute('data-open', '') : dd.removeAttribute('data-open'); b.setAttribute('aria-expanded', on) };
    b.addEventListener('click', e => { e.stopPropagation(); set(!dd.hasAttribute('data-open')) });
    const desk = matchMedia('(min-width:1021px) and (hover:hover)');
    dd.addEventListener('mouseenter', () => desk.matches && set(true));
    dd.addEventListener('mouseleave', () => desk.matches && set(false));
    document.addEventListener('click', e => { if (!dd.contains(e.target)) set(false) });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); b.focus() } });
  });

  // Planos do CRM: mensal ou 6 meses à vista
  const mes = document.getElementById('t-mes'), vis = document.getElementById('t-vista');
  if (mes && vis) {
    const setPay = v => {
      mes.setAttribute('aria-pressed', !v); vis.setAttribute('aria-pressed', v);
      document.querySelectorAll('.plano').forEach(p => {
        const el = p.querySelector('.v');
        p.querySelector('.pv').textContent = v ? el.dataset.a : el.dataset.m;
        p.querySelector('.pu').textContent = v ? 'à vista' : '/mês';
        p.querySelector('.pn').textContent = v ? `6 meses · equivale a R$${(parseFloat(el.dataset.a.replace('.', '').replace(',', '.')) / 6).toFixed(2).replace('.', ',')}/mês` : 'Contrato mínimo de 6 meses';
      });
    };
    mes.addEventListener('click', () => setPay(false));
    vis.addEventListener('click', () => setPay(true));
  }

  // Animação de entrada
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .15 });
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(el) });

  // Aviso de cookies (LGPD)
  const lg = document.getElementById('lgpd');
  if (lg) {
    if (!store('crase_consent')) lg.style.display = 'flex';
    const consent = ok => { store('crase_consent', ok ? 'sim' : 'nao'); lg.style.display = 'none'; window.dataLayer.push({ event: 'consent_update', analytics: ok }) };
    document.getElementById('lg-ok').addEventListener('click', () => consent(true));
    document.getElementById('lg-no').addEventListener('click', () => consent(false));
  }
}
