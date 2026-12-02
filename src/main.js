import './styles.css';
import { WHATSAPP, empresa, imagens, servicos } from './data.js';
import { carregarBrinquedosWix, carregarReformasWix } from './wix-cms.js';

const paginas = [
  ['index.html', 'Início', 'home'],
  ['brinquedos.html', 'Brinquedos', 'brinquedos'],
  ['recreacao.html', 'Recreação', 'recreacao'],
  ['reformas.html', 'Reformas', 'reformas'],
  ['galeria.html', 'Galeria', 'galeria'],
  ['contato.html', 'Contato', 'contato'],
];

const atual = document.body.dataset.page;
const $ = (seletor) => document.querySelector(seletor);
const logoSrc = new URL('../Logo/LOGO MIMO.png', import.meta.url).href;
const faviconSrc = new URL('../Logo/LOGO-MIMO_edited_edited.ico', import.meta.url).href;
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.href = faviconSrc;
document.head.append(favicon);
const esc = (texto) => String(texto).replace(/[&<>"']/g, (caractere) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[caractere]));
const linkWhatsApp = (mensagem = 'Olá, gostaria de um orçamento sobre locação de brinquedos.') =>
  `https://api.whatsapp.com/send?phone=${WHATSAPP}&text=${encodeURIComponent(mensagem)}`;
const carrinhoKey = 'mimo-orcamento-brinquedos';
let erroLeituraCarrinho = false;
const lerCarrinho = () => {
  try {
    const dados = localStorage.getItem(carrinhoKey);
    if (!dados) return [];

    const ids = JSON.parse(dados);
    if (!Array.isArray(ids)) throw new Error('O conteúdo salvo não é uma lista de itens.');
    return [...new Set(ids.filter((id) => typeof id === 'string' && id.length > 0))];
  } catch (erro) {
    erroLeituraCarrinho = true;
    console.error('Não foi possível ler o carrinho salvo.', erro);
    return [];
  }
};
let idsCarrinho = lerCarrinho();
let brinquedosWix = [];
const brinquedosPorId = new Map();

const cabecalho = () => `<header>
  <div class="wrap cabecalho">
    <a class="logo" href="index.html" aria-label="${empresa.nome} - início"><img src="${logoSrc}" alt=""></a>
    <button class="nav-toggle" id="nav-toggle" type="button" aria-controls="nav-principal" aria-expanded="false" aria-label="Abrir menu">
      <span></span><span></span><span></span>
    </button>
    <nav id="nav-principal" aria-label="Principal">${paginas.map(([href, nome, id]) =>
      `<a href="${href}"${id === atual ? ' aria-current="page"' : ''}>${nome}</a>`,
    ).join('')}<a class="nav-orcamento" href="contato.html#orc">Orçamento (<span data-cart-count>${idsCarrinho.length}</span>)</a></nav>
  </div>
</header>`;

const botaoWhatsAppFlutuante = () => `<a class="whatsapp-float" href="${linkWhatsApp(atual === 'reformas' ? 'Olá! Gostaria de consultar uma reforma de brinquedo inflável. Posso enviar fotos ou um vídeo para avaliação?' : undefined)}" target="_blank" rel="noopener noreferrer" aria-label="Fale com a Mimo Recreações pelo WhatsApp">
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <span>WhatsApp</span>
</a>`;

const rodape = () => `<footer>
  <div class="wrap rodape">
    <div>
      <a class="logo" href="index.html"><img src="${logoSrc}" alt="${empresa.nome}"></a>
      <p>Locação de brinquedos, recreação infantil e reformas.</p>
      <p>Atendemos ${empresa.regiao}.</p>
    </div>
    <div class="rodape-contato">
      <a href="${linkWhatsApp()}">${empresa.telefone} · WhatsApp</a>
      <a href="mailto:${empresa.email}">${empresa.email}</a>
      <a href="${empresa.instagram}" target="_blank" rel="noopener noreferrer">${empresa.instagramNome}</a>
    </div>
  </div>
  <div class="wrap copyright"><p>© ${new Date().getFullYear()} ${empresa.nome}</p></div>
</footer>`;

const botaoWhatsApp = (rotulo = 'Falar pelo WhatsApp', mensagem) =>
  `<a class="btn" href="${linkWhatsApp(mensagem)}" target="_blank" rel="noopener noreferrer">${rotulo}</a>`;

const cardServico = (servico) => `<article class="card">
  <div class="corpo">
    <h3>${esc(servico.titulo)}</h3>
    <p>${esc(servico.texto)}</p>
    <a class="link-card" href="${servico.pagina}">Saiba mais <span aria-hidden="true">→</span></a>
  </div>
</article>`;

const cardBrinquedo = (brinquedo) => `<article class="card card-brinquedo">
  <div class="foto-brinquedo">${brinquedo.imagem
    ? `<img src="${esc(brinquedo.imagem)}" alt="${esc(brinquedo.alt)}" loading="lazy">`
    : '<span class="foto-sem-imagem">Foto em breve</span>'}</div>
  <div class="corpo">
    <span class="tag">${esc(brinquedo.categoria || 'Locação para eventos')}</span>
    <h3>${esc(brinquedo.nome)}</h3>
    ${brinquedo.descricao ? `<p>${esc(brinquedo.descricao)}</p>` : ''}
    <p class="preco">${esc(brinquedo.valor)}</p>
    <button class="btn botao-carrinho" type="button" data-add-to-cart="${esc(brinquedo.id)}">
      ${idsCarrinho.includes(brinquedo.id) ? 'Já está no orçamento' : 'Adicionar ao orçamento'}
    </button>
  </div>
</article>`;

const paginasHtml = {
  home: () => `<section class="hero">
    <img class="hero-foto" src="${imagens[0].src}" alt="" fetchpriority="high">
    <div class="hero-sombra" aria-hidden="true"></div>
    <div class="wrap hero-grid">
      <div class="hero-conteudo">
        <p class="sobretitulo"><span aria-hidden="true">✦</span> Mimo Recreações · BH e Região Metropolitana</p>
        <h1>É hora de<br><span class="texto-neon">brincar!</span></h1>
        <p class="hero-texto">Locação de brinquedos, recreação infantil e reformas para o seu evento.</p>
        <div class="acoes">${botaoWhatsApp('Peça seu orçamento')}
          <a class="btn sec" href="brinquedos.html">Conheça os serviços</a></div>
        <ul class="destaques">
          <li>${esc(empresa.experiencia)}</li>
          <li>${esc(empresa.pagamentos)}</li>
          <li>Orçamento sem compromisso</li>
        </ul>
        <button class="brincadeira-dica" id="soltar-bola" type="button">
          <span aria-hidden="true">●</span> Clique na foto e solte uma bolinha!
        </button>
        <span class="sr-only" id="bola-status" aria-live="polite"></span>
      </div>
    </div>
  </section>
  <section>
    <div class="wrap">
      <div class="titulo-secao">
        <p class="sobretitulo">Diversão de verdade</p>
        <h2>Brinquedos para a sua festa</h2>
        <p class="introducao">Veja algumas opções da galeria. Consulte disponibilidade e valor para a data do seu evento.</p>
      </div>
      <div class="grid" data-wix-products="featured" aria-live="polite" aria-busy="true">
        <p class="catalogo-status" role="status">Carregando brinquedos do Wix...</p>
      </div>
      <p class="ver-catalogo"><a class="btn sec" href="brinquedos.html">Ver todos os brinquedos</a></p>
    </div>
  </section>
  <section>
    <div class="wrap">
      <div class="titulo-secao"><p class="sobretitulo">Como podemos ajudar</p><h2>Diversão para o seu evento</h2></div>
      <div class="grid">${servicos.map(cardServico).join('')}</div>
    </div>
  </section>
  <section class="faixa-cta">
    <div class="wrap faixa-conteudo">
      <div><h2>Vamos conversar?</h2><p>Entre em contato para consultar opções e pedir um orçamento sem compromisso.</p></div>
      ${botaoWhatsApp('Fale com a Mimo')}
    </div>
  </section>`,

  brinquedos: () => `<section>
    <div class="wrap pagina-conteudo">
      <p class="sobretitulo">Locação para eventos</p>
      <h1>Brinquedos</h1>
      <p class="introducao">Alguns brinquedos da galeria da Mimo Recreações. Os valores variam conforme a opção e a data; consulte a equipe para confirmar disponibilidade.</p>
      <div class="grid catalogo-brinquedos" data-wix-products="all" aria-live="polite" aria-busy="true">
        <p class="catalogo-status" role="status">Carregando brinquedos do Wix...</p>
      </div>
    </div>
  </section>`,

  recreacao: () => `<section>
    <div class="wrap pagina-conteudo">
      <p class="sobretitulo">Para festas e eventos</p>
      <h1>Recreação infantil</h1>
      <p class="introducao">A Mimo Recreações oferece recreação infantil. Fale com a equipe para consultar o atendimento para o seu evento.</p>
      <figure class="foto-destaque">
        <img src="${imagens[1].src}" alt="${esc(imagens[1].alt)}" loading="lazy">
      </figure>
      ${botaoWhatsApp('Consultar recreação')}
    </div>
  </section>`,

  reformas: () => `<section class="reformas-pagina">
    <div class="wrap">
      <div class="reformas-hero">
        <div class="reformas-intro">
          <p class="sobretitulo">Reforma de brinquedos infláveis</p>
          <h1>Seu inflável merece <span>mais diversão</span></h1>
          <p class="introducao">A Mimo Recreações faz reformas de brinquedos infláveis com solda eletrônica e costura. Conte o que aconteceu e converse com a equipe sobre uma avaliação.</p>
          <div class="acoes">${botaoWhatsApp('Pedir uma avaliação', 'Olá! Gostaria de consultar uma reforma de brinquedo inflável. O brinquedo é __ e o problema é __. Posso enviar fotos ou um vídeo para avaliação?')}</div>
          <p class="reformas-nota">Cada brinquedo é avaliado para entender qual reparo é adequado.</p>
        </div>
        <div class="reformas-destaque" aria-label="Reformas de infláveis com solda eletrônica e costura">
          <span class="reformas-selo">Mimo Recreações</span>
          <strong>Mais cuidado<br>para brincar<br>de novo</strong>
          <div class="reformas-etiquetas"><span>Solda eletrônica</span><span>Costura</span></div>
        </div>
      </div>
    </div>
  </section>
  <section class="reformas-servicos">
    <div class="wrap">
      <div class="titulo-secao">
        <p class="sobretitulo">Técnicas de reparo</p>
        <h2>Dois jeitos de reformar</h2>
        <p class="introducao">O tipo de reparo depende do brinquedo e do que precisa ser consertado. Fale com a equipe para entender as possibilidades.</p>
      </div>
      <div class="grid reformas-grid">
        <article class="card reforma-card reforma-solda">
          <span class="reforma-numero" aria-hidden="true">01</span>
          <div class="corpo">
            <span class="tag">Reparo de infláveis</span>
            <h3>Solda eletrônica</h3>
            <p>Serviço de solda eletrônica para reformas de brinquedos infláveis. Envie fotos ou um vídeo para a equipe conhecer o caso.</p>
          </div>
        </article>
        <article class="card reforma-card reforma-costura">
          <span class="reforma-numero" aria-hidden="true">02</span>
          <div class="corpo">
            <span class="tag">Reparo de infláveis</span>
            <h3>Costura</h3>
            <p>A reforma também pode ser feita com costura. A equipe conversa com você para avaliar o brinquedo e o reparo necessário.</p>
          </div>
        </article>
      </div>
    </div>
  </section>
  <section class="reformas-carousel-section">
    <div class="wrap">
      <div class="titulo-secao">
        <p class="sobretitulo">Bastidores da reforma</p>
        <h2>Veja o trabalho acontecendo</h2>
        <p class="introducao">Fotos da equipe reformando brinquedos infláveis, atualizadas pela coleção da Mimo no Wix.</p>
      </div>
      <div class="reformas-carousel" data-wix-reformas-carousel role="region" aria-roledescription="carrossel" aria-label="Fotos da equipe reformando brinquedos infláveis">
        <p class="catalogo-status" role="status">Carregando fotos das reformas...</p>
      </div>
    </div>
  </section>
  <section class="reformas-registros">
    <div class="wrap">
      <div class="titulo-secao">
        <p class="sobretitulo">O resultado do trabalho</p>
        <h2>Antes e depois</h2>
        <p class="introducao">Acompanhe algumas reformas de brinquedos infláveis.</p>
      </div>
      <div class="reformas-galeria-vazia" data-wix-reformas-pares aria-live="polite">
        <p class="catalogo-status" role="status">Carregando fotos de antes e depois...</p>
      </div>
    </div>
  </section>
  <section class="reformas-videos">
    <div class="wrap reformas-videos-layout">
      <div class="reformas-video-poster" aria-hidden="true">
        <span class="reformas-play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10-6.5z"/></svg></span>
        <span class="reformas-video-legenda">Vídeos de reformas</span>
      </div>
      <div class="reformas-video-texto">
        <p class="sobretitulo">Veja o trabalho</p>
        <h2>Vídeos na página</h2>
        <p class="introducao">Também vamos incluir vídeos das reformas para mostrar os reparos de perto. Os vídeos aparecerão aqui assim que forem enviados.</p>
      </div>
    </div>
  </section>
  <section class="reformas-passo">
    <div class="wrap reformas-passo-layout">
      <div>
        <p class="sobretitulo">Fale com a equipe</p>
        <h2>Como pedir uma avaliação</h2>
        <p class="introducao">Uma foto ou um vídeo ajuda a explicar o que aconteceu com o brinquedo.</p>
      </div>
      <ol class="reformas-lista">
        <li><span>1</span><div><strong>Conte qual é o brinquedo</strong><p>Informe o tipo de inflável que precisa de reforma.</p></div></li>
        <li><span>2</span><div><strong>Mostre o que aconteceu</strong><p>Envie fotos ou um vídeo pelo WhatsApp e descreva o problema.</p></div></li>
        <li><span>3</span><div><strong>Converse sobre o reparo</strong><p>A equipe pode entender o caso e orientar você sobre os próximos passos.</p></div></li>
      </ol>
      ${botaoWhatsApp('Conversar sobre uma reforma', 'Olá! Gostaria de pedir uma avaliação para reformar um brinquedo inflável. Posso enviar fotos ou um vídeo?')}
    </div>
  </section>`,

  galeria: () => `<section>
    <div class="wrap">
      <p class="sobretitulo">Mimo Recreações</p>
      <h1>Galeria</h1>
      <p class="introducao">Fotos publicadas no site da Mimo Recreações.</p>
      <div class="galeria" data-wix-gallery>${imagens.map((imagem) => `<figure class="foto-galeria">
        <img src="${imagem.src}" alt="${esc(imagem.alt)}" loading="lazy">
      </figure>`).join('')}</div>
      <p class="catalogo-status" data-wix-gallery-status role="status">Carregando fotos dos brinquedos...</p>
    </div>
  </section>`,

  contato: () => `<section>
    <div class="wrap contato-layout">
      <div>
        <p class="sobretitulo">Orçamento sem compromisso</p>
        <h1>Entre em contato</h1>
        <p class="introducao">Preencha as informações e continue a conversa com a Mimo Recreações pelo WhatsApp.</p>
        <div class="contato-info">
          <p><strong>Telefone/WhatsApp</strong><a href="${linkWhatsApp()}">${empresa.telefone}</a></p>
          <p><strong>E-mail</strong><a href="mailto:${empresa.email}">${empresa.email}</a></p>
          <p><strong>Instagram</strong><a href="${empresa.instagram}" target="_blank" rel="noopener noreferrer">${empresa.instagramNome}</a></p>
          <p><strong>Atendimento</strong><span>${empresa.regiao}</span></p>
        </div>
      </div>
      <form id="orc">
        <label>Seu nome<input name="nome" autocomplete="name" required></label>
        <label>Data do evento<input name="data" type="date" required></label>
        <div class="faixa-horario">
          <label>Horário de início<input name="hora_inicio" type="time" required></label>
          <span aria-hidden="true">até</span>
          <label>Horário de término<input name="hora_fim" type="time" required></label>
        </div>
        <label>Cidade ou bairro<input name="local" autocomplete="address-level2" required></label>
        <label>Serviço de interesse
          <select name="item">
            ${servicos.map((servico) => `<option>${esc(servico.titulo)}</option>`).join('')}
          </select>
        </label>
        <div class="seletor-carrinho">
          <label for="selecionar-brinquedo">Selecionar brinquedo para o orçamento
            <select id="selecionar-brinquedo" disabled>
              <option value="">Carregando brinquedos...</option>
            </select>
          </label>
          <button class="btn sec" id="adicionar-brinquedo" type="button" disabled>Adicionar</button>
        </div>
        <section class="carrinho-orcamento" aria-labelledby="titulo-carrinho">
          <div class="carrinho-cabecalho">
            <h2 id="titulo-carrinho">Seu carrinho de orçamento</h2>
            <span class="carrinho-contagem"><span data-cart-count>${idsCarrinho.length}</span> <span data-cart-label>${idsCarrinho.length === 1 ? 'item' : 'itens'}</span></span>
          </div>
          <p class="carrinho-aviso">Sem pagamento online — a equipe confirmará valores e disponibilidade.</p>
          <p class="carrinho-vazio" data-cart-empty>Seu carrinho está vazio.</p>
          <ul class="lista-carrinho" data-cart-list></ul>
          <p class="cart-feedback" id="cart-feedback" role="status" aria-live="polite"></p>
          <p class="cart-feedback" data-wix-quote-status role="status"></p>
        </section>
        <label>Mensagem (opcional)<textarea name="obs" rows="4"></textarea></label>
        <button class="btn" type="submit">Solicitar orçamento pelo WhatsApp</button>
      </form>
    </div>
  </section>`,
};

$('#app').innerHTML = `${cabecalho()}<main>${(paginasHtml[atual] || paginasHtml.home)()}</main>${rodape()}${botaoWhatsAppFlutuante()}`;

const camadaBolinhas = document.createElement('div');
camadaBolinhas.className = 'bolinhas-fundo';
camadaBolinhas.setAttribute('aria-hidden', 'true');
const coresBolinhasFundo = ['#f50057', '#f50057', '#ffc400', '#ffc400', '#ffc400', '#0095eb', '#ff5722'];
const totalBolinhasFundo = window.innerWidth < 760 ? 12 : 20;

for (let indice = 0; indice < totalBolinhasFundo; indice += 1) {
  const bolinha = document.createElement('span');
  bolinha.className = 'bola-fundo';
  bolinha.style.left = `${Math.random() * 96}%`;
  bolinha.style.top = `${Math.random() * 94}%`;
  bolinha.style.setProperty('--tamanho-bola', `${20 + Math.random() * 38}px`);
  bolinha.style.setProperty('--cor-bola', coresBolinhasFundo[Math.floor(Math.random() * coresBolinhasFundo.length)]);
  bolinha.style.setProperty('--opacidade-bola', (0.11 + Math.random() * 0.1).toFixed(2));
  bolinha.style.setProperty('--movimento-x', `${Math.round(Math.random() * 16 - 8)}px`);
  bolinha.style.setProperty('--movimento-y', `${Math.round(Math.random() * 16 - 8)}px`);
  bolinha.style.setProperty('--duracao-bola', `${6 + Math.random() * 8}s`);
  bolinha.style.setProperty('--atraso-bola', `${Math.random() * -8}s`);
  camadaBolinhas.append(bolinha);
}
document.body.prepend(camadaBolinhas);

const gradeCatalogo = [...document.querySelectorAll('[data-wix-products]')];
const galeriaCatalogo = $('[data-wix-gallery]');
const statusGaleria = $('[data-wix-gallery-status]');
const galeriaReformas = $('[data-wix-reformas-carousel]');
const paresReformas = $('[data-wix-reformas-pares]');
const seletorBrinquedo = $('#selecionar-brinquedo');
const botaoAdicionarBrinquedo = $('#adicionar-brinquedo');
const feedbackCarrinho = $('#cart-feedback');
const statusOrcamento = $('[data-wix-quote-status]');

const mostrarStatus = (container, mensagem, erro = false) => {
  const status = document.createElement('p');
  status.className = `catalogo-status${erro ? ' catalogo-erro' : ''}`;
  status.setAttribute('role', erro ? 'alert' : 'status');
  status.textContent = mensagem;
  container.replaceChildren(status);
  container.setAttribute('aria-busy', 'false');
};

const mostrarCarrosselReformas = (reformas) => {
  if (!galeriaReformas) return;
  if (!reformas.length) {
    mostrarStatus(galeriaReformas, 'As fotos das reformas serão exibidas aqui assim que forem publicadas no Wix.');
    return;
  }

  galeriaReformas.innerHTML = `<div class="reformas-slides" aria-live="off">${reformas.map((reforma, indice) => `<figure class="reformas-slide"${indice ? ' hidden' : ''} role="group" aria-roledescription="slide" aria-label="${indice + 1} de ${reformas.length}">
    <img src="${esc(reforma.imagem)}" alt="${esc(reforma.alt)}"${indice ? ' loading="lazy"' : ' fetchpriority="high"'}>
  </figure>`).join('')}</div>
  <div class="reformas-carousel-controles"${reformas.length === 1 ? ' hidden' : ''}>
    <button class="reformas-seta" type="button" data-reforma-prev aria-label="Foto anterior">←</button>
    <div class="reformas-pontos" aria-label="Escolher foto">${reformas.map((reforma, indice) => `<button type="button" data-reforma-slide="${indice}" aria-label="Mostrar foto ${indice + 1}"${indice === 0 ? ' aria-current="true"' : ''}></button>`).join('')}</div>
    <span class="reformas-contador" aria-live="polite">1 / ${reformas.length}</span>
    <button class="reformas-auto" type="button" data-reforma-toggle>...</button>
    <button class="reformas-seta" type="button" data-reforma-next aria-label="Próxima foto">→</button>
  </div>`;

  if (reformas.length < 2) return;

  const slides = [...galeriaReformas.querySelectorAll('.reformas-slide')];
  const pontos = [...galeriaReformas.querySelectorAll('[data-reforma-slide]')];
  const contador = galeriaReformas.querySelector('.reformas-contador');
  const botaoAuto = galeriaReformas.querySelector('[data-reforma-toggle]');
  const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let slideAtual = 0;
  let temporizador;
  let mouseSobre = false;
  let focoDentro = false;
  let pausadoPorUsuario = false;

  const mostrarSlide = (indice) => {
    slideAtual = (indice + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== slideAtual; });
    pontos.forEach((ponto, i) => {
      if (i === slideAtual) ponto.setAttribute('aria-current', 'true');
      else ponto.removeAttribute('aria-current');
    });
    contador.textContent = `${slideAtual + 1} / ${slides.length}`;
  };

  const parar = () => {
    window.clearInterval(temporizador);
    temporizador = undefined;
  };
  const atualizarBotaoAuto = () => {
    botaoAuto.disabled = movimentoReduzido.matches;
    botaoAuto.textContent = movimentoReduzido.matches
      ? 'Movimento reduzido'
      : pausadoPorUsuario ? 'Reproduzir' : 'Pausar';
    botaoAuto.setAttribute('aria-label', movimentoReduzido.matches
      ? 'Reprodução automática desativada pela preferência de movimento reduzido'
      : pausadoPorUsuario ? 'Retomar reprodução automática' : 'Pausar reprodução automática');
  };
  const iniciar = () => {
    parar();
    atualizarBotaoAuto();
    if (!movimentoReduzido.matches && !document.hidden && !mouseSobre && !focoDentro && !pausadoPorUsuario) {
      temporizador = window.setInterval(() => mostrarSlide(slideAtual + 1), 5000);
    }
  };

  botaoAuto.addEventListener('click', () => {
    pausadoPorUsuario = !pausadoPorUsuario;
    iniciar();
  });
  galeriaReformas.querySelector('[data-reforma-prev]').addEventListener('click', () => {
    mostrarSlide(slideAtual - 1);
    iniciar();
  });
  galeriaReformas.querySelector('[data-reforma-next]').addEventListener('click', () => {
    mostrarSlide(slideAtual + 1);
    iniciar();
  });
  pontos.forEach((ponto, indice) => ponto.addEventListener('click', () => {
    mostrarSlide(indice);
    iniciar();
  }));
  galeriaReformas.addEventListener('mouseenter', () => {
    mouseSobre = true;
    parar();
  });
  galeriaReformas.addEventListener('mouseleave', () => {
    mouseSobre = false;
    iniciar();
  });
  galeriaReformas.addEventListener('focusin', () => {
    focoDentro = true;
    parar();
  });
  galeriaReformas.addEventListener('focusout', (evento) => {
    if (!galeriaReformas.contains(evento.relatedTarget)) {
      focoDentro = false;
      iniciar();
    }
  });
  document.addEventListener('visibilitychange', iniciar);
  movimentoReduzido.addEventListener('change', iniciar);
  iniciar();
};

const mostrarParesReformas = (reformas) => {
  if (!paresReformas) return;

  const grupos = new Map();
  for (const reforma of reformas) {
    if (!reforma.comparacao) continue;
    const grupo = grupos.get(reforma.comparacao.id) || {};
    grupo[reforma.comparacao.etapa] = reforma;
    grupos.set(reforma.comparacao.id, grupo);
  }

  const pares = [...grupos.values()].filter((grupo) => grupo.antes && grupo.depois);
  if (!pares.length) {
    mostrarStatus(paresReformas, 'As fotos de antes e depois serão exibidas aqui quando forem publicadas no Wix.');
    return;
  }

  paresReformas.innerHTML = pares.map(({ antes, depois }) => `<article class="reformas-par">
    <h3>${esc(antes.titulo.replace(/\s+Antes$/i, ''))}</h3>
    <div class="reformas-comparacao">
      <figure><img src="${esc(antes.imagem)}" alt="${esc(antes.alt)}" loading="lazy"><figcaption>Antes</figcaption></figure>
      <figure><img src="${esc(depois.imagem)}" alt="${esc(depois.alt)}" loading="lazy"><figcaption>Depois</figcaption></figure>
    </div>
    ${antes.legenda || depois.legenda ? `<p>${esc(depois.legenda || antes.legenda)}</p>` : ''}
  </article>`).join('');
};

const salvarCarrinho = () => {
  try {
    localStorage.setItem(carrinhoKey, JSON.stringify(idsCarrinho));
    return true;
  } catch (erro) {
    console.error('Não foi possível salvar o carrinho neste navegador.', erro);
    return false;
  }
};

const informarCarrinho = (mensagem, erro = false) => {
  if (!feedbackCarrinho) return;
  feedbackCarrinho.classList.toggle('catalogo-erro', erro);
  feedbackCarrinho.textContent = mensagem;
};

const atualizarCarrinho = () => {
  document.querySelectorAll('[data-cart-count]').forEach((contador) => {
    contador.textContent = String(idsCarrinho.length);
  });
  document.querySelectorAll('[data-cart-label]').forEach((rotulo) => {
    rotulo.textContent = idsCarrinho.length === 1 ? 'item' : 'itens';
  });

  if (seletorBrinquedo && botaoAdicionarBrinquedo) {
    botaoAdicionarBrinquedo.disabled = !seletorBrinquedo.value || idsCarrinho.includes(seletorBrinquedo.value);
  }

  document.querySelectorAll('[data-add-to-cart]').forEach((botao) => {
    const jaAdicionado = idsCarrinho.includes(botao.dataset.addToCart);
    botao.disabled = jaAdicionado;
    botao.textContent = jaAdicionado ? 'Já está no orçamento' : 'Adicionar ao orçamento';
  });

  const lista = $('[data-cart-list]');
  const vazio = $('[data-cart-empty]');
  if (!lista || !vazio) return;

  const selecionados = idsCarrinho
    .map((id) => brinquedosPorId.get(id))
    .filter(Boolean);

  lista.innerHTML = selecionados.map((brinquedo) => `<li class="item-carrinho">
    <div><strong>${esc(brinquedo.nome)}</strong></div>
    <button class="botao-remover" type="button" data-remove-from-cart="${esc(brinquedo.id)}" aria-label="Remover ${esc(brinquedo.nome)} do orçamento">Remover</button>
  </li>`).join('');
  vazio.hidden = selecionados.length > 0;
  vazio.textContent = idsCarrinho.length && !selecionados.length
    ? 'Carregando os itens do orçamento...'
    : 'Seu carrinho está vazio.';
};

const adicionarAoCarrinho = (id) => {
  const brinquedo = brinquedosPorId.get(id);
  if (!brinquedo) {
    informarCarrinho('Não encontramos esse brinquedo. Atualize a página e tente novamente.', true);
    return;
  }
  if (idsCarrinho.includes(id)) return;

  idsCarrinho = [...idsCarrinho, id];
  if (!salvarCarrinho()) {
    idsCarrinho = idsCarrinho.filter((itemId) => itemId !== id);
    atualizarCarrinho();
    informarCarrinho('Não foi possível guardar a seleção neste navegador.', true);
    return;
  }

  atualizarCarrinho();
  if (seletorBrinquedo?.value === id) seletorBrinquedo.value = '';
  if (botaoAdicionarBrinquedo) botaoAdicionarBrinquedo.disabled = true;
  informarCarrinho(`${brinquedo.nome} adicionado ao orçamento.`);
};

const removerDoCarrinho = (id) => {
  const anterior = idsCarrinho;
  idsCarrinho = idsCarrinho.filter((itemId) => itemId !== id);
  if (!salvarCarrinho()) {
    idsCarrinho = anterior;
    informarCarrinho('Não foi possível atualizar o carrinho neste navegador.', true);
    return;
  }

  atualizarCarrinho();
  informarCarrinho('Brinquedo removido do orçamento.');
};

if (erroLeituraCarrinho) {
  informarCarrinho('Não foi possível recuperar o carrinho salvo. Você pode selecionar os brinquedos novamente.', true);
}
atualizarCarrinho();

$('#app').addEventListener('click', (evento) => {
  const botaoAdicionar = evento.target.closest('[data-add-to-cart]');
  if (botaoAdicionar) {
    adicionarAoCarrinho(botaoAdicionar.dataset.addToCart);
    return;
  }

  const botaoRemover = evento.target.closest('[data-remove-from-cart]');
  if (botaoRemover) removerDoCarrinho(botaoRemover.dataset.removeFromCart);
});

botaoAdicionarBrinquedo?.addEventListener('click', () => {
  adicionarAoCarrinho(seletorBrinquedo.value);
});
seletorBrinquedo?.addEventListener('change', () => {
  botaoAdicionarBrinquedo.disabled = !seletorBrinquedo.value || idsCarrinho.includes(seletorBrinquedo.value);
});

if (gradeCatalogo.length || galeriaCatalogo || seletorBrinquedo) {
  carregarBrinquedosWix()
    .then((produtosCarregados) => {
      brinquedosWix = produtosCarregados;
      for (const brinquedo of produtosCarregados) brinquedosPorId.set(brinquedo.id, brinquedo);

      const idsValidos = new Set(produtosCarregados.map((brinquedo) => brinquedo.id));
      const itensRemovidos = idsCarrinho.length - idsCarrinho.filter((id) => idsValidos.has(id)).length;
      if (itensRemovidos) {
        idsCarrinho = idsCarrinho.filter((id) => idsValidos.has(id));
        if (!salvarCarrinho()) informarCarrinho('Alguns itens antigos não puderam ser removidos do carrinho.', true);
        else informarCarrinho('Itens que não estão mais no catálogo foram removidos do orçamento.');
      }

      atualizarCarrinho();

      if (seletorBrinquedo) {
        seletorBrinquedo.innerHTML = `<option value="">Selecione um brinquedo...</option>${produtosCarregados
          .map((brinquedo) => `<option value="${esc(brinquedo.id)}">${esc(brinquedo.nome)}</option>`)
          .join('')}`;
        seletorBrinquedo.disabled = produtosCarregados.length === 0;
        botaoAdicionarBrinquedo.disabled = true;
        statusOrcamento.textContent = produtosCarregados.length ? '' : 'Não há brinquedos publicados para selecionar.';
      }

      for (const grade of gradeCatalogo) {
        const produtos = grade.dataset.wixProducts === 'featured'
          ? produtosCarregados.slice(0, 3)
          : produtosCarregados;

        if (produtos.length) {
          grade.innerHTML = produtos.map(cardBrinquedo).join('');
          grade.setAttribute('aria-busy', 'false');
        } else {
          mostrarStatus(grade, 'Nenhum brinquedo publicado no catálogo no momento.');
        }
      }

      if (galeriaCatalogo) {
        const fotos = produtosCarregados.filter((brinquedo) => brinquedo.imagem);
        galeriaCatalogo.insertAdjacentHTML('beforeend', fotos.map((brinquedo) => `<figure class="foto-galeria">
          <img src="${esc(brinquedo.imagem)}" alt="${esc(brinquedo.alt)}" loading="lazy">
        </figure>`).join(''));
        statusGaleria.textContent = fotos.length
          ? ''
          : 'Ainda não há fotos de brinquedos disponíveis na coleção.';
      }
    })
    .catch((erro) => {
      console.error('Não foi possível carregar o catálogo Wix.', erro);

      for (const grade of gradeCatalogo) {
        mostrarStatus(grade, 'Não foi possível carregar os brinquedos do Wix. Confira a conexão e tente novamente.', true);
      }

      if (statusGaleria) {
        statusGaleria.classList.add('catalogo-erro');
        statusGaleria.setAttribute('role', 'alert');
        statusGaleria.textContent = 'Não foi possível carregar as fotos dos brinquedos do Wix.';
      }

      if (seletorBrinquedo) {
        seletorBrinquedo.innerHTML = '<option value="">Catálogo indisponível</option>';
        seletorBrinquedo.disabled = true;
        botaoAdicionarBrinquedo.disabled = true;
        statusOrcamento.classList.add('catalogo-erro');
        statusOrcamento.textContent = 'Não foi possível carregar os brinquedos para o orçamento.';
      }
    });
}
if (galeriaReformas) {
  carregarReformasWix()
    .then((reformas) => {
      mostrarCarrosselReformas(reformas.filter((reforma) => !reforma.comparacao));
      mostrarParesReformas(reformas);
    })
    .catch((erro) => {
      console.error('Não foi possível carregar as fotos de reformas do Wix.', erro);
      mostrarStatus(galeriaReformas, 'Não foi possível carregar as fotos das reformas. Confira a coleção e tente novamente.', true);
      mostrarStatus(paresReformas, 'Não foi possível carregar as fotos de reformas. Confira a coleção e tente novamente.', true);
    });
}

const menuToggle = $('#nav-toggle');
const menuNav = $('#nav-principal');
const fecharMenu = () => {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menu');
  menuNav.classList.remove('nav-aberta');
};

menuToggle.addEventListener('click', () => {
  const aberto = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!aberto));
  menuToggle.setAttribute('aria-label', aberto ? 'Abrir menu' : 'Fechar menu');
  menuNav.classList.toggle('nav-aberta', !aberto);
});
menuNav.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) fecharMenu();
});
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') fecharMenu();
});

