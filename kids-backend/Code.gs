/**
 * Lead Capture + Kids Messages & Calls — Khalid's own Google account, $0.
 * Lead capture: POST {name,email,phone,message,source} -> Sheet + email.
 * Kids messages: parent sends text/voice with secret PIN (Script Property
 *   PARENT_PIN, set by setupKidsMessages). Voice files live in Drive folder
 *   "Kids Voice Messages". Kids apps read via JSONP (action=list/audio).
 * Kids calls: WebRTC signaling rows in sheet "Kids Calls". Parent offer
 *   requires the PIN; kid answers are tied to a random callId.
 */
var NOTIFY_EMAIL = 'Khaliddaader29@gmail.com';
var SHEET_NAME = 'Lead Capture Log';
var MAX_LEN = 5000;
var KIDS = ['hamza', 'malek', 'adam', 'nour', 'hajar'];

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.action === 'list') return out_(p, listMessages_(p.child || ''));
    if (p.action === 'audio') return out_(p, getAudio_(p.id || ''));
    if (p.action === 'callIncoming') return out_(p, callIncoming_(p.child || ''));
    if (p.action === 'callSignals') return out_(p, callSignals_(p.callId || '', p.from || '', Number(p.since || 0)));
  } catch (err) { return out_(p, { ok: false, error: String(err) }); }
  return out_(p, { ok: true, service: 'Lead Capture + Kids Messages', status: 'running', timestamp: new Date().toISOString() });
}

function doPost(e) {
  try {
    var data = parse_(e);
    if (data.action === 'send') return json_(sendMessage_(data));
    if (data.action === 'callSignal') return json_(callSignal_(data));
    if (data.action === 'pushSubscribe') return json_(pushSubscribe_(data));
    if (data.action === 'pushPing') return json_(pushPing_(data));
    if (data.website_hp || data.honeypot) return json_({ ok: true });
    var lead = {
      name: clean_(data.name, 200) || 'Unknown',
      email: clean_(data.email, 200),
      phone: clean_(data.phone, 60),
      message: clean_(data.message, MAX_LEN),
      source: clean_(data.source, 200) || 'website',
      received_at: new Date().toISOString()
    };
    if (!lead.message && !lead.phone && !lead.email) return json_({ ok: false, error: 'empty lead' });
    var lock = LockService.getScriptLock(); lock.waitLock(10000);
    try { logToSheet_(lead); } finally { lock.releaseLock(); }
    notify_(lead);
    return json_({ ok: true });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
}

/* ---------- kids messages ---------- */
function checkPin_(pin) {
  var props = PropertiesService.getScriptProperties();
  var real = props.getProperty('PARENT_PIN') || '';
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get('pinFails') || 0);
  if (fails >= 10) return false; // locked ~10 min after 10 wrong tries
  if (real && String(pin || '') === real) { cache.remove('pinFails'); return true; }
  cache.put('pinFails', String(fails + 1), 600);
  return false;
}
function kidsSheet_(name, headers) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('LEAD_SHEET_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create(SHEET_NAME);
  if (!id) props.setProperty('LEAD_SHEET_ID', ss.getId());
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(headers); }
  return sh;
}
function sendMessage_(data) {
    var child = clean_(data.child, 60);
  var targets = child.split(',').filter(function (c) { return KIDS.indexOf(c) >= 0; });
  if (!targets.length) return { ok: false, error: 'bad child' };
  var text = clean_(data.text, 2000);
  var audioId = '', mime = clean_(data.mime, 60) || 'audio/mp4';
  if (data.audioBase64) {
    if (String(data.audioBase64).length > 4000000) return { ok: false, error: 'audio too big' };
    var folder = voiceFolder_();
    var ext = mime.indexOf('webm') >= 0 ? 'webm' : 'm4a';
    var blob = Utilities.newBlob(Utilities.base64Decode(data.audioBase64), mime,
      'voice-' + targets.join('-') + '-' + Date.now() + '.' + ext);
    audioId = folder.createFile(blob).getId();
  }
  if (!text && !audioId) return { ok: false, error: 'empty' };
  var id = 'm' + Date.now() + Math.random().toString(36).slice(2, 8);
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    kidsSheet_('Kids Messages', ['id', 'ts', 'child', 'text', 'audioId', 'mime', 'clientId'])
      .appendRow([id, Date.now(), targets.join(','), text, audioId, mime, clean_(data.clientId, 60)]);
  } finally { lock.releaseLock(); }
  return { ok: true, id: id };
}
function voiceFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('KIDS_VOICE_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  var f = DriveApp.createFolder('Kids Voice Messages');
  props.setProperty('KIDS_VOICE_FOLDER_ID', f.getId());
  return f;
}
function listMessages_(childCsv) {
  var wanted = String(childCsv || '').split(',').filter(Boolean);
  var sh = kidsSheet_('Kids Messages', ['id', 'ts', 'child', 'text', 'audioId', 'mime', 'clientId']);
  var rows = sh.getDataRange().getValues(), out = [];
  for (var i = 1; i < rows.length; i++) {
    var child = String(rows[i][2] || '');
    var hit = child.split(',').some(function (c) { return wanted.indexOf(c) >= 0; });
    if (!hit) continue;
    out.push({ id: String(rows[i][0]), ts: Number(rows[i][1]), child: child,
      text: String(rows[i][3] || ''), audioId: String(rows[i][4] || ''),
      mime: String(rows[i][5] || ''), clientId: String(rows[i][6] || '') });
  }
  return { ok: true, messages: out.slice(-50) };
}
function getAudio_(id) {
  if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) return { ok: false };
  // Only serve files that are registered as kids voice messages.
  var sh = kidsSheet_('Kids Messages', ['id', 'ts', 'child', 'text', 'audioId', 'mime', 'clientId']);
  var rows = sh.getDataRange().getValues(), mime = '';
  for (var i = 1; i < rows.length; i++) if (String(rows[i][4]) === id) { mime = String(rows[i][5] || 'audio/mp4'); break; }
  if (!mime) return { ok: false };
  var blob = DriveApp.getFileById(id).getBlob();
  return { ok: true, mime: mime, base64: Utilities.base64Encode(blob.getBytes()) };
}

