// Free Cloudflare Worker proxy for Edge neural voices (Salma/Shakir/Aria/Guy).
// Deploy free on Cloudflare Workers, then set PROXY in the reader to its URL.
// Needed only so Safari/Chrome (which Microsoft rejects by User-Agent) can
// use the same neural voices Edge browsers get directly.
export default {
  async fetch(req) {
    if (req.method === "OPTIONS") return new Response(null, {headers: cors()});
    const {text, voice} = await req.json().catch(() => ({}));
    if (!text || !/^(ar-EG-(Salma|Shakir)|en-US-(Aria|Guy))Neural$/.test(voice || ""))
      return new Response("bad request", {status: 400, headers: cors()});
    const audio = await synthesize(String(text).slice(0, 1000), voice);
    return new Response(audio, {headers: {...cors(), "Content-Type": "audio/mpeg"}});
  }
};
function cors(){return {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"}}
async function synthesize(text, voice) {
  const token = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"; // public Edge client constant
  let ticks = (Date.now()/1000 + 11644473600) * 1e7; ticks -= ticks % 3e9;
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ticks.toFixed(0) + token));
  const gec = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2,"0")).join("").toUpperCase();
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2,"0")).join("");
  const url = "https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1"
    + "?TrustedClientToken=" + token + "&ConnectionId=" + id
    + "&Sec-MS-GEC=" + gec + "&Sec-MS-GEC-Version=2-143.0.3650.75";
  const resp = await fetch(url, {headers: {
    Upgrade: "websocket",
    Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0"
  }});
  const ws = resp.webSocket; if (!ws) throw new Error("websocket upgrade failed: " + resp.status);
  ws.accept();
  const ts = new Date().toISOString();
  ws.send("X-Timestamp:" + ts + "\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n"
    + JSON.stringify({context:{synthesis:{audio:{metadataoptions:{sentenceBoundaryEnabled:false,wordBoundaryEnabled:false},outputFormat:"audio-24khz-48kbitrate-mono-mp3"}}}}));
  const esc = text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  ws.send("X-RequestId:" + id + "\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:" + ts + "Z\r\nPath:ssml\r\n\r\n"
    + "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='" + voice.slice(0,5)
    + "'><voice name='" + voice + "'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>" + esc + "</prosody></voice></speak>");
  const chunks = [];
  await new Promise((resolve, reject) => {
    ws.addEventListener("message", ev => {
      if (typeof ev.data === "string") { if (ev.data.includes("Path:turn.end")) resolve(); }
      else { const b = new Uint8Array(ev.data); const hl = (b[0]<<8)|b[1];
        if (new TextDecoder().decode(b.slice(2,2+hl)).includes("Path:audio")) chunks.push(b.slice(2+hl)); }
    });
    ws.addEventListener("close", resolve);
    ws.addEventListener("error", reject);
    setTimeout(resolve, 20000);
  });
  try { ws.close(); } catch(e) {}
  return new Blob(chunks, {type: "audio/mpeg"});
}
