// ============================================================
// FUNÇÕES AUXILIARES PARA FILTROS E ORDENAÇÃO
// ============================================================

// Ordenação de vagas/notícias
function ordenarItens(lista, criterio) {
    const copy = [...lista];
    switch (criterio) {
        case 'recentes':
            return copy.reverse();
        case 'antigos':
            return copy;
        case 'titulo':
            return copy.sort((a, b) => a.titulo.localeCompare(b.titulo));
        default:
            return copy;
    }
}

// Busca por termo
function filtrarPorBusca(lista, termo) {
    if (!termo) return lista;
    const lower = termo.toLowerCase();
    return lista.filter(item => 
        item.titulo.toLowerCase().includes(lower) ||
        item.resumo.toLowerCase().includes(lower) ||
        item.categoria.toLowerCase().includes(lower)
    );
}

// Renderizar destaques (sidebar) - usado em notícias
function renderizarDestaques(containerId, dados, tipo, limite = 3) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const lista = dados.slice(0, limite);
    if (lista.length === 0) {
        container.innerHTML = `<p style="text-align:center; color:#888; font-size:0.9rem;">Nenhum destaque no momento.</p>`;
        return;
    }
    container.innerHTML = lista.map(item => `
        <a href="/pages/post.html?tipo=${tipo}&id=${item.id}" class="destaque-item">
            ${item.imagem ? `<img src="/assets/images/${item.imagem}" alt="${item.titulo}" onerror="this.style.display='none'">` : ''}
            <div class="destaque-info">
                <span class="destaque-titulo">${item.titulo}</span>
                <span class="destaque-categoria">${item.categoria}</span>
            </div>
        </a>
    `).join('');
}

// Renderizar parceiros (sidebar)
function renderizarParceiros(containerId, parceiros) {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (!parceiros || parceiros.length === 0) {
        container.innerHTML = `<p style="text-align:center; color: #888; padding: 10px;"><i class="fas fa-info-circle"></i> Em breve novos parceiros.</p>`;
        return;
    }
    container.innerHTML = parceiros.map(p => `
        <a href="${p.site}" target="_blank" class="partner-card" title="${p.descricao}">
            <img src="/assets/images/${p.logo}" alt="${p.nome}" onerror="this.src='/assets/images/fallback.jpg'">
            <span class="partner-name">${p.nome}</span>
        </a>
    `).join('');
}

// ============================================================
// 7. RENDERIZAÇÃO DE COLUNISTAS
// ============================================================
function renderizarColunistas(containerId, colunistas, termoBusca = '') {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    let lista = colunistas;
    if (termoBusca) {
        const lower = termoBusca.toLowerCase();
        lista = lista.filter(c => 
            c.nome.toLowerCase().includes(lower) ||
            c.temas.some(t => t.toLowerCase().includes(lower)) ||
            c.resumo.toLowerCase().includes(lower)
        );
    }
    
    if (lista.length === 0) {
        container.innerHTML = `<p style="text-align:center; padding:20px;"><i class="fas fa-info-circle"></i> Nenhum colunista encontrado.</p>`;
        return;
    }
    
    container.innerHTML = lista.map(c => `
        <article class="post-card colunista-card">
            <div class="colunista-foto-wrapper">
                <img src="/assets/images/${c.foto ? `<img src="/assets/images/${c.foto}" ...>` : `<img src="/assets/images/avatar-placeholder.png" ...>`}
            </div>
            <div class="colunista-info">
                <h3><a href="/pages/post.html?tipo=colunistas&id=${c.id}">${c.nome}</a></h3>
                <div class="colunista-temas">
                    ${c.temas.map(t => `<span class="tema-tag">${t}</span>`).join('')}
                </div>
                <p class="colunista-resumo">${c.resumo}</p>
                <span class="post-date"><i class="far fa-calendar-alt"></i> ${c.data}</span>
                <br>
                <a href="/pages/post.html?tipo=colunistas&id=${c.id}" class="leia-mais-link">Ler artigo <i class="fas fa-arrow-right"></i></a>
            </div>
        </article>
    `).join('');
}


