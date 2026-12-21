/**
 * マスクドペンギン倶楽部 〜激突ネットワークランド〜 (main.js)
 * template: hero-push / 完全オリジナルキャラクター＆用語構成
 */
const sound = new LegoSoundEngine();
let currentHero = 0;
let life = 100, tech = 50, yen = 300, pushPct = 50;
let enemyIdx = 0;
const clearedStages = { 1: false, 2: false, 3: false, 4: false };
const lampsLit = { 0: false, 1: false, 2: false, 3: false };
const s3Ok = { 1: false, 2: false };
let routeOk = false;

const HEROES = [
    { name: 'ペンギン1号', sprite: 'penguin', tag: 'HTTP/Web' },
    { name: 'たこ焼き2号', sprite: 'tako', tag: 'ルータ/IP' },
    { name: 'おにぎり3号', sprite: 'onigiri', tag: 'DNS/防御' },
];

const ENEMIES = [
    {
        name: 'エラー怪人404', sprite: 'chikuwa', bestHero: 0, killed: false,
        q: 'Webブラウザが要求したページがサーバ上に見つからない時に返るHTTPステータスコードは？',
        opts: ['404（Not Found）', '200（OK）', '500（サーバ内部障害）'], ans: 0
    },
    {
        name: 'ループ怪人IP', sprite: 'banana', bestHero: 1, killed: false,
        q: 'ネットワーク上でパケットを宛先IPアドレスまで中継・経路選択する機器は？',
        opts: ['ルータ', 'キーボード', 'ディスプレイ'], ans: 0
    },
    {
        name: '迷子怪人ドメイン', sprite: 'ham', bestHero: 2, killed: false,
        q: 'URLのドメイン名を対応するIPアドレスへ変換（名前解決）する仕組みは？',
        opts: ['DNS', 'SMTP', 'DHCP'], ans: 0
    },
];

function showScreen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); document.getElementById(id)?.classList.add('active'); }
function toggleAudio() { const btn = document.getElementById('btn-audio'); if (sound && btn) sound.toggleMute(btn, 'main'); }
function startApp() { sound.playClick(); showScreen('screen-play'); switchStage(1); }
function startAtStage(n) { sound.playClick(); showScreen('screen-play'); switchStage(n); }
function restartApp() { sound.playClick(); showScreen('screen-title'); }

