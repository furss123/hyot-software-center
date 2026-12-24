// QR코드 만들기 화면. 웹은 빌드할 때 HTML로 넣고(set:html), 앱은 innerHTML로 넣는다. 동작은 qr-page.ts.
import { barTypes } from './qr-bars.ts'
import { contactKeys, kinds, levels, maxRows, type Kind } from './qr-core.ts'
import type { QrCopy } from './qr-copy.ts'
import { eyeShapes, frames, gradients, moduleShapes, samples, type Sample } from './qr-draw.ts'
import { boxes, labels } from './qr-print.ts'

export const presets = ['#111111', '#1b2a5c', '#1d4ed8', '#166534', '#6b21a8', '#b91c1c']
export const perPage = [1, 2, 4, 6, 9, 12, 20, 30]
const margins = [2, 4, 6]
export const sizes = [300, 600, 1200, 2400]

const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`)
const radios = (name: string, items: [string, string][], checked: string, cls = 'q-seg') =>
  `<div class="${cls}" role="radiogroup" aria-labelledby="q-${name}">${items
    .map(([value, label]) => `<label><input class="sr-only" type="radio" name="${name}" value="${value}"${value === checked ? ' checked' : ''}><span>${label}</span></label>`)
    .join('')}</div>`
const input = (field: string, label: string, attrs = '') =>
  `<label class="q-field"><span class="q-label">${label}</span><input class="q-input" type="text" autocomplete="off" spellcheck="false" data-field="${field}" ${attrs}></label>`
const area = (field: string, label: string, rows: number) =>
  `<label class="q-field"><span class="q-label">${label}</span><textarea class="q-input" rows="${rows}" spellcheck="false" data-field="${field}"></textarea></label>`
const typed = (type: 'date' | 'time', field: string, label: string) =>
  `<label class="q-field"><span class="q-label">${label}</span><input class="q-input" type="${type}"${type === 'date' ? ' max="9999-12-31"' : ''} data-field="${field}"></label>`
const option = (value: string, label: string, on = false) => `<option value="${value}"${on ? ' selected' : ''}>${label}</option>`
const check = (attr: string, label: string) => `<label class="q-check"><input type="checkbox" ${attr}><span>${label}</span></label>`

const shapeIcon: Record<string, string> = {
  'shape-square': '<path d="M2 2h8v8H2zM10 10h8v8h-8zM2 14h4v4H2z"/>',
  'shape-round': '<path d="M5 2h2a3 3 0 0 1 3 3v5h5a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3v-5H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3z"/><circle cx="4" cy="16" r="2"/>',
  'shape-dot': '<circle cx="4.5" cy="4.5" r="2.5"/><circle cx="10" cy="10" r="2.5"/><circle cx="15.5" cy="10" r="2.5"/><circle cx="10" cy="4.5" r="2.5"/><circle cx="4.5" cy="15.5" r="2.5"/><circle cx="15.5" cy="15.5" r="2.5"/>',
  'eye-square': '<path fill-rule="evenodd" d="M2 2h16v16H2zM4.4 4.4v11.2h11.2V4.4zM6.8 6.8h6.4v6.4H6.8z"/>',
  'eye-round': '<path fill-rule="evenodd" d="M7 2h6a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm.2 2.4a2.8 2.8 0 0 0-2.8 2.8v5.6a2.8 2.8 0 0 0 2.8 2.8h5.6a2.8 2.8 0 0 0 2.8-2.8V7.2a2.8 2.8 0 0 0-2.8-2.8z"/><rect x="6.8" y="6.8" width="6.4" height="6.4" rx="2"/>',
  'eye-circle': '<path fill-rule="evenodd" d="M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 2.4a5.6 5.6 0 1 0 0 11.2 5.6 5.6 0 0 0 0-11.2z"/><circle cx="10" cy="10" r="3.3"/>',
}
const withIcon = (key: string, label: string) => `<svg viewBox="0 0 20 20" aria-hidden="true">${shapeIcon[key]}</svg>${label}`

export function qrMarkup(c: QrCopy): string {
  const forms: Record<Kind, string> = {
    link: input('link.url', c.link.url, `inputmode="url" placeholder="${esc(c.link.urlHint)}"`),
    text: area('text.text', c.text.text, 5),
    wifi:
      input('wifi.ssid', c.wifi.ssid) +
      `<label class="q-field"><span class="q-label">${c.wifi.security}</span><select class="q-input" data-field="wifi.security"><option value="WPA">${c.wifi.wpa}</option><option value="nopass">${c.wifi.open}</option></select></label>` +
      `<div data-wifi-password>${input('wifi.password', c.wifi.password)}</div>` +
      check('data-field="wifi.hidden"', c.wifi.hidden),
    contact:
      input('contact.name', c.contact.name) + input('contact.mobile', c.contact.mobile, 'inputmode="tel"') + input('contact.org', c.contact.org) +
      input('contact.title', c.contact.title) + input('contact.email', c.contact.email, 'inputmode="email"') + input('contact.work', c.contact.work, 'inputmode="tel"') +
      input('contact.url', c.contact.url, 'inputmode="url"') + input('contact.address', c.contact.address),
    phone:
      input('phone.number', c.phone.number, 'inputmode="tel"') +
      `<div class="q-field"><span class="q-label" id="q-action">${c.phone.action}</span>${radios('action', [['call', c.phone.call], ['sms', c.phone.sms]], 'call')}</div>` +
      `<div data-sms hidden>${area('phone.message', c.phone.message, 3)}</div>`,
    event:
      `<div class="q-wide">${input('event.title', c.event.title)}</div>` +
      `<div class="q-wide">${check('data-field="event.allDay"', c.event.allDay)}</div>` +
      typed('date', 'event.date', c.event.fromDate) + `<div data-event-time>${typed('time', 'event.time', c.event.fromTime)}</div>` +
      typed('date', 'event.endDate', c.event.toDate) + `<div data-event-time>${typed('time', 'event.endTime', c.event.toTime)}</div>` +
      `<div class="q-wide">${input('event.place', c.event.place, `placeholder="${esc(c.event.placeHint)}"`)}</div>` +
      `<div class="q-wide">${area('event.note', c.event.note, 2)}</div><p class="q-hint q-wide">${c.event.hint}</p>`,
    place:
      input('place.query', c.place.query, `placeholder="${esc(c.place.queryHint)}"`) +
      `<div class="q-field"><span class="q-label" id="q-app">${c.place.app}</span>${radios('app', Object.entries(c.place.apps), 'kakao')}</div><p class="q-hint">${c.place.hint}</p>`,
    barcode:
      `<label class="q-field"><span class="q-label">${c.barcode.type}</span><select class="q-input" data-field="barcode.type">${barTypes.map((t) => option(t, c.barcode.types[t])).join('')}</select></label>` +
      input('barcode.text', c.barcode.text) + '<p class="q-hint" data-bar-hint></p>',
    email: input('email.address', c.email.address, 'inputmode="email"') + input('email.subject', c.email.subject) + area('email.body', c.email.body, 3),
  }
  const p = c.printing
  const b = c.bulk
  return `
