/**
 * Lead Capture + Kids Messages & Calls — Khalid's own Google account, $0.
 * Lead capture: POST {name,email,phone,message,source} -> Sheet + email.
 * Kids messages/calls: separate father identity 'baba' and child identities.
 * No PIN (Khalid removed it). Father app sends to selected children;
 * child apps send/call only baba. Voice files live in Drive folder
 * "Kids Voice Messages". Progress snapshots sync for the father dashboard.
 */
var NOTIFY_EMAIL = 'Khaliddaader29@gmail.com';
var SHEET_NAME = 'Lead Capture Log';
var MAX_LEN = 5000;
var KIDS = ['hamza', 'malek', 'adam', 'nour', 'hajar'];

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.action === 'list') return out_(p, listMessages_(p.child || '', p.viewer || ''));
    if (p.action === 'progress') return out_(p, getProgress_());
    if (p.action === 'audio') return out_(p, getAudio_(p.id || ''));
    if (p.action === 'callIncoming') return out_(p, callIncoming_(p.child || '', p.viewer || ''));
    if (p.action === 'callSignals') return out_(p, callSignals_(p.callId || '', p.from || '', Number(p.since || 0)));
    if (p.action === 'pushStatus') return out_(p, pushStatus_());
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
    if (data.action === 'progressSync') return json_(progressSync_(data));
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
  var sender = clean_(data.from, 60) || 'baba';
  var child = clean_(data.child, 60);
  var targets;
  if (sender === 'baba') {
    targets = child.split(',').filter(function (c) { return KIDS.indexOf(c) >= 0; });
    if (!targets.length) return { ok: false, error: 'bad child' };
  } else if (KIDS.indexOf(sender) >= 0) {
    targets = [sender]; // child -> baba; child column keeps author identity
  } else return { ok: false, error: 'bad sender' };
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
    kidsSheet_('Kids Messages', ['id', 'ts', 'child', 'text', 'audioId', 'mime', 'clientId', 'sender'])
      .appendRow([id, Date.now(), targets.join(','), text, audioId, mime, clean_(data.clientId, 60), sender]);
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
function listMessages_(childCsv, viewer) {
  var wanted = String(childCsv || '').split(',').filter(Boolean);
  var sh = kidsSheet_('Kids Messages', ['id', 'ts', 'child', 'text', 'audioId', 'mime', 'clientId', 'sender']);
  var rows = sh.getDataRange().getValues(), out = [];
  for (var i = 1; i < rows.length; i++) {
    var child = String(rows[i][2] || '');
    var sender = String(rows[i][7] || 'baba');
    var hit;
    if (viewer === 'baba') hit = true; // father sees sent + replies from all children
    else hit = (sender === 'baba' && child.split(',').some(function (c) { return wanted.indexOf(c) >= 0; })) || wanted.indexOf(sender) >= 0;
    if (!hit) continue;
    out.push({ id: String(rows[i][0]), ts: Number(rows[i][1]), child: child,
      text: String(rows[i][3] || ''), audioId: String(rows[i][4] || ''),
      mime: String(rows[i][5] || ''), clientId: String(rows[i][6] || ''), sender: sender });
  }
  return { ok: true, messages: out.slice(-80) };
}
function getAudio_(id) {
  if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) return { ok: false };
  // Only serve files that are registered as kids voice messages.
  var sh = kidsSheet_('Kids Messages', ['id', 'ts', 'child', 'text', 'audioId', 'mime', 'clientId', 'sender']);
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
  var signal = String(data.payload || data.signal || '').slice(0, 40000); // relay voice chunks ~16KB; sheet cell cap 50K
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
  if (signal.indexOf('"offer"') >= 0) {
    try {
      if (from === 'parent') sendPushToKids_(clean_(data.child, 60), 3);
      else sendPushToKids_('baba', 3, clean_(data.child, 60));
    } catch (x) {}
  }
  return { ok: true };
}
function callIncoming_(childCsv, viewer) {
  var wanted = String(childCsv || '').split(',').filter(Boolean);
  var rows = callsSheet_().getDataRange().getValues();
  var cutoff = Date.now() - 60000, answered = {}, offers = [];
  var wantFrom = viewer === 'baba' ? 'kid' : 'parent';
  for (var i = 1; i < rows.length; i++) {
    var sig = String(rows[i][4] || '');
    if (sig.indexOf('"hangup"') >= 0 || sig.indexOf('"answer"') >= 0) answered[String(rows[i][1])] = true; // answered calls stop ringing other devices
    if (String(rows[i][3]) === wantFrom && sig.indexOf('"offer"') >= 0 && Number(rows[i][0]) > cutoff) {
      var child = String(rows[i][2] || '');
      var hit = viewer === 'baba' ? KIDS.indexOf(child) >= 0
        : child.split(',').some(function (c) { return wanted.indexOf(c) >= 0; });
      if (hit) offers.push({ callId: String(rows[i][1]), ts: Number(rows[i][0]), child: child, from: wantFrom, createdAt: new Date(Number(rows[i][0])).toISOString(), payload: sig });
    }
  }
  offers = offers.filter(function (o) { return !answered[o.callId]; });
  if (!offers.length) return { ok: true, callId: null };
  offers.sort(function (a, b) { return b.ts - a.ts; });
  return { ok: true, callId: offers[0].callId, child: offers[0].child, from: wantFrom, createdAt: offers[0].createdAt, payload: offers[0].payload };
}
function callSignals_(callId, from, since) {
  var rows = callsSheet_().getDataRange().getValues(), sigs = [];
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][1]) === callId && String(rows[i][3]) === from) { var raw=String(rows[i][4]||''); var st=''; try{st=JSON.parse(raw).type||''}catch(x){} sigs.push({callId:callId,child:String(rows[i][2]||''),from:from,signalType:st,payload:raw,createdAt:new Date(Number(rows[i][0])).toISOString()}); }
  }
  return { ok: true, signals: sigs.slice(since), total: sigs.length };
}


/* ---------- child progress sync for father dashboard ---------- */
function progressSheet_() {
  return kidsSheet_('Kids Progress', ['ts', 'child', 'app', 'hash', 'summaryJson']);
}
function progressSync_(data) {
  var child = clean_(data.child, 60);
  if (KIDS.indexOf(child) < 0) return { ok: false, error: 'bad child' };
  var summary = data.summary || {};
  var json = JSON.stringify(summary).slice(0, 30000);
  var hash = clean_(data.hash, 80);
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = progressSheet_(), rows = sh.getDataRange().getValues();
    for (var i = rows.length - 1; i >= 1; i--) {
      if (String(rows[i][1]) === child) {
        if (String(rows[i][3]) === hash) {
          sh.getRange(i + 1, 1).setValue(Date.now()); // last seen, no duplicate history
          return { ok: true, unchanged: true };
        }
        break;
      }
    }
    sh.appendRow([Date.now(), child, clean_(data.app, 30), hash, json]);
    if (sh.getLastRow() > 600) sh.deleteRows(2, sh.getLastRow() - 600);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function getProgress_() {
  var rows = progressSheet_().getDataRange().getValues(), latest = {}, history = [];
  for (var i = 1; i < rows.length; i++) {
    var child = String(rows[i][1] || ''), summary = null;
    try { summary = JSON.parse(String(rows[i][4] || '{}')); } catch (x) {}
    var item = { ts: Number(rows[i][0]), child: child, app: String(rows[i][2] || ''), summary: summary };
    latest[child] = item; history.push(item);
  }
  return { ok: true, latest: latest, history: history.slice(-60).reverse() };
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

/** Run once: create sheets/folder. No PIN by Khalid's order. */
function setupKidsMessages() {
  kidsSheet_('Kids Messages', ['id', 'ts', 'child', 'text', 'audioId', 'mime', 'clientId', 'sender']);
  callsSheet_();
  pushSheet_();
  progressSheet_();
  voiceFolder_();
  Logger.log('Kids messages ready. Father identity: baba. No PIN.');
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
    return KIDS.indexOf(c) >= 0 || c === 'baba';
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
  var r = sendPushToKids_(clean_(data.child, 60), 1);
  return { ok: true, sent: r.sent, codes: r.codes };
}
/* Diagnostics without leaking endpoints: counts + push-service host. */
function pushStatus_() {
  var rows = pushSheet_().getDataRange().getValues(), subs = [];
  for (var i = 1; i < rows.length; i++) {
    var ep = String(rows[i][1] || '');
    var host = (ep.match(/^https:\/\/([^\/]+)/) || [])[1] || '';
    subs.push({ kids: String(rows[i][2] || ''), app: String(rows[i][3] || ''),
      host: host, ts: Number(rows[i][0]) });
  }
  var log = [];
  try {
    var lr = kidsSheet_('Kids Push Log', ['ts', 'child', 'host', 'code']).getDataRange().getValues();
    for (var j = Math.max(1, lr.length - 10); j < lr.length; j++)
      log.push({ ts: Number(lr[j][0]), child: String(lr[j][1]), host: String(lr[j][2]), code: Number(lr[j][3]) });
  } catch (x) {}
  return { ok: true, subscriptions: subs, recentPushes: log };
}
function sendPushToKids_(childCsv, repeats, callerChild) {
  var wanted = String(childCsv || '').split(',').filter(Boolean);
  var sh = pushSheet_(), rows = sh.getDataRange().getValues(), sent = 0, dead = [], codes = [];
  var targets = [];
  for (var i = 1; i < rows.length; i++) {
    var kids = String(rows[i][2] || '').split(',');
    if (!kids.some(function (c) { return wanted.indexOf(c) >= 0; })) continue;
    var sub = null;
    try { sub = JSON.parse(String(rows[i][4] || '')); } catch (x) {}
    targets.push({ row: i + 1, endpoint: String(rows[i][1] || ''), sub: sub });
  }
  for (var rep = 0; rep < (repeats || 1); rep++) {
    if (rep) Utilities.sleep(2500);
    for (var t = 0; t < targets.length; t++) {
      var code = sendWebPush_(targets[t].endpoint, targets[t].sub, childCsv, callerChild);
      codes.push(code);
      if (code >= 200 && code < 300) { if (rep === 0) sent++; }
      else if ((code === 404 || code === 410) && dead.indexOf(targets[t].row) < 0)
        dead.push(targets[t].row);
      try {
        kidsSheet_('Kids Push Log', ['ts', 'child', 'host', 'code']).appendRow(
          [Date.now(), childCsv,
           (targets[t].endpoint.match(/^https:\/\/([^\/]+)/) || [])[1] || '', code]);
      } catch (x) {}
    }
  }
  dead.sort(function (a, b) { return b - a; });
  for (var d = 0; d < dead.length; d++) sh.deleteRow(dead[d]);
  return { sent: sent, codes: codes };
}
function sendWebPush_(endpoint, sub, target, callerChild) {
  var priv = PropertiesService.getScriptProperties().getProperty('VAPID_PRIVATE_KEY');
  if (!priv || !/^https:\/\//.test(endpoint)) return 0;
  var aud = endpoint.match(/^https:\/\/[^\/]+/)[0];
  var jwt = vapidJwt_(aud, priv);
  var names = { hamza: 'حمزة', malek: 'مالك', adam: 'آدم', nour: 'نور الدين', hajar: 'هاجر' };
  var payload = JSON.stringify(target === 'baba'
    ? { title: '📞 ' + (names[callerChild] || 'ابنك') + ' بيتصل بيك يا بابا!', body: 'دوس هنا ورد دلوقتي' }
    : { title: '📞 بابا بيتصل بيك!', body: 'دوس هنا ورد على بابا دلوقتي' });
  var body = sub ? encryptPushPayload_(sub, payload) : null;
  var opts = {
    method: 'post', muteHttpExceptions: true,
    headers: {
      'Authorization': 'vapid t=' + jwt + ', k=' + VAPID_PUBLIC_KEY,
      'TTL': '60', 'Urgency': 'high'
    }
  };
  if (body) {
    opts.contentType = 'application/octet-stream';
    opts.headers['Content-Encoding'] = 'aes128gcm';
    opts.payload = body.map(function (b) { return b > 127 ? b - 256 : b; });
  }
  var res = UrlFetchApp.fetch(endpoint, opts);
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
/* ECDSA P-256 signing with BigInt (Apps Script has no ES256 signer).
   No BigInt literals anywhere: Apps Script rejected them at parse. */
function ecdsaSign_(digestBytes, privB64) {
  var ec = ecParams_();
  var privBytes = Utilities.base64DecodeWebSafe(privB64);
  var d = bytesToBig_(privBytes), z = bytesToBig_(digestBytes);
  for (var attempt = 0; attempt < 20; attempt++) {
    var seed = Utilities.getUuid() + Date.now() + Math.random() + attempt;
    var kBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      seed, Utilities.Charset.UTF_8);
    var k = ecMod_(bytesToBig_(kBytes), ec.N - BigInt(1)) + BigInt(1);
    var pt = ecMul_(k, ec.G, ec.P), r = ecMod_(pt[0], ec.N);
    if (r === BigInt(0)) continue;
    var s = ecMod_(ecInv_(k, ec.N) * (z + r * d), ec.N);
    if (s === BigInt(0)) continue;
    if (s > ec.N / BigInt(2)) s = ec.N - s;
    return bigTo32_(r).concat(bigTo32_(s));
  }
  throw new Error('sign failed');
}

/* aes128gcm payload encryption (RFC 8291) in pure JS: Apps Script has
   no ECDH/AES-GCM. Apple silently drops payload-less pushes on iOS, so a
   real encrypted payload is required for the closed-program ring. */
function ecParams_() {
  return {
    P: (BigInt(1) << BigInt(256)) - (BigInt(1) << BigInt(224)) + (BigInt(1) << BigInt(192)) + (BigInt(1) << BigInt(96)) - BigInt(1),
    N: BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
    G: [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
        BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')]
  };
}
function ecMod_(x, m) { x %= m; return x < BigInt(0) ? x + m : x; }
function ecInv_(x, m) {
  var a = ecMod_(x, m), b = m, u = BigInt(1), v = BigInt(0);
  while (a > BigInt(1)) { var q = b / a, t = a; a = b % a; b = t; t = u; u = v - q * u; v = t; }
  return ecMod_(u, m);
}
function ecAdd_(p, q, P) {
  if (!p) return q; if (!q) return p;
  var lam, A = P - BigInt(3);
  if (p[0] === q[0]) {
    if (ecMod_(p[1] + q[1], P) === BigInt(0)) return null;
    lam = ecMod_((BigInt(3) * p[0] * p[0] + A) * ecInv_(BigInt(2) * p[1], P), P);
  } else lam = ecMod_((q[1] - p[1]) * ecInv_(q[0] - p[0], P), P);
  var x = ecMod_(lam * lam - p[0] - q[0], P);
  return [x, ecMod_(lam * (p[0] - x) - p[1], P)];
}
function ecMul_(k, p, P) {
  var r = null, cur = p;
  while (k > BigInt(0)) { if (k & BigInt(1)) r = ecAdd_(r, cur, P); cur = ecAdd_(cur, cur, P); k >>= BigInt(1); }
  return r;
}
function bytesToBig_(bytes) {
  var v = BigInt(0);
  for (var i = 0; i < bytes.length; i++) v = (v << BigInt(8)) + BigInt(bytes[i] & 255);
  return v;
}
function bigTo32_(v) {
  var out = [];
  for (var i = 0; i < 32; i++) { out.unshift(Number(v & BigInt(255))); v >>= BigInt(8); }
  return out;
}
function randBytes_(n) {
  var out = [];
  while (out.length < n) {
    var seed = Utilities.getUuid() + Date.now() + Math.random() + out.length;
    var h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, seed, Utilities.Charset.UTF_8);
    for (var i = 0; i < h.length && out.length < n; i++) out.push(h[i] & 255);
  }
  return out;
}
function hmac256_(key, data) {
  return Utilities.computeHmacSha256Signature(data, key).map(function (b) { return b & 255; });
}
function hkdfExpand_(prk, info, len) {
  var out = [], t = [], counter = 1;
  while (out.length < len) {
    t = hmac256_(prk, t.concat(info).concat([counter++]));
    out = out.concat(t);
  }
  return out.slice(0, len);
}
function strBytes_(s) {
  return Utilities.newBlob(s).getBytes().map(function (b) { return b & 255; });
}
/* AES-128 block encryption, S-box generated from GF(2^8) inverse. */
var AES_SBOX_ = null;
function aesSbox_() {
  if (AES_SBOX_) return AES_SBOX_;
  var p = 1, q = 1, sbox = new Array(256);
  function mul(a, b) { var r = 0; while (b) { if (b & 1) r ^= a; a = (a << 1) ^ ((a & 128) ? 27 : 0); a &= 255; b >>= 1; } return r; }
  do {
    p = p ^ ((p << 1) & 255) ^ ((p & 128) ? 27 : 0); p &= 255;
    q ^= (q << 1) & 255; q ^= (q << 2) & 255; q ^= (q << 4) & 255; q &= 255;
    q ^= (q & 128) ? 9 : 0; q &= 255;
    var x = q, s = q;
    for (var i = 0; i < 4; i++) { x = ((x << 1) | (x >> 7)) & 255; s ^= x; }
    sbox[p] = (s ^ 99) & 255;
  } while (p !== 1);
  sbox[0] = 99;
  AES_SBOX_ = sbox;
  return sbox;
}
function aes128Encrypt_(key, block) {
  var sbox = aesSbox_(), w = key.slice(), rcon = 1;
  function mul(a, b) { var r = 0; while (b) { if (b & 1) r ^= a; a = (a << 1) ^ ((a & 128) ? 27 : 0); a &= 255; b >>= 1; } return r; }
  for (var i = 4; i < 44; i++) {
    var t = w.slice((i - 1) * 4, i * 4);
    if (i % 4 === 0) {
      t = [sbox[t[1]] ^ rcon, sbox[t[2]], sbox[t[3]], sbox[t[0]]];
      rcon = mul(rcon, 2);
    }
    for (var j = 0; j < 4; j++) w.push(w[(i - 4) * 4 + j] ^ t[j]);
  }
  var s = block.map(function (b, idx) { return b ^ w[idx]; });
  for (var round = 1; round <= 10; round++) {
    s = s.map(function (b) { return sbox[b]; });
    var t2 = new Array(16);
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++)
      t2[c * 4 + r] = s[((c + r) % 4) * 4 + r];
    s = t2;
    if (round < 10) {
      for (var c2 = 0; c2 < 4; c2++) {
        var a = s.slice(c2 * 4, c2 * 4 + 4);
        s[c2 * 4]     = mul(a[0], 2) ^ mul(a[1], 3) ^ a[2] ^ a[3];
        s[c2 * 4 + 1] = a[0] ^ mul(a[1], 2) ^ mul(a[2], 3) ^ a[3];
        s[c2 * 4 + 2] = a[0] ^ a[1] ^ mul(a[2], 2) ^ mul(a[3], 3);
        s[c2 * 4 + 3] = mul(a[0], 3) ^ a[1] ^ a[2] ^ mul(a[3], 2);
      }
    }
    for (var k = 0; k < 16; k++) s[k] ^= w[round * 16 + k];
  }
  return s;
}
function ghash_(h, data) {
  function toBig(bytes) {
    var v = BigInt(0);
    for (var i = 0; i < 16; i++) {
      var b = bytes[i] || 0;
      for (var bit = 0; bit < 8; bit++)
        if (b & (128 >> bit)) v |= BigInt(1) << BigInt(127 - (i * 8 + bit));
    }
    return v;
  }
  function fromBig(v) {
    var out = new Array(16).fill(0);
    for (var i = 0; i < 128; i++)
      if ((v >> BigInt(127 - i)) & BigInt(1)) out[Math.floor(i / 8)] |= 128 >> (i % 8);
    return out;
  }
  var H = toBig(h), y = BigInt(0);
  var R = BigInt('0xe1000000000000000000000000000000');
  for (var off = 0; off < data.length; off += 16) {
    y ^= toBig(data.slice(off, off + 16));
    var z = BigInt(0), v = H;
    for (var i = 0; i < 128; i++) {
      if ((y >> BigInt(127 - i)) & BigInt(1)) z ^= v;
      v = (v & BigInt(1)) ? (v >> BigInt(1)) ^ R : v >> BigInt(1);
    }
    y = z;
  }
  return fromBig(y);
}
function aesGcmEncrypt_(key, nonce, plain) {
  var h = aes128Encrypt_(key, new Array(16).fill(0));
  var j0 = nonce.concat([0, 0, 0, 1]);
  var cipher = [], counter = j0.slice();
  for (var off = 0; off < plain.length; off += 16) {
    var n = bytesToBig_(counter.slice(12)) + BigInt(1);
    counter = counter.slice(0, 12).concat(bigTo32_(n).slice(28));
    var ks = aes128Encrypt_(key, counter);
    for (var i = 0; i < 16 && off + i < plain.length; i++)
      cipher.push(plain[off + i] ^ ks[i]);
  }
  var lenBlock = new Array(16).fill(0);
  var bitLen = cipher.length * 8;
  for (var j = 0; j < 4; j++) lenBlock[15 - j] = (bitLen >> (8 * j)) & 255;
  var padded = cipher.slice();
  while (padded.length % 16) padded.push(0);
  var s = ghash_(h, padded.concat(lenBlock));
  var ej0 = aes128Encrypt_(key, j0);
  var tag = s.map(function (b, idx) { return b ^ ej0[idx]; });
  return cipher.concat(tag);
}
/* Returns full aes128gcm body bytes for a subscription, or null. */
function encryptPushPayload_(sub, payloadStr) {
  try {
    var keys = (sub && sub.keys) || {};
    var uaPublic = Utilities.base64DecodeWebSafe(String(keys.p256dh || ''))
      .map(function (b) { return b & 255; });
    var auth = Utilities.base64DecodeWebSafe(String(keys.auth || ''))
      .map(function (b) { return b & 255; });
    if (uaPublic.length !== 65 || uaPublic[0] !== 4 || auth.length < 16) return null;
    var ec = ecParams_();
    var uaPoint = [bytesToBig_(uaPublic.slice(1, 33)), bytesToBig_(uaPublic.slice(33, 65))];
    var priv = ecMod_(bytesToBig_(randBytes_(32)), ec.N - BigInt(1)) + BigInt(1);
    var asPoint = ecMul_(priv, ec.G, ec.P);
    var asPublic = [4].concat(bigTo32_(asPoint[0])).concat(bigTo32_(asPoint[1]));
    var shared = bigTo32_(ecMul_(priv, uaPoint, ec.P)[0]);
    var prkKey = hmac256_(auth, shared);
    var ikm = hkdfExpand_(prkKey,
      strBytes_('WebPush: info').concat([0]).concat(uaPublic).concat(asPublic), 32);
    var salt = randBytes_(16);
    var prk = hmac256_(salt, ikm);
    var cek = hkdfExpand_(prk, strBytes_('Content-Encoding: aes128gcm').concat([0]), 16);
    var nonce = hkdfExpand_(prk, strBytes_('Content-Encoding: nonce').concat([0]), 12);
    var plain = strBytes_(payloadStr).concat([2]);
    var cipher = aesGcmEncrypt_(cek, nonce, plain);
    return salt.concat([0, 0, 16, 0]).concat([65]).concat(asPublic).concat(cipher);
  } catch (x) { return null; }
}
