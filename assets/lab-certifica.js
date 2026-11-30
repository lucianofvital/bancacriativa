const Certifica = {
    state: {
        template: 'academic',
        logo: null,
        signature: null,
        useQR: true,
        primaryColor: '#18181b',
        batchCSV: null
    },

    render(container) {
        const main = `
            <div class="form-section space-y-6">
                <!-- TEMPLATES & ESTILO -->
                <div class="flex flex-col md:flex-row gap-4">
                    <div class="flex-1">
                        <label class="block text-xs font-bold text-base-500 uppercase tracking-wider mb-2">Design e Estilo</label>
                        <select id="cert-template" class="input-premium py-2">
                            <option value="academic">Acadêmico Clássico</option>
                            <option value="premium">Corporativo Premium</option>
                            <option value="minimal">Minimalista Moderno</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-base-500 uppercase tracking-wider mb-2">Cor Principal</label>
                        <input type="color" id="cert-color" value="#18181b" class="h-10 w-full rounded-lg cursor-pointer bg-transparent border border-base-200 p-0.5">
                    </div>
                </div>

                <hr class="border-base-200 dark:border-base-800">

                <!-- MODO DE GERAÇÃO (TABS) -->
                <div>
                    <div class="flex border-b border-base-200 dark:border-base-800 mb-4">
                        <button id="tab-individual" class="px-4 py-2 text-sm font-bold border-b-2 border-base-900 dark:border-white text-base-900 dark:text-white">Gerar Individual</button>
                        <button id="tab-batch" class="px-4 py-2 text-sm font-medium border-b-2 border-transparent text-base-400 hover:text-base-600 transition-colors">Geração em Lote (CSV)</button>
                    </div>

                    <!-- SINGLE MODE -->
                    <div id="cert-mode-single" class="space-y-4">
                        <div class="grid grid-cols-2 gap-4">
                            <div><label class="block text-[10px] font-semibold mb-1">Nome do Participante</label><input type="text" id="cert-name" class="input-premium" value="Luciano Vital Designer"></div>
                            <div><label class="block text-[10px] font-semibold mb-1">Evento / Curso</label><input type="text" id="cert-course" class="input-premium" value="Imersão Front-End Avançada"></div>
                        </div>
                        <div class="grid grid-cols-3 gap-4">
                            <div><label class="block text-[10px] font-semibold mb-1">Carga Horária</label><input type="text" id="cert-hours" class="input-premium" value="40 Horas"></div>
                            <div><label class="block text-[10px] font-semibold mb-1">Data</label><input type="date" id="cert-date" class="input-premium" value="${new Date().toISOString().split('T')[0]}"></div>
                            <div><label class="block text-[10px] font-semibold mb-1">Local / Cidade</label><input type="text" id="cert-location" class="input-premium" value="Recife, PE"></div>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div><label class="block text-[10px] font-semibold mb-1">Instituição</label><input type="text" id="cert-org" class="input-premium" value="Banca Criativa"></div>
                            <div><label class="block text-[10px] font-semibold mb-1">Nome Responsável</label><input type="text" id="cert-resp" class="input-premium" value="Direção Acadêmica"></div>
                        </div>
                        <div>
                            <label class="block text-[10px] font-semibold mb-1">Código Único de Validação (Opcional)</label>
                            <div class="flex gap-2">
                                <input type="text" id="cert-hash" class="input-premium font-mono text-xs" value="MGLB-${Math.floor(1000 + Math.random() * 9000)}-2026">
                                <button id="cert-gen-hash" class="btn-secondary px-3 !w-auto" title="Gerar Novo"><i data-lucide="refresh-cw" class="w-4 h-4"></i></button>
                            </div>
                        </div>
                    </div>

                    <!-- BATCH MODE -->
                    <div id="cert-mode-batch" class="space-y-4 hidden">
                        <div class="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                            <h4 class="text-sm font-bold text-blue-800 dark:text-blue-300 mb-2">Como funciona a geração em lote?</h4>
                            <p class="text-xs text-blue-600 dark:text-blue-400 mb-3">O design atual e os campos fixos (Curso, Carga Horária, Data) serão aplicados a todos. Suba um arquivo .CSV contendo apenas os <strong>Nomes dos Alunos</strong> (um por linha).</p>
                            <label class="flex flex-col items-center justify-center h-24 w-full bg-white dark:bg-base-900 border border-dashed border-blue-300 rounded-lg cursor-pointer hover:bg-blue-50/50 transition-colors">
                                <i data-lucide="file-spreadsheet" class="w-6 h-6 mb-2 text-blue-500"></i>
                                <span class="text-xs font-medium" id="lbl-csv-status">Selecionar arquivo CSV</span>
                                <input type="file" id="cert-csv-input" accept=".csv" class="hidden">
                            </label>
                        </div>
                        <button id="cert-batch-btn" class="btn-primary w-full disabled:opacity-50" disabled><i data-lucide="layers"></i> Gerar e Baixar Lote (ZIP)</button>
                        <p class="text-[10px] text-base-400 text-center"><i data-lucide="shield" class="w-3 h-3 inline"></i> O processamento é 100% local. Nenhum dado é enviado à internet.</p>
                    </div>
                </div>

                <hr class="border-base-200 dark:border-base-800">

                <!-- ASSETS (Logo, Assinatura, QR) -->
                <div>
                    <label class="block text-xs font-bold text-base-500 uppercase tracking-wider mb-3">Ativos Visuais</label>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <label class="flex flex-col items-center justify-center h-20 w-full bg-base-50 dark:bg-base-900/50 border border-dashed border-base-300 rounded-xl cursor-pointer hover:bg-base-100 transition-colors">
                            <span class="text-[10px] font-medium text-base-500" id="lbl-cert-logo">Logo da Instituição</span>
                            <input type="file" id="cert-logo-input" accept="image/*" class="hidden">
                        </label>
                        <label class="flex flex-col items-center justify-center h-20 w-full bg-base-50 dark:bg-base-900/50 border border-dashed border-base-300 rounded-xl cursor-pointer hover:bg-base-100 transition-colors">
                            <span class="text-[10px] font-medium text-base-500" id="lbl-cert-sig">Assinatura Digital</span>
                            <input type="file" id="cert-sig-input" accept="image/*" class="hidden">
                        </label>
                        <div class="flex items-center justify-center h-20 w-full bg-base-50 dark:bg-base-900/50 border border-base-200 rounded-xl">
                            <label class="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" id="cert-use-qr" checked class="w-4 h-4 rounded">
                                <span class="text-xs font-medium">Incluir QR Code<br><span class="text-[9px] text-base-400">Verificação de Autenticidade</span></span>
                            </label>
                        </div>
                    </div>
                    <div class="flex justify-end gap-2 mt-2">
                        <button id="cert-clear-assets" class="text-[10px] text-red-500 hover:underline">Limpar Logo e Assinatura</button>
                    </div>
                </div>
            </div>`;

        const side = `
            <div class="form-section bg-base-100 dark:bg-base-950 p-4 flex flex-col items-center overflow-hidden">
                <div class="w-full relative shadow-premium rounded-sm bg-white aspect-[1.414/1] max-w-[500px]">
                    <canvas id="cert-canvas" width="1123" height="794" class="w-full h-full object-contain"></canvas>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-3 mt-4">
                <button id="cert-download-png" class="btn-primary w-full"><i data-lucide="image"></i> Baixar PNG</button>
                <button id="cert-download-pdf" class="btn-secondary w-full"><i data-lucide="file-text"></i> Baixar PDF</button>
            </div>
        `;
        container.innerHTML = SharedUI.layout('certifica', 'Certifica PRO', 'Geração de certificados de alta qualidade com validação e suporte a lotes.', main, side);
    },

    init() {
        const el = id => document.getElementById(id);
        const canvas = el('cert-canvas');
        const ctx = canvas.getContext('2d');
        
        let qrImg = new Image(); // Cache para o QR Code gerado

        // TABS Logic
        el('tab-individual').addEventListener('click', () => {
            el('tab-individual').classList.replace('border-transparent', 'border-base-900'); el('tab-individual').classList.replace('text-base-400', 'text-base-900');
            el('tab-batch').classList.replace('border-base-900', 'border-transparent'); el('tab-batch').classList.replace('text-base-900', 'text-base-400');
            el('cert-mode-single').classList.remove('hidden'); el('cert-mode-batch').classList.add('hidden');
        });
        el('tab-batch').addEventListener('click', () => {
            el('tab-batch').classList.replace('border-transparent', 'border-base-900'); el('tab-batch').classList.replace('text-base-400', 'text-base-900');
            el('tab-individual').classList.replace('border-base-900', 'border-transparent'); el('tab-individual').classList.replace('text-base-900', 'text-base-400');
            el('cert-mode-batch').classList.remove('hidden'); el('cert-mode-single').classList.add('hidden');
        });

        // HASH Generator
        el('cert-gen-hash').addEventListener('click', () => {
            el('cert-hash').value = `MGLB-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${new Date().getFullYear()}`;
            updateCert();
        });

        // Assets Upload
        const handleImageUpload = (inputId, stateKey, lblId, defaultText) => {
            el(inputId).addEventListener('change', (e) => {
                const file = e.target.files[0];
                if(!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const img = new Image();
                    img.onload = () => { this.state[stateKey] = img; el(lblId).innerText = "Carregado (Pronto)"; updateCert(); };
                    img.src = ev.target.result;
                };
                reader.readAsDataURL(file);
            });
        };
        handleImageUpload('cert-logo-input', 'logo', 'lbl-cert-logo', 'Logo da Instituição');
        handleImageUpload('cert-sig-input', 'signature', 'lbl-cert-sig', 'Assinatura Digital');

        el('cert-clear-assets').addEventListener('click', () => {
            this.state.logo = null; this.state.signature = null;
            el('cert-logo-input').value = ''; el('cert-sig-input').value = '';
            el('lbl-cert-logo').innerText = 'Logo da Instituição'; el('lbl-cert-sig').innerText = 'Assinatura Digital';
            updateCert();
        });

        // CSV Logic
        el('cert-csv-input').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if(!file) return;
            el('lbl-csv-status').innerText = `Lendo ${file.name}...`;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const text = ev.target.result;
                this.state.batchCSV = text.split(/\r?\n/).map(row => row.split(',')[0].trim()).filter(n => n.length > 2);
                if(this.state.batchCSV.length > 0) {
                    el('lbl-csv-status').innerHTML = `<b class="text-green-600">${this.state.batchCSV.length} nomes identificados.</b>`;
                    el('cert-batch-btn').disabled = false;
                } else {
                    el('lbl-csv-status').innerHTML = `<b class="text-red-500">Nenhum nome válido.</b>`;
                    el('cert-batch-btn').disabled = true;
                }
            };
            reader.readAsText(file);
        });

        // Update Logic / Draw Engine
        const updateCert = async (overrideName = null, overrideHash = null) => {
            const tpl = el('cert-template').value;
            const primaryColor = el('cert-color').value;
            const name = overrideName || el('cert-name').value || "Nome do Aluno";
            const course = el('cert-course').value || "Curso";
            const hours = el('cert-hours').value;
            const rawDate = el('cert-date').value;
            const date = rawDate ? rawDate.split('-').reverse().join('/') : '--';
            const location = el('cert-location').value;
            const org = el('cert-org').value;
            const resp = el('cert-resp').value;
            const hash = overrideHash || el('cert-hash').value;
            const useQR = el('cert-use-qr').checked;

            // Generate QR Code Object if needed
            if (useQR && hash) {
                const validationUrl = `https://margemlab.com/valida?code=${hash}`;
                const qr = new QRCodeStyling({ width: 100, height: 100, data: validationUrl, margin: 0, qrOptions: { errorCorrectionLevel: 'M' } });
                const qrBlob = await qr.getRawData("png");
                qrImg.src = URL.createObjectURL(qrBlob);
                await new Promise(r => qrImg.onload = r);
            }

            // 1. Clear & Background
            ctx.fillStyle = "#ffffff"; ctx.fillRect(0,0,1123,794);

            // 2. Borders & Styles based on Template
            if(tpl === 'academic') {
                ctx.strokeStyle = primaryColor; ctx.lineWidth = 12; ctx.strokeRect(40,40,1043,714);
                ctx.strokeStyle = "#e4e4e7"; ctx.lineWidth = 2; ctx.strokeRect(55,55,1013,684);
                // Corner details
                ctx.fillStyle = primaryColor;
                ctx.fillRect(40,40, 30,30); ctx.fillRect(1053,40, 30,30);
                ctx.fillRect(40,724, 30,30); ctx.fillRect(1053,724, 30,30);
            } else if (tpl === 'premium') {
                // Corpo com faixa lateral
                ctx.fillStyle = primaryColor; ctx.fillRect(0,0, 40, 794);
                ctx.fillStyle = primaryColor + '11'; ctx.fillRect(40,0, 1083, 794); // Very light tint
                ctx.strokeStyle = primaryColor; ctx.lineWidth = 4; ctx.strokeRect(60,40,1023,714);
            } else if (tpl === 'minimal') {
                ctx.strokeStyle = primaryColor; ctx.lineWidth = 1; ctx.strokeRect(50,50,1023,694);
                ctx.beginPath(); ctx.moveTo(50, 180); ctx.lineTo(1073, 180); ctx.stroke();
            }

            // 3. Logo
            if(this.state.logo) {
                // Resize preserving aspect ratio (max height 80, max width 250)
                const maxH = 80; const maxW = 250;
                let w = this.state.logo.width; let h = this.state.logo.height;
                if(h > maxH) { w = w * (maxH/h); h = maxH; }
                if(w > maxW) { h = h * (maxW/w); w = maxW; }
                ctx.drawImage(this.state.logo, 561 - (w/2), 70, w, h);
            }

            // 4. Texts
            ctx.textAlign = "center";
            
            // Header
            ctx.fillStyle = tpl === 'minimal' ? primaryColor : "#18181b";
            ctx.font = tpl === 'academic' ? "bold 55px 'Georgia', serif" : "900 60px 'Inter', sans-serif"; 
            ctx.fillText("CERTIFICADO", 561, tpl === 'minimal' ? 140 : 210);
            
            // Subtitle
            ctx.font = "20px 'Inter', sans-serif"; 
            ctx.fillStyle = "#71717a";
            ctx.fillText("Certificamos orgulhosamente que", 561, tpl === 'minimal' ? 240 : 300);
            
            // Name
            ctx.font = tpl === 'academic' ? "italic bold 52px 'Georgia', serif" : "bold 52px 'Inter', sans-serif"; 
            ctx.fillStyle = primaryColor;
            ctx.fillText(name, 561, tpl === 'minimal' ? 320 : 390);
            
            // Body text
            ctx.font = "20px 'Inter', sans-serif"; 
            ctx.fillStyle = "#71717a";
            ctx.fillText(`concluiu com êxito os requisitos do programa com carga horária de ${hours}:`, 561, tpl === 'minimal' ? 400 : 470);
            
            // Course
            ctx.font = "bold 28px 'Inter', sans-serif"; 
            ctx.fillStyle = "#18181b";
            ctx.fillText(course, 561, tpl === 'minimal' ? 460 : 530);

            // Metadata line (Date / Location)
            ctx.font = "16px 'Inter', sans-serif"; 
            ctx.fillStyle = "#52525b";
            ctx.fillText(`${location}, ${date}`, 561, tpl === 'minimal' ? 510 : 580);

            // 5. Footer (Signatures & Verification)
            // Signature Line
            if(this.state.signature) {
                // Signature image
                let sw = this.state.signature.width; let sh = this.state.signature.height;
                const maxSH = 60; if(sh > maxSH) { sw = sw * (maxSH/sh); sh = maxSH; }
                ctx.drawImage(this.state.signature, 561 - (sw/2), 630, sw, sh);
            }
            ctx.beginPath(); ctx.moveTo(400, 690); ctx.lineTo(722, 690); 
            ctx.strokeStyle = "#18181b"; ctx.lineWidth = 1; ctx.stroke();
            
            ctx.font = "bold 16px 'Inter', sans-serif"; ctx.fillStyle = "#18181b"; ctx.fillText(resp, 561, 715);
            ctx.font = "14px 'Inter', sans-serif"; ctx.fillStyle = "#71717a"; ctx.fillText(org, 561, 735);

            // QR & Hash
            if(useQR && hash) {
                ctx.drawImage(qrImg, 90, 620, 80, 80);
                ctx.textAlign = "left";
                ctx.font = "10px 'Inter', sans-serif"; ctx.fillStyle = "#a1a1aa";
                ctx.fillText("Validar Autenticidade", 90, 715);
                ctx.font = "bold 10px 'Inter', monospace"; ctx.fillStyle = primaryColor;
                ctx.fillText(hash, 90, 730);
            }
            
            // Watermark (if premium)
            if(tpl === 'premium') {
                ctx.save(); ctx.translate(1123/2, 794/2); ctx.rotate(-Math.PI/4);
                ctx.font = "bold 150px 'Inter', sans-serif"; ctx.fillStyle = primaryColor + "08"; ctx.textAlign = "center";
                ctx.fillText(org.toUpperCase(), 0, 0);
                ctx.restore();
            }
        };

        // Listeners for live update
        ['cert-template', 'cert-color', 'cert-name', 'cert-course', 'cert-hours', 'cert-date', 'cert-location', 'cert-org', 'cert-resp', 'cert-hash', 'cert-use-qr'].forEach(id => {
            el(id).addEventListener('input', () => updateCert());
        });

        // Action: Export Single
        el('cert-download-png').addEventListener('click', () => {
            const link = document.createElement('a');
            link.download = `Certificado-${el('cert-name').value.replace(/\s+/g, '-')}.png`;
            link.href = canvas.toDataURL('image/png', 1.0);
            link.click();
            ToastManager.show('Certificado PNG exportado.', 'success');
        });

        el('cert-download-pdf').addEventListener('click', async () => {
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            const { PDFDocument } = PDFLib;
            const pdfDoc = await PDFDocument.create();
            const page = pdfDoc.addPage([841.89, 595.28]); // A4 Landscape pts
            const image = await pdfDoc.embedJpg(imgData);
            page.drawImage(image, { x: 0, y: 0, width: 841.89, height: 595.28 });
            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
            link.download = `Certificado-${el('cert-name').value.replace(/\s+/g, '-')}.pdf`;
            link.click();
            ToastManager.show('Certificado PDF exportado.', 'success');
        });

        // Action: Batch Export (ZIP)
        el('cert-batch-btn').addEventListener('click', async () => {
            if(!this.state.batchCSV || this.state.batchCSV.length === 0) return;
            const btn = el('cert-batch-btn');
            btn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Processando ${this.state.batchCSV.length} arquivos...`;
            btn.disabled = true; window.lucide?.createIcons();

            const zip = new JSZip();
            const folder = zip.folder("Certificados_Banca Criativa");

            // Process async loop not to freeze completely
            for(let i = 0; i < this.state.batchCSV.length; i++) {
                const studentName = this.state.batchCSV[i];
                const uniqueHash = `MGLB-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${new Date().getFullYear()}`;
                
                await updateCert(studentName, uniqueHash); // Render frame
                
                // Get Blob
                const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
                folder.file(`Certificado_${studentName.replace(/[^a-z0-9]/gi, '_')}_${uniqueHash}.png`, blob);
            }

            // Re-render original
            updateCert();

            // Zip & Download
            btn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Compactando ZIP...`; window.lucide?.createIcons();
            zip.generateAsync({type:"blob"}).then(function(content) {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(content);
                link.download = `Lote_Certificados_${Date.now()}.zip`;
                link.click();
                ToastManager.show('Lote exportado com sucesso!', 'success');
                btn.innerHTML = `<i data-lucide="layers"></i> Gerar e Baixar Lote (ZIP)`;
                btn.disabled = false; window.lucide?.createIcons();
            });
        });

        // Initialize fonts and render
        document.fonts.ready.then(() => updateCert());
    }
};

// ==========================================
// 4. DOCUMENTA PRO (Motor de Documentação)
// ==========================================

document.addEventListener('DOMContentLoaded',()=>{try{ThemeManager.init();Certifica.render(document.getElementById('app-view'));Certifica.init();window.lucide?.createIcons()}catch(e){console.error(e);document.getElementById('app-view').textContent='Não foi possível iniciar a ferramenta. Recarregue a página e confira sua conexão.'}});