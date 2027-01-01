/* Daftar menu Gambare House, sesuai PDF menu Desember 2026.
   Ubah nama atau harga di sini, halaman dan keranjang ikut berubah.
   Harga dalam rupiah. Foto ada di images/menu/<id>.webp. */
(function () {
    // Satu harga, atau beberapa pilihan: { Beef: 49000, Chicken: 45000 }
    const item = (id, name, jp, price, desc) => ({
        id, name, jp, desc,
        options: typeof price === 'number'
            ? [{ label: '', price }]
            : Object.entries(price).map(([label, p]) => ({ label, price: p }))
    });
    // Menu PDF menulis dua harga (contoh 15 / 17) tanpa keterangan: dibaca sebagai panas / dingin
    const hotIce = (hot, ice) => ({ Panas: hot, Dingin: ice });

    const telurOmega = { ...item('telur-omega', 'Telur Omega', '', 13000), addOn: true };
    const extraBeef  = { ...item('extra-beef', 'Extra Beef', '', 17000, 'Import beef slice'), addOn: true };
    const telurMata  = { ...item('telur-mata-sapi', 'Telur Mata Sapi', '目玉焼き', 8000), addOn: true };

    // globalThis: dipakai halaman customer dan juga server (lib/orders.js)
    globalThis.GAMBARE_MENU = [
        { id: 'ramen', title: 'Ramen', items: [
            item('signature-tori-paitan', 'Signature Tori Paitan Ramen', 'シグネチャー 鶏白湯ラーメン', { Chicken: 50000, 'Saikoro Beef': 65000 }, 'Creamy chicken broth yang smooth dan sedikit spicy, dengan topping signature.'),
            item('truffle-mushroom-sultan', 'Truffle Mushroom Sultan Ramen Wagyu', '', 99000, 'Dry ramen saus krim jamur truffle dengan irisan wagyu meltique.'),
            item('kazan-spicy-men', 'Kazan Spicy Men', '', { Beef: 49000, Chicken: 45000 }, 'Ramen premium'),
            item('gam-gam-men', 'Gam-Gam Men', '', { Beef: 51000, Chicken: 47000 }, 'Ramen premium'),
            item('spicy-miso-ramen', 'Spicy Miso Ramen', 'スパイシー味噌ラーメン', 30000),
            item('si-cuan-ramen', 'Si Cuan Ramen', 'シークアンラーメン', 32000),
            item('shoyu-ramen', 'Shoyu Ramen', '醤油ラーメン', 30000),
            item('tantan-ramen', 'Tantan Ramen', '担々ラーメン', 32000),
            item('spicy-dry-ramen', 'Spicy Dry Ramen', 'スパイシードライラーメン', 28000),
            item('yakisoba', 'Yakisoba', '焼きそば', 28000),
            telurOmega, extraBeef
        ] },
        { id: 'nasi', title: 'Nasi', items: [
            item('yakitori-ju', 'Yakitori Ju', 'やきとり丼', 25000),
            item('beef-teriyaki', 'Beef Teriyaki', 'ビーフ照り焼き丼', 32000),
            item('katsu-sambal-matah', 'Katsu Sambal Matah', 'チキンカツ サンバルマタ', 25000),
            item('karage-sambal-matah', 'Karage Sambal Matah', '唐揚げ サンバルマタ', 27000),
            item('fried-garlic', 'Fried Garlic', 'ガーリックチャーハン', 25000),
            item('beef-fried-garlic', 'Beef Fried Garlic', 'ビーフガーリックチャーハン', 36000),
            item('chicken-nanban', 'Chicken Nanban', 'チキン南蛮', 38000, 'Karaage renyah dengan saus nanban creamy yang manis dan sedikit asam.'),
            item('gohan-oni-karage', 'Gohan Oni Karage', 'ごはん鬼唐揚げ', 32000, 'Dengan nasi dan sayuran. Sangat pedas.'),
            telurMata, telurOmega
        ] },
        { id: 'camilan', title: 'Camilan', items: [
            item('karaage-salad', 'Karaage Salad', 'からあげサラダ', 35000, 'Karaage renyah, sayuran segar, dan dressing khas Jepang.'),
            item('oni-karage', 'Oni Karage', '鬼唐揚げ', 28000, 'Paha ayam juicy dengan saus lava pedas.'),
            item('chicken-katsu', 'Chicken Katsu', 'チキンカツ', 18000),
            item('chicken-karage', 'Chicken Karage', 'チキン唐揚げ', 24000),
            item('chicken-teriyaki', 'Chicken Teriyaki', 'チキン照り焼き', 21000),
            item('gyoza', 'Gyoza', '餃子', 22000),
            item('gyomenasai', 'Gyomenasai', 'ギョウメンサイ', 26000),
            item('gyoza-creamy-sauce', 'Gyoza Creamy Sauce', '餃子クリーミーソース', 35000),
            item('chicken-mentai', 'Chicken Mentai (with Rice)', 'チキン明太子（ご飯付き）', 25000),
            item('super-poteto', 'Super Poteto', 'スーパーポテト', 23000),
            item('kentang-goreng', 'Kentang Goreng', 'フライドポテト', 17000),
            item('onion-ring', 'Onion Ring', '', 25000),
            item('pangsit-goreng', 'Pangsit Goreng', '', { Original: 24000, Mozarella: 30000 }),
            item('milk-pudding', 'Milk Pudding', '', 18000)
        ] },
        { id: 'kopi', title: 'Kopi', cup: true, items: [
            item('americano', 'Americano', 'アメリカーノ', hotIce(15000, 17000)),
            item('americano-lemonade', 'Americano Lemonade', 'アメリカーノレモネード', 20000),
            item('applelicano', 'Applelicano', 'アップルリカーノ', 20000),
            item('berrycano', 'Berrycano', 'ベリーカーノ', 30000),
            item('honeymoon-coffee', 'Honeymoon Coffee', 'ハニームーンコーヒー', 22000),
            item('sparkle-peach', 'Sparkle Peach', 'スパークルピーチ', 22000),
            item('gambaren', 'Gambaren', '', hotIce(20000, 22000)),
            item('sanger', 'Sanger', '', hotIce(18000, 20000)),
            item('sanger-cincau', 'Sanger Cincau', 'サンゲルチンチャウ', 25000),
            item('caffe-latte', 'Caffe Latte', '', hotIce(20000, 22000)),
            item('vanilla-latte', 'Vanilla Latte', '', hotIce(20000, 22000)),
            item('moccacino', 'Moccacino', '', hotIce(20000, 22000)),
            item('dirty-coffee', 'Dirty Coffee', '', 22000),
            item('caramel-machiato', 'Caramel Machiato', '', 28000),
            item('butterscotch-latte', 'Butterscotch Latte', '', 30000),
            item('butterscotch-sea-salt-regal', 'Butterscotch Sea Salt Regal Coffee', 'バタースコッチシーソルトリーガル', 30000),
            item('pandan-latte-coffee', 'Pandan Latte Coffee', 'パンダンラテコーヒー', 25000),
            item('kopi-susu-doragon', 'Kopi Susu Doragon', '', 25000)
        ] },
        { id: 'matcha', title: 'Matcha & Soda', cup: true, items: [
            item('matcha-latte', 'Matcha Latte', '抹茶ラテ', hotIce(22000, 24000)),
            item('strawberry-matcha', 'Strawberry Matcha', 'ストロベリーマッチャ', 35000),
            item('matcha-aren', 'Matcha Aren', '抹茶アレン', 26000),
            item('strobeleng', 'Strobeleng', 'ストロベレング', 35000),
            item('chocolatte', 'Chocolatte', 'ショコラッテ', hotIce(20000, 22000)),
            item('red-velvet', 'Red Velvet', 'レッドベルベット', hotIce(20000, 22000)),
            item('mama-lemon', 'Mama Lemon', 'ママレモン', 20000),
            item('butterfly-effect', 'Butterfly Effect', 'バタフライエフェクト', 20000),
            item('kelp-shake', 'Kelp Shake', 'ケルプシェイク', 20000)
        ] },
        { id: 'teh', title: 'Teh', cup: true, items: [
            item('japanesse-lemonade', 'Japanesse Lemonade', 'ジャパニーズレモネード', 24000),
            item('sotorobery-fantasy', 'Sotorobery Fantasy', 'ストロベリーファンタジー', 35000),
            item('apple-tea', 'Apple Tea', 'アップルティー', 22000),
            item('tea-tarik', 'Tea Tarik', 'ティータリック', hotIce(19000, 21000)),
            item('thai-tea', 'Thai Tea', 'タイティー', hotIce(20000, 22000)),
            item('tea-manis', 'Tea Manis', 'テアマニス', hotIce(12000, 14000)),
            item('lemon-tea', 'Lemon Tea', 'レモンティー', hotIce(20000, 22000)),
            item('lychee-tea', 'Lychee Tea', 'ライチティー', 24000),
            item('honeymoon-tea', 'Honeymoon Tea', 'ハニームーンティー', hotIce(20000, 22000))
        ] },
        { id: 'signature', title: 'Signature Drink', cup: true, items: [
            item('cendol-gambare', 'Cendol Gambare', '', 22000),
            item('matcha-caramel', 'Matcha Caramel', '', 26000),
            item('chocolatte-pistachio', 'Chocolatte Pistachio', '', 26000),
            item('coffee-caramel-pistachio', 'Coffee Caramel Pistachio', '', 27000),
            item('strawberry-tea', 'Strawberry Tea', '', 26000),
            item('thai-tea-coklat', 'Thai Tea Coklat', '', 28000),
            item('thai-tea-cheese-cream', 'Thai Tea Cheese Cream', '', 28000),
            item('susu-kedelai-opa', 'Susu Kedelai Opa', '', 12000)
        ] }
    ];
})();