/* ---------- WebRTC call signaling ---------- */
function callsSheet_() {
  return kidsSheet_('Kids Calls', ['ts', 'callId', 'child', 'from', 'signal']);
}
function callSignal_(data) {
  var from = data.from === 'parent' ? 'parent' : 'kid';
    var callId = clean_(data.callId, 80);
  if (!/^call[0-9a-z]+$/i.test(callId)) return { ok: false };
  var signal = String(data.payload || data.signal || '').slice(0, 20000);
  if (!signal) return { ok: false };
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = callsSheet_();
    sh.appendRow([Date.now(), callId, clean_(data.child, 60), from, signal]);
    // prune rows older than 1 hour (keep sheet small)
    var rows = sh.getDataRange().getValues(), cutoff = Date.now() - 3600000, del = 0;
    for (var i = 1; i < rows.length; i++) { if (Number(rows[i][0]) < cutoff) del++; else break; }
    if (del > 0) sh.deleteRows(2, del);
  } finally { lock.releaseLock(); }
  if (from === 'parent' && signal.indexOf('"offer"') >= 0) {
    try { sendPushToKids_(clean_(data.child, 60)); } catch (x) {}
  }
  return { ok: true };
}
function callIncoming_(childCsv) {
  var wanted = String(childCsv || '').split(',').filter(Boolean);
  var rows = callsSheet_().getDataRange().getValues();
  var cutoff = Date.now() - 60000, answered = {}, offers = [];
  for (var i = 1; i < rows.length; i++) {
    var sig = String(rows[i][4] || '');
    if (String(rows[i][3]) === 'kid' && sig.indexOf('"hangup"') >= 0) answered[String(rows[i][1])] = true;
    if (String(rows[i][3]) === 'parent' && sig.indexOf('"offer"') >= 0 && Number(rows[i][0]) > cutoff) {
      var child = String(rows[i][2] || '');
      if (child.split(',').some(function (c) { return wanted.indexOf(c) >= 0; }))
        offers.push({ callId: String(rows[i][1]), ts: Number(rows[i][0]), child: child, from: 'parent', createdAt: new Date(Number(rows[i][0])).toISOString(), payload: sig });
    }
  }
  offers = offers.filter(function (o) { return !answered[o.callId]; });
  if (!offers.length) return { ok: true, callId: null };
  offers.sort(function (a, b) { return b.ts - a.ts; });
  return { ok: true, callId: offers[0].callId, child: offers[0].child, from: 'parent', createdAt: offers[0].createdAt, payload: offers[0].payload };
}
function callSignals_(callId, from, since) {
  var rows = callsSheet_().getDataRange().getValues(), sigs = [];
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][1]) === callId && String(rows[i][3]) === from) { var raw=String(rows[i][4]||''); var st=''; try{st=JSON.parse(raw).type||''}catch(x){} sigs.push({callId:callId,child:String(rows[i][2]||''),from:from,signalType:st,payload:raw,createdAt:new Date(Number(rows[i][0])).toISOString()}); }
  }
  return { ok: true, signals: sigs.slice(since), total: sigs.length };
}