// ============================================================
// TRANSIÇÃO SUAVE ENTRE PÁGINAS (com suporte a bfcache)
// ============================================================

let isTransitioning = false;

document.addEventListener('click', function(e) {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href && href.startsWith('/') && !href.startsWith('#') && !link.target && !href.startsWith('http')) {
        if (isTransitioning) return;
        isTransitioning = true;
        e.preventDefault();
        document.body.classList.remove('page-loaded');
        setTimeout(() => {
            window.location.href = href;
            isTransitioning = false;
        }, 300);
    }
});

window.addEventListener('pageshow', function(event) {
    document.body.classList.add('page-loaded');
    isTransitioning = false;
    const splash = document.getElementById('splash-screen');
    if (splash) {
        splash.remove();
        document.body.style.overflow = '';
    }
});

// ============================================================
// 1. CARREGAMENTO DE PARTIALS
// ============================================================
async function carregarPartial(id, arquivo) {
    try {
        const url = window.location.origin + '/' + arquivo;
        const resposta = await fetch(url);
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        const html = await resposta.text();
        document.getElementById(id).innerHTML = html;
        if (id === 'header-placeholder') {
            initMenuToggle();
            highlightCurrentPage();
        }
        if (id === 'footer-placeholder') {
            initBackToTop();
        }
    } catch (erro) {
        console.error(`Erro ao carregar ${arquivo}:`, erro);
    }
}

// ============================================================
// 2. MENU HAMBÚRGUER
// ============================================================
function initMenuToggle() {
    const toggle = document.getElementById('menuToggle');
    const nav = document.getElementById('mainNav');
    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            nav.classList.toggle('open');
        });
        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('open');
            });
        });
    }
}

// ============================================================
// 3. DESTAQUE DA PÁGINA ATUAL
// ============================================================
function highlightCurrentPage() {
    const links = document.querySelectorAll('.main-nav a');
    const current = window.location.pathname.split('/').pop() || 'index.html';
    links.forEach(link => {
        const href = link.getAttribute('href');
        if (href === '/' + current || href === current) {
            link.classList.add('active');
        }
    });
}

// ============================================================
// 4. BOTÃO VOLTAR AO TOPO
// ============================================================
function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    });
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ============================================================
// 5. RENDERIZAÇÃO DE CARDS E DETALHES
// ============================================================
function criarCard(item, tipo) {
    const imgSrc = item.imagem ? `/assets/images/${item.imagem}` : '/assets/images/fallback.jpg';
    const imgFallback = 'this.src="/assets/images/fallback.jpg"';
    return `
        <article class="post-card layout-com-imagem">
            <div class="card-image-wrapper">
                <a href="/pages/post.html?tipo=${tipo}&id=${item.id}">
                    <img src="${imgSrc}" alt="${item.titulo}" class="card-thumbnail" onerror="${imgFallback}">
                </a>
            </div>
            <div class="card-content">
                <span class="category-tag"><i class="fas fa-tag"></i> ${item.categoria}</span>
                <h3><a href="/pages/post.html?tipo=${tipo}&id=${item.id}">${item.titulo}</a></h3>
                <p class="post-excerpt">${item.resumo}</p>
                <span class="post-date"><i class="far fa-calendar-alt"></i> ${item.detalhe}</span>
                <br>
                <a href="/pages/post.html?tipo=${tipo}&id=${item.id}" class="leia-mais-link">Ler publicação <i class="fas fa-arrow-right"></i></a>
            </div>
        </article>
    `;
}

function showSpinner(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = '<div class="spinner"></div>';
    }
}

function renderizarLista(containerId, dados, tipo, limite = null, filtroCategoria = null) {
    const container = document.getElementById(containerId);
    if (!container) return;
    let lista = dados;
    if (filtroCategoria) {
        lista = lista.filter(item => item.categoria === filtroCategoria);
    }
    if (limite) {
        lista = lista.slice(0, limite);
    }
    if (lista.length === 0) {
        container.innerHTML = `<p style="text-align:center; padding:20px;"><i class="fas fa-info-circle"></i> Nenhum item encontrado.</p>`;
        return;
    }
    container.innerHTML = lista.map(item => criarCard(item, tipo)).join('');
}

