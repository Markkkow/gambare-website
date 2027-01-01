/* Menu dan keranjang. Data menu ada di menu-data.js.
   Keranjang disimpan di browser customer, lalu ikut terkirim sebagai teks
   di kolom notes saat booking meja disimpan. Pesanan dari meja dikirim ke /api/orders. */
window.GambareCart = (function () {
    const STORE = 'gambare-cart';
    const MAX_QTY = 50;
    const rupiah = n => 'Rp ' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
    const $ = id => document.getElementById(id);

    // Semua pilihan yang bisa dipesan, dengan kunci "id" atau "id:Pilihan"
    const products = new Map();
    GAMBARE_MENU.forEach(cat => cat.items.forEach(it => it.options.forEach(opt => {
        products.set(keyOf(it, opt), { name: it.name + (opt.label ? ' (' + opt.label + ')' : ''), price: opt.price });
    })));
    function keyOf(it, opt) { return it.id + (opt.label ? ':' + opt.label : ''); }

    let cart = load();
    function load() {
        const clean = {};
        try {
            const saved = JSON.parse(localStorage.getItem(STORE)) || {};
            Object.entries(saved).forEach(([key, qty]) => {
                // Menu yang sudah dihapus dari daftar tidak ikut dimuat
                if (products.has(key) && Number.isInteger(qty) && qty > 0) clean[key] = Math.min(qty, MAX_QTY);
            });
        } catch (err) { /* penyimpanan rusak atau diblokir: mulai dari kosong */ }
        return clean;
    }
    // Di form booking: tamu memilih memesan menu setelah tiba di kafe
    let onSite = false;
    function save() { try { localStorage.setItem(STORE, JSON.stringify(cart)); } catch (err) { /* mode privat */ } }

    const lines = () => Object.entries(cart).map(([key, qty]) => ({ key, qty, ...products.get(key) }));
    const count = () => lines().reduce((n, l) => n + l.qty, 0);
    const total = () => lines().reduce((n, l) => n + l.qty * l.price, 0);

    function setQty(key, qty) {
        $('dineDone').hidden = true;
        if (qty <= 0) delete cart[key];
        else cart[key] = Math.min(qty, MAX_QTY);
        save();
        render();
    }

    /* Teks pesanan untuk WhatsApp dan halaman kasir */
    function toNotes(note) {
        const parts = [];
        if (count()) {
            parts.push('Pesanan:');
            lines().forEach(l => parts.push(l.qty + 'x ' + l.name + ' - ' + rupiah(l.qty * l.price)));
            parts.push('Estimasi total: ' + rupiah(total()));
        }
        else if (onSite) parts.push('Pesanan: Pesan di tempat');
        if (note) parts.push((parts.length ? 'Catatan: ' : '') + note);
        return parts.join('\n');
    }

    /* ─── Tampilan ─── */
    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        return node;
    }

    function fillQty(box) {
        const key = box.dataset.key, qty = cart[key] || 0, name = products.get(key).name;
        const hadFocus = box.contains(document.activeElement) ? document.activeElement.dataset.step : null;
        box.textContent = '';
        const button = (step, label, text, cls) => {
            const b = el('button', cls, text);
            b.type = 'button'; b.dataset.step = step; b.setAttribute('aria-label', label);
            return b;
        };
        if (!qty) box.append(button('1', 'Tambah ' + name, '+ Tambah', 'qty-add'));
        else {
            const plus = button('1', 'Tambah ' + name, '+', 'qty-btn');
            plus.disabled = qty >= MAX_QTY;
            box.append(button('-1', 'Kurangi ' + name, '−', 'qty-btn'), el('span', 'qty-num', String(qty)), plus);
        }
        if (hadFocus) (box.querySelector('[data-step="' + hadFocus + '"]:not(:disabled)') || box.querySelector('button')).focus();
    }
    function qtyBox(key) {
        const box = el('div', 'qty');
        box.dataset.key = key;
        fillQty(box);
        return box;
    }

    function optionRow(it, opt) {
        const row = el('div', 'dish-option');
        const info = el('div', 'dish-price');
        if (opt.label) info.append(el('span', 'dish-label', opt.label));
        info.append(el('strong', '', rupiah(opt.price)));
        row.append(info, qtyBox(keyOf(it, opt)));
        return row;
    }

    function showCategory(id) {
        const cat = GAMBARE_MENU.find(c => c.id === id);
        document.querySelectorAll('#menuTabs button').forEach(b => {
            const on = b.dataset.cat === id;
            b.setAttribute('aria-pressed', on);
            if (on) $('menuTabs').scrollTo({ left: b.offsetLeft - 24, behavior: 'smooth' });
        });
        const grid = $('menuGrid');
        grid.textContent = '';
        grid.classList.toggle('cups', !!cat.cup);
        cat.items.filter(it => !it.addOn).forEach(it => {
            const card = el('article', 'dish');
            const img = el('img');
            img.src = 'images/menu/' + it.id + '.webp';
            img.alt = it.name; img.loading = 'lazy'; img.width = cat.cup ? 360 : 480; img.height = 360;
            const body = el('div', 'dish-body');
            body.append(el('h3', '', it.name));
            if (it.jp) { const jp = el('p', 'dish-jp', it.jp); jp.lang = 'ja'; body.append(jp); }
            if (it.desc) body.append(el('p', 'dish-desc', it.desc));
            const options = el('div', 'dish-options');
            it.options.forEach(opt => options.append(optionRow(it, opt)));
            body.append(options);
            card.append(img, body);
            grid.append(card);
        });

        const extras = $('menuExtras');
        extras.textContent = '';
        const addOns = cat.items.filter(it => it.addOn);
        extras.hidden = !addOns.length;
        if (addOns.length) extras.append(el('h3', '', 'Tambahan'));
        addOns.forEach(it => {
            const row = el('div', 'extra');
            const name = el('div', 'extra-name', it.name);
            if (it.desc) name.append(el('small', '', it.desc));
            row.append(name, optionRow(it, it.options[0]));
            extras.append(row);
        });
    }

    function renderLines(target) {
        // Baris lama dipakai lagi supaya fokus keyboard tidak hilang
        const old = new Map([...target.children].map(row => [row.dataset.line, row]));
        lines().forEach(l => {
            let row = old.get(l.key);
            old.delete(l.key);
            if (!row) {
                row = el('li', 'cart-line');
                row.dataset.line = l.key;
                const info = el('div', 'cart-line-info');
                info.append(el('span', '', l.name), el('strong', 'cart-line-sum'));
                row.append(info, qtyBox(l.key));
                target.append(row);
            }
            row.querySelector('.cart-line-sum').textContent = rupiah(l.qty * l.price);
        });
        old.forEach(row => row.remove());
    }

    function render() {
        const n = count();
        document.querySelectorAll('.qty').forEach(box => { if (products.has(box.dataset.key)) fillQty(box); });
        renderLines($('cartLines'));
        renderLines($('orderLines'));
        document.querySelectorAll('[data-cart-total]').forEach(t => { t.textContent = rupiah(total()); });
        document.querySelectorAll('[data-cart-count]').forEach(t => { t.textContent = n + ' item'; });
        document.querySelectorAll('[data-cart-filled]').forEach(t => { t.hidden = !n; });
        document.querySelectorAll('[data-cart-empty]').forEach(t => { t.hidden = !!n || !$('dineDone').hidden; });
        if (!n) showDine(false);
        if (n) onSite = false;
        $('orderOnSite').setAttribute('aria-pressed', onSite);
        $('orderHint').textContent = onSite ? 'Kamu akan memesan menu saat tiba di kafe.' : 'Pilih menu sekarang, atau pesan saat tiba di kafe.';
        document.body.classList.toggle('has-cart', n > 0);
    }

    /* ─── Pesan dari meja ─── */
    function showDine(on) {
        $('dineForm').hidden = $('dineActions').hidden = !on;
        $('cartChoice').hidden = on;
        $('dineError').hidden = true;
    }

    let lastOrder = { body: '', requestId: '' };
    async function sendOrder(e) {
        e.preventDefault();
        const btn = $('dineSend'), error = $('dineError');
        if (btn.disabled) return;
        const order = {
            table: Number($('dineTable').value), name: $('dineName').value.trim(), note: $('dineNote').value.trim(),
            items: lines().map(({ key, qty }) => ({ key, qty }))
        };
        // Pesanan yang sama memakai requestId yang sama saat dicoba ulang, jadi tidak masuk dua kali
        const body = JSON.stringify(order);
        if (body !== lastOrder.body) lastOrder = { body, requestId: crypto.randomUUID() };

        btn.disabled = true;
        btn.textContent = 'Mengirim...';
        error.hidden = true;
        $('cartDrawer').classList.add('sending');
        try {
            const res = await fetch('/api/orders', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...order, requestId: lastOrder.requestId })
            });
            const result = await res.json().catch(() => ({}));
            if (!res.ok || !result.success) {
                error.textContent = res.status < 500 && result.message || 'Pesanan belum terkirim karena ada gangguan. Coba lagi, atau pesan langsung ke kasir.';
                error.hidden = false;
                return;
            }
            const done = $('dineDone');
            done.textContent = '';
            done.append(el('strong', '', 'Pesanan terkirim!'), el('p', '', 'Meja ' + order.table + ', atas nama ' + order.name + '. Estimasi total ' + rupiah(total()) + '.'),
                el('p', '', 'Pesananmu sudah masuk ke kasir.'));
            done.hidden = false;
            lastOrder = { body: '', requestId: '' };
            $('dineNote').value = '';
            clear();
            $('cartClose').focus();
        } catch (err) {
            error.textContent = 'Pesanan belum terkirim. Periksa internetmu lalu coba lagi, atau pesan langsung ke kasir.';
            error.hidden = false;
        } finally {
            btn.disabled = false;
            btn.textContent = 'Kirim Pesanan';
            $('cartDrawer').classList.remove('sending');
        }
    }

    function init() {
        GAMBARE_MENU.forEach(cat => {
            const b = el('button', '', cat.title);
            b.type = 'button'; b.dataset.cat = cat.id;
            b.addEventListener('click', () => {
                showCategory(cat.id);
                // Kalau sudah scroll jauh, kembali ke awal daftar kategori yang baru
                const grid = $('menuGrid');
                if (grid.getBoundingClientRect().top < 140) grid.scrollIntoView({ block: 'start' });
            });
            $('menuTabs').append(b);
        });
        showCategory(GAMBARE_MENU[0].id);

        document.addEventListener('click', e => {
            const btn = e.target.closest('.qty button');
            if (!btn) return;
            const key = btn.closest('.qty').dataset.key;
            setQty(key, (cart[key] || 0) + Number(btn.dataset.step));
        });

        const drawer = $('cartDrawer');
        $('cartBar').addEventListener('click', () => drawer.showModal());
        $('cartClose').addEventListener('click', () => drawer.close());
        $('cartClear').addEventListener('click', clear);
        drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
        $('orderOnSite').addEventListener('click', () => { onSite = !onSite; render(); });
        $('cartDine').addEventListener('click', () => {
            showDine(true);
            $('dineForm').scrollIntoView({ block: 'start', behavior: 'smooth' });
            $('dineTable').focus({ preventScroll: true });
        });
        $('dineBack').addEventListener('click', () => { showDine(false); $('cartDine').focus(); });
        $('dineForm').addEventListener('submit', sendOrder);
        drawer.addEventListener('close', () => { $('dineDone').hidden = true; render(); });
        $('cartBook').addEventListener('click', () => {
            drawer.close();
            scrollToSection($('booking'));
            $('bName').focus({ preventScroll: true });
        });

        // Di bagian booking pesanan sudah tampil di form, jadi tombol melayang disembunyikan
        new IntersectionObserver(([entry]) => document.body.classList.toggle('at-booking', entry.isIntersecting),
            { rootMargin: '-35% 0px -35% 0px' }).observe($('booking'));
        render();
    }

    function clear() { cart = {}; onSite = false; save(); render(); }

    return { init, clear, toNotes };
})();
