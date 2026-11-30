const QRStudio = {
    render(container) {
        const main = `
            <div class="form-section space-y-6">
                <div>
                    <label class="block text-xs font-bold text-base-500 uppercase tracking-wider mb-2">Presets Rápidos</label>
                    <div class="flex flex-wrap gap-2">
                        <button class="qr-preset px-3 py-1.5 rounded-lg text-xs font-medium border border-base-200 dark:border-base-800 hover:bg-base-100 dark:hover:bg-base-800 transition-colors" data-preset="minimal">Minimal</button>
                        <button class="qr-preset px-3 py-1.5 rounded-lg text-xs font-medium border border-base-200 dark:border-base-800 hover:bg-base-100 dark:hover:bg-base-800 transition-colors" data-preset="brand">Brand Soft</button>
                        <button class="qr-preset px-3 py-1.5 rounded-lg text-xs font-medium border border-base-200 dark:border-base-800 hover:bg-base-100 dark:hover:bg-base-800 transition-colors" data-preset="neon">Neon</button>
                        <button class="qr-preset px-3 py-1.5 rounded-lg text-xs font-medium border border-base-200 dark:border-base-800 hover:bg-base-100 dark:hover:bg-base-800 transition-colors" data-preset="dark">Dark Tech</button>
                    </div>
                </div>
                <hr class="border-base-200 dark:border-base-800">
                <div>
                    <label class="block text-xs font-bold text-base-500 uppercase tracking-wider mb-2">Conteúdo</label>
                    <select id="qr-type" class="input-premium mb-3">
                        <option value="url">URL / Site</option>
                        <option value="text">Texto Livre</option>
                        <option value="wifi">Rede Wi-Fi</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="email">E-mail</option>
                        <option value="phone">Telefone</option>
                    </select>
                    <div id="qr-inputs-container" class="space-y-3"></div>
                </div>
                <hr class="border-base-200 dark:border-base-800">
                <div>
                    <label class="block text-xs font-bold text-base-500 uppercase tracking-wider mb-2">Estética e Cores</label>
                    <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                        <div>
                            <label class="block text-[10px] font-semibold text-base-500 mb-1">Cor Primária</label>
                            <input type="color" id="qr-color-main" value="#000000" class="h-10 w-full rounded-lg cursor-pointer bg-transparent border border-base-200 dark:border-base-800 p-0.5">
                        </div>
                        <div>
                            <label class="block text-[10px] font-semibold text-base-500 mb-1">Cor do Fundo</label>
                            <input type="color" id="qr-color-bg" value="#ffffff" class="h-10 w-full rounded-lg cursor-pointer bg-transparent border border-base-200 dark:border-base-800 p-0.5">
                        </div>
                        <div class="col-span-2 md:col-span-1 flex items-center gap-2 mt-4 md:mt-0">
                            <input type="checkbox" id="qr-use-gradient" class="w-4 h-4 rounded border-base-300">
                            <label for="qr-use-gradient" class="text-xs font-medium">Usar Gradiente</label>
                        </div>
                    </div>
                    <div id="qr-gradient-panel" class="hidden grid grid-cols-2 gap-4 mb-4 p-4 bg-base-50 dark:bg-base-900/50 rounded-xl border border-base-200 dark:border-base-800">
                        <div>
                            <label class="block text-[10px] font-semibold text-base-500 mb-1">Cor Secundária</label>
                            <input type="color" id="qr-color-sec" value="#4f46e5" class="h-10 w-full rounded-lg cursor-pointer bg-transparent border border-base-200 dark:border-base-800 p-0.5">
                        </div>
                        <div>
                            <label class="block text-[10px] font-semibold text-base-500 mb-1">Tipo Gradiente</label>
                            <select id="qr-gradient-type" class="input-premium py-2">
                                <option value="linear">Linear</option>
                                <option value="radial">Radial</option>
                            </select>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[10px] font-semibold text-base-500 mb-1">Padrão dos Pontos</label>
                            <select id="qr-dots" class="input-premium py-2">
                                <option value="square">Quadrados</option>
                                <option value="dots" selected>Arredondados</option>
                                <option value="rounded">Suave</option>
                                <option value="classy">Elegante</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-[10px] font-semibold text-base-500 mb-1">Cantos (Olhos)</label>
                            <select id="qr-corners" class="input-premium py-2">
                                <option value="square">Quadrado</option>
                                <option value="dot">Ponto</option>
                                <option value="extra-rounded" selected>Arredondado</option>
                            </select>
                        </div>
                    </div>
                </div>
                <hr class="border-base-200 dark:border-base-800">
                <div>
                    <label class="block text-xs font-bold text-base-500 uppercase tracking-wider mb-2">Logo & Margem</label>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="flex flex-col items-center justify-center h-20 w-full bg-base-50 dark:bg-base-900/50 border border-dashed border-base-300 dark:border-base-700 rounded-xl cursor-pointer hover:bg-base-100 dark:hover:bg-base-800 transition-colors">
                                <i data-lucide="image-plus" class="w-5 h-5 mb-1 text-base-400"></i>
                                <span class="text-[10px] font-medium text-base-500">Enviar Logo</span>
                                <input type="file" id="qr-logo-input" accept="image/*" class="hidden">
                            </label>
                            <button id="qr-logo-remove" class="text-[10px] text-red-500 mt-1 hidden w-full text-center">Remover Logo</button>
                        </div>
                        <div class="space-y-4">
                            <div>
                                <label class="flex justify-between text-[10px] font-semibold text-base-500 mb-1"><span>Tamanho da Logo</span><span id="lbl-logo-size">0.4</span></label>
                                <input type="range" id="qr-logo-size" min="0.1" max="0.6" step="0.1" value="0.4" class="w-full">
                            </div>
                            <div>
                                <label class="flex justify-between text-[10px] font-semibold text-base-500 mb-1"><span>Margem Externa</span><span id="lbl-margin">10px</span></label>
                                <input type="range" id="qr-margin" min="0" max="40" step="5" value="10" class="w-full">
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
        const side = `<div class="form-section flex flex-col items-center justify-center py-10 min-h-[380px] bg-white rounded-2xl relative border-2 border-transparent transition-colors" id="qr-canvas-wrapper"><div id="qr-canvas-container" class="transition-transform duration-300 hover:scale-105 origin-center"></div></div><div><label class="block text-[10px] font-semibold text-base-500 mb-1 text-center">Correção de Erros</label><select id="qr-error" class="input-premium py-2 text-center"><option value="L">Baixa (7%)</option><option value="M">Média (15%)</option><option value="Q" selected>Alta (25%)</option><option value="H">Máxima (30%)</option></select></div><div class="grid grid-cols-2 gap-3 mt-2"><button id="qr-copy" class="btn-secondary"><i data-lucide="copy"></i> Copiar Imagem</button><button id="qr-download-png" class="btn-primary"><i data-lucide="download"></i> Baixar PNG</button></div>`;
        container.innerHTML = SharedUI.layout('qrstudio', 'QR Studio', 'Gerador offline premium.', main, side);
    },
    init() {
        let qrCode = new QRCodeStyling({ width: 300, height: 300, margin: 10, type: "canvas" });
        let currentLogoBase64 = null; let qrPayload = "https://margemlab.com";
        const el = (id) => document.getElementById(id);
        const typeSelect = el('qr-type'); const inputsContainer = el('qr-inputs-container');
        const renderInputs = () => {
            const type = typeSelect.value; let html = '';
            if(type === 'url') html = `<input type="url" id="qri-1" class="input-premium dynamic-qr-trigger" placeholder="https://seudominio.com" value="https://margemlab.com">`;
            else if(type === 'text') html = `<textarea id="qri-1" class="input-premium h-20 resize-none dynamic-qr-trigger" placeholder="Digite seu texto..."></textarea>`;
            else if(type === 'wifi') html = `<input type="text" id="qri-1" class="input-premium mb-2 dynamic-qr-trigger" placeholder="SSID"><input type="password" id="qri-2" class="input-premium mb-2 dynamic-qr-trigger" placeholder="Senha"><select id="qri-3" class="input-premium dynamic-qr-trigger"><option value="WPA">WPA/WPA2</option></select>`;
            else if(type === 'whatsapp') html = `<input type="tel" id="qri-1" class="input-premium mb-2 dynamic-qr-trigger" placeholder="DDI + Número"><input type="text" id="qri-2" class="input-premium dynamic-qr-trigger" placeholder="Mensagem">`;
            inputsContainer.innerHTML = html; document.querySelectorAll('.dynamic-qr-trigger').forEach(inp => inp.addEventListener('input', triggerUpdate)); triggerUpdate();
        };
        const triggerUpdate = () => {
            const type = typeSelect.value; const v1 = el('qri-1')?.value || ''; const v2 = el('qri-2')?.value || ''; const v3 = el('qri-3')?.value || '';
            qrPayload = (type === 'url' || type === 'text') ? (v1 || ' ') : (type === 'whatsapp' ? `https://wa.me/${v1.replace(/\D/g,'')}` : ' ');
            const mainColor = el('qr-color-main').value; const bgColor = el('qr-color-bg').value; const useGradient = el('qr-use-gradient').checked;
            el('qr-gradient-panel').style.display = useGradient ? 'grid' : 'none';
            const options = { data: qrPayload, margin: parseInt(el('qr-margin').value), qrOptions: { errorCorrectionLevel: el('qr-error').value }, backgroundOptions: { color: bgColor }, dotsOptions: { type: el('qr-dots').value, color: mainColor }, cornersSquareOptions: { type: el('qr-corners').value, color: mainColor }, cornersDotOptions: { type: 'dot', color: mainColor }, imageOptions: { crossOrigin: "anonymous", margin: 5, imageSize: parseFloat(el('qr-logo-size').value) } };
            if(useGradient) options.dotsOptions.gradient = { type: el('qr-gradient-type').value, colorStops: [{ offset: 0, color: mainColor }, { offset: 1, color: el('qr-color-sec').value }] };
            options.image = currentLogoBase64 ? currentLogoBase64 : null;
            qrCode.update(options); el('qr-canvas-container').innerHTML = ''; qrCode.append(el('qr-canvas-container'));
        };
        typeSelect.addEventListener('change', renderInputs); ['qr-color-main', 'qr-color-bg', 'qr-use-gradient', 'qr-color-sec', 'qr-gradient-type', 'qr-dots', 'qr-corners', 'qr-logo-size', 'qr-margin', 'qr-error'].forEach(id => el(id).addEventListener('input', triggerUpdate));
        el('qr-logo-input').addEventListener('change', (e) => { const reader = new FileReader(); reader.onload = (ev) => { currentLogoBase64 = ev.target.result; el('qr-logo-remove').classList.remove('hidden'); triggerUpdate(); }; if(e.target.files[0]) reader.readAsDataURL(e.target.files[0]); });
        el('qr-logo-remove').addEventListener('click', () => { currentLogoBase64 = null; el('qr-logo-input').value = ''; el('qr-logo-remove').classList.add('hidden'); triggerUpdate(); });
        document.querySelectorAll('.qr-preset').forEach(btn => btn.addEventListener('click', (e) => { const p = e.target.dataset.preset; if(p==='minimal') { el('qr-color-main').value='#000000'; el('qr-color-bg').value='#ffffff'; el('qr-use-gradient').checked=false; } if(p==='neon') { el('qr-color-main').value='#18181b'; el('qr-color-bg').value='#ecfeff'; el('qr-use-gradient').checked=true; el('qr-color-sec').value='#06b6d4'; el('qr-gradient-type').value='linear'; el('qr-dots').value='classy'; } triggerUpdate(); }));
        el('qr-download-png').addEventListener('click', () => { qrCode.download({ extension: "png", name: "banca-qr" }); });
        renderInputs();
    }
};

// ==========================================
// 2. MARGEM ZINE (Corrigido)
// ==========================================

document.addEventListener('DOMContentLoaded',()=>{try{ThemeManager.init();QRStudio.render(document.getElementById('app-view'));QRStudio.init();window.lucide?.createIcons()}catch(e){console.error(e);document.getElementById('app-view').textContent='Não foi possível iniciar a ferramenta. Recarregue a página e confira sua conexão.'}});