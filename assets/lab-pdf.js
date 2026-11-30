const PDFTool = {
    state: {
        view: 'menu', // menu | lab | img2pdf
        files: [],    // Stores parsed PDFDocuments { id, name, doc }
        pages: [],    // Virtual pages { id, fileId, originalIndex, rotation, selected }
        imgFiles: []  // For Img2PDF { id, file, url }
    },

    render(container) {
        container.innerHTML = `
            <div class="max-w-6xl mx-auto px-6 py-12 animate-fade-in" id="pdf-toolkit">
                <div class="mb-10">
                    <a href="#home" class="inline-flex items-center text-sm font-medium text-base-500 hover:text-base-900 dark:hover:text-base-50 mb-6 transition-colors"><i data-lucide="arrow-left" class="w-4 h-4 mr-2"></i> Explorar Ferramentas</a>
                    <h1 class="text-3xl font-bold mb-2">PDF Toolkit</h1>
                    <p class="text-base-500 text-sm max-w-xl">Edite estruturalmente, junte, divida, organize páginas ou converta arquivos 100% no seu navegador, sem limites.</p>
                </div>
                <div id="pdf-dynamic-view"></div>
            </div>
        `;
    },

    init() {
        this.state = { view: 'menu', files: [], pages: [], imgFiles: [] }; // reset
        this.renderView();
    },

    renderView() {
        const viewContainer = document.getElementById('pdf-dynamic-view');
        if (this.state.view === 'menu') {
            viewContainer.innerHTML = this.htmlMenu();
            this.bindMenu();
        } else if (this.state.view === 'lab') {
            viewContainer.innerHTML = this.htmlLab();
            this.bindLab();
            this.updateLabUI();
        } else if (this.state.view === 'img2pdf') {
            viewContainer.innerHTML = this.htmlImg2Pdf();
            this.bindImg2Pdf();
        }
        window.lucide?.createIcons();
    },

    // --- VIEWS HTML ---
    htmlMenu() {
        return `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- PDF LAB -->
                <div class="form-section group cursor-pointer hover:border-base-900 dark:hover:border-white transition-colors" id="btn-goto-lab">
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 bg-base-100 dark:bg-base-900 rounded-xl flex items-center justify-center text-base-900 dark:text-white"><i data-lucide="layout-grid"></i></div>
                        <div><h3 class="text-lg font-bold">PDF Lab (Organizador)</h3><p class="text-xs text-base-500">A ferramenta principal.</p></div>
                    </div>
                    <p class="text-sm text-base-600 dark:text-base-400">Adicione múltiplos PDFs em uma <b>Área de Trabalho</b>. Arraste páginas, junte arquivos, exclua, duplique e gire páginas individualmente.</p>
                    <div class="mt-4 flex gap-2">
                        <span class="text-[10px] bg-base-100 dark:bg-base-800 px-2 py-1 rounded font-medium">Juntar</span>
                        <span class="text-[10px] bg-base-100 dark:bg-base-800 px-2 py-1 rounded font-medium">Dividir / Extrair</span>
                        <span class="text-[10px] bg-base-100 dark:bg-base-800 px-2 py-1 rounded font-medium">Girar</span>
                    </div>
                </div>

                <!-- IMAGEM PARA PDF -->
                <div class="form-section group cursor-pointer hover:border-base-900 dark:hover:border-white transition-colors" id="btn-goto-img">
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 bg-base-100 dark:bg-base-900 rounded-xl flex items-center justify-center text-base-900 dark:text-white"><i data-lucide="image"></i></div>
                        <div><h3 class="text-lg font-bold">Imagens → PDF</h3><p class="text-xs text-base-500">Conversão de formatos.</p></div>
                    </div>
                    <p class="text-sm text-base-600 dark:text-base-400">Selecione múltiplas imagens (JPG, PNG) e crie um único arquivo PDF. Ideal para digitalizações e fotos de documentos.</p>
                    <div class="mt-4 flex gap-2">
                        <span class="text-[10px] bg-base-100 dark:bg-base-800 px-2 py-1 rounded font-medium">JPG para PDF</span>
                        <span class="text-[10px] bg-base-100 dark:bg-base-800 px-2 py-1 rounded font-medium">Escaneamento Virtual</span>
                    </div>
                </div>
            </div>
        `;
    },

    htmlLab() {
        return `
            <div class="flex flex-col gap-6">
                <!-- Toolbar -->
                <div class="flex flex-col md:flex-row justify-between items-center gap-4 bg-base-50 dark:bg-base-900/40 p-4 rounded-xl border border-base-200 dark:border-base-800">
                    <div class="flex items-center gap-2">
                        <button id="lab-btn-back" class="p-2 hover:bg-base-200 dark:hover:bg-base-800 rounded-lg"><i data-lucide="arrow-left" class="w-5 h-5"></i></button>
                        <h2 class="font-bold text-sm uppercase tracking-wider ml-2 border-l-2 border-base-300 pl-3">Área de Trabalho</h2>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <label class="btn-secondary !w-auto !py-2 cursor-pointer text-xs">
                            <i data-lucide="file-plus" class="w-4 h-4"></i> Adicionar PDF
                            <input type="file" id="lab-input-pdf" accept="application/pdf" multiple class="hidden">
                        </label>
                        <button id="lab-btn-export" class="btn-primary !w-auto !py-2 text-xs disabled:opacity-50"><i data-lucide="download" class="w-4 h-4"></i> Exportar Tudo (${this.state.pages.length} págs)</button>
                        <button id="lab-btn-export-sel" class="btn-primary !w-auto !py-2 text-xs !bg-blue-600 dark:!bg-blue-500 hidden"><i data-lucide="scissors" class="w-4 h-4"></i> Extrair Selecionadas</button>
                    </div>
                </div>

                <!-- Painel Principal -->
                <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <!-- Arquivos Carregados (Sidebar) -->
                    <div class="lg:col-span-1 form-section !p-4">
                        <h3 class="text-xs font-bold uppercase text-base-500 mb-4">Arquivos Base</h3>
                        <div id="lab-files-list" class="space-y-2"></div>
                        <p class="text-[10px] text-base-400 mt-4 leading-relaxed border-t border-base-200 pt-4">Os PDFs carregados são desmembrados em páginas na área ao lado. Você pode misturar as páginas livremente.</p>
                    </div>

                    <!-- Editor de Páginas (Canvas de Trabalho) -->
                    <div class="lg:col-span-3 form-section !p-4 flex flex-col bg-base-50 dark:bg-base-950 min-h-[500px]">
                        
                        <!-- Page Actions Bar -->
                        <div class="flex justify-between items-center mb-4 pb-2 border-b border-base-200 dark:border-base-800">
                            <div class="flex gap-2 items-center">
                                <button id="lab-act-selectall" class="text-[10px] font-semibold text-base-500 hover:text-base-900 dark:hover:text-white px-2 py-1">Selecionar Tudo</button>
                                <span class="text-base-300">|</span>
                                <span id="lab-sel-count" class="text-[10px] font-bold text-blue-500">0 selecionadas</span>
                            </div>
                            <div class="flex gap-2">
                                <button id="lab-act-rotate" class="p-1.5 bg-white dark:bg-base-900 border border-base-200 dark:border-base-800 rounded shadow-sm hover:border-base-400 disabled:opacity-30" disabled title="Girar Selecionadas"><i data-lucide="rotate-cw" class="w-4 h-4"></i></button>
                                <button id="lab-act-dup" class="p-1.5 bg-white dark:bg-base-900 border border-base-200 dark:border-base-800 rounded shadow-sm hover:border-base-400 disabled:opacity-30" disabled title="Duplicar Selecionadas"><i data-lucide="copy" class="w-4 h-4"></i></button>
                                <button id="lab-act-del" class="p-1.5 bg-white dark:bg-base-900 border border-base-200 dark:border-base-800 rounded shadow-sm text-red-500 hover:border-red-400 disabled:opacity-30" disabled title="Excluir Selecionadas"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                            </div>
                        </div>

                        <!-- Page Grid -->
                        <div id="lab-pages-grid" class="flex-1 flex flex-wrap content-start gap-4 overflow-y-auto p-2">
                            ${this.state.pages.length === 0 ? `<div class="w-full h-full flex flex-col items-center justify-center opacity-40"><i data-lucide="file-dashed" class="w-12 h-12 mb-3"></i><p class="text-sm">Nenhum PDF adicionado.</p></div>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    htmlImg2Pdf() {
        return `
            <div class="form-section space-y-6 max-w-3xl mx-auto">
                <div class="flex items-center gap-2 mb-4 border-b border-base-200 pb-4">
                    <button id="img-btn-back" class="p-1 hover:bg-base-200 rounded-lg"><i data-lucide="arrow-left" class="w-5 h-5"></i></button>
                    <h2 class="font-bold text-sm uppercase tracking-wider">Imagens para PDF</h2>
                </div>
                
                <label class="flex flex-col items-center justify-center h-32 w-full bg-base-50 dark:bg-base-900/50 border-2 border-dashed border-base-300 dark:border-base-700 rounded-xl cursor-pointer hover:bg-base-100 transition-colors">
                    <i data-lucide="image-plus" class="w-8 h-8 mb-2 text-base-400"></i>
                    <span class="text-sm font-medium">Selecionar Imagens (JPG, PNG)</span>
                    <input type="file" id="img-input-files" accept="image/png, image/jpeg" multiple class="hidden">
                </label>
                
                <div id="img-list" class="grid grid-cols-4 sm:grid-cols-6 gap-3"></div>

                <div class="grid grid-cols-2 gap-4 pt-4 border-t border-base-200">
                    <button id="img-btn-clear" class="btn-secondary w-full">Limpar Lista</button>
                    <button id="img-btn-export" class="btn-primary w-full disabled:opacity-50" disabled><i data-lucide="file-text"></i> Gerar PDF A4</button>
                </div>
            </div>
        `;
    },

    // --- CONTROLLERS ---

    bindMenu() {
        document.getElementById('btn-goto-lab').addEventListener('click', () => { this.state.view = 'lab'; this.renderView(); });
        document.getElementById('btn-goto-img').addEventListener('click', () => { this.state.view = 'img2pdf'; this.renderView(); });
    },

    bindLab() {
        const el = id => document.getElementById(id);
        
        el('lab-btn-back').addEventListener('click', () => { this.state.view = 'menu'; this.renderView(); });
        
        el('lab-input-pdf').addEventListener('change', async (e) => {
            const files = Array.from(e.target.files);
            if(files.length === 0) return;
            
            const btn = el('lab-btn-export');
            const originalText = btn.innerHTML;
            btn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Processando...`; btn.disabled = true; window.lucide?.createIcons();

            try {
                const { PDFDocument } = PDFLib;
                for (const file of files) {
                    const arrayBuffer = await file.arrayBuffer();
                    const pdfDoc = await PDFDocument.load(arrayBuffer);
                    const pageCount = pdfDoc.getPageCount();
                    const fileId = 'file_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
                    
                    this.state.files.push({ id: fileId, name: file.name, doc: pdfDoc });
                    
                    // Populate virtual pages
                    for(let i = 0; i < pageCount; i++) {
                        this.state.pages.push({ id: 'pg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5), fileId: fileId, originalIndex: i, rotation: 0, selected: false });
                    }
                }
            } catch (err) {
                console.error(err); ToastManager.show('Erro ao ler um dos PDFs. Pode estar corrompido ou protegido por senha.', 'error');
            }
            
            el('lab-input-pdf').value = ''; // reset
            this.updateLabUI();
        });

        // Page Actions
        el('lab-act-selectall').addEventListener('click', () => {
            const allSelected = this.state.pages.every(p => p.selected);
            this.state.pages.forEach(p => p.selected = !allSelected);
            this.updateLabUI();
        });

        el('lab-act-del').addEventListener('click', () => {
            this.state.pages = this.state.pages.filter(p => !p.selected);
            this.updateLabUI();
        });

        el('lab-act-rotate').addEventListener('click', () => {
            this.state.pages.forEach(p => { if(p.selected) p.rotation = (p.rotation + 90) % 360; });
            this.updateLabUI();
        });

        el('lab-act-dup').addEventListener('click', () => {
            const newPages = [];
            this.state.pages.forEach(p => {
                newPages.push(p);
                if(p.selected) newPages.push({ ...p, id: 'pg_' + Date.now() + '_' + Math.random().toString(36).substr(2,5), selected: false });
            });
            this.state.pages = newPages;
            this.updateLabUI();
        });

        // Exports
        el('lab-btn-export').addEventListener('click', () => this.exportLabPDF(this.state.pages));
        el('lab-btn-export-sel').addEventListener('click', () => this.exportLabPDF(this.state.pages.filter(p => p.selected)));
    },

    updateLabUI() {
        const el = id => document.getElementById(id);
        
        // 1. Render Files Sidebar
        el('lab-files-list').innerHTML = this.state.files.map((f, i) => `
            <div class="flex items-center justify-between bg-white dark:bg-base-900 border border-base-200 dark:border-base-800 p-2 rounded-lg">
                <div class="flex items-center gap-2 overflow-hidden"><div class="w-6 h-6 bg-base-100 rounded text-[10px] font-bold flex items-center justify-center shrink-0">${i+1}</div><span class="text-xs truncate font-medium">${f.name}</span></div>
            </div>
        `).join('');

        if(this.state.files.length === 0) el('lab-files-list').innerHTML = `<p class="text-xs text-base-400">Sem arquivos.</p>`;

        // 2. Render Pages Grid
        const grid = el('lab-pages-grid');
        if(this.state.pages.length === 0) {
            grid.innerHTML = `<div class="w-full h-full flex flex-col items-center justify-center opacity-40"><i data-lucide="file-dashed" class="w-12 h-12 mb-3"></i><p class="text-sm">Área Vazia.</p></div>`;
        } else {
            grid.innerHTML = this.state.pages.map((p, index) => {
                const file = this.state.files.find(f => f.id === p.fileId);
                const isSel = p.selected;
                // Simulação visual de rotação no card
                const rotStyle = `transform: rotate(${p.rotation}deg);`;
                
                return `
                    <div class="relative w-[100px] h-[141px] flex-shrink-0 cursor-pointer group select-none transition-transform hover:-translate-y-1" onclick="window.margemPdfTogglePage('${p.id}')">
                        <div class="absolute inset-0 bg-white dark:bg-base-900 border-2 rounded-lg flex flex-col items-center justify-center p-2 text-center shadow-sm transition-all overflow-hidden ${isSel ? 'border-blue-500 shadow-md ring-2 ring-blue-500/20' : 'border-base-200 dark:border-base-700'}" style="${rotStyle}">
                            <i data-lucide="file" class="w-6 h-6 text-base-300 mb-1"></i>
                            <span class="text-[9px] font-bold truncate w-full text-base-700 dark:text-base-300">${file.name}</span>
                            <span class="text-[9px] text-base-500">Pág ${p.originalIndex + 1}</span>
                        </div>
                        ${isSel ? `<div class="absolute -top-2 -right-2 bg-blue-500 text-white rounded-full p-0.5 shadow-sm z-10"><i data-lucide="check" class="w-3 h-3"></i></div>` : ''}
                        <div class="absolute bottom-1 right-1 bg-black/50 text-white text-[8px] px-1 rounded z-10">${index + 1}</div>
                    </div>
                `;
            }).join('');
        }

        // Window Helper for inline onclick
        window.margemPdfTogglePage = (id) => {
            const p = this.state.pages.find(pg => pg.id === id);
            if(p) { p.selected = !p.selected; this.updateLabUI(); }
        };

        // 3. Update Buttons State
        const selCount = this.state.pages.filter(p => p.selected).length;
        const total = this.state.pages.length;
        
        el('lab-sel-count').innerText = `${selCount} selecionadas`;
        
        const actBtns = ['lab-act-rotate', 'lab-act-dup', 'lab-act-del'];
        actBtns.forEach(id => el(id).disabled = selCount === 0);

        el('lab-btn-export').innerHTML = `<i data-lucide="download" class="w-4 h-4"></i> Exportar Tudo (${total})`;
        el('lab-btn-export').disabled = total === 0;

        if (selCount > 0) {
            el('lab-btn-export-sel').classList.remove('hidden');
            el('lab-btn-export-sel').innerHTML = `<i data-lucide="scissors" class="w-4 h-4"></i> Extrair (${selCount})`;
            el('lab-btn-export').classList.add('hidden');
        } else {
            el('lab-btn-export-sel').classList.add('hidden');
            el('lab-btn-export').classList.remove('hidden');
        }

        window.lucide?.createIcons();
    },

    async exportLabPDF(pagesArray) {
        if(pagesArray.length === 0) return;
        const btnId = pagesArray.length === this.state.pages.length ? 'lab-btn-export' : 'lab-btn-export-sel';
        const btn = document.getElementById(btnId);
        const origHtml = btn.innerHTML;
        
        btn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Gerando...`;
        btn.disabled = true; window.lucide?.createIcons();

        try {
            const { PDFDocument, degrees } = PDFLib;
            const newPdf = await PDFDocument.create();

            for (const p of pagesArray) {
                const sourcePdf = this.state.files.find(f => f.id === p.fileId).doc;
                const [copiedPage] = await newPdf.copyPages(sourcePdf, [p.originalIndex]);
                
                if (p.rotation !== 0) {
                    const currentRot = copiedPage.getRotation().angle;
                    copiedPage.setRotation(degrees(currentRot + p.rotation));
                }
                newPdf.addPage(copiedPage);
            }

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
            link.download = `Banca Criativa-Workspace-${Date.now()}.pdf`; link.click();
            ToastManager.show('PDF gerado com sucesso!', 'success');
        } catch(err) {
            console.error(err); ToastManager.show('Erro ao exportar PDF.', 'error');
        } finally {
            btn.innerHTML = origHtml; btn.disabled = false; window.lucide?.createIcons();
        }
    },

    // --- IMG 2 PDF ---
    bindImg2Pdf() {
        const el = id => document.getElementById(id);
        
        el('img-btn-back').addEventListener('click', () => { this.state.view = 'menu'; this.renderView(); });
        
        el('img-input-files').addEventListener('change', (e) => {
            Array.from(e.target.files).forEach(f => {
                this.state.imgFiles.push({ id: Date.now()+Math.random(), file: f, url: URL.createObjectURL(f) });
            });
            this.updateImgUI();
            el('img-input-files').value = '';
        });

        el('img-btn-clear').addEventListener('click', () => { this.state.imgFiles = []; this.updateImgUI(); });
        
        el('img-btn-export').addEventListener('click', async () => {
            if(this.state.imgFiles.length === 0) return;
            const btn = el('img-btn-export'); btn.innerHTML = `<i data-lucide="loader" class="animate-spin w-4 h-4"></i> Gerando...`; btn.disabled = true; window.lucide?.createIcons();
            
            try {
                const { PDFDocument } = PDFLib;
                const pdfDoc = await PDFDocument.create();
                
                for (const imgObj of this.state.imgFiles) {
                    const imgBytes = await imgObj.file.arrayBuffer();
                    let pdfImage;
                    if (imgObj.file.type === 'image/jpeg') pdfImage = await pdfDoc.embedJpg(imgBytes);
                    else if (imgObj.file.type === 'image/png') pdfImage = await pdfDoc.embedPng(imgBytes);
                    else continue;

                    const page = pdfDoc.addPage([595.28, 841.89]); // A4 Dimension
                    const scaled = pdfImage.scaleToFit(595.28, 841.89);
                    
                    page.drawImage(pdfImage, {
                        x: 595.28 / 2 - scaled.width / 2,
                        y: 841.89 / 2 - scaled.height / 2,
                        width: scaled.width,
                        height: scaled.height
                    });
                }
                
                const pdfBytes = await pdfDoc.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
                link.download = `Banca Criativa-Imagens-${Date.now()}.pdf`; link.click();
                ToastManager.show('PDF gerado!', 'success');
            } catch(e) { ToastManager.show('Erro ao criar PDF.', 'error'); } 
            finally { btn.innerHTML = `<i data-lucide="file-text"></i> Gerar PDF A4`; btn.disabled = false; window.lucide?.createIcons(); }
        });
    },

    updateImgUI() {
        const list = document.getElementById('img-list');
        list.innerHTML = this.state.imgFiles.map(img => `
            <div class="relative aspect-square border rounded-lg overflow-hidden bg-base-100 dark:bg-base-900 group">
                <img src="${img.url}" class="w-full h-full object-cover">
                <button class="absolute top-1 right-1 bg-red-500 text-white rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity" onclick="window.margemImgDel('${img.id}')"><i data-lucide="x" class="w-3 h-3"></i></button>
            </div>
        `).join('');
        
        window.margemImgDel = (id) => { this.state.imgFiles = this.state.imgFiles.filter(i => i.id !== id); this.updateImgUI(); };
        
        document.getElementById('img-btn-export').disabled = this.state.imgFiles.length === 0;
        window.lucide?.createIcons();
    }
};

// ==========================================
// 6, 7 e 8 (Texto, Imagem e Sorteador MANTIDOS IDÊNTICOS da Iteração Anterior)
// ==========================================

document.addEventListener('DOMContentLoaded',()=>{try{ThemeManager.init();PDFTool.render(document.getElementById('app-view'));PDFTool.init();window.lucide?.createIcons()}catch(e){console.error(e);document.getElementById('app-view').textContent='Não foi possível iniciar a ferramenta. Recarregue a página e confira sua conexão.'}});