function switchStage(num) {
    sound.playClick();
    document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', Number(t.dataset.st) === num));
    document.querySelectorAll('.stage-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`stage-${num}`)?.classList.add('active');
    if (num === 1) drawPushArena();
}

function updateHud() {
    const kills = ENEMIES.filter(e => e.killed).length;
    document.getElementById('hp-hero-name') && (document.getElementById('hp-hero-name').textContent = HEROES[currentHero].name);
    document.getElementById('hp-life') && (document.getElementById('hp-life').textContent = String(life));
    document.getElementById('hp-tech') && (document.getElementById('hp-tech').textContent = String(tech));
    document.getElementById('hp-yen') && (document.getElementById('hp-yen').textContent = `¥${yen}`);
    document.getElementById('hp-kills') && (document.getElementById('hp-kills').textContent = `${kills}/3`);
    document.getElementById('clear-kills') && (document.getElementById('clear-kills').textContent = `${kills}/3`);
    document.getElementById('clear-yen') && (document.getElementById('clear-yen').textContent = `¥${yen}`);
    const b1 = document.getElementById('badge-s1');
    if (b1) { b1.textContent = `撃破 ${kills}/3`; if (kills === 3) { b1.classList.add('ok'); clearedStages[1] = true; } }
    const lCnt = Object.values(lampsLit).filter(Boolean).length;
    const b2 = document.getElementById('badge-s2');
    if (b2) { b2.textContent = `${lCnt}/4 点灯`; if (lCnt === 4 && routeOk) { b2.classList.add('ok'); clearedStages[2] = true; } }
    for (let i = 1; i <= 4; i++) document.querySelector(`.st-tab[data-st="${i}"]`)?.classList.toggle('done', clearedStages[i]);
}

function pickHero(i) {
    currentHero = i;
    sound.playClick();
    document.querySelectorAll('.hero-card').forEach(c => c.classList.toggle('active', Number(c.dataset.h) === i));
    document.querySelectorAll('#s1-hero-bar .hp-chip').forEach(c => c.classList.toggle('active', Number(c.dataset.h) === i));
    updateHud();
    drawPushArena();
}

function drawPushArena(flash = false) {
    const cv = document.getElementById('push-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#050814'; ctx.fillRect(0, 0, cv.width, cv.height);
    // 壁ライン
    ctx.fillStyle = '#E11D48'; ctx.fillRect(0, 0, 10, cv.height); ctx.fillRect(cv.width - 10, 0, 10, cv.height);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(10, 132, cv.width - 20, 38);
    // 中央押合位置
    const midX = 110 + (pushPct / 100) * 340;
    const en = ENEMIES[enemyIdx] || ENEMIES[0];
    if (window.LegoPixelWorld) {
        window.LegoPixelWorld.drawSprite(ctx, HEROES[currentHero].sprite, midX - 66, 72, 3.2, 0, { mood: 'doya' });
        window.LegoPixelWorld.drawSprite(ctx, en.sprite, midX + 14, 72, 3.2, 0, { mood: en.killed ? 'sleep' : 'kyomu' });
    }
    if (flash) {
        ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(midX, 62); ctx.lineTo(midX, 128); ctx.stroke();
    }
    ctx.fillStyle = '#FEF08A'; ctx.font = 'bold 11px Consolas'; ctx.textAlign = 'center';
    ctx.fillText(HEROES[currentHero].name, Math.max(60, midX - 42), 56);
    ctx.fillStyle = '#FDA4AF';
    ctx.fillText(en.name, Math.min(cv.width - 60, midX + 38), 56);
    const fill = document.getElementById('push-fill');
    const lbl = document.getElementById('push-lbl');
    if (fill) fill.style.width = `${pushPct}%`;
    if (lbl) lbl.textContent = `押し合いパワー ${pushPct}%`;
}

function renderBattle() {
    const en = ENEMIES[enemyIdx];
    const box = document.getElementById('s1-battle-box'); if (!box) return;
    if (en.killed) {
        const nextIdx = ENEMIES.findIndex(e => !e.killed);
        box.innerHTML = `<strong style="color:#6EE7B7;">🏆 ${en.name} を壁へ叩きつけて撃破！（賞金 ¥300 GET）</strong>` +
            (nextIdx >= 0
                ? `<div style="margin-top:8px;"><button type="button" class="hp-btn primary" onclick="nextEnemy(${nextIdx})">▶ 次の怪人へ挑む</button></div>`
                : '<div style="margin-top:6px;color:#FACC15;">全3体の怪人を撃破完了ペン！S2の4層ランプ扉へ進むペン！</div>');
        return;
    }
    const bonus = currentHero === en.bestHero ? '（★担当ヒーロー相性バツグン！一撃撃破！）' : '';
    box.innerHTML = `<div><strong>VS ${en.name} ${bonus}</strong><br>${en.q}</div>
        <div class="opts-row">${en.opts.map((o, i) => `<button type="button" class="opt-btn" onclick="pushAttack(${i}, ${en.ans}, this)">${o}</button>`).join('')}</div>`;
}

function nextEnemy(idx) {
    enemyIdx = idx; pushPct = 50; sound.playClick(); drawPushArena(); renderBattle();
}

function pushAttack(pick, ans, btn) {
    const en = ENEMIES[enemyIdx];
    const msg = document.getElementById('s1-msg');
    if (pick === ans) {
        const power = currentHero === en.bestHero ? 50 : 35;
        pushPct = Math.min(100, pushPct + power);
        tech += 10;
        sound.playSuccess();
        drawPushArena(true);
        if (pushPct >= 100 || currentHero === en.bestHero) {
            en.killed = true; yen += 300; pushPct = 95;
            if (msg) msg.textContent = `💥 ${en.name} を壁まで吹き飛ばしたペン！賞金 ¥300 獲得！`;
            drawPushArena(true);
        } else {
            if (msg) msg.textContent = `💪 押し込んだペン！あとひと押しペン！（${HEROES[en.bestHero].name}なら一撃！）`;
        }
        updateHud();
        renderBattle();
    } else {
        pushPct = Math.max(10, pushPct - 18);
        life = Math.max(10, life - 15);
        sound.playAlert();
        btn.classList.add('wrong');
        if (msg) msg.textContent = 'うわっ押し戻されたペン…改造ラボで回復もできるペン！';
        drawPushArena();
        updateHud();
    }
}

function buyHeal() {
    if (yen < 100) { sound.playAlert(); return; }
    yen -= 100; life = 100; sound.playSuccess();
    document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = '🔧 改造ラボで LIFE 全回復したペン！');
    updateHud();
}

function buyTicket() {
    if (yen < 150) { sound.playAlert(); return; }
    const en = ENEMIES[enemyIdx];
    if (en.killed) return;
    yen -= 150; sound.playSuccess();
    const wrong = Array.from(document.querySelectorAll('#s1-battle-box .opt-btn')).find((_, i) => i !== en.ans);
    if (wrong) wrong.classList.add('cut');
    document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = '🎫 助っ人チケット発動！誤答を1つ除外したペン！');
    updateHud();
}

