"""Sticker Studio: the WhatsApp sound sticker maker as a page of its own (no site sidebar or tool template).
The markup keeps the element ids that src/tools/sound-sticker.js drives."""
from html import escape as e

def chips(for_id, opts, cls="chip"):
    return f'<div class="chips" data-for="{for_id}">' + "".join(
        f'<button type="button" class="{cls}" data-v="{v}"{f" style=\"--sw:{sw}\"" if sw else ""}>{label}</button>' for v, label, sw in opts) + "</div>"

def select(id_, opts):
    return f'<select id="{id_}" hidden>' + "".join(f'<option value="{v}">{e(l)}</option>' for v, l, _ in opts) + "</select>"

BGS = [("none", "None", "repeating-conic-gradient(#e6e0f7 0 25%,#fff 0 50%) 0 0/14px 14px"), ("sunburst", "Sunburst", "repeating-conic-gradient(from 0deg at 50% 60%,#FFD23F 0 11.25deg,#FFB020 0 22.5deg)"),
       ("confetti", "Confetti", "radial-gradient(circle at 20% 30%,#FF4F8B 0 3px,transparent 4px),radial-gradient(circle at 70% 60%,#18C964 0 3px,transparent 4px),radial-gradient(circle at 45% 80%,#7CD3FF 0 3px,transparent 4px),#EDE4FF"),
       ("blur", "Blurred", "linear-gradient(135deg,#c9b8a6,#7d6a8a)"),
       ("photo", "Original", "linear-gradient(135deg,#9aa5b1,#4d5966)"),
       ("green", "Green", "#25D366"), ("yellow", "Yellow", "#FFD43B"), ("pink", "Pink", "#FF5C8A"), ("purple", "Purple", "#B48CFF"), ("sky", "Sky", "#7CD3FF")]
CAPS = [("meme", "Meme", ""), ("bubble", "Bubble", ""), ("neon", "Neon", ""), ("label", "Label", "")]
POS = [("bottom", "Bottom", ""), ("top", "Top", "")]
MODELS = [("person", "People (fast)", ""), ("any", "Anything: pets, objects", "")]
FXS = [("none", "Normal", ""), ("chipmunk", "Chipmunk", ""), ("deep", "Villain", ""), ("robot", "Robot", ""), ("echo", "Echo", ""), ("radio", "Old radio", ""), ("stadium", "Stadium", "")]

def rng(id_, label, mn, mx, step, val):
    return f'<label class="fld">{label} <output id="{id_}L"></output><input type="range" id="{id_}" min="{mn}" max="{mx}" step="{step}" value="{val}"></label>'

