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
        guideHint: '「ブラウザ ⇔ Webサーバ間のページ送受信」を担当するアプリケーション層のプロトコルを選ぼう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表1：TCP/IP 4層モデルと主要プロトコル対応表</div>
        <table class="mock-tbl">
            <thead><tr><th>階層</th><th>主なプロトコル</th><th>担当する役割</th></tr></thead>
            <tbody>
                <tr><td>アプリケーション層</td><td class="q-blank" data-reveal="HTTP / DNS">［ ？ ］</td><td>Webページ送受信 / 名前解決</td></tr>
                <tr><td>トランスポート層</td><td>TCP / UDP</td><td>データの分割・順序制御・信頼性</td></tr>
                <tr><td>インターネット層</td><td>IP</td><td>宛先IPアドレスへの経路配送</td></tr>
                <tr><td>ネットワークIF層</td><td>Ethernet / Wi-Fi</td><td>物理回線・電波の信号伝送</td></tr>
            </tbody>
        </table>
    </div>`,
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
        guideHint: '「404 Not Found（見つからない）」と「500 Server Error（サーバ内部障害）」を正確に組み合わせよう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 プログラム2：Webアクセスログ抜粋 ＆ ステータス分類表</div>
        <div class="mock-dncl" style="margin-bottom:7px;">
            <div class="mock-dncl-head">access.log（HTTP応答記録）</div>
            <pre class="mock-dncl-body"><span class="mock-ln">01</span>GET  /index.html  → <span class="num">200</span> OK
<span class="mock-ln">02</span>GET  /map.png     → <span class="num">404</span> Not Found
<span class="mock-ln">03</span>POST /login       → <span class="num">500</span> Internal Server Error</pre>
        </div>
        <table class="mock-tbl">
            <thead><tr><th>番号帯</th><th>200番台</th><th>400番台 (404)</th><th>500番台 (500)</th></tr></thead>
            <tbody><tr><th>意味</th><td class="ok-mark">正常成功</td><td class="q-blank" data-reveal="未発見">［ ？ ］</td><td class="q-blank" data-reveal="サーバ障害">［ ？ ］</td></tr></tbody>
        </table>
    </div>`,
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
        guideHint: '転送表を見ると A が B へ、B がまた A へ送り返しているよ！この現象を何と呼ぶかな？',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図3：ルータA・Bの転送表とルーティングループ</div>
        <div class="mock-vis-dual">
            <div class="mock-tbl-box">
                <div class="mock-tbl-head">転送表（宛先: 端末Ⅳ）</div>
                <table class="mock-tbl">
                    <thead><tr><th>ルータ</th><th>宛先Ⅳの次ホップ</th></tr></thead>
                    <tbody>
                        <tr><td><strong>ルータA</strong></td><td class="ng-mark">→ ルータB</td></tr>
                        <tr><td><strong>ルータB</strong></td><td class="ng-mark">→ ルータA</td></tr>
                    </tbody>
                </table>
            </div>
            <div class="mock-vis-svg-box">
                <svg viewBox="0 0 320 96" role="img" aria-label="ルータAとBの転送ループ図">
                    <rect x="0" y="0" width="320" height="96" rx="6" fill="#0B152B"/>
                    <rect x="20" y="28" width="84" height="38" rx="7" fill="#1E293B" stroke="#38BDF8" stroke-width="2"/>
                    <text x="62" y="51" fill="#E0F2FE" font-size="12" font-weight="bold" text-anchor="middle">ルータA</text>
                    <rect x="150" y="28" width="84" height="38" rx="7" fill="#1E293B" stroke="#FB7185" stroke-width="2"/>
                    <text x="192" y="51" fill="#FFE4E6" font-size="12" font-weight="bold" text-anchor="middle">ルータB</text>
                    <path d="M 104 38 L 148 38" stroke="#FACC15" stroke-width="2.5"/>
                    <path d="M 148 56 L 104 56" stroke="#EF4444" stroke-width="2.5"/>
                    <text x="126" y="31" fill="#FEF08A" font-size="9.5" text-anchor="middle">→</text>
                    <text x="126" y="70" fill="#FCA5A5" font-size="9.5" text-anchor="middle">←</text>
                    <rect x="252" y="28" width="54" height="38" rx="7" fill="#0F172A" stroke="#64748B" stroke-dasharray="4 2"/>
                    <text x="279" y="51" fill="#94A3B8" font-size="10.5" text-anchor="middle">端末Ⅳ</text>
                </svg>
            </div>
        </div>
    </div>`,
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
        guideHint: 'ドメイン名（文字の住所）をIPアドレス（数字の住所）に変換する「電話帳サーバ」はどれかな？',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図4：URL入力からWebページ表示までの手順</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 98" role="img" aria-label="URLからDNSでIP解決してWebサーバ接続する流れ">
                <rect x="0" y="0" width="560" height="98" rx="6" fill="#0B152B"/>
                <rect x="18" y="24" width="132" height="46" rx="7" fill="#1E3A8A" stroke="#38BDF8" stroke-width="2"/>
                <text x="84" y="45" fill="#FFF" font-size="11.5" font-weight="bold" text-anchor="middle">① 端末α</text>
                <text x="84" y="61" fill="#BAE6FD" font-size="9.5" text-anchor="middle">URL（ドメイン名）入力</text>
                <text x="166" y="52" fill="#FACC15" font-size="18">→</text>
                <rect x="182" y="24" width="160" height="46" rx="7" fill="#78350F" stroke="#FACC15" stroke-width="2"/>
                <text x="262" y="45" fill="#FEF08A" font-size="11.5" font-weight="bold" text-anchor="middle">② ［ ？ ］へ問合せ</text>
                <text x="262" y="61" fill="#FDE68A" font-size="9.5" text-anchor="middle">ドメイン名 ⇄ IPアドレス</text>
                <text x="358" y="52" fill="#FACC15" font-size="18">→</text>
                <rect x="374" y="24" width="168" height="46" rx="7" fill="#064E3B" stroke="#34D399" stroke-width="2"/>
                <text x="458" y="45" fill="#DCFCE7" font-size="11.5" font-weight="bold" text-anchor="middle">③ Webサーバ接続</text>
                <text x="458" y="61" fill="#86EFAC" font-size="9.5" text-anchor="middle">取得したIP宛にHTTP要求</text>
            </svg>
        </div>
    </div>`,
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
        guideHint: 'SMTP・POP3・IMAP はすべてメール関係だよ！残り1つがIPアドレスを配る仕組み。',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表5：ルータ・メール関連プロトコルの役割比較</div>
        <table class="mock-tbl">
            <thead><tr><th>プロトコル名</th><th>主な役割</th></tr></thead>
            <tbody>
                <tr><td><strong>DHCP</strong></td><td class="q-blank" data-reveal="IP自動割当">［ ？ ］</td></tr>
                <tr><td><strong>SMTP</strong></td><td>電子メールの送信</td></tr>
                <tr><td><strong>POP3 / IMAP</strong></td><td>電子メールの受信</td></tr>
            </tbody>
        </table>
    </div>`,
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
        guideHint: '通信経路を暗号化することでどんな脅威（盗聴・改ざん等）を防げるか選ぼう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表6：HTTP と HTTPS（TLS暗号化）のセキュリティ比較</div>
        <table class="mock-tbl">
            <thead><tr><th>方式</th><th>経路上のデータ</th><th>盗聴・改ざんリスク</th></tr></thead>
            <tbody>
                <tr><td><code>http://</code></td><td>平文（そのまま丸見え）</td><td class="ng-mark">高い（危険）</td></tr>
                <tr><td><code>https://</code></td><td>TLSで暗号化</td><td class="ok-mark">防げる（安全）</td></tr>
            </tbody>
        </table>
    </div>`,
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