/* S2: TCP/IP 4層ランプ扉 */
const LAMP_DATA = [
    { layer: 'アプリケーション層', q: 'Web閲覧や名前解決に使うのは？', opts: ['HTTP / DNS', 'IP', 'イーサネット'], ans: 0 },
    { layer: 'トランスポート層', q: 'データ分割・信頼性制御を担うのは？', opts: ['TCP / UDP', 'HTTP', '光ファイバ'], ans: 0 },
    { layer: 'インターネット層', q: '宛先IPアドレスで届けるのは？', opts: ['IP', 'SMTP', 'UTF-8'], ans: 0 },
    { layer: 'ネットワークIF層', q: 'LANケーブル・Wi-Fiなど物理接続は？', opts: ['イーサネット / 無線LAN', 'DNS', 'TCP'], ans: 0 },
];
function renderLamps() {
    const wrap = document.getElementById('lamp-gate'); if (!wrap) return;
    wrap.innerHTML = LAMP_DATA.map((d, i) => `
        <div class="lamp-card ${lampsLit[i] ? 'lit' : ''}" id="lamp-${i}">
            <div class="lamp-head"><span class="lamp-bulb"></span><span>${d.layer} ${lampsLit[i] ? '点灯✓' : ''}</span></div>
            <div>${d.q}</div>
            <div class="opts-row">${d.opts.map((o, oi) => `<button type="button" class="opt-btn" onclick="chkLamp(${i},${oi === d.ans},this)">${o}</button>`).join('')}</div>
        </div>`).join('');
    const rq = document.getElementById('s2-route-quiz');
    if (rq) {
        rq.innerHTML = `<div class="chk-card ${routeOk ? 'ok' : ''}" style="margin-top:8px;">
            <strong>経路表チェック（2026年6月進研模試型）：</strong>ルータAが「端末Ⅳ→B」、ルータBが「端末Ⅳ→A」と設定されているとき何が起きる？
            <div class="opts-row">
                <button type="button" class="opt-btn" onclick="chkRoute(true,this)">AとBの間で無限ループし届かない</button>
                <button type="button" class="opt-btn" onclick="chkRoute(false,this)">2倍速で端末Ⅳへ届く</button>
            </div></div>`;
    }
}
function chkLamp(i, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); lampsLit[i] = true; document.getElementById(`lamp-${i}`)?.classList.add('lit'); updateHud(); }
    else sound.playAlert();
}
function chkRoute(ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); routeOk = true; updateHud(); }
    else sound.playAlert();
}

