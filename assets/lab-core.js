// ==========================================
// BANCA CRIATIVA CORE & UTILS
// ==========================================
const AppState = { currentRoute: '' };

const ThemeManager = {
    init() {
        let isDark=false;try{isDark=(JSON.parse(localStorage.getItem('banca-theme'))||localStorage.getItem('banca_theme')||'light')==='dark'}catch{}
        this.setTheme(isDark);
        document.querySelectorAll('.theme-toggle').forEach(btn => btn.addEventListener('click', () => this.toggle()));
    },
    toggle() { this.setTheme(!document.documentElement.classList.contains('dark')); },
    setTheme(isDark) {
        if(isDark) { document.documentElement.classList.add('dark'); try{localStorage.setItem('banca_theme','dark');localStorage.setItem('banca-theme',JSON.stringify('dark'))}catch{} } 
        else { document.documentElement.classList.remove('dark'); try{localStorage.setItem('banca_theme','light');localStorage.setItem('banca-theme',JSON.stringify('light'))}catch{} }
    }
};

const ToastManager = {
    show(msg, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        const colors = {
            success: 'bg-base-900 dark:bg-base-100 text-base-50 dark:text-base-900',
            error: 'bg-red-500 text-white',
            info: 'bg-base-800 text-white'
        };
        toast.className = `flex items-center px-4 py-3 rounded-xl shadow-lg transition-all duration-300 translate-y-10 opacity-0 pointer-events-auto ${colors[type]}`;
        toast.textContent = msg;toast.setAttribute('role',type==='error'?'alert':'status');
        container.appendChild(toast);
        requestAnimationFrame(() => toast.classList.remove('translate-y-10', 'opacity-0'));
        setTimeout(() => { toast.classList.add('translate-y-10', 'opacity-0'); setTimeout(() => toast.remove(), 300); }, 3000);
    }
};

const SharedUI = {
    layout(id, title, desc, mainContent, sideContent = null) {
        return `
            <div class="max-w-6xl mx-auto px-6 py-12 bc-workspace" id="${id}">
                <div class="mb-10 bc-tool-heading">
                    <a href="ferramentas.html" class="inline-flex items-center text-sm font-medium text-base-500 hover:text-base-900 dark:hover:text-base-50 mb-6 transition-colors">
                        <i data-lucide="arrow-left" class="w-4 h-4 mr-2"></i> Explorar Ferramentas
                    </a>
                    <div class="bc-lab-kicker"><i data-lucide="layers" class="w-4 h-4"></i> Banca / Laboratório criativo</div><h1 class="text-3xl font-bold mb-2">${title}</h1>
                    <p class="text-base-500 text-sm max-w-xl">${desc}</p>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 bc-editor-grid">
                    <div class="lg:col-span-${sideContent ? '7' : '12'} space-y-6 bc-editor-controls">${mainContent}</div>
                    ${sideContent ? `<div class="lg:col-span-5 flex flex-col gap-6 bc-editor-preview">${sideContent}</div>` : ''}
                </div>
            </div>
        `;
    }
};

const toolsData = [
    { id: "qrstudio", name: "QR Studio", description: "QR Codes premium vetoriais com controle de cores, logos e exportação avançada.", category: "Design", icon: "qr-code", hash: "#qrstudio", featured: true },
    { id: "margemzine", name: "Criador de Zines", description: "Editor rápido de livretos e manifestos artísticos dobráveis (Formato 8 páginas).", category: "Publicação", icon: "book-open", hash: "#margemzine" },
    { id: "certifica", name: "Certifica", description: "Gerador profissional de certificados com suporte a lote (CSV), QR Code e assinaturas.", category: "Documentos", icon: "award", hash: "#certifica", featured: true },
    { id: "documenta", name: "Documenta", description: "Criação rápida de contratos, recibos e termos com smart fields automáticos.", category: "Documentos", icon: "file-text", hash: "#documenta" },
    { id: "texto", name: "Texto", description: "Ferramentas essenciais: contadores, formatadores, extratores e limpadores.", category: "Produtividade", icon: "type", hash: "#texto" },
    { id: "pdf", name: "PDF", description: "Motor de processamento PDF local. Junte múltiplos arquivos instantaneamente.", category: "Documentos", icon: "file", hash: "#pdf" },
    { id: "imagem", name: "Editor de Imagens", description: "Conversor e compressor rápido de imagens direto no navegador.", category: "Design", icon: "image", hash: "#imagem" },
    { id: "sorteador", name: "Sorteador", description: "Motor justo para decisões aleatórias, nomes, números e grupos.", category: "Produtividade", icon: "dices", hash: "#sorteador" }
];


// ==========================================
// 1. QR STUDIO (Preservado)
// ==========================================

;document.addEventListener('DOMContentLoaded',()=>{
  const page=location.pathname.split('/').pop(),title=document.querySelector('#app-view h1')?.textContent;
  if(title&&/^lab-[a-z-]+\.html$/.test(page)){try{const history=JSON.parse(localStorage.getItem('banca-recent'))||[];localStorage.setItem('banca-recent',JSON.stringify([{url:page,title},...history.filter(x=>x.url!==page)].slice(0,6)))}catch{}}
  const load=(url,next)=>{const s=document.createElement('script');s.src=url;s.onload=next;s.onerror=next;document.head.append(s)};load('assets/institutional.js',()=>load('assets/experience.js',()=>{}));
});