function renderizarDetalhe(containerId, dados) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const tipo = params.get('tipo');
    const id = parseInt(params.get('id'));

    if (!tipo || !id || !dados[tipo]) {
        container.innerHTML = `<div class="erro-container"><i class="fas fa-exclamation-triangle"></i><h2>Conteúdo não encontrado.</h2></div>`;
        return;
    }

    const item = dados[tipo].find(el => el.id === id);
    if (!item) {
        container.innerHTML = `<div class="erro-container"><i class="fas fa-exclamation-triangle"></i><h2>Conteúdo não encontrado.</h2></div>`;
        return;
    }

    const conteudoFormatado = item.conteudoCompleto
        .split('\n\n')
        .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
        .join('');

    const imagemDestaque = item.imagem 
        ? `<img src="/assets/images/${item.imagem}" alt="${item.titulo}" class="leitura-hero-img" onerror="this.src='/assets/images/fallback.jpg'">` 
        : '';

    let botaoWhatsApp = '';
    if (tipo === 'vagas') {
        const numero = item.whatsapp || '5562999999999';
        const mensagem = `Olá! Tenho interesse na vaga: ${item.titulo}.`;
        const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
        botaoWhatsApp = `
            <a href="${url}" target="_blank" class="btn-whatsapp">
                <i class="fab fa-whatsapp"></i> Tenho interesse
            </a>
        `;
    }
    let autorHtml = '';
    if (tipo === 'colunistas') {
    autorHtml = `
        <div class="autor-info">
            <img src="/assets/images/${item.foto}" alt="${item.nome}" class="autor-foto" onerror="this.src='/assets/images/avatar-placeholder.png'">
            <div class="autor-detalhes">
                <span class="autor-nome">${item.nome}</span>
                <span class="autor-temas">${item.temas.join(' • ')}</span>
            </div>
        </div>
    `;
}

// E no container.innerHTML, adicione antes do conteúdo:
container.innerHTML = `
    <div class="leitura-wrapper">
        <a href="javascript:history.back()" class="voltar-link"><i class="fas fa-arrow-left"></i> Voltar</a>
        ${imagemDestaque}
        ${autorHtml}
        <div class="leitura-header">
            <span class="category-tag tag-destaque"><i class="fas fa-pen-fancy"></i> Colunista</span>
            <h1 class="leitura-titulo">${item.titulo || item.nome}</h1>
            <p class="leitura-meta"><i class="far fa-calendar-alt"></i> ${item.data}</p>
        </div>
        <div class="leitura-conteudo">${conteudoFormatado}</div>
        ${botaoWhatsApp}
    </div>
`;

    container.innerHTML = `
        <div class="leitura-wrapper">
            <a href="javascript:history.back()" class="voltar-link"><i class="fas fa-arrow-left"></i> Voltar</a>
            ${imagemDestaque}
            <div class="leitura-header">
                <span class="category-tag tag-destaque"><i class="fas fa-tag"></i> ${item.categoria}</span>
                <h1 class="leitura-titulo">${item.titulo}</h1>
                <p class="leitura-meta"><i class="far fa-calendar-alt"></i> ${item.detalhe}</p>
            </div>
            <div class="leitura-conteudo">${conteudoFormatado}</div>
            ${botaoWhatsApp}
        </div>
    `;
    document.title = `${item.titulo} | eucatalao`;
}

// ============================================================
// 6. FUNÇÃO DE BUSCA (busca global)
// ============================================================
function inicializarBusca(dados) {
    const form = document.getElementById('search-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        const termo = input.value.trim().toLowerCase();
        if (!termo) return;

        const resultados = [
            ...dados.vagas.map(item => ({ ...item, tipo: 'vagas' })),
            ...dados.noticias.map(item => ({ ...item, tipo: 'noticias' }))
        ].filter(item =>
            item.titulo.toLowerCase().includes(termo) ||
            item.resumo.toLowerCase().includes(termo) ||
            item.categoria.toLowerCase().includes(termo)
        );

        sessionStorage.setItem('resultadosBusca', JSON.stringify(resultados));
        window.location.href = '/resultado.html';
    });
}