<div class="q-work" data-qr>
  <div class="q-side">
    <section class="q-panel">
      <h2 class="sr-only" id="q-mode">${c.mode}</h2>
      ${radios('mode', [['one', c.one], ['many', c.many], ['read', c.readTab]], 'one', 'q-seg q-mode')}
      <div data-one>
        <h3 class="sr-only" id="q-kind">${c.kind}</h3>
        ${radios('kind', kinds.map((k) => [k, c.kinds[k]]), 'link', 'q-chips')}
        ${kinds.map((k) => `<div class="q-form q-form-${k}" data-kind="${k}"${k === 'link' ? '' : ' hidden'}>${forms[k]}</div>`).join('')}
        <p class="q-message" role="status" data-problem hidden></p>
      </div>
      <div data-many hidden>
        <h3 class="sr-only" id="q-bulk">${b.kind}</h3>
        ${radios('bulk', Object.entries(b.kinds), 'list', 'q-chips')}
        <div class="q-form">
          <label class="q-field" data-make-box><span class="q-label">${b.make}</span><select class="q-input" data-make-kind>${(['qr', ...barTypes] as const).map((m) => option(m, b.makes[m])).join('')}</select></label>
          <div class="q-open" data-bulk-text>
            <button class="btn btn-sm" type="button" data-sheet-open>${b.open}</button><span class="q-hint">${b.openHint}</span>
            <input type="file" accept=".xlsx,.xls,.xlsm,.xlsb,.ods,.csv,.tsv,.txt" data-sheet-file hidden>
          </div>
          <p class="q-hint" role="status" data-sheet-status hidden></p>
          <label class="q-field" data-sheet-box hidden><span class="q-label">${b.sheet}</span><select class="q-input" data-sheet></select></label>
          <div data-bulk="list" class="q-form">
            <label class="q-field"><span class="q-label">${b.label}</span><textarea class="q-input q-list" rows="9" wrap="off" spellcheck="false" placeholder="${esc(b.placeholder)}" data-list></textarea></label>
            <p class="q-hint">${b.hint}</p>
          </div>
          <div data-bulk="contacts" class="q-form" hidden>
            <label class="q-field"><span class="q-label">${b.contactsLabel}</span><textarea class="q-input q-list" rows="9" wrap="off" spellcheck="false" placeholder="${esc(b.contactsPlaceholder)}" data-contacts></textarea></label>
            <p class="q-hint">${b.contactsHint}</p>
          </div>
          <div data-bulk="numbers" class="q-form q-form-two" hidden>
            <label class="q-field"><span class="q-label">${b.prefix}</span><input class="q-input" type="text" autocomplete="off" spellcheck="false" maxlength="40" placeholder="${esc(b.prefixHint)}" data-number="prefix"></label>
            <label class="q-field"><span class="q-label">${b.start}</span><input class="q-input num" type="number" min="0" max="99999999" step="1" value="1" inputmode="numeric" data-number="start"></label>
            <label class="q-field"><span class="q-label">${b.amount}</span><input class="q-input num" type="number" min="1" max="${maxRows}" step="1" value="30" inputmode="numeric" data-number="count"></label>
            <label class="q-field"><span class="q-label">${b.digits}</span><select class="q-input" data-number="digits">${[1, 2, 3, 4, 5, 6].map((n) => option(String(n), b.digit(n), n === 3)).join('')}</select></label>
            <label class="q-field q-wide"><span class="q-label">${b.content}</span><input class="q-input" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(b.contentHint)}" data-number="content"></label>
            <p class="q-hint q-wide">${b.numbersHint}</p>
          </div>
          ${check('data-names checked', b.names)}
          <details class="q-more"><summary>${b.own}</summary><div class="q-form">
            <p class="q-hint">${b.ownColor}</p>
            <div class="q-field" data-qr-only><div class="q-open"><button class="btn btn-sm" type="button" data-logos-add>${b.ownLogo}</button><span class="q-hint">${b.ownLogoHint}</span></div>
            <input type="file" accept="image/*" multiple data-logos-file hidden>
            <p class="q-hint" role="status" data-logos-status hidden></p>
            <button class="q-plain q-reset" type="button" data-logos-off hidden>${b.logosOff}</button></div>
          </div></details>
        </div>
      </div>
      <div data-read hidden>
        <h2 class="sr-only">${c.read.title}</h2>
        <div class="q-drop" data-read-drop>
          <div class="q-read-start"><button class="btn btn-primary" type="button" data-read-pick>${c.read.pick}</button><button class="btn" type="button" data-read-camera hidden>${c.read.camera}</button><button class="btn" type="button" data-read-screen hidden>${c.read.screen}</button></div>
          <p class="q-hint">${c.read.hint}</p>
          <input type="file" accept="image/*,.pdf,application/pdf" multiple data-read-file hidden>
        </div>
        <div class="q-read-bar"><p class="q-status" role="status" data-read-status data-tone=""></p>
          <button class="btn btn-sm" type="button" data-read-stop hidden>${c.read.stop}</button>
          <span class="q-read-all" data-read-all hidden><button class="btn btn-sm" type="button" data-read-list>${c.read.list}</button><button class="btn btn-sm" type="button" data-read-excel>${c.read.excel}</button></span></div>
        <p class="q-message" data-read-note hidden></p>
        <div class="q-read"><div class="q-read-view" data-read-box hidden>
          <label class="q-field" data-camera-box hidden><span class="q-label">${c.read.cameraPick}</span><select class="q-input" data-camera></select></label>
          <video playsinline muted aria-label="${c.read.camera}" data-video hidden></video>
          <label class="q-field" data-source-box hidden><span class="q-label">${c.read.source}</span><select class="q-input" data-source></select></label>
          <canvas role="img" aria-label="${c.read.source}" data-read-view hidden></canvas></div><ul class="q-found" role="list" data-read-results></ul></div>
      </div>
    </section>
    <section class="q-panel" aria-labelledby="q-design" data-make>
      <h2 id="q-design">${c.design}</h2>
      <div class="q-form">
        <div class="q-field" data-qr-only><span class="q-label" id="q-sample">${c.sample}</span>
          <div class="q-samples" role="group" aria-labelledby="q-sample">${(Object.keys(samples) as Sample[]).map((k) => `<button type="button" data-sample="${k}" aria-pressed="false"><canvas aria-hidden="true"></canvas><span>${c.samples[k]}</span></button>`).join('')}</div>
        </div>
        <div class="q-field" data-qr-only><span class="q-label" id="q-designs">${c.designs.title}</span>
          <div class="q-samples q-designs" role="group" aria-labelledby="q-designs" data-designs hidden></div>
          <div class="q-open" data-design-start><button class="btn btn-sm" type="button" data-design-add>${c.designs.add}</button><span class="q-hint">${c.designs.hint}</span>
            <span class="q-read-all"><button class="q-plain" type="button" data-design-send hidden>${c.designs.send}</button><button class="q-plain" type="button" data-design-get>${c.designs.get}</button></span></div>
          <input type="file" accept=".json,application/json" data-design-file hidden>
          <form class="q-design-form" data-design-form hidden><input class="q-input" type="text" maxlength="20" autocomplete="off" spellcheck="false" aria-label="${c.designs.name}" placeholder="${esc(c.designs.nameHint)}" data-design-name><button class="btn btn-primary" type="submit">${c.designs.ok}</button><button class="btn" type="button" data-design-cancel>${c.designs.cancel}</button></form>
          <p class="q-message" role="status" data-design-message hidden></p>
        </div>
        <div class="q-field"><span class="q-label" id="q-color">${c.color}</span>
          <div class="q-colors">
            ${presets.map((hex, i) => `<button class="q-swatch" type="button" style="--c:${hex}" data-preset="${hex}" aria-label="${c.presets[i]}" title="${c.presets[i]}"></button>`).join('')}
            <label class="q-color"><input type="color" value="#111111" data-dark><span data-dark-label>${c.dark}</span></label>
            <label class="q-color"><input type="color" value="#ffffff" data-light><span>${c.light}</span></label>
          </div>
        </div>
        <div class="q-field" data-qr-only><span class="q-label" id="q-shape">${c.shape}</span>${radios('shape', moduleShapes.map((s) => [s, withIcon(`shape-${s}`, c.shapes[s])]), 'square', 'q-seg q-icons')}</div>
        <div class="q-field" data-qr-only><span class="q-label">${c.logo}</span>
          <div class="q-logo"><img alt="" data-logo-image hidden><button class="btn btn-sm" type="button" data-logo-add>${c.logoAdd}</button><button class="q-plain" type="button" data-logo-remove hidden>${c.logoRemove}</button></div>
          <input type="file" accept="image/*" data-logo-file hidden>
          <p class="q-message" role="status" data-logo-error hidden>${c.logoError}</p>
        </div>
        <div class="q-field" data-logo-size hidden><span class="q-label" id="q-logoSize">${c.logoSize}</span>${radios('logoSize', [['0.18', c.small], ['0.22', c.normal], ['0.26', c.large]], '0.22')}</div>
        <div data-one>${input('caption', c.caption, `maxlength="80" placeholder="${esc(c.captionHint)}"`)}</div>
        <details class="q-more" data-qr-only><summary>${c.fancy}</summary><div class="q-form">
          <div class="q-colors">${check('data-gradient', c.gradient)}
            <span class="q-colors" data-gradient-box hidden><label class="q-color"><input type="color" value="#1d4ed8" data-dark2><span>${c.dark2}</span></label>
            <select class="q-input q-short" aria-label="${c.gradientWay}" data-gradient-way>${gradients.map((g) => option(g, c.gradients[g])).join('')}</select></span>
          </div>
          <div class="q-field"><span class="q-label" id="q-eyeShape">${c.eyeShape}</span>${radios('eyeShape', eyeShapes.map((s) => [s, withIcon(`eye-${s}`, c.eyeShapes[s])]), 'square', 'q-seg q-icons')}</div>
          <div class="q-field"><span class="q-label">${c.eye}</span><div class="q-colors">${check('data-eye-same checked', c.eyeSame)}<label class="q-color" data-eye-box hidden><input type="color" value="#111111" data-eye aria-label="${c.eye}"></label></div></div>
          <div class="q-field"><span class="q-label" id="q-frame">${c.frame}</span>${radios('frame', frames.map((f) => [f, c.frames[f]]), 'none')}
            <div class="q-frame" data-frame-box hidden><input class="q-input" type="text" maxlength="30" autocomplete="off" spellcheck="false" aria-label="${c.frameText}" placeholder="${esc(c.frameDefault)}" data-frame-text><label class="q-color"><input type="color" value="#111111" data-frame-color><span>${c.frameColor}</span></label></div>
          </div>
        </div></details>
        <details class="q-more"><summary>${c.more}</summary><div class="q-form">
          ${check('data-transparent', c.transparent)}
          <div class="q-field" data-qr-only><span class="q-label" id="q-margin">${c.margin}</span>${radios('margin', margins.map((m) => [String(m), c.margins[m]]), '4')}</div>
          <label class="q-field" data-qr-only><span class="q-label">${c.level}</span><select class="q-input" data-level>${levels.map((l) => `<option value="${l}">${c.levels[l]}</option>`).join('')}</select></label>
          <p class="q-hint" data-level-logo hidden>${c.levelLogo}</p>
          <button class="q-plain q-reset" type="button" data-reset>${c.reset}</button>
        </div></details>
      </div>
    </section>
  </div>
  <div class="q-side q-right" data-make>
  <section class="q-panel q-result" aria-labelledby="q-result">
    <h2 id="q-result"><span data-result-title>${c.result}</span> <span class="q-count num" data-count></span></h2>
    <div class="q-find" data-find-box hidden>
      <input class="q-input" type="search" autocomplete="off" spellcheck="false" aria-label="${b.find}" placeholder="${esc(b.find)}" data-find>
      <label class="q-check" data-only-box hidden><input type="checkbox" data-only><span data-only-text></span></label>
      <button class="btn btn-sm" type="button" data-undo hidden>${b.undo}</button>
    </div>
    <div class="q-stage" data-stage>
      <canvas role="img" aria-label="${c.result}" data-canvas hidden></canvas>
      <div class="q-empty" data-empty><svg viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" d="M4 4h16v16H4zm4 4v8h8V8zM28 4h16v16H28zm4 4v8h8V8zM4 28h16v16H4zm4 4v8h8v-8zM28 28h6v6h-6zM38 28h6v6h-6zM28 38h6v6h-6zM38 38h6v6h-6z"/></svg><p data-empty-text>${c.waiting}</p></div>
      <ul class="q-grid" role="list" data-grid hidden></ul>
      <p class="q-hint" role="status" data-nothing hidden>${b.nothing}</p>
    </div>
    <p class="q-status" role="status" data-status></p>
    <ul class="q-notes" role="list" data-notes></ul>
    <p class="q-contents" data-contents-box hidden><span>${c.contents}</span> <span data-contents></span></p>
    <div class="q-out">
      <div class="q-pair">
        <label class="q-field"><span class="q-label">${c.format}</span><select class="q-input" data-format><option value="png">PNG</option><option value="jpg">JPG</option><option value="svg">${c.svg}</option></select></label>
        <label class="q-field" data-size-box><span class="q-label">${c.size}</span><select class="q-input" data-size>${sizes.map((s) => `<option value="${s}"${s === 1200 ? ' selected' : ''}>${c.sizes[s]}</option>`).join('')}</select></label>
      </div>
      <div class="q-actions">
        <button class="btn btn-primary" type="button" data-save disabled>${c.save}</button>
        <button class="btn" type="button" data-copy disabled>${c.copy}</button>
        <button class="btn" type="button" data-excel disabled hidden>${b.excel}</button>
        <button class="btn" type="button" data-print disabled>${c.print}</button>
      </div>
      <p class="q-report" role="status" data-report></p>
    </div>
  </section>
  <section class="q-panel q-recent" aria-labelledby="q-recent" data-recent-panel>
    <div class="q-recent-head"><h2 id="q-recent">${c.recent.title}</h2>${check('data-remember', c.recent.remember)}</div>
    <p class="q-hint">${c.recent.hint}</p>
    <ul role="list" data-recent hidden></ul>
    <button class="q-plain" type="button" data-recent-clear hidden>${c.recent.clear}</button>
  </section>
  </div>
  <dialog class="q-dialog" aria-labelledby="q-print-title" data-print-dialog>
    <div class="q-dialog-in">
      <div class="q-paper" aria-hidden="true" data-paper></div>
      <div class="q-print-form">
        <h2 id="q-print-title">${p.title}</h2>
        <label class="q-field"><span class="q-label">${p.per}</span><select class="q-input" data-per><optgroup label="${esc(p.plain)}">${perPage.map((n) => option(String(n), p.each(n), n === 6)).join('')}</optgroup><optgroup label="${esc(p.labels)}">${Object.entries(labels).map(([k, l]) => option(k, p.label(l.cols * l.rows, l.w, l.h))).join('')}${option('custom', p.custom)}</optgroup><optgroup label="${esc(p.mine)}" data-mine hidden></optgroup></select></label>
        <div data-custom-box hidden><div class="q-boxes">${boxes.map((k) => `<label class="q-field"><span class="q-label">${p.box[k]}</span><input class="q-input num" type="number" min="0" step="${k === 'cols' || k === 'rows' ? 1 : 0.1}" value="${labels.L21[k]}" inputmode="decimal" data-box="${k}"></label>`).join('')}</div><p class="q-hint">${p.boxHint}</p>
          <div class="q-mine"><input class="q-input" type="text" maxlength="30" autocomplete="off" spellcheck="false" aria-label="${p.mineName}" placeholder="${esc(p.mineHint)}" data-mine-name><button class="btn btn-sm" type="button" data-mine-save>${p.mineSave}</button><button class="q-plain" type="button" data-mine-remove hidden>${p.mineRemove}</button></div>
          <p class="q-message" role="status" data-mine-message hidden></p></div>
        <div data-copies-box><label class="q-field"><span class="q-label">${p.copies}</span><input class="q-input num" type="number" min="1" max="${maxRows}" step="1" value="1" inputmode="numeric" data-copies></label>
        <button class="q-plain" type="button" data-fill>${p.fill}</button></div>
        <label class="q-field"><span class="q-label">${p.heading}</span><input class="q-input" type="text" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${esc(p.headingHint)}" data-print-heading></label>
        <p class="q-hint" data-name-hint hidden>${p.nameHint}</p>
        <label class="q-field"><span class="q-label">${p.text}</span><textarea class="q-input" rows="2" maxlength="200" spellcheck="false" placeholder="${esc(p.textHint)}" data-print-text></textarea></label>
        <div data-lines-box>${check('data-lines checked', p.lines)}</div>
        <div data-first-box hidden><label class="q-field"><span class="q-label">${p.first}</span><input class="q-input num" type="number" min="1" step="1" value="1" inputmode="numeric" data-first></label><p class="q-hint">${p.firstHint}</p></div>
        <details class="q-more" data-shift-box hidden><summary>${p.shift}</summary><div class="q-boxes">${(['dx', 'dy'] as const).map((k) => `<label class="q-field"><span class="q-label">${p[k]}</span><input class="q-input num" type="number" min="-20" max="20" step="0.5" value="0" data-shift="${k}"></label>`).join('')}</div></details>
        <p class="q-hint" role="status" data-print-info></p>
        <div class="q-print-actions q-print-three"><button class="btn" type="button" data-print-close>${p.close}</button><button class="btn" type="button" data-print-pdf>${p.pdf}</button><button class="btn btn-primary" type="button" data-print-go>${p.go}</button></div>
      </div>
    </div>
  </dialog>
  <dialog class="q-dialog q-item" aria-labelledby="q-item-title" data-item-dialog>
    <form class="q-dialog-in" method="dialog" data-item-form>
      <div class="q-item-view"><canvas role="img" aria-label="${c.result}" data-item-canvas></canvas></div>
      <div class="q-print-form">
        <h2 id="q-item-title">${c.item.title}</h2>
        <div class="q-form" data-item-fields="entry">
          <label class="q-field"><span class="q-label">${c.item.name}</span><input class="q-input" type="text" autocomplete="off" spellcheck="false" data-item="name"></label>
          <label class="q-field"><span class="q-label">${c.item.value}</span><textarea class="q-input" rows="4" spellcheck="false" data-item="value"></textarea></label>
        </div>
        <div class="q-form q-form-two" data-item-fields="card" hidden>${contactKeys.map((k) => `<label class="q-field"><span class="q-label">${c.contact[k]}</span><input class="q-input" type="text" autocomplete="off" spellcheck="false" data-item="${k}-card"></label>`).join('')}</div>
        <div class="q-form">
          <div class="q-colors">${check('data-own-color', c.item.color)}<label class="q-color" data-own-color-box hidden><input type="color" value="#1d4ed8" data-own-color-value aria-label="${c.item.color}"></label></div>
          <div class="q-logo" data-own-logo-row><span class="q-label">${c.item.logo}</span><img alt="" data-own-logo-image hidden><button class="btn btn-sm" type="button" data-own-logo-add>${c.item.logoAdd}</button><button class="q-plain" type="button" data-own-logo-remove hidden>${c.logoRemove}</button><input type="file" accept="image/*" data-own-logo-file hidden></div>
        </div>
        <p class="q-message" role="status" data-item-message></p>
        <div class="q-item-actions"><button class="q-plain" type="button" data-item-remove>${c.item.remove}</button><button class="q-plain" type="button" data-item-save>${c.item.save}</button></div>
        <div class="q-print-actions"><button class="btn" type="button" data-item-close>${c.item.close}</button><button class="btn btn-primary" type="submit" data-item-apply>${c.item.apply}</button></div>
      </div>
    </form>
  </dialog>
</div>`
}