/* S3: Web閲覧手順 */
function renderS3() {
    const w = document.getElementById('s3-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s3Ok[1] ? 'ok' : ''}"><strong>問1：</strong>WebページのURLを入力した直後、最初にIPアドレスを問い合わせる先は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS3(1,true,this)">DNSサーバ</button><button type="button" class="opt-btn" onclick="chkS3(1,false,this)">プリンタ</button></div></div>
        <div class="chk-card ${s3Ok[2] ? 'ok' : ''}"><strong>問2：</strong>サーバプログラム側の内部エラーを示すHTTPステータスコードは？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS3(2,true,this)">500</button><button type="button" class="opt-btn" onclick="chkS3(2,false,this)">200</button></div></div>`;
}
function chkS3(id, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); s3Ok[id] = true; if (s3Ok[1] && s3Ok[2]) { clearedStages[3] = true; const b = document.getElementById('badge-s3'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } } updateHud(); }
    else sound.playAlert();
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：ネットワーク＆プロトコル', soundEngine: sound,
    tabs: [
        { label: '1. TCP/IP 4層', html: '<p>アプリ(HTTP/DNS/SMTP) → トランスポート(TCP/UDP) → インターネット(IP) → ネットワークIF(LAN/Wi-Fi)。</p>' },
        { label: '2. HTTPコード', html: '<p><code>200</code>=正常成功 / <code>404</code>=ページ未発見 / <code>500</code>=サーバ内部障害。</p>' },
        { label: '3. ルータ＆DNS', html: '<p>DNS=ドメイン名↔IP変換 / ルータ=宛先IPで最適経路へ中継（相互向きはループ注意！）/ DHCP=IP自動割当。</p>' },
    ]
});