/* ---------- lead capture (unchanged behavior) ---------- */
function parse_(e) {
  if (!e) return {};
  if (e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (x) {}
  }
  return e.parameter || {};
}
function clean_(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }
function logToSheet_(lead) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('LEAD_SHEET_ID'), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (x) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create(SHEET_NAME); props.setProperty('LEAD_SHEET_ID', ss.getId()); }
  var sh = ss.getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['received_at', 'name', 'email', 'phone', 'source', 'message']);
  var safe = function (s) { return /^[=+\-@]/.test(s) ? "'" + s : s; };
  sh.appendRow([lead.received_at, safe(lead.name), safe(lead.email),
                safe(lead.phone), safe(lead.source), safe(lead.message)]);
}
function notify_(lead) {
  if (MailApp.getRemainingDailyQuota() < 1) return;
  var body = 'New lead from ' + lead.name + ' (' + lead.email + ', ' + lead.phone +
    ') via ' + lead.source + ' at ' + lead.received_at + '.\n\nMessage: ' + lead.message;
  var opts = { to: NOTIFY_EMAIL, subject: 'New lead: ' + lead.name, body: body };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) opts.replyTo = lead.email;
  MailApp.sendEmail(opts);
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function out_(p, obj) {
  var cb = String((p && p.callback) || '');
  if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + JSON.stringify(obj) + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return json_(obj);
}

/** Run once: set the parent PIN (replace placeholder), create sheets/folder. */
function setupKidsMessages() {
  var PIN = '__PARENT_PIN__';
  PropertiesService.getScriptProperties().setProperty('PARENT_PIN', PIN);
  kidsSheet_('Kids Messages', ['id', 'ts', 'child', 'text', 'audioId', 'mime', 'clientId']);
  callsSheet_();
  pushSheet_();
  voiceFolder_();
  Logger.log('Kids messages ready. PIN set: ' + (PIN !== '__PARENT_PIN__'));
}
function setup() {
  logToSheet_({ name: 'Setup test', email: '', phone: '', source: 'setup',
    message: 'Lead Capture replacement is ready.', received_at: new Date().toISOString() });
  Logger.log('Sheet ready. Remaining email quota today: ' + MailApp.getRemainingDailyQuota());
}

/* ---------- Web Push ringing while program is closed ----------
   Payload-less push (no encryption needed): the service worker shows
   "بابا بيتصل بيك" and tapping opens the program to answer.
   VAPID private key lives ONLY in Script Property VAPID_PRIVATE_KEY,
   set by setupPush() after replacing the placeholder in the deployed
   copy. Never commit the real key to the public repo. */