// ============================================================
// 7. FILTROS PARA VAGAS E NOTÍCIAS (categoria + busca + limpar)
// ============================================================
function initFiltros(dados) {
    // --- FILTRO PARA VAGAS ---
    const filtroVagas = document.getElementById('categoria-filter');
    const buscaVagas = document.getElementById('busca-rapida');
    const btnLimparVagas = document.getElementById('limparFiltros');
    const containerVagas = document.getElementById('todas-vagas-container');

    if (filtroVagas && dados.vagas) {
        // Preencher opções de categoria
        const categorias = [...new Set(dados.vagas.map(v => v.categoria))];
        categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            filtroVagas.appendChild(option);
        });

        function aplicarFiltrosVagas() {
            let lista = [...dados.vagas];
            const categoria = filtroVagas.value;
            const busca = buscaVagas?.value?.toLowerCase() || '';

            if (categoria) {
                lista = lista.filter(item => item.categoria === categoria);
            }
            if (busca) {
                lista = lista.filter(item => 
                    item.titulo.toLowerCase().includes(busca) || 
                    item.resumo.toLowerCase().includes(busca)
                );
            }
            renderizarLista('todas-vagas-container', lista, 'vagas');
            atualizarContador('vagas-count', lista.length);
        }

        filtroVagas.addEventListener('change', aplicarFiltrosVagas);
        if (buscaVagas) buscaVagas.addEventListener('input', aplicarFiltrosVagas);
        if (btnLimparVagas) {
            btnLimparVagas.addEventListener('click', () => {
                filtroVagas.value = '';
                if (buscaVagas) buscaVagas.value = '';
                aplicarFiltrosVagas();
            });
        }
        // Aplicar uma vez ao carregar
        aplicarFiltrosVagas();
    }

    // --- FILTRO PARA NOTÍCIAS (categoria + busca + limpar) ---
    const filtroNoticias = document.getElementById('categoria-filter-noticias');
    const buscaNoticias = document.getElementById('busca-rapida-noticias');
    const btnLimparNoticias = document.getElementById('limparFiltrosNoticias');
    const containerNoticias = document.getElementById('todas-noticias-container');

    if (filtroNoticias && dados.noticias) {
        // Preencher opções de categoria
        const categorias = [...new Set(dados.noticias.map(n => n.categoria))];
        categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            filtroNoticias.appendChild(option);
        });

        function aplicarFiltrosNoticias() {
            let lista = [...dados.noticias];
            const categoria = filtroNoticias.value;
            const busca = buscaNoticias?.value?.toLowerCase() || '';

            if (categoria) {
                lista = lista.filter(item => item.categoria === categoria);
            }
            if (busca) {
                lista = lista.filter(item => 
                    item.titulo.toLowerCase().includes(busca) || 
                    item.resumo.toLowerCase().includes(busca)
                );
            }
            renderizarLista('todas-noticias-container', lista, 'noticias');
            atualizarContador('noticias-count', lista.length);
        }

        filtroNoticias.addEventListener('change', aplicarFiltrosNoticias);
        if (buscaNoticias) buscaNoticias.addEventListener('input', aplicarFiltrosNoticias);
        if (btnLimparNoticias) {
            btnLimparNoticias.addEventListener('click', () => {
                filtroNoticias.value = '';
                if (buscaNoticias) buscaNoticias.value = '';
                aplicarFiltrosNoticias();
            });
        }
        // Aplicar uma vez ao carregar
        aplicarFiltrosNoticias();
    }
}

function atualizarContador(elementId, total) {
    const contador = document.getElementById(elementId);
    if (contador) {
        const label = elementId === 'vagas-count' ? 'vaga' : 'notícia';
        const plural = total !== 1 ? 's' : '';
        contador.textContent = `${total} ${label}${plural}${elementId === 'vagas-count' ? ` disponível${plural}` : ` publicada${plural}`}`;
    }
}