def body(r, home_href, tools_href, sponsor=""):
    return f'''
<header class="sbar"><a class="sbrand" href="{home_href}" aria-label="Choomba home"><img src="{r}favicon.svg?v=4" alt="" width="28" height="28"><span>choomba</span></a>
<span class="sname">Sticker Studio</span><a class="slink" href="#how">How to add</a>{sponsor}</header>
<main class="studio" id="main">
<section id="ssHome" class="home">
  <div class="homecopy"><h1>Make a WhatsApp sticker that talks.</h1>
  <p>Your face, your voice, five seconds. You're cut out with a white border, captioned and ready for the group chat. Nothing leaves your phone.</p></div>
  <div class="demos" aria-hidden="true"><canvas class="demo" data-demo="0"></canvas><canvas class="demo" data-demo="1"></canvas><canvas class="demo" data-demo="2"></canvas></div>
  <div class="starts">
    <button type="button" class="start s1" data-go="selfie"><b>Selfie sticker</b><small>Record 5 seconds with your camera</small></button>
    <label class="start s4 drop" data-go="photo"><input type="file" id="ssFileP" accept="image/*,.heic,.heif" hidden><b>Photo sticker</b><small>Remove the background, add a caption</small></label>
    <label class="start s2 drop" data-go="video"><input type="file" id="ssFile" accept="video/*,audio/*,.mp4,.mov,.webm,.m4v,.3gp,.mp3,.m4a,.aac,.wav,.ogg,.opus,.amr,.flac" hidden><b>From a video</b><small>Pick the moment from any clip</small></label>
    <button type="button" class="start s3" data-go="voice"><b>Just a sound</b><small>Up to 10 seconds for any sticker</small></button>
  </div>
</section>

<div class="msg"><progress id="ssProg" max="1" value="0" hidden></progress><p id="ssStatus" class="status" role="status" aria-live="polite"></p><p id="ssInfo" class="info"></p></div>

<section id="ssCamBox" class="stage" hidden>
  <div class="canvaswrap"><canvas id="ssLive" class="sheet" aria-label="Camera preview"></canvas><video id="ssCamV" muted playsinline hidden></video>
    <div class="shutter"><button type="button" class="back ssBack">Back</button><button type="button" id="ssShoot" class="rec" aria-label="Record"><span>Record</span></button><button type="button" id="ssCamOff" class="back" hidden>Close</button></div>
    <p class="hint small">3, 2, 1, then up to 5 seconds. Tap again to stop early.</p></div>
  <div class="ctrl"><h2>Pick your line</h2>
    <div class="tplslot" data-slot="cam"></div>
    <p class="hint small">Or skip it and add a caption after you record.</p>
  </div>
</section>

<section id="ssSrcBox" class="stage" hidden>
  <div class="canvaswrap"><canvas id="ssFrame" class="sheet grab" aria-label="Drag to move, pinch or scroll to zoom"></canvas><video id="ssVideo" playsinline preload="auto" muted hidden></video>
    <p class="hint small">Drag the picture to move it. Pinch or scroll to zoom.</p></div>
  <div class="ctrl"><h2 class="vonly">Pick the moment</h2><h2 class="ponly">Frame your photo</h2>
    <div class="trim vonly"><div class="track" id="ssTrack"><canvas id="ssStrip"></canvas><div class="win" id="ssWin"><span class="h l" data-h="a" aria-label="Start"></span><span class="h r" data-h="b" aria-label="End"></span></div><i class="ph" id="ssHead" hidden></i></div>
      <div class="tscale"><span>0:00.0</span><b><span id="ssTLen">3.0 s</span> selected, up to 5 s</b><span id="ssTEnd"></span></div>
      <div class="tfine"><div class="tf"><span>Start</span><button type="button" class="nud" data-nudge="a-" aria-label="Start 0.1 s earlier">−</button><input type="number" id="ssT0" step="0.1" min="0" inputmode="decimal" aria-label="Start in seconds"><button type="button" class="nud" data-nudge="a+" aria-label="Start 0.1 s later">+</button></div>
        <div class="tf"><span>End</span><button type="button" class="nud" data-nudge="b-" aria-label="End 0.1 s earlier">−</button><input type="number" id="ssT1" step="0.1" min="0" inputmode="decimal" aria-label="End in seconds"><button type="button" class="nud" data-nudge="b+" aria-label="End 0.1 s later">+</button></div></div>
      <button type="button" id="ssPlaySel" class="ghost">▶ Play this part</button></div>
    {rng("ssZoom", "Zoom", 1, 4, 0.05, 1)}<button type="button" id="ssCenter" class="back" style="justify-self:start">Reset framing</button>
    <div class="row"><button type="button" class="back ssBack">Back</button><button type="button" id="ssMake" class="go">Make my sticker</button></div>
  </div>
</section>

<section id="ssEdit" class="stage" hidden>
  <div class="canvaswrap"><canvas id="ssPrev" class="sheet" aria-label="Sticker preview"></canvas>
    <div class="under"><button type="button" id="ssPlay" class="ghost vonly">▶ Play with sound</button><button type="button" id="ssRedo" class="ghost">Record again</button></div></div>
  <div class="ctrl">
    <div class="dock" role="tablist" aria-label="Edit">
      <button type="button" role="tab" data-tab="tpl" aria-selected="true">Templates</button><button type="button" role="tab" data-tab="cap" aria-selected="false">Caption</button><button type="button" role="tab" data-tab="bg" aria-selected="false">Background</button><button type="button" role="tab" data-tab="voice" aria-selected="false" class="vonly">Voice</button><button type="button" role="tab" data-tab="more" aria-selected="false">More</button>
    </div>
    <div class="panel" data-panel="tpl"><div class="tplslot" data-slot="edit"></div></div>
    <div class="panel" data-panel="cap" hidden><label class="fld">Caption<input id="ssCap" maxlength="40" placeholder="SALARY CREDITED" autocomplete="off"></label>
      <p class="lab">Style</p>{chips("ssCapStyle", CAPS, "chip cap")}<p class="lab">Where</p>{chips("ssCapPos", POS)}</div>
    <div class="panel" data-panel="bg" hidden><label class="tick big"><input type="checkbox" id="ssCut" checked> Remove background</label>
      <div class="model"><span>Cut out</span>{chips("ssModel", MODELS)}</div><p class="hint small" id="ssCutNote" hidden>Nothing stood out to cut out. Try the other option above, or turn off Remove background.</p>
      <p class="lab">New background</p>{chips("ssBg", BGS, "sw")}<p class="hint small ponly">None keeps the background see-through in the PNG.</p></div>
    <div class="panel" data-panel="voice" hidden>{chips("ssFxV", FXS)}<p class="hint small">Chipmunk speeds the clip up and Villain slows it down, so your lips stay in sync.</p></div>
    <div class="panel" data-panel="more" hidden><label class="tick"><input type="checkbox" id="ssBounce" checked> Bounce in</label><label class="tick"><input type="checkbox" id="ssMirror"> Mirror</label></div>
    {select("ssCapStyle", CAPS)}{select("ssCapPos", POS)}{select("ssBg", BGS)}{select("ssFxV", FXS)}{select("ssModel", MODELS)}
    <div class="savebar"><button type="button" class="back ssBack">Start over</button><button type="button" id="ssSavePng" class="go ponly">Save sticker (PNG)</button><button type="button" id="ssSave" class="go vonly">Save sticker</button><button type="button" id="ssAddSound" class="ghost ponly">Add a sound</button><button type="button" id="ssShare" class="go alt" hidden>Share to WhatsApp</button></div>
    <div id="ssDone" class="done" hidden><video id="ssOutV" controls playsinline hidden></video>
      <ol class="vonly"><li><b>Open WhatsApp</b> and tap the sticker icon in any chat.</li><li><b>Tap Create</b> and pick the video you just saved.</li><li><b>Keep the original sound</b>, then send it. Friends tap the speaker icon to hear it.</li></ol>
      <ol class="ponly"><li><b>Open WhatsApp</b> and tap the sticker icon in any chat.</li><li><b>Tap Create</b> and pick the PNG you just saved.</li><li><b>Want it to talk?</b> Tap Add a sound here first, then pick that MP3 in WhatsApp's sound option.</li></ol></div>
  </div>
</section>

<section id="ssSoundBox" class="stage" hidden>
  <div class="canvaswrap voice"><button type="button" id="ssRec" class="rec big" aria-label="Record your voice"><span>Record</span></button>
    <label class="ghost drop" style="cursor:pointer"><input type="file" id="ssFileA" accept="audio/*,video/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.amr,.flac,.mp4,.mov,.webm" hidden>or choose a sound or video</label>
    <canvas id="ssWave" class="wave" title="Tap to start here" hidden></canvas></div>
  <div class="ctrl"><h2>Just a sound</h2><p class="hint">Record up to 10 seconds, or take the sound from any clip. Then add it to any sticker inside WhatsApp.</p>
    <div id="ssSoundCtl" hidden>{rng("ssStartA", "Start at", 0, 1, 0.05, 0)}{rng("ssLenA", "Length", 0.5, 10, 0.1, 10)}
    <p class="lab">Voice</p>{chips("ssFx", FXS)}{select("ssFx", FXS)}
    <label class="tick"><input type="checkbox" id="ssBoost" checked> Make it louder and even</label>
    <div class="row"><button type="button" id="ssPlayA" class="ghost">▶ Play</button><button type="button" id="ssMp3" class="go">Save MP3</button><button type="button" id="ssWav" class="ghost">WAV</button></div></div>
    <div class="row"><button type="button" class="back ssBack">Back</button></div>
  </div>
</section>
</main>

<section class="howto" id="how">
  <h2>Add your sticker in WhatsApp</h2>
  <ol class="steps"><li><b>Save it here.</b> A selfie or video sticker saves as an MP4; a sound saves as an MP3.</li>
  <li><b>In any chat, open stickers and tap Create.</b> Pick the video, or pick any photo or sticker for a sound.</li>
  <li><b>Choose the sound.</b> Keep the video's own sound, or pick the MP3 from your files.</li>
  <li><b>Send it.</b> Your friends tap the speaker icon on the sticker to hear it.</li></ol>
  <div class="facts">
    <div><b>5 seconds</b><span>of sound on a sticker made from a video</span></div>
    <div><b>10 seconds</b><span>of sound on a sticker made from a photo</span></div>
    <div><b>24 Nov 2026</b><span>when WhatsApp began rolling out sound stickers, a few accounts at a time</span></div>
  </div>
  <details><summary>I don't see the sound option in WhatsApp</summary><p>The feature reaches accounts gradually. Update WhatsApp from your app store and check again in a few days. Your saved sticker video still works as a normal sticker until then.</p></details>
  <details><summary>The cut-out missed part of me</summary><p>It works best with one person, head and shoulders in view, in good light, against a plain-ish background. Hats, hands and things you hold are sometimes trimmed. Turn off "Cut me out" under More to keep the full frame.</p></details>
  <details><summary>Is my video uploaded anywhere?</summary><p>No. The camera, the cut-out model and the video encoder all run inside your browser. Nothing is sent to Choomba or anyone else.</p></details>
  <details><summary>Can I use a movie scene?</summary><p>You can use clips you have the right to share. Movie scenes and songs belong to their owners, so keep those between friends.</p></details>
  <p class="src">Sources: <a href="https://www.igeeksblog.com/whatsapp-sound-stickers-iphone-android/" rel="noopener" target="_blank">iGeeksBlog</a>, <a href="https://wabetainfo.com/whatsapp-is-rolling-out-sticker-messages-with-audio-on-ios/" rel="noopener" target="_blank">WABetaInfo</a>. Checked 11 December 2026. Choomba isn't affiliated with WhatsApp or Meta.</p>
  <p class="more-tools">Made by <a href="{home_href}">Choomba</a>, free tools for the 9-5. <a href="{tools_href}">See all tools</a>.</p>
</section>
<div class="toast" id="toast" role="status"></div>
'''