/* S4: 共通テスト実戦演習（6問・中立SVG・絞込ガイド・バイアス0） */
const quizDataRaw = [
    {
        title: 'Q1. 主要プロトコルの役割（2025第1回共テ模試型）',
        text: '図の4層構成において、ブラウザとWebサーバ間でデータをやり取りするためのプロトコルはどれか。',
        svg: '<svg viewBox="0 0 380 62" width="100%" style="max-width:380px;"><rect x="14" y="12" width="80" height="36" rx="5" fill="#1E3A8A" stroke="#38BDF8"/><text x="54" y="34" fill="#FFF" font-size="11" text-anchor="middle">HTTP</text><rect x="104" y="12" width="80" height="36" rx="5" fill="#065F46" stroke="#10B981"/><text x="144" y="34" fill="#FFF" font-size="11" text-anchor="middle">TCP</text><rect x="194" y="12" width="80" height="36" rx="5" fill="#881337" stroke="#FB7185"/><text x="234" y="34" fill="#FFF" font-size="11" text-anchor="middle">IP</text><rect x="284" y="12" width="80" height="36" rx="5" fill="#78350F" stroke="#FACC15"/><text x="324" y="34" fill="#FEF08A" font-size="11" text-anchor="middle">DNS</text></svg>',
        opts: ['IPでWebページを送受信', 'HTTPでページを送受信', 'TCPで名前解決だけを実行', 'DNSでパケットを直接分割'],
        ans: 1, exp: 'ブラウザとWebサーバのやり取りは HTTP、分割制御は TCP/UDP、宛先IP配送は IP、名前解決は DNS です。',
        elimReasons: {
            'IPでWebページを送受信': 'IPはネットワーク層で宛先アドレスへの配送だけを担当します。',
            'TCPで名前解決だけを実行': '名前解決はDNSの役割であり、TCPは分割や信頼性を担います。',
            'DNSでパケットを直接分割': 'パケット分割はTCP/UDPの役割であり、DNSとは別の機能です。'
        }
    },
    {
        title: 'Q2. HTTPステータスコードの判定',
        text: '図のログ記録から、<code>404</code> と <code>500</code> の意味の正しい組合せはどれか。',
        svg: '<svg viewBox="0 0 380 56" width="100%" style="max-width:380px;"><text x="190" y="23" fill="#FDE047" font-size="11" font-family="Consolas" text-anchor="middle">GET /map.png → 404</text><text x="190" y="43" fill="#FDA4AF" font-size="11" font-family="Consolas" text-anchor="middle">POST /login → 500</text></svg>',
        opts: ['404は成功・500は未発見', '404は未発見・500は障害', '404は障害・500は未発見', '両方とも正常完了の番号'],
        ans: 1, exp: '200番台が成功、404がファイル未発見（要求側）、500がサーバ内部障害です。',
        elimReasons: {
            '404は成功・500は未発見': '成功を示すのは200番台であり、404はエラーコードです。',
            '404は障害・500は未発見': '400番台と500番台のエラー分類が逆になっています。',
            '両方とも正常完了の番号': '正常完了は200番台だけで、400/500番台は異常応答です。'
        }
    },
    {
        title: 'Q3. ルータ転送表とループ障害（2026年6月進研模試型）',
        text: '図の転送表で「端末Ⅰ→端末Ⅳ」が永久に届かない原因として最も適切なものはどれか。',
        svg: '<svg viewBox="0 0 380 60" width="100%" style="max-width:380px;"><rect x="24" y="16" width="76" height="28" rx="4" fill="#1E293B" stroke="#10B981"/><text x="62" y="34" fill="#FFF" font-size="10" text-anchor="middle">A: Ⅳ→B</text><text x="130" y="35" fill="#EF4444" font-size="14">⇄</text><rect x="160" y="16" width="76" height="28" rx="4" fill="#1E293B" stroke="#E11D48"/><text x="198" y="34" fill="#FFF" font-size="10" text-anchor="middle">B: Ⅳ→A</text><text x="305" y="34" fill="#94A3B8" font-size="10" text-anchor="middle">端末Ⅳに未到達</text></svg>',
        opts: ['DNSが暗号鍵を削除したため', 'AとBの間で循環が発生のため', 'ハブがIPを自動割当したため', 'TCPが2進数を逆順にしたため'],
        ans: 1, exp: 'ルータAがBへ、BがAへ相互に転送する設定のためパケットが循環（ループ）して宛先へ届きません。',
        elimReasons: {
            'DNSが暗号鍵を削除したため': '図にDNSや暗号鍵は登場しておらず、原因は転送設定です。',
            'ハブがIPを自動割当したため': 'IP自動割当はDHCPであり、ハブはIP管理を行いません。',
            'TCPが2進数を逆順にしたため': 'TCPがビット列を勝手に逆順にする仕様はありません。'
        }
    },
    {
        title: 'Q4. Web閲覧の通信手順（2025年9月進研模試型）',
        text: '図のシーケンスで、URLからIPアドレスを調べるために最初に行う処理はどれか。',
        svg: '<svg viewBox="0 0 380 56" width="100%" style="max-width:380px;"><rect x="16" y="12" width="104" height="32" rx="4" fill="#1E3A8A" stroke="#38BDF8"/><text x="68" y="32" fill="#FFF" font-size="10" text-anchor="middle">端末α(URL入力)</text><text x="134" y="33" fill="#FACC15">→</text><rect x="150" y="12" width="90" height="32" rx="4" fill="#065F46" stroke="#10B981"/><text x="195" y="32" fill="#FFF" font-size="10" text-anchor="middle">[ ? ] 問合せ</text><text x="254" y="33" fill="#FACC15">→</text><rect x="270" y="12" width="94" height="32" rx="4" fill="#881337" stroke="#FB7185"/><text x="317" y="32" fill="#FFF" font-size="10" text-anchor="middle">Webサーバ接続</text></svg>',
        opts: ['SMTPサーバへメール送信する', 'DNSサーバへIPを問い合わせ', 'プリンタへ出力信号を送るよ', 'DHCPで画像ファイルを圧縮'],
        ans: 1, exp: 'ドメイン名だけでは接続先を特定できないため、まず DNS サーバで IP アドレスを調べます。',
        elimReasons: {
            'SMTPサーバへメール送信する': 'SMTPは電子メール送信のプロトコルでWeb閲覧とは無関係です。',
            'プリンタへ出力信号を送るよ': 'Web接続の手順に印刷機器への信号送信は含まれません。',
            'DHCPで画像ファイルを圧縮': 'DHCPはIPアドレスの自動割当であり画像圧縮機能はありません。'
        }
    },
    {
        title: 'Q5. DHCP と NAT の働き',
        text: '図の家庭内LANルータにおいて、IPアドレスを端末へ自動割当する仕組みはどれか。',
        svg: '<svg viewBox="0 0 380 58" width="100%" style="max-width:380px;"><rect x="20" y="14" width="120" height="30" rx="5" fill="#1E293B" stroke="#FACC15"/><text x="80" y="33" fill="#FEF08A" font-size="10" text-anchor="middle">ルータ(自動配布)</text><text x="160" y="34" fill="#10B981">→</text><rect x="180" y="14" width="180" height="30" rx="5" fill="#0F172A" stroke="#38BDF8"/><text x="270" y="33" fill="#93C5FD" font-size="10" text-anchor="middle">スマホ / PC (IP自動設定)</text></svg>',
        opts: ['SMTPでIPを配布する', 'DHCPでIPを配布する', 'POP3でIPを配布する', 'IMAPでIPを配布する'],
        ans: 1, exp: 'DHCPがIPアドレスの自動割り当て、SMTP=メール送信、POP3/IMAP=メール受信です。',
        elimReasons: {
            'SMTPでIPを配布する': 'SMTPは電子メールを送るためのプロトコルです。',
            'POP3でIPを配布する': 'POP3はメールサーバから受信するためのプロトコルです。',
            'IMAPでIPを配布する': 'IMAPはメールをサーバ上で同期受信するためのプロトコルです。'
        }
    },
    {
        title: 'Q6. HTTPS の安全性',
        text: '図のように <code>http://</code> ではなく <code>https://</code> を使う主な目的はどれか。',
        svg: '<svg viewBox="0 0 380 56" width="100%" style="max-width:380px;"><rect x="24" y="12" width="144" height="32" rx="5" fill="#1E293B" stroke="#64748B"/><text x="96" y="32" fill="#FDA4AF" font-size="10" text-anchor="middle">HTTP: 平文（盗聴リスク）</text><rect x="212" y="12" width="144" height="32" rx="5" fill="#052E16" stroke="#10B981"/><text x="284" y="32" fill="#6EE7B7" font-size="10" text-anchor="middle">HTTPS: 暗号化通信</text></svg>',
        opts: ['通信料を必ず無料にするため', '通信内容の盗聴や改ざん防止', 'HTMLファイルを自動削除する', 'IPアドレスを永久固定するよ'],
        ans: 1, exp: 'HTTPS（HTTP over TLS）により通信経路を暗号化し、盗聴・改ざん・なりすましを防ぎます。',
        elimReasons: {
            '通信料を必ず無料にするため': 'HTTPSはセキュリティ規格であり、通信料金とは無関係です。',
            'HTMLファイルを自動削除する': '暗号化は保護が目的であり、データを削除する仕組みではありません。',
            'IPアドレスを永久固定するよ': 'IPアドレスの固定割当と通信暗号化は別の仕組みです。'
        }
    },
];