if (atual === 'contato') {
  const formulario = $('#orc');
  const horarioFim = formulario.elements.hora_fim;
  horarioFim.addEventListener('input', () => horarioFim.setCustomValidity(''));

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = Object.fromEntries(new FormData(formulario));
    if (dados.hora_fim <= dados.hora_inicio) {
      horarioFim.setCustomValidity('O horário de término deve ser depois do horário de início.');
      horarioFim.reportValidity();
      return;
    }

    const brinquedosSelecionados = idsCarrinho
      .map((id) => brinquedosPorId.get(id))
      .filter(Boolean);

    if (dados.item === 'Locação de brinquedos' && brinquedosSelecionados.length === 0) {
      informarCarrinho('Adicione ao menos um brinquedo ao orçamento ou escolha outro serviço.');
      seletorBrinquedo.focus();
      return;
    }

    const [ano, mes, dia] = dados.data.split('-');
    const listaBrinquedos = brinquedosSelecionados.length
      ? brinquedosSelecionados.map((brinquedo) => `- ${brinquedo.nome}`).join('\n')
      : 'Nenhum brinquedo selecionado';
    const mensagem = `Olá! Gostaria de um orçamento.\nNome: ${dados.nome}\nServiço: ${dados.item}\nBrinquedos:\n${listaBrinquedos}\nData: ${dia}/${mes}/${ano}\nHorário: ${dados.hora_inicio} às ${dados.hora_fim}\nLocal: ${dados.local}${dados.obs ? `\nMensagem: ${dados.obs}` : ''}`;
    window.open(linkWhatsApp(mensagem), '_blank', 'noopener,noreferrer');
  });
}

