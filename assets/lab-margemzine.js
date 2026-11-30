const MargemZine = {
    state: {
        title: 'Manifesto Independente',
        font: 'sans', // FIX: Alterado de 'font-sans' para 'sans' para bater com o dicionário
        palette: 'pb',
        pages: [],
        activePageId: null
    },

    palettes: {
        'pb': { name: 'P&B Clássico', bg: 'bg-white', text: 'text-black', border: 'border-0', filter: 'grayscale(1)' },
        'invertido': { name: 'Noturno (Invertido)', bg: 'bg-black', text: 'text-white', border: 'border-0', filter: 'grayscale(1) invert(1)' },
        'brutal': { name: 'Brutalista (Amarelo)', bg: 'bg-[#ffcc00]', text: 'text-black', border: 'border-[8px] border-black', filter: 'grayscale(1) contrast(1.5)' },
        'punk': { name: 'Punk Rosa', bg: 'bg-[#ff00ff]', text: 'text-black', border: 'border-4 border-black border-dashed', filter: 'grayscale(1) contrast(2)' },
        'jornal': { name: 'Jornal Antigo', bg: 'bg-[#f4f0e6]', text: 'text-[#333333]', border: 'border-0', filter: 'sepia(0.6) grayscale(0.5)' }
    },

    fonts: {
        'sans': { name: 'Moderno (Inter)', class: 'font-sans' },
        'serif': { name: 'Editorial (Playfair)', class: 'font-serif' },
        'mono': { name: 'Máquina (Courier)', class: 'font-mono tracking-tighter' }
    },

    createPage(layout = 'texto', text = '') {
        return { id: 'p_' + Date.now() + Math.random().toString(36).substr(2, 5), layout, text, image: null, align: 'left' };
    },

    getActivePage() { return this.state.pages.find(p => p.id === this.state.activePageId); },
    getActiveIndex() { return this.state.pages.findIndex(p => p.id === this.state.activePageId); },

    render(container) {
        // Init State if empty
        if(this.state.pages.length === 0) {
            this.state.pages.push(this.createPage('capa', 'TÍTULO\nSubtítulo ou Autor'));
            for(let i=0; i<7; i++) this.state.pages.push(this.createPage('texto', `Conteúdo da página ${i+2}...`));
            this.state.activePageId = this.state.pages[0].id;
        }

        container.innerHTML = `
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap');
                .zine-preview-box { aspect-ratio: 1 / 1.414; }
                .zine-export-grid { width: 2246px; height: 1588px; background: white; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: 50% 50%; box-sizing: border-box; }
                .zine-export-cell { box-sizing: border-box; overflow: hidden; display: flex; flex-direction: column; border: 1px dashed #ccc; }
                .zine-export-page { width: 100%; height: 100%; box-sizing: border-box; overflow: hidden; }
                .zine-flip { transform: rotate(180deg); }
            </style>

            <div class="max-w-[1400px] mx-auto px-4 py-8 animate-fade-in" id="margem-zine">
                
                <!-- TOP BAR -->
                <div class="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-base-900 border border-base-200 dark:border-base-800 p-4 rounded-2xl shadow-sm mb-6 gap-4">
                    <div class="flex items-center gap-4 w-full md:w-auto">
                        <a href="#home" class="p-2 hover:bg-base-100 dark:hover:bg-base-800 rounded-lg"><i data-lucide="arrow-left"></i></a>
                        <input type="text" id="zine-title" class="bg-transparent text-xl font-bold border-b border-transparent hover:border-base-300 focus:border-base-900 dark:focus:border-white outline-none w-full md:w-64 transition-colors" value="${this.state.title}">
                    </div>
                    <div class="flex flex-wrap gap-2 w-full md:w-auto">
                        <label class="btn-secondary text-xs py-2 px-3 cursor-pointer">
                            <i data-lucide="upload" class="w-4 h-4"></i> Importar .zine
                            <input type="file" id="zine-import-file" accept=".zine" class="hidden">
                        </label>
                        <button id="zine-export-json" class="btn-secondary text-xs py-2 px-3"><i data-lucide="save" class="w-4 h-4"></i> Salvar Projeto</button>
                    </div>
                </div>

                <!-- 3 COLUMNS WORKSPACE -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    <!-- LEFT: Pages Manager -->
                    <div class="lg:col-span-3 form-section flex flex-col h-[700px] !p-4">
                        <div class="flex justify-between items-center mb-4">
                            <h3 class="text-xs font-bold uppercase tracking-wider text-base-500">Páginas (<span id="zine-pg-count">0</span>)</h3>
                            <button id="zine-quick-btn" class="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-2 py-1 rounded hover:opacity-80"><i data-lucide="zap" class="w-3 h-3 inline"></i> Rápido</button>
                        </div>
                        
                        <div id="zine-quick-panel" class="hidden mb-4 p-3 border border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800 rounded-lg">
                            <textarea id="zine-quick-txt" class="input-premium h-24 text-[10px]" placeholder="Cole o texto. Quebras duplas dividem páginas."></textarea>
                            <div class="flex gap-2 mt-2">
                                <button id="zine-quick-apply" class="btn-primary flex-1 text-[10px] py-1">Gerar Zine</button>
                                <button id="zine-quick-cancel" class="btn-secondary flex-1 text-[10px] py-1">Cancelar</button>
                            </div>
                        </div>

                        <div id="zine-page-list" class="flex-1 overflow-y-auto space-y-2 pr-2"></div>
                        
                        <button id="zine-add-page" class="mt-4 border-2 border-dashed border-base-300 dark:border-base-700 text-base-500 text-xs font-bold py-3 rounded-xl hover:bg-base-50 dark:hover:bg-base-800 transition-colors w-full"><i data-lucide="plus" class="w-4 h-4 inline"></i> Nova Página</button>
                    </div>

                    <!-- CENTER: Editor -->
                    <div class="lg:col-span-5 form-section flex flex-col h-[700px] !p-5 relative">
                        <div class="absolute top-4 right-4 text-[10px] font-bold bg-base-100 dark:bg-base-800 px-2 py-1 rounded">Editando Pág <span id="zine-lbl-curr"></span></div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-base-500 mb-6">Composição</h3>
                        
                        <div class="space-y-5 flex-1 overflow-y-auto pr-2">
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-[10px] font-semibold mb-1 text-base-500">Layout da Página</label>
                                    <select id="zine-page-layout" class="input-premium py-2 text-xs">
                                        <option value="capa">Capa (Título Grande)</option>
                                        <option value="texto">Página de Texto</option>
                                        <option value="imagem">Imagem Total</option>
                                        <option value="misto">Misto (Img Topo, Txt Fundo)</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="block text-[10px] font-semibold mb-1 text-base-500">Alinhamento do Texto</label>
                                    <select id="zine-page-align" class="input-premium py-2 text-xs">
                                        <option value="left">Esquerda</option>
                                        <option value="center">Centro</option>
                                        <option value="right">Direita</option>
                                        <option value="justify">Justificado</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div>
                                <label class="block text-[10px] font-semibold mb-1 text-base-500">Conteúdo Textual</label>
                                <textarea id="zine-page-text" class="input-premium h-40 resize-y text-sm"></textarea>
                            </div>

                            <div>
                                <label class="block text-[10px] font-semibold mb-1 text-base-500">Mídia / Imagem</label>
                                <label class="flex flex-col items-center justify-center h-12 w-full bg-base-50 dark:bg-base-900/50 border border-dashed border-base-300 dark:border-base-700 rounded-xl cursor-pointer hover:bg-base-100 transition-colors">
                                    <span class="text-xs font-medium text-base-500" id="zine-lbl-img">Upload de Imagem Local</span>
                                    <input type="file" id="zine-page-img" accept="image/*" class="hidden">
                                </label>
                                <button id="zine-remove-img" class="text-[10px] text-red-500 mt-2 hidden hover:underline"><i data-lucide="trash" class="w-3 h-3 inline"></i> Remover Imagem</button>
                            </div>
                        </div>
                        
                        <div class="pt-4 border-t border-base-200 dark:border-base-800 mt-auto">
                            <button id="zine-remix-btn" class="btn-secondary w-full py-2 text-xs"><i data-lucide="shuffle" class="w-4 h-4"></i> Remixar Layout da Página</button>
                        </div>
                    </div>

                    <!-- RIGHT: Global & Preview -->
                    <div class="lg:col-span-4 form-section flex flex-col h-[700px] !p-4 bg-base-100 dark:bg-base-950">
                        <div class="grid grid-cols-2 gap-2 mb-4">
                            <div>
                                <label class="block text-[10px] font-bold uppercase text-base-500 mb-1">Paleta (Zine)</label>
                                <select id="zine-global-palette" class="input-premium py-1.5 text-[11px]"></select>
                            </div>
                            <div>
                                <label class="block text-[10px] font-bold uppercase text-base-500 mb-1">Fonte (Zine)</label>
                                <select id="zine-global-font" class="input-premium py-1.5 text-[11px]"></select>
                            </div>
                        </div>

                        <div class="flex-1 flex items-center justify-center relative overflow-hidden bg-base-200 dark:bg-base-900 rounded-xl p-4 shadow-inner mb-4">
                            <div id="zine-live-preview" class="zine-preview-box w-full max-w-[280px] shadow-premium relative bg-white"></div>
                        </div>

                        <div class="space-y-2 mt-auto">
                            <button id="zine-export-pdf-folha" class="btn-primary w-full py-2.5 text-xs"><i data-lucide="file-symlink" class="w-4 h-4"></i> PDF 1-Folha (8 Págs Dobrável)</button>
                            <button id="zine-export-pdf-seq" class="btn-secondary w-full py-2.5 text-xs"><i data-lucide="files" class="w-4 h-4"></i> PDF Sequencial (A5 Digital)</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Area de renderizacao offscreen -->
            <div id="zine-offscreen" class="hidden absolute top-[-9999px] left-[-9999px]"></div>
        `;
    },

    init() {
        const el = id => document.getElementById(id);
        
        // Populate Globals
        el('zine-global-palette').innerHTML = Object.entries(this.palettes).map(([k,v]) => `<option value="${k}">${v.name}</option>`).join('');
        el('zine-global-font').innerHTML = Object.entries(this.fonts).map(([k,v]) => `<option value="${k}">${v.name}</option>`).join('');
        
        el('zine-title').addEventListener('input', e => this.state.title = e.target.value);
        el('zine-global-palette').value = this.state.palette;
        el('zine-global-font').value = this.state.font;
        
        el('zine-global-palette').addEventListener('change', e => { this.state.palette = e.target.value; this.renderPreview(); });
        el('zine-global-font').addEventListener('change', e => { this.state.font = e.target.value; this.renderPreview(); });

        // Add Page
        el('zine-add-page').addEventListener('click', () => {
            const p = this.createPage();
            this.state.pages.push(p);
            this.state.activePageId = p.id;
            this.renderPageList();
            this.loadEditor();
        });

        // Editor Bindings (Input Event -> Direct Preview Render)
        el('zine-page-text').addEventListener('input', e => { const p = this.getActivePage(); if(p){ p.text = e.target.value; this.renderPreview(); } });
        el('zine-page-layout').addEventListener('change', e => { const p = this.getActivePage(); if(p){ p.layout = e.target.value; this.renderPreview(); } });
        el('zine-page-align').addEventListener('change', e => { const p = this.getActivePage(); if(p){ p.align = e.target.value; this.renderPreview(); } });
        
        el('zine-page-img').addEventListener('change', e => {
            const f = e.target.files[0]; if(!f) return;
            const r = new FileReader();
            r.onload = ev => { 
                const p = this.getActivePage(); 
                if(p) { p.image = ev.target.result; this.loadEditor(); }
            };
            r.readAsDataURL(f);
            el('zine-page-img').value = '';
        });

        el('zine-remove-img').addEventListener('click', () => { const p = this.getActivePage(); if(p) { p.image = null; this.loadEditor(); } });

        el('zine-remix-btn').addEventListener('click', () => {
            const p = this.getActivePage();
            if(p) {
                const layouts = ['capa', 'texto', 'imagem', 'misto'];
                const aligns = ['left', 'center', 'right', 'justify'];
                p.layout = layouts[Math.floor(Math.random() * layouts.length)];
                p.align = aligns[Math.floor(Math.random() * aligns.length)];
                this.loadEditor();
            }
        });

        // Zine Rápido
        el('zine-quick-btn').addEventListener('click', () => el('zine-quick-panel').classList.toggle('hidden'));
        el('zine-quick-cancel').addEventListener('click', () => el('zine-quick-panel').classList.add('hidden'));
        el('zine-quick-apply').addEventListener('click', () => {
            const txt = el('zine-quick-txt').value.trim();
            if(!txt) return;
            const blocks = txt.split(/\n\s*\n/).filter(b => b.trim()); // Split by double enter
            this.state.pages = blocks.map((b, i) => this.createPage(i === 0 ? 'capa' : 'texto', b));
            if(this.state.pages.length > 0) {
                this.state.pages[0].align = 'center';
                this.state.activePageId = this.state.pages[0].id;
            }
            el('zine-quick-panel').classList.add('hidden');
            el('zine-quick-txt').value = '';
            this.renderPageList();
            this.loadEditor();
            ToastManager.show('Zine Rápido gerado!', 'success');
        });

        // Export/Import JSON
        el('zine-export-json').addEventListener('click', () => {
            const data = JSON.stringify(this.state);
            const blob = new Blob([data], {type: 'application/json'});
            const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
            link.download = `${this.state.title.replace(/\s+/g,'-')}.zine`;
            link.click(); ToastManager.show('Projeto .zine exportado.', 'success');
        });
        
        el('zine-import-file').addEventListener('change', e => {
            const f = e.target.files[0]; if(!f) return;
            const r = new FileReader();
            r.onload = ev => {
                try {
                    this.state = JSON.parse(ev.target.result);
                    if(!this.state.pages || this.state.pages.length === 0) throw new Error();
                    el('zine-title').value = this.state.title || 'Zine';
                    el('zine-global-palette').value = this.state.palette;
                    el('zine-global-font').value = this.state.font;
                    this.state.activePageId = this.state.pages[0].id;
                    this.renderPageList(); this.loadEditor();
                    ToastManager.show('Projeto carregado.', 'success');
                } catch(err) { ToastManager.show('Arquivo inválido ou corrompido.', 'error'); }
            };
            r.readAsText(f);
            el('zine-import-file').value = '';
        });

        // Exports PDF
        el('zine-export-pdf-folha').addEventListener('click', () => this.exportPDF(true));
        el('zine-export-pdf-seq').addEventListener('click', () => this.exportPDF(false));

        // Initial Renders
        this.renderPageList();
        this.loadEditor();
        window.lucide?.createIcons();
    },

    // --- RENDER UPDATERS ---
    
    renderPageList() {
        const el = document.getElementById('zine-page-list');
        document.getElementById('zine-pg-count').innerText = this.state.pages.length;
        
        el.innerHTML = this.state.pages.map((p, i) => `
            <div class="flex items-center justify-between p-2 rounded-lg border transition-all cursor-pointer ${p.id === this.state.activePageId ? 'border-base-900 bg-base-100 dark:border-white dark:bg-base-800' : 'border-base-200 dark:border-base-800 hover:border-base-400'}" onclick="window.margemZineSetPage('${p.id}')">
                <div class="flex items-center gap-2 overflow-hidden">
                    <span class="text-[10px] font-bold w-4 text-base-400">${i+1}</span>
                    <span class="text-xs truncate max-w-[80px] font-medium">${p.layout.toUpperCase()}</span>
                </div>
                <div class="flex gap-1" onclick="event.stopPropagation()">
                    <button class="p-1 hover:text-blue-500" onclick="window.margemZineMove(${i}, -1)"><i data-lucide="arrow-up" class="w-3 h-3"></i></button>
                    <button class="p-1 hover:text-blue-500" onclick="window.margemZineMove(${i}, 1)"><i data-lucide="arrow-down" class="w-3 h-3"></i></button>
                    <button class="p-1 hover:text-green-500" onclick="window.margemZineDup('${p.id}')"><i data-lucide="copy" class="w-3 h-3"></i></button>
                    <button class="p-1 hover:text-red-500" onclick="window.margemZineDel('${p.id}')"><i data-lucide="trash" class="w-3 h-3"></i></button>
                </div>
            </div>
        `).join('');
        window.lucide?.createIcons();

        // Window Helpers
        window.margemZineSetPage = (id) => { this.state.activePageId = id; this.renderPageList(); this.loadEditor(); };
        window.margemZineMove = (index, dir) => {
            if(index + dir < 0 || index + dir >= this.state.pages.length) return;
            const temp = this.state.pages[index];
            this.state.pages[index] = this.state.pages[index + dir];
            this.state.pages[index + dir] = temp;
            this.renderPageList(); this.renderPreview();
        };
        window.margemZineDup = (id) => {
            const p = this.state.pages.find(x => x.id === id);
            const np = JSON.parse(JSON.stringify(p)); np.id = 'p_' + Date.now();
            this.state.pages.push(np); this.state.activePageId = np.id;
            this.renderPageList(); this.loadEditor();
        };
        window.margemZineDel = (id) => {
            if(this.state.pages.length === 1) return ToastManager.show('O zine deve ter pelo menos 1 página.', 'error');
            this.state.pages = this.state.pages.filter(x => x.id !== id);
            if(this.state.activePageId === id) this.state.activePageId = this.state.pages[0].id;
            this.renderPageList(); this.loadEditor();
        };
    },

    loadEditor() {
        const p = this.getActivePage();
        if(!p) return;
        
        document.getElementById('zine-lbl-curr').innerText = this.getActiveIndex() + 1;
        document.getElementById('zine-page-text').value = p.text;
        document.getElementById('zine-page-layout').value = p.layout;
        document.getElementById('zine-page-align').value = p.align;
        
        if(p.image) {
            document.getElementById('zine-lbl-img').innerText = "Imagem Adicionada (Toque para trocar)";
            document.getElementById('zine-remove-img').classList.remove('hidden');
        } else {
            document.getElementById('zine-lbl-img').innerText = "Upload de Imagem Local";
            document.getElementById('zine-remove-img').classList.add('hidden');
        }
        this.renderPreview();
    },

    generatePageHTML(page) {
        const pal = this.palettes[this.state.palette];
        const fontClass = this.fonts[this.state.font].class;
        
        let content = '';
        const txt = page.text.replace(/\n/g, '<br>');

        if (page.layout === 'capa') {
            content = `<div class="flex flex-col items-center justify-center h-full text-center p-6 box-border">
                <h1 class="text-3xl font-black uppercase leading-tight">${page.text.split('\n')[0] || 'TÍTULO'}</h1>
                <p class="mt-4 text-sm font-medium opacity-80">${page.text.split('\n').slice(1).join('<br>')}</p>
            </div>`;
        } else if (page.layout === 'texto') {
            content = `<div class="p-6 text-${page.align} text-[10px] leading-relaxed box-border h-full overflow-hidden" style="white-space:pre-wrap;">${txt}</div>`;
        } else if (page.layout === 'imagem') {
            const imgHtml = page.image ? `<img src="${page.image}" class="w-full h-full object-cover" style="filter: ${pal.filter};">` : `<div class="flex items-center justify-center h-full opacity-20"><p>Sem Imagem</p></div>`;
            content = `<div class="w-full h-full">${imgHtml}</div>`;
        } else if (page.layout === 'misto') {
            const imgHtml = page.image ? `<img src="${page.image}" class="w-full h-full object-cover" style="filter: ${pal.filter};">` : `<div class="flex items-center justify-center h-full opacity-20 border-b border-inherit"><p>Sem Imagem</p></div>`;
            content = `<div class="flex flex-col h-full box-border">
                <div class="h-[45%] w-full flex-shrink-0">${imgHtml}</div>
                <div class="h-[55%] p-4 text-${page.align} text-[10px] leading-relaxed overflow-hidden" style="white-space:pre-wrap;">${txt}</div>
            </div>`;
        }
        
        return `<div class="w-full h-full ${pal.bg} ${pal.text} ${fontClass} border box-border ${pal.border} relative overflow-hidden">${content}</div>`;
    },

    renderPreview() {
        const p = this.getActivePage();
        if(!p) return;
        document.getElementById('zine-live-preview').innerHTML = this.generatePageHTML(p);
    },

    // --- PDF EXPORT ENGINE ---
    async exportPDF(isBooklet) {
        if(isBooklet && this.state.pages.length !== 8) {
            return ToastManager.show(`O modo 1-Folha Dobrável requer exatamente 8 páginas. O seu tem ${this.state.pages.length}.`, 'error');
        }

        const btnId = isBooklet ? 'zine-export-pdf-folha' : 'zine-export-pdf-seq';
        const btn = document.getElementById(btnId);
        const originalHtml = btn.innerHTML;
        btn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Gerando Alta Resolução...`; btn.disabled = true; window.lucide?.createIcons();

        try {
            const offscreen = document.getElementById('zine-offscreen');
            const { PDFDocument } = PDFLib;
            const pdfDoc = await PDFDocument.create();

            if (isBooklet) {
                // Modo 8-Pages A4 Imposition (2246x1588 high res grid)
                const gridHtml = `
                    <div class="zine-export-grid">
                        <div class="zine-export-cell zine-flip">${this.generatePageHTML(this.state.pages[4])}</div> <!-- Pág 5 invertida -->
                        <div class="zine-export-cell zine-flip">${this.generatePageHTML(this.state.pages[3])}</div> <!-- Pág 4 invertida -->
                        <div class="zine-export-cell zine-flip">${this.generatePageHTML(this.state.pages[2])}</div> <!-- Pág 3 invertida -->
                        <div class="zine-export-cell zine-flip">${this.generatePageHTML(this.state.pages[1])}</div> <!-- Pág 2 invertida -->
                        <div class="zine-export-cell">${this.generatePageHTML(this.state.pages[5])}</div> <!-- Pág 6 -->
                        <div class="zine-export-cell">${this.generatePageHTML(this.state.pages[6])}</div> <!-- Pág 7 -->
                        <div class="zine-export-cell">${this.generatePageHTML(this.state.pages[7])}</div> <!-- Pág 8 -->
                        <div class="zine-export-cell">${this.generatePageHTML(this.state.pages[0])}</div> <!-- Pág 1 -->
                    </div>
                `;
                offscreen.innerHTML = gridHtml; offscreen.classList.remove('hidden');
                await new Promise(r => setTimeout(r, 300)); // wait dom
                
                const canvas = await html2canvas(offscreen.firstElementChild, { scale: 1, useCORS: true, backgroundColor: '#ffffff' });
                const imgData = canvas.toDataURL('image/jpeg', 0.95);
                
                const page = pdfDoc.addPage([841.89, 595.28]); // A4 Landscape Pts
                const image = await pdfDoc.embedJpg(imgData);
                page.drawImage(image, { x: 0, y: 0, width: 841.89, height: 595.28 });
                
            } else {
                // Modo Sequencial (A5)
                for(const p of this.state.pages) {
                    offscreen.innerHTML = `<div style="width: 561px; height: 794px; background: white;">${this.generatePageHTML(p)}</div>`;
                    offscreen.classList.remove('hidden');
                    await new Promise(r => setTimeout(r, 100)); // micro pause to ensure paint
                    
                    const canvas = await html2canvas(offscreen.firstElementChild, { scale: 1.5, useCORS: true, backgroundColor: '#ffffff' });
                    const imgData = canvas.toDataURL('image/jpeg', 0.95);
                    
                    const page = pdfDoc.addPage([419.53, 595.28]); // A5 Portrait Pts
                    const image = await pdfDoc.embedJpg(imgData);
                    page.drawImage(image, { x: 0, y: 0, width: 419.53, height: 595.28 });
                }
            }

            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
            link.download = `${this.state.title.replace(/\s+/g,'-')}-${isBooklet?'1Folha':'Digital'}.pdf`; link.click();
            ToastManager.show('Publicação exportada!', 'success');

        } catch (err) {
            console.error(err); ToastManager.show('Erro ao processar as páginas.', 'error');
        } finally {
            document.getElementById('zine-offscreen').innerHTML = '';
            document.getElementById('zine-offscreen').classList.add('hidden');
            btn.innerHTML = originalHtml; btn.disabled = false; window.lucide?.createIcons();
        }
    }
};

// ==========================================
// 3, 4, 5, 6, 7 e 8 (Documenta, PDF, Certifica, Imagem, Texto, QR e Sorteador MANTIDOS)
// ==========================================


document.addEventListener('DOMContentLoaded',()=>{try{ThemeManager.init();MargemZine.render(document.getElementById('app-view'));MargemZine.init();window.lucide?.createIcons()}catch(e){console.error(e);document.getElementById('app-view').textContent='Não foi possível iniciar a ferramenta. Recarregue a página e confira sua conexão.'}});