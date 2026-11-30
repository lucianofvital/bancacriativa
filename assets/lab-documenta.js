const Documenta = {
    state: {
        activeTab: 'new', // 'new' | 'history'
        currentTemplateId: 'orcamento',
        formData: {},
        visualSettings: {
            style: 'classic', // classic | modern | corporate
            color: '#18181b',
            logo: null
        },
        history: JSON.parse(localStorage.getItem('margemlab_docs_history') || '[]')
    },

    templates: [
        {
            id: 'orcamento',
            name: 'Orçamento Comercial',
            category: 'Negócios',
            content: `**ORÇAMENTO DE PRESTAÇÃO DE SERVIÇOS**\n\n**1. DADOS DO CLIENTE**\nCliente: {{NOME_DO_CLIENTE}}\nDocumento: {{CPF_CNPJ_CLIENTE}}\nEndereço: {{ENDERECO_CLIENTE}}\n\n**2. DESCRIÇÃO DOS SERVIÇOS**\n{{DESCRICAO_DO_SERVICO}}\n\n**3. INVESTIMENTO E PRAZOS**\nValor Total: **R$ {{VALOR_TOTAL}}**\nCondições de Pagamento: {{FORMA_DE_PAGAMENTO}}\nValidade desta proposta: {{VALIDADE_DIAS}} dias.\nPrazo de Execução: {{PRAZO_DE_ENTREGA}}\n\n{{SE_OBSERVACOES}}\n**Observações adicionais:**\n{{OBSERVACOES}}\n{{FIM_SE}}\n\nAtenciosamente,\n\n___________________________________\n**{{NOME_DA_SUA_EMPRESA}}**\n{{SEU_TELEFONE}} | {{SEU_EMAIL}}\n{{DATA_ATUAL}}`
        },
        {
            id: 'contrato',
            name: 'Contrato Simples de Serviço',
            category: 'Jurídico',
            content: `**CONTRATO DE PRESTAÇÃO DE SERVIÇOS**\n\n**CONTRATANTE:** {{NOME_CONTRATANTE}}, inscrito no CPF/CNPJ sob o nº {{DOC_CONTRATANTE}}, residente/sediado em {{ENDERECO_CONTRATANTE}}.\n\n**CONTRATADO(A):** {{NOME_CONTRATADO}}, inscrito no CPF/CNPJ sob o nº {{DOC_CONTRATADO}}.\n\nAs partes acima identificadas têm, entre si, justo e acertado o presente Contrato de Prestação de Serviços, que se regerá pelas cláusulas a seguir:\n\n**Cláusula 1 - Objeto:** O CONTRATADO obriga-se a prestador os serviços de {{DESCRICAO_SERVICO}}.\n\n**Cláusula 2 - Valor:** Pela prestação dos serviços, a CONTRATANTE pagará o valor de **R$ {{VALOR_TOTAL}}**.\n\n**Cláusula 3 - Prazo:** O serviço será concluído até o dia {{DATA_DE_ENTREGA}}.\n\nE, por estarem de pleno acordo, assinam o presente contrato.\n\n{{CIDADE_ESTADO}}, {{DATA_ATUAL}}\n\n\n_________________________________\n{{NOME_CONTRATANTE}} (Contratante)\n\n_________________________________\n{{NOME_CONTRATADO}} (Contratado)`
        },
        {
            id: 'recibo',
            name: 'Recibo de Pagamento',
            category: 'Financeiro',
            content: `**RECIBO DE PAGAMENTO**\n\n**VALOR: R$ {{VALOR_RECEBIDO}}**\n**Nº: {{NUMERO_DO_RECIBO}}**\n\nRecebi(emos) de **{{NOME_PAGADOR}}**, CPF/CNPJ nº {{DOC_PAGADOR}}, a importância supra de R$ {{VALOR_RECEBIDO}} referente a {{REFERENCIA_DO_PAGAMENTO}}.\n\nPara maior clareza, firmo o presente recibo para que produza os seus efeitos legais.\n\n{{CIDADE_ESTADO}}, {{DATA_ATUAL}}\n\n\n___________________________________\n**{{NOME_RECEBEDOR}}**\nCPF/CNPJ: {{DOC_RECEBEDOR}}`
        },
        {
            id: 'uso_imagem',
            name: 'Autorização de Uso de Imagem',
            category: 'Legal',
            content: `**TERMO DE AUTORIZAÇÃO DE USO DE IMAGEM E VOZ**\n\nEu, **{{NOME_COMPLETO}}**, inscrito(a) no CPF sob o nº {{CPF}}, residente e domiciliado(a) em {{ENDERECO_COMPLETO}}, AUTORIZO o uso de minha imagem, bem como som de voz, em fotos ou vídeo, pelo(a) **{{NOME_DA_EMPRESA_AUTORIZADA}}**, para fins de {{FINALIDADE_DO_USO}}.\n\nA presente autorização é concedida a título gratuito, abrangendo o uso da imagem em todo território nacional e no exterior, em todas as suas modalidades e plataformas (redes sociais, sites, material impresso).\n\nPor esta ser a expressão da minha vontade, declaro que autorizo o uso acima descrito sem que nada haja a ser reclamado a título de direitos conexos à minha imagem ou a qualquer outro.\n\n{{CIDADE_ESTADO}}, {{DATA_ATUAL}}\n\n\n___________________________________\n{{NOME_COMPLETO}}`
        },
        {
            id: 'builder',
            name: '⚡ Construtor Livre (Crie o seu)',
            category: 'Avançado',
            content: `**{{TITULO_DO_SEU_DOCUMENTO}}**\n\nDigite seu próprio texto livremente aqui. Para criar campos inteligentes que você preencherá repetidas vezes, coloque o nome do campo entre duas chaves. \n\nExemplo: Eu me chamo {{MEU_NOME}} e atuo na área de {{MINHA_AREA_DE_ATUACAO}}.\n\nPara criar blocos que só aparecem se o campo for preenchido, use SE_CAMPO e FIM_SE.\n\n{{SE_MOSTRAR_RODAPE}}\nBloco opcional exibido.\n{{FIM_SE}}\n\n_______________________\nAssinatura`
        }
    ],

    // --- Core Engine: Formatter & Parser ---
    formatters: {
        cpf_cnpj: (val) => val.replace(/\D/g, '').length > 11 
            ? val.replace(/\D/g, '').replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5")
            : val.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4"),
        telefone: (val) => val.replace(/\D/g, '').replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3"),
        moeda: (val) => {
            const num = val.replace(/\D/g, '');
            if(!num) return '';
            return (parseFloat(num) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        }
    },

    extractTags(text) {
        // Encontra todas as tags normais, ignorando SE_ e FIM_SE
        const matches = [...text.matchAll(/{{(?!SE_)(?!FIM_SE)([^}]+)}}/g)].map(m => m[1]);
        return [...new Set(matches)]; // Unique
    },

    parseTemplate(text, formData) {
        let output = text;
        
        // 1. Process Conditionals: {{SE_CAMPO}} ... {{FIM_SE}}
        // Se a variável existir e não for vazia, mantém o interior. Senão, apaga.
        const condRegex = /{{SE_([^}]+)}}([\s\S]*?){{FIM_SE}}/g;
        output = output.replace(condRegex, (match, field, innerContent) => {
            const val = formData[field];
            if(val && val.trim() !== '') return innerContent.trim();
            return '';
        });

        // 2. Process Variables: {{CAMPO}}
        // Substitui quebras de linha Markdown por <br> e aplica negrito Markdown (**texto**)
        output = output.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        output = output.replace(/\n/g, '<br>');

        const varRegex = /{{(?!SE_)(?!FIM_SE)([^}]+)}}/g;
        output = output.replace(varRegex, (match, field) => {
            const val = formData[field];
            return val ? `<span class="doc-bound-value">${val}</span>` : `<span class="text-base-300 dark:text-base-700 bg-base-100 dark:bg-base-900 px-1 rounded">[${field.replace(/_/g, ' ')}]</span>`;
        });

        return output;
    },

    // --- Renderização ---
    render(container) {
        const main = `
            <!-- NAVEGAÇÃO SUPERIOR -->
            <div class="flex gap-4 border-b border-base-200 dark:border-base-800 mb-6">
                <button id="doc-tab-new" class="pb-3 text-sm font-bold border-b-2 border-base-900 dark:border-white text-base-900 dark:text-white transition-colors"><i data-lucide="file-plus" class="inline w-4 h-4 mr-1"></i> Criar Documento</button>
                <button id="doc-tab-history" class="pb-3 text-sm font-medium border-b-2 border-transparent text-base-400 hover:text-base-600 transition-colors"><i data-lucide="folder-clock" class="inline w-4 h-4 mr-1"></i> Meus Documentos (<span id="doc-history-count">0</span>)</button>
            </div>

            <!-- VIEW: NOVO DOCUMENTO -->
            <div id="doc-view-new" class="form-section space-y-6">
                
                <!-- Seleção e Estilo -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-base-50 dark:bg-base-900/40 rounded-xl border border-base-200 dark:border-base-800">
                    <div>
                        <label class="block text-[10px] font-bold text-base-500 uppercase tracking-wider mb-2">1. Escolha o Modelo</label>
                        <select id="doc-select-template" class="input-premium py-2 text-sm font-semibold"></select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-[10px] font-bold text-base-500 uppercase tracking-wider mb-2">Estilo A4</label>
                            <select id="doc-select-style" class="input-premium py-2 text-sm">
                                <option value="classic">Clássico (Serif)</option>
                                <option value="modern">Moderno (Sans)</option>
                                <option value="corporate">Corporativo (Faixa)</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold text-base-500 uppercase tracking-wider mb-2">Cor (Destaque)</label>
                            <input type="color" id="doc-color" value="#18181b" class="h-10 w-full rounded-lg cursor-pointer bg-transparent border border-base-200 p-0.5">
                        </div>
                    </div>
                </div>

                <!-- Construtor Livre (Só aparece se Template = Builder) -->
                <div id="doc-builder-area" class="hidden">
                    <label class="block text-xs font-bold text-base-500 uppercase tracking-wider mb-2">Editor de Template (Use {{TAGS}})</label>
                    <textarea id="doc-builder-source" class="input-premium h-40 font-mono text-[11px] leading-relaxed"></textarea>
                </div>

                <!-- Formulário Smart Fields -->
                <div>
                    <div class="flex justify-between items-center mb-4 border-b border-base-200 dark:border-base-800 pb-2">
                        <label class="block text-xs font-bold text-base-500 uppercase tracking-wider">2. Preencha os Dados</label>
                        <button id="doc-clear-fields" class="text-[10px] text-base-400 hover:text-red-500 transition-colors">Limpar Campos</button>
                    </div>
                    <div id="doc-smart-fields" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Campos gerados dinamicamente via parser -->
                    </div>
                </div>

                <!-- Opcional: Logo e Salvar -->
                <div class="flex flex-col md:flex-row gap-4 items-center pt-4 border-t border-base-200 dark:border-base-800">
                    <div class="flex-1 w-full">
                        <label class="flex items-center justify-center gap-2 h-12 w-full bg-white dark:bg-base-900 border border-dashed border-base-300 dark:border-base-700 rounded-xl cursor-pointer hover:bg-base-50 transition-colors">
                            <i data-lucide="image" class="w-4 h-4 text-base-400"></i>
                            <span class="text-xs font-medium" id="doc-lbl-logo">Adicionar Timbre / Logo</span>
                            <input type="file" id="doc-input-logo" accept="image/*" class="hidden">
                        </label>
                    </div>
                    <button id="doc-save-history" class="btn-secondary flex-1 py-3"><i data-lucide="save" class="w-4 h-4"></i> Salvar no Histórico</button>
                </div>
            </div>

            <!-- VIEW: HISTÓRICO -->
            <div id="doc-view-history" class="hidden space-y-4">
                <div class="form-section">
                    <p class="text-xs text-base-500 mb-6">Os documentos abaixo estão salvos apenas no seu navegador (Local Storage). Eles não foram enviados para nenhum servidor.</p>
                    <div id="doc-history-list" class="space-y-3">
                        <!-- Itens do histórico -->
                    </div>
                </div>
            </div>
        `;

        const side = `
            <div class="form-section flex flex-col h-full bg-base-100 dark:bg-base-950 p-4 md:p-6 rounded-2xl">
                <div class="flex justify-between items-center mb-4">
                    <label class="block text-[10px] font-bold text-base-500 uppercase tracking-wider">3. Pré-Visualização A4</label>
                    <button id="doc-toggle-edit" class="text-[10px] px-3 py-1.5 rounded-lg border border-base-300 dark:border-base-700 bg-white dark:bg-base-900 hover:border-base-900 transition-colors shadow-sm font-medium flex items-center gap-2"><i data-lucide="edit-3" class="w-3 h-3"></i> Revisar / Tocar no Texto</button>
                </div>
                
                <!-- CONTAINER A4 REAL -->
                <div class="w-full relative shadow-premium bg-white flex-1 overflow-hidden flex flex-col" style="aspect-ratio: 1 / 1.414; max-height: 800px;">
                    <!-- Cabecalho Corporativo Dinâmico -->
                    <div id="doc-a4-header" class="w-full h-2 flex-shrink-0"></div>
                    
                    <div class="w-full px-8 pt-8 flex justify-center flex-shrink-0">
                        <img id="doc-a4-logo" class="max-h-16 max-w-[200px] object-contain hidden" />
                    </div>

                    <!-- Corpo Editável -->
                    <div id="doc-a4-content" class="w-full flex-1 p-8 text-black text-[12px] leading-[1.8] outline-none overflow-y-auto doc-style-classic" contenteditable="false"></div>
                </div>

                <div class="grid grid-cols-2 gap-3 mt-6">
                    <button id="doc-export-pdf" class="btn-primary w-full py-3"><i data-lucide="file-down"></i> Baixar PDF</button>
                    <button id="doc-print-btn" class="btn-secondary w-full py-3"><i data-lucide="printer"></i> Imprimir</button>
                </div>
            </div>
        `;
        container.innerHTML = SharedUI.layout('documenta', 'Documenta PRO', 'Motor inteligente de documentos. Crie formulários automaticamente baseados em variáveis.', main, side);
    },

    init() {
        const el = id => document.getElementById(id);
        const today = new Date().toLocaleDateString('pt-BR');

        // Defaults inteligentes iniciais
        this.state.formData = { 'DATA_ATUAL': today, 'CIDADE_ESTADO': 'Sua Cidade/UF', 'NOME_DA_SUA_EMPRESA': 'Sua Empresa LTDA' };

        // 1. Popula os Selects
        el('doc-select-template').innerHTML = this.templates.map(t => `<option value="${t.id}">${t.category} - ${t.name}</option>`).join('');
        el('doc-history-count').innerText = this.state.history.length;

        // 2. Lógica de TABS
        const setTab = (tab) => {
            this.state.activeTab = tab;
            if(tab === 'new') {
                el('doc-tab-new').classList.replace('border-transparent', 'border-base-900'); el('doc-tab-new').classList.replace('text-base-400', 'text-base-900');
                el('doc-tab-history').classList.replace('border-base-900', 'border-transparent'); el('doc-tab-history').classList.replace('text-base-900', 'text-base-400');
                el('doc-view-new').classList.remove('hidden'); el('doc-view-history').classList.add('hidden');
            } else {
                el('doc-tab-history').classList.replace('border-transparent', 'border-base-900'); el('doc-tab-history').classList.replace('text-base-400', 'text-base-900');
                el('doc-tab-new').classList.replace('border-base-900', 'border-transparent'); el('doc-tab-new').classList.replace('text-base-900', 'text-base-400');
                el('doc-view-history').classList.remove('hidden'); el('doc-view-new').classList.add('hidden');
                renderHistory();
            }
        };
        el('doc-tab-new').addEventListener('click', () => setTab('new'));
        el('doc-tab-history').addEventListener('click', () => setTab('history'));

        // 3. Engine de Geração de Formulário (O Core)
        const rebuildForm = () => {
            const tplId = el('doc-select-template').value;
            this.state.currentTemplateId = tplId;
            let sourceContent = '';

            if (tplId === 'builder') {
                el('doc-builder-area').classList.remove('hidden');
                // Pega do textarea se já existir, senão carrega o default
                sourceContent = el('doc-builder-source').value || this.templates.find(t=>t.id==='builder').content;
                el('doc-builder-source').value = sourceContent;
            } else {
                el('doc-builder-area').classList.add('hidden');
                sourceContent = this.templates.find(t => t.id === tplId).content;
            }

            const tags = this.extractTags(sourceContent);
            const container = el('doc-smart-fields');
            
            // Verifica se as tags mudaram para não reconstruir os inputs atoa (perde focus)
            const currentRenderedTags = Array.from(container.querySelectorAll('.doc-smart-input')).map(inp => inp.dataset.tag);
            if(JSON.stringify(tags) !== JSON.stringify(currentRenderedTags)) {
                if(tags.length === 0) {
                    container.innerHTML = `<p class="text-xs text-base-400 col-span-2 py-4">Nenhuma variável inteligente {{TAG}} encontrada no documento.</p>`;
                } else {
                    container.innerHTML = tags.map(tag => {
                        const val = this.state.formData[tag] || '';
                        const label = tag.replace(/_/g, ' ');
                        let maskHint = '';
                        if(tag.includes('CPF') || tag.includes('DOC')) maskHint = '000.000.000-00';
                        if(tag.includes('VALOR')) maskHint = 'R$ 0,00';
                        if(tag.includes('TELEFONE')) maskHint = '(00) 00000-0000';

                        return `
                            <div>
                                <label class="block text-[10px] font-bold text-base-500 mb-1 capitalize">${label}</label>
                                <input type="text" data-tag="${tag}" value="${val}" class="input-premium doc-smart-input py-2.5 text-xs font-medium" placeholder="${maskHint || 'Preencher...'}">
                            </div>
                        `;
                    }).join('');

                    // Bind events & masks
                    container.querySelectorAll('.doc-smart-input').forEach(inp => {
                        inp.addEventListener('input', (e) => {
                            let val = e.target.value;
                            const tag = e.target.dataset.tag;
                            // Aplica máscara simples on the fly
                            if(tag.includes('CPF')) val = this.formatters.cpf_cnpj(val);
                            if(tag.includes('VALOR')) val = this.formatters.moeda(val);
                            if(tag.includes('TELEFONE')) val = this.formatters.telefone(val);
                            
                            e.target.value = val;
                            this.state.formData[tag] = val;
                            updatePreview(sourceContent);
                        });
                    });
                }
            }
            updatePreview(sourceContent);
        };

        // 4. Update A4 Preview
        const updatePreview = (sourceContent) => {
            const parsedHTML = this.parseTemplate(sourceContent, this.state.formData);
            const contentBox = el('doc-a4-content');
            contentBox.innerHTML = parsedHTML;

            // Aplica estilos Visuais
            const style = el('doc-select-style').value;
            const color = el('doc-color').value;
            
            contentBox.className = `w-full flex-1 p-8 text-black text-[12px] leading-[1.8] outline-none overflow-y-auto`;
            if(style === 'classic') contentBox.classList.add('font-serif');
            if(style === 'modern') contentBox.classList.add('font-sans');
            if(style === 'corporate') {
                contentBox.classList.add('font-sans');
                el('doc-a4-header').style.backgroundColor = color;
                el('doc-a4-header').style.height = '12px';
            } else {
                el('doc-a4-header').style.backgroundColor = 'transparent';
                el('doc-a4-header').style.height = '0';
            }

            // Aplicar cor do highlight nas palavras substituídas
            contentBox.querySelectorAll('.doc-bound-value').forEach(span => {
                span.style.color = (style === 'classic' || style === 'modern') ? '#000' : color;
                span.style.fontWeight = 'bold';
            });
        };

        // 5. Histórico e Storage
        const saveToHistory = () => {
            const tplName = this.templates.find(t => t.id === this.state.currentTemplateId)?.name || 'Documento Customizado';
            const docName = this.state.formData['NOME_DO_CLIENTE'] || this.state.formData['NOME_CONTRATANTE'] || 'Documento sem título';
            const doc = {
                id: Date.now().toString(),
                date: new Date().toLocaleString('pt-BR'),
                templateId: this.state.currentTemplateId,
                title: `${tplName} - ${docName.substring(0,20)}`,
                formData: { ...this.state.formData },
                visualSettings: { ...this.state.visualSettings },
                builderSource: el('doc-builder-source').value
            };
            this.state.history.unshift(doc);
            if(this.state.history.length > 20) this.state.history.pop(); // Max 20
            localStorage.setItem('margemlab_docs_history', JSON.stringify(this.state.history));
            el('doc-history-count').innerText = this.state.history.length;
            ToastManager.show('Documento salvo no histórico local.', 'success');
        };

        const renderHistory = () => {
            const list = el('doc-history-list');
            if(this.state.history.length === 0) {
                list.innerHTML = `<div class="p-6 text-center text-sm text-base-400 border border-dashed rounded-xl border-base-300">Nenhum documento salvo ainda.</div>`;
                return;
            }
            list.innerHTML = this.state.history.map(doc => `
                <div class="flex items-center justify-between p-4 bg-white dark:bg-base-900 border border-base-200 dark:border-base-800 rounded-xl hover:border-base-400 transition-colors">
                    <div>
                        <h4 class="font-bold text-sm">${doc.title}</h4>
                        <span class="text-[10px] text-base-500">${doc.date}</span>
                    </div>
                    <div class="flex gap-2">
                        <button class="doc-load-hist btn-secondary px-3 py-1.5 text-[10px]" data-id="${doc.id}"><i data-lucide="copy" class="w-3 h-3"></i> Duplicar/Carregar</button>
                        <button class="doc-del-hist text-red-500 hover:text-red-700 p-2" data-id="${doc.id}"><i data-lucide="trash" class="w-4 h-4"></i></button>
                    </div>
                </div>
            `).join('');
            window.lucide?.createIcons();

            document.querySelectorAll('.doc-load-hist').forEach(btn => btn.addEventListener('click', (e) => {
                const doc = this.state.history.find(d => d.id === e.currentTarget.dataset.id);
                if(doc) {
                    el('doc-select-template').value = doc.templateId;
                    this.state.formData = { ...doc.formData };
                    this.state.visualSettings = { ...doc.visualSettings };
                    el('doc-select-style').value = doc.visualSettings.style || 'classic';
                    el('doc-color').value = doc.visualSettings.color || '#18181b';
                    if(doc.templateId === 'builder') el('doc-builder-source').value = doc.builderSource;
                    if(doc.visualSettings.logo) {
                        el('doc-a4-logo').src = doc.visualSettings.logo;
                        el('doc-a4-logo').classList.remove('hidden');
                        el('doc-lbl-logo').innerText = "Logo Aplicada";
                    }
                    setTab('new');
                    rebuildForm();
                    ToastManager.show('Documento carregado.', 'info');
                }
            }));

            document.querySelectorAll('.doc-del-hist').forEach(btn => btn.addEventListener('click', (e) => {
                this.state.history = this.state.history.filter(d => d.id !== e.currentTarget.dataset.id);
                localStorage.setItem('margemlab_docs_history', JSON.stringify(this.state.history));
                el('doc-history-count').innerText = this.state.history.length;
                renderHistory();
            }));
        };

        // 6. Listeners Primários
        el('doc-select-template').addEventListener('change', rebuildForm);
        el('doc-builder-source').addEventListener('input', rebuildForm);
        el('doc-save-history').addEventListener('click', saveToHistory);
        el('doc-clear-fields').addEventListener('click', () => { this.state.formData = { 'DATA_ATUAL': today }; rebuildForm(); });
        
        ['doc-select-style', 'doc-color'].forEach(id => el(id).addEventListener('change', (e) => {
            const key = id === 'doc-color' ? 'color' : 'style';
            this.state.visualSettings[key] = e.target.value;
            rebuildForm();
        }));

        // Upload de Logo
        el('doc-input-logo').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if(!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                this.state.visualSettings.logo = ev.target.result;
                el('doc-a4-logo').src = ev.target.result;
                el('doc-a4-logo').classList.remove('hidden');
                el('doc-lbl-logo').innerText = "Logo Aplicada";
            };
            reader.readAsDataURL(file);
        });

        // Tocar no Texto (ContentEditable)
        el('doc-toggle-edit').addEventListener('click', () => {
            const box = el('doc-a4-content');
            const isEditing = box.getAttribute('contenteditable') === 'true';
            if(!isEditing) {
                box.setAttribute('contenteditable', 'true'); box.focus();
                el('doc-toggle-edit').innerHTML = `<i data-lucide="check" class="w-3 h-3"></i> Travar Edição`;
                el('doc-toggle-edit').classList.replace('border-base-300', 'border-green-500');
                ToastManager.show('Edição livre ativada. Pode digitar no papel.', 'info');
            } else {
                box.setAttribute('contenteditable', 'false');
                el('doc-toggle-edit').innerHTML = `<i data-lucide="edit-3" class="w-3 h-3"></i> Revisar / Tocar no Texto`;
                el('doc-toggle-edit').classList.replace('border-green-500', 'border-base-300');
            }
            window.lucide?.createIcons();
        });

        // 7. Geração de PDF e Impressão
        const getPrintHTML = () => {
            const headerCss = el('doc-a4-header').style.cssText;
            const logoHtml = this.state.visualSettings.logo ? `<div style="text-align:center; padding-top:40px;"><img src="${this.state.visualSettings.logo}" style="max-height:80px; max-width:250px; object-fit:contain;"></div>` : '';
            const contentClass = el('doc-a4-content').className.replace('overflow-y-auto', ''); // remove scroll para print
            const contentHtml = el('doc-a4-content').innerHTML;

            return `
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');
                    @media print { @page { size: A4 portrait; margin: 0; } body { margin:0; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
                    .a4-print-box { width: 210mm; min-height: 297mm; background: white; margin: 0 auto; box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden;}
                    .doc-bound-value { font-weight: bold; }
                </style>
                <div class="a4-print-box">
                    <div style="${headerCss}"></div>
                    ${logoHtml}
                    <div class="${contentClass}" style="flex:1; padding: 40px 60px;">${contentHtml}</div>
                </div>
            `;
        };

        el('doc-print-btn').addEventListener('click', () => {
            const printArea = document.getElementById('print-area');
            printArea.innerHTML = getPrintHTML();
            ToastManager.show('Abrindo tela de impressão. Escolha salvar como PDF.', 'info');
            setTimeout(() => window.print(), 500);
        });

        el('doc-export-pdf').addEventListener('click', async () => {
            const btn = el('doc-export-pdf');
            btn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Gerando...`; btn.disabled = true; window.lucide?.createIcons();
            
            // Use offscreen div for html2canvas
            const exportArea = document.getElementById('zine-export-area'); // Reusing the invisible div
            exportArea.innerHTML = getPrintHTML();

            try {
                await new Promise(r => setTimeout(r, 400)); // wait fonts
                const canvas = await html2canvas(exportArea.firstElementChild, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
                const imgData = canvas.toDataURL('image/jpeg', 0.95);
                
                const { PDFDocument } = PDFLib;
                const pdfDoc = await PDFDocument.create();
                const page = pdfDoc.addPage([595.28, 841.89]); // A4 Portrait pts
                const image = await pdfDoc.embedJpg(imgData);
                page.drawImage(image, { x: 0, y: 0, width: 595.28, height: 841.89 });
                
                const pdfBytes = await pdfDoc.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
                link.download = `Documento-${Date.now()}.pdf`; link.click();
                ToastManager.show('PDF baixado com sucesso!', 'success');
            } catch(e) {
                console.error(e); ToastManager.show('Erro ao gerar PDF.', 'error');
            } finally {
                exportArea.innerHTML = ''; btn.innerHTML = `<i data-lucide="file-down"></i> Baixar PDF`; btn.disabled = false; window.lucide?.createIcons();
            }
        });

        // Initialize First Render
        rebuildForm();
    }
};


// ==========================================
// 5. PDF TOOLKIT (Novo Motor Estrutural)
// ==========================================

document.addEventListener('DOMContentLoaded',()=>{try{ThemeManager.init();Documenta.render(document.getElementById('app-view'));Documenta.init();window.lucide?.createIcons()}catch(e){console.error(e);document.getElementById('app-view').textContent='Não foi possível iniciar a ferramenta. Recarregue a página e confira sua conexão.'}});