if (atual === 'home') {
  const hero = $('.hero');
  const botaoBola = $('#soltar-bola');
  const statusBola = $('#bola-status');
  const coresBolinhas = ['#f50057', '#0095eb', '#ffc400', '#ff5722'];

  const soltarBola = (x, y) => {
    const area = hero.getBoundingClientRect();
    const tamanho = 28 + Math.random() * 12;
    const posX = Math.max(tamanho / 2, Math.min(area.width - tamanho / 2, x - area.left));
    const posY = Math.max(0, Math.min(area.height - tamanho, y - area.top));
    const queda = Math.max(24, area.height - posY - tamanho);
    const bolinhasExistentes = hero.querySelectorAll('.bola-brincadeira');

    if (bolinhasExistentes.length >= 12) bolinhasExistentes[0].remove();

    const bolinha = document.createElement('span');
    bolinha.className = 'bola-brincadeira';
    bolinha.setAttribute('aria-hidden', 'true');
    bolinha.style.left = `${posX}px`;
    bolinha.style.top = `${posY}px`;
    bolinha.style.width = `${tamanho}px`;
    bolinha.style.height = `${tamanho}px`;
    bolinha.style.setProperty('--queda', `${queda}px`);
    bolinha.style.setProperty('--cor-bola', coresBolinhas[Math.floor(Math.random() * coresBolinhas.length)]);
    bolinha.style.setProperty('--duracao-queda', `${Math.max(.55, Math.min(1.3, queda / 500))}s`);
    bolinha.addEventListener('animationend', () => bolinha.remove(), { once: true });
    hero.append(bolinha);
    statusBola.textContent = 'Bolinha caiu na piscina!';
  };

  hero.addEventListener('click', (evento) => {
    if (evento.target.closest('a, button')) return;
    soltarBola(evento.clientX, evento.clientY);
  });

  botaoBola.addEventListener('click', () => {
    const area = hero.getBoundingClientRect();
    soltarBola(area.left + area.width * .72, area.top + 16);
  });
}