// ============================================================
// 8. INICIALIZAÇÃO PRINCIPAL
// ============================================================
document.addEventListener('DOMContentLoaded', async function() {
    await carregarPartial('header-placeholder', 'header.html');
    await carregarPartial('footer-placeholder', 'footer.html');

    let dados;
    try {
        const resp = await fetch('/assets/data/dados.json');
        if (!resp.ok) throw new Error('Erro ao carregar dados.json');
        dados = await resp.json();
    } catch (erro) {
        console.error('Erro ao carregar dados.json:', erro);
        return;
    }

    const header = document.getElementById('header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        });
    }

    // Função auxiliar para carregar parceiros se o container existir
    function carregarParceirosSeExistir() {
        const container = document.getElementById('parceiros-container');
        if (container) {
            renderizarParceiros('parceiros-container', dados.parceiros);
        }
    }

    const pagina = window.location.pathname.split('/').pop();

    switch (pagina) {
        case 'index.html':
        case '':
            renderizarLista('vagas-container', dados.vagas, 'vagas', 3);
            renderizarLista('noticias-container', dados.noticias, 'noticias', 3);
            carregarParceirosSeExistir();
            inicializarBusca(dados);
            break;

        case 'vagas.html':
            renderizarLista('todas-vagas-container', dados.vagas, 'vagas');
            carregarParceirosSeExistir();
            inicializarBusca(dados);
            initFiltros(dados);
            break;

        case 'noticias.html':
            renderizarLista('todas-noticias-container', dados.noticias, 'noticias');
            carregarParceirosSeExistir();
            inicializarBusca(dados);
            initFiltros(dados);
            break;

        case 'sobre.html':
            const revealSections = document.querySelectorAll(
                '.sobre-hero, .sobre-section, .sobre-services, .sobre-team, .sobre-social'
            );
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }
                });
            }, { threshold: 0.1 });

            revealSections.forEach(section => {
                section.style.opacity = '0';
                section.style.transform = 'translateY(40px)';
                section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
                observer.observe(section);
            });
            break;

        case 'resultado.html':
            const resultados = JSON.parse(sessionStorage.getItem('resultadosBusca') || '[]');
            const container = document.getElementById('resultados-container');
            const nenhum = document.getElementById('nenhum-resultado');
            if (resultados.length === 0) {
                if (nenhum) nenhum.style.display = 'block';
                if (container) container.innerHTML = '';
            } else {
                container.innerHTML = resultados.map(item => criarCard(item, item.tipo)).join('');
            }
            break;

        case 'post.html':
            renderizarDetalhe('post-detail-container', dados);
            break;

        case 'colunistas.html':
    renderizarColunistas('colunistas-container', dados.colunistas);
    carregarParceirosSeExistir();
    inicializarBusca(dados);
    
    // Filtro por busca
    const buscaColunista = document.getElementById('busca-colunista');
    const limparColunistas = document.getElementById('limparFiltrosColunistas');
    
    if (buscaColunista) {
        buscaColunista.addEventListener('input', () => {
            const termo = buscaColunista.value.trim();
            renderizarColunistas('colunistas-container', dados.colunistas, termo);
            atualizarContador('colunistas-count', dados.colunistas.filter(c => 
                c.nome.toLowerCase().includes(termo.toLowerCase()) ||
                c.temas.some(t => t.toLowerCase().includes(termo.toLowerCase()))
            ).length);
        });
    }
    
    if (limparColunistas) {
        limparColunistas.addEventListener('click', () => {
            if (buscaColunista) buscaColunista.value = '';
            renderizarColunistas('colunistas-container', dados.colunistas);
            atualizarContador('colunistas-count', dados.colunistas.length);
        });
    }
    
    // Atualiza contador inicial
    atualizarContador('colunistas-count', dados.colunistas.length);
    break;

        default:
            console.warn('Página não reconhecida:', pagina);
    }
});