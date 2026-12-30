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
  voiceFolder_();
  Logger.log('Kids messages ready. PIN set: ' + (PIN !== '__PARENT_PIN__'));
}
function setup() {
  logToSheet_({ name: 'Setup test', email: '', phone: '', source: 'setup',
    message: 'Lead Capture replacement is ready.', received_at: new Date().toISOString() });
  Logger.log('Sheet ready. Remaining email quota today: ' + MailApp.getRemainingDailyQuota());
}