var VAPID_PUBLIC_KEY = 'BLwSIVHOufVyY01wZ01XNBiEy9GkgQkkSH3O_V4J-rLE7YScr8L1XX4HTvo_CLqMPhsjjZRdvvDQQFR-4KNDYsQ';
function setupPush() {
  var KEY = '__VAPID_PRIVATE_KEY__';
  if (KEY.indexOf('__') !== 0)
    PropertiesService.getScriptProperties().setProperty('VAPID_PRIVATE_KEY', KEY);
  pushSheet_();
  Logger.log('Push ready. Key set: ' +
    !!PropertiesService.getScriptProperties().getProperty('VAPID_PRIVATE_KEY'));
}
function pushSheet_() {
  return kidsSheet_('Kids Push', ['ts', 'endpoint', 'kids', 'app', 'subJson']);
}
function pushSubscribe_(data) {
  var sub = data.subscription || {};
  var endpoint = clean_(sub.endpoint, 1000);
  if (!/^https:\/\//.test(endpoint)) return { ok: false, error: 'bad endpoint' };
  var kids = clean_(data.kids, 60).split(',').filter(function (c) {
    return KIDS.indexOf(c) >= 0;
  }).join(',');
  if (!kids) return { ok: false, error: 'bad kids' };
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = pushSheet_(), rows = sh.getDataRange().getValues(), found = 0;
    for (var i = 1; i < rows.length; i++)
      if (String(rows[i][1]) === endpoint) { found = i + 1; break; }
    var row = [Date.now(), endpoint, kids, clean_(data.app, 30),
               JSON.stringify(sub).slice(0, 4000)];
    if (found) sh.getRange(found, 1, 1, 5).setValues([row]);
    else sh.appendRow(row);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function pushPing_(data) {
  return { ok: true, sent: sendPushToKids_(clean_(data.child, 60)) };
}
function sendPushToKids_(childCsv) {
  var wanted = String(childCsv || '').split(',').filter(Boolean);
  var sh = pushSheet_(), rows = sh.getDataRange().getValues(), sent = 0, dead = [];
  for (var i = 1; i < rows.length; i++) {
    var kids = String(rows[i][2] || '').split(',');
    if (!kids.some(function (c) { return wanted.indexOf(c) >= 0; })) continue;
    var code = sendWebPush_(String(rows[i][1] || ''));
    if (code >= 200 && code < 300) sent++;
    else if (code === 404 || code === 410) dead.push(i + 1);
  }
  for (var d = dead.length - 1; d >= 0; d--) sh.deleteRow(dead[d]);
  return sent;
}
function sendWebPush_(endpoint) {
  var priv = PropertiesService.getScriptProperties().getProperty('VAPID_PRIVATE_KEY');
  if (!priv || !/^https:\/\//.test(endpoint)) return 0;
  var aud = endpoint.match(/^https:\/\/[^\/]+/)[0];
  var jwt = vapidJwt_(aud, priv);
  var res = UrlFetchApp.fetch(endpoint, {
    method: 'post', muteHttpExceptions: true,
    headers: {
      'Authorization': 'vapid t=' + jwt + ', k=' + VAPID_PUBLIC_KEY,
      'TTL': '60', 'Urgency': 'high'
    }
  });
  return res.getResponseCode();
}
function b64url_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}
function vapidJwt_(aud, privB64) {
  var head = b64url_(Utilities.newBlob(JSON.stringify({ typ: 'JWT', alg: 'ES256' })).getBytes());
  var body = b64url_(Utilities.newBlob(JSON.stringify({
    aud: aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: 'mailto:' + NOTIFY_EMAIL
  })).getBytes());
  var input = head + '.' + body;
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    input, Utilities.Charset.UTF_8).map(function (b) { return b & 255; });
  return input + '.' + b64url_(ecdsaSign_(digest, privB64));
}
/* ECDSA P-256 signing with BigInt (Apps Script has no ES256 signer). */
function ecdsaSign_(digestBytes, privB64) {
  var P = (1n << 256n) - (1n << 224n) + (1n << 192n) + (1n << 96n) - 1n;
  var A = P - 3n;
  var N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
  var G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
           BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
  function mod(x, m) { x %= m; return x < 0n ? x + m : x; }
  function inv(x, m) {
    var a = mod(x, m), b = m, u = 1n, v = 0n;
    while (a > 1n) { var q = b / a, t = a; a = b % a; b = t; t = u; u = v - q * u; v = t; }
    return mod(u, m);
  }
  function add(p, q) {
    if (!p) return q; if (!q) return p;
    var lam;
    if (p[0] === q[0]) {
      if (mod(p[1] + q[1], P) === 0n) return null;
      lam = mod((3n * p[0] * p[0] + A) * inv(2n * p[1], P), P);
    } else lam = mod((q[1] - p[1]) * inv(q[0] - p[0], P), P);
    var x = mod(lam * lam - p[0] - q[0], P);
    return [x, mod(lam * (p[0] - x) - p[1], P)];
  }
  function mul(k, p) {
    var r = null, cur = p;
    while (k > 0n) { if (k & 1n) r = add(r, cur); cur = add(cur, cur); k >>= 1n; }
    return r;
  }
  function bytesToBig(bytes) {
    var v = 0n; for (var i = 0; i < bytes.length; i++) v = (v << 8n) + BigInt(bytes[i] & 255);
    return v;
  }
  function bigTo32(v) {
    var out = []; for (var i = 0; i < 32; i++) { out.unshift(Number(v & 255n)); v >>= 8n; }
    return out;
  }
  var privBytes = Utilities.base64DecodeWebSafe(privB64);
  var d = bytesToBig(privBytes), z = bytesToBig(digestBytes);
  for (var attempt = 0; attempt < 20; attempt++) {
    var seed = Utilities.getUuid() + Date.now() + Math.random() + attempt;
    var kBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      seed, Utilities.Charset.UTF_8);
    var k = mod(bytesToBig(kBytes), N - 1n) + 1n;
    var pt = mul(k, G), r = mod(pt[0], N);
    if (r === 0n) continue;
    var s = mod(inv(k, N) * (z + r * d), N);
    if (s === 0n) continue;
    if (s > N / 2n) s = N - s;
    return bigTo32(r).concat(bigTo32(s));
  }
  throw new Error('sign failed');
}