let quizData = [], quizAnswers = {};
function prepareQuiz() {
    const slots = LegoUI.buildBalancedSlots(quizDataRaw.length, 4);
    quizData = quizDataRaw.map((q, idx) => {
        const ansText = q.opts[q.ans], dist = q.opts.filter((_, i) => i !== q.ans);
        const slot = slots[idx] % 4, newOpts = []; let di = 0;
        for (let s = 0; s < 4; s++) newOpts.push(s === slot ? ansText : dist[di++]);
        return { ...q, opts: newOpts, ans: slot };
    });
}
function runQuizGuide(qi) {
    const q = quizData[qi]; if (!q) return;
    const wrongs = q.opts.map((_, idx) => idx).filter(idx => idx !== q.ans).slice(0, 2);
    const lines = wrongs.map(oi => {
        const row = document.getElementById(`qrow-${qi}-${oi}`);
        if (row) { row.classList.add('elim'); row.querySelector('.quiz-elim-btn')?.classList.add('active'); }
        const optText = q.opts[oi];
        const reason = (q.elimReasons && q.elimReasons[optText]) || '図や定義と矛盾する選択肢です。';
        return `<div>✂️ <strong>${oi + 1}. ${optText}</strong> を除外：${reason}</div>`;
    });
    const box = document.getElementById(`qguide-${qi}`);
    if (box) { box.innerHTML = '<strong>💡 絞込ガイド（誤答カット＆理由ペン）：</strong>' + lines.join(''); box.classList.add('show'); }
    sound.playClick();
}
function renderQuiz() {
    const wrap = document.getElementById('quiz-list'); if (!wrap) return;
    wrap.innerHTML = quizData.map((q, qi) => `<div class="quiz-card" id="qcard-${qi}">
        <div class="quiz-qtitle">${q.title}</div><div class="quiz-qtext">${q.text}</div>
        <div class="quiz-visual">${q.svg}</div>
        <div class="quiz-guide-row">
            <button type="button" class="quiz-guide-btn" data-qi="${qi}" onclick="runQuizGuide(${qi})">💡 絞込ガイド（誤答カット＆理由）</button>
            <div class="quiz-guide-box" id="qguide-${qi}"></div>
        </div>
        <div class="quiz-opts">${q.opts.map((opt, oi) => `<div class="quiz-opt-row" id="qrow-${qi}-${oi}">
            <button type="button" class="opt-btn" onclick="answerQuiz(${qi},${oi},this)">${oi + 1}. ${opt}</button>
            <button type="button" class="quiz-elim-btn" onclick="toggleElim(${qi},${oi},this)">✂️</button>
        </div>`).join('')}</div>
        <div class="quiz-exp" id="qexp-${qi}"></div></div>`).join('');
}
function toggleElim(qi, oi, btn) { document.getElementById(`qrow-${qi}-${oi}`)?.classList.toggle('elim'); btn.classList.toggle('active'); sound.playClick(); }
function answerQuiz(qi, oi, btn) {
    const q = quizData[qi], card = document.getElementById(`qcard-${qi}`); if (!card) return;
    quizAnswers[qi] = oi;
    card.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(oi === q.ans ? 'correct' : 'wrong');
    oi === q.ans ? sound.playSuccess() : sound.playAlert();
    const expEl = document.getElementById(`qexp-${qi}`);
    if (expEl) { expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解ペン！</strong>' : '❌ <strong>不正解ペン！</strong>'} ${q.exp}`; expEl.classList.add('show'); }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) { b4.classList.add('ok'); clearedStages[4] = true; updateHud(); } }
}
function showClear() {
    sound.playFanfare(); showScreen('screen-clear');
    const qCnt = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${qCnt}/6`);
    updateHud();
    LegoUI.mountPasscodeBox('passcode-slot', '4層ランプとDNSとHTTPを押し合い突破してネットワーク防衛ペン', sound, {
        badges: qCnt === 6 ? ['★', '👑'] : qCnt >= 4 ? ['★'] : [],
        badgeDefs: [{ icon: '★', label: '共テ演習4問以上', earned: qCnt >= 4 }, { icon: '👑', label: '完全防衛', earned: qCnt === 6 }]
    });
}

// 初期描画
if (window.LegoPixelWorld) {
    HEROES.forEach((h, i) => {
        const c = document.getElementById(`t-hero-${i}`);
        if (c) window.LegoPixelWorld.drawSprite(c.getContext('2d'), h.sprite, 2, 2, 2.7, 0, { mood: 'doya' });
    });
}
drawPushArena();
renderBattle();
renderLamps();
renderS3();
prepareQuiz();
renderQuiz();
updateHud();
