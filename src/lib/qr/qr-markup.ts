// QR코드 만들기 화면. 웹은 빌드할 때 HTML로 넣고(set:html), 앱은 innerHTML로 넣는다. 동작은 qr-page.ts.
import { kinds, levels, type Kind } from './qr-core.ts'
import type { QrCopy } from './qr-copy.ts'
import { eyeShapes, moduleShapes } from './qr-draw.ts'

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
      `<label class="q-field"><span class="q-label">${c.wifi.security}</span><select class="q-input" data-field="wifi.security"><option value="WPA">${c.wifi.wpa}</option><option value="WEP">${c.wifi.wep}</option><option value="nopass">${c.wifi.open}</option></select></label>` +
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
    email: input('email.address', c.email.address, 'inputmode="email"') + input('email.subject', c.email.subject) + area('email.body', c.email.body, 3),
  }
  const p = c.printing
  return `
<div class="q-work" data-qr>
  <div class="q-side">
    <section class="q-panel">
      <h2 class="sr-only" id="q-mode">${c.mode}</h2>
      ${radios('mode', [['one', c.one], ['many', c.many]], 'one', 'q-seg q-mode')}
      <div data-one>
        <h3 class="sr-only" id="q-kind">${c.kind}</h3>
        ${radios('kind', kinds.map((k) => [k, c.kinds[k]]), 'link', 'q-chips')}
        ${kinds.map((k) => `<div class="q-form q-form-${k}" data-kind="${k}"${k === 'link' ? '' : ' hidden'}>${forms[k]}</div>`).join('')}
        <p class="q-message" role="status" data-problem hidden></p>
      </div>
      <div data-many hidden>
        <div class="q-form">
          <label class="q-field"><span class="q-label">${c.bulk.label}</span><textarea class="q-input q-list" rows="9" wrap="off" spellcheck="false" placeholder="${esc(c.bulk.placeholder)}" data-list></textarea></label>
          <p class="q-hint">${c.bulk.hint}</p>
          ${check('data-names checked', c.bulk.names)}
        </div>
      </div>
    </section>
    <section class="q-panel" aria-labelledby="q-design">
      <h2 id="q-design">${c.design}</h2>
      <div class="q-form">
        <div class="q-field"><span class="q-label" id="q-color">${c.color}</span>
          <div class="q-colors">
            ${presets.map((hex, i) => `<button class="q-swatch" type="button" style="--c:${hex}" data-preset="${hex}" aria-label="${c.presets[i]}" title="${c.presets[i]}"></button>`).join('')}
            <label class="q-color"><input type="color" value="#111111" data-dark><span>${c.dark}</span></label>
            <label class="q-color"><input type="color" value="#ffffff" data-light><span>${c.light}</span></label>
          </div>
        </div>
        <div class="q-field"><span class="q-label" id="q-shape">${c.shape}</span>${radios('shape', moduleShapes.map((s) => [s, withIcon(`shape-${s}`, c.shapes[s])]), 'square', 'q-seg q-icons')}</div>
        <div class="q-field"><span class="q-label" id="q-eyeShape">${c.eyeShape}</span>${radios('eyeShape', eyeShapes.map((s) => [s, withIcon(`eye-${s}`, c.eyeShapes[s])]), 'square', 'q-seg q-icons')}</div>
        <div class="q-field"><span class="q-label">${c.logo}</span>
          <div class="q-logo"><img alt="" data-logo-image hidden><button class="btn btn-sm" type="button" data-logo-add>${c.logoAdd}</button><button class="q-plain" type="button" data-logo-remove hidden>${c.logoRemove}</button></div>
          <input type="file" accept="image/*" data-logo-file hidden>
          <p class="q-message" role="status" data-logo-error hidden>${c.logoError}</p>
        </div>
        <div class="q-field" data-logo-size hidden><span class="q-label" id="q-logoSize">${c.logoSize}</span>${radios('logoSize', [['0.18', c.small], ['0.22', c.normal], ['0.26', c.large]], '0.22')}</div>
        <div data-one>${input('caption', c.caption, `maxlength="80" placeholder="${esc(c.captionHint)}"`)}</div>
        <details class="q-more"><summary>${c.more}</summary><div class="q-form">
          ${check('data-transparent', c.transparent)}
          <div class="q-field"><span class="q-label">${c.eye}</span><div class="q-colors">${check('data-eye-same checked', c.eyeSame)}<label class="q-color" data-eye-box hidden><input type="color" value="#111111" data-eye aria-label="${c.eye}"></label></div></div>
          <div class="q-field"><span class="q-label" id="q-margin">${c.margin}</span>${radios('margin', margins.map((m) => [String(m), c.margins[m]]), '4')}</div>
          <label class="q-field"><span class="q-label">${c.level}</span><select class="q-input" data-level>${levels.map((l) => `<option value="${l}">${c.levels[l]}</option>`).join('')}</select></label>
          <p class="q-hint" data-level-logo hidden>${c.levelLogo}</p>
          <button class="q-plain q-reset" type="button" data-reset>${c.reset}</button>
        </div></details>
      </div>
    </section>
  </div>
  <section class="q-panel q-result" aria-labelledby="q-result">
    <h2 id="q-result">${c.result} <span class="q-count num" data-count></span></h2>
    <div class="q-stage" data-stage>
      <canvas role="img" aria-label="${c.result}" data-canvas hidden></canvas>
      <div class="q-empty" data-empty><svg viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" d="M4 4h16v16H4zm4 4v8h8V8zM28 4h16v16H28zm4 4v8h8V8zM4 28h16v16H4zm4 4v8h8v-8zM28 28h6v6h-6zM38 28h6v6h-6zM28 38h6v6h-6zM38 38h6v6h-6z"/></svg><p data-empty-text>${c.waiting}</p></div>
      <ul class="q-grid" role="list" data-grid hidden></ul>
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
        <button class="btn" type="button" data-print disabled>${c.print}</button>
      </div>
      <p class="q-report" role="status" data-report></p>
    </div>
  </section>
  <dialog class="q-dialog" aria-labelledby="q-print-title" data-print-dialog>
    <div class="q-dialog-in">
      <div class="q-paper" aria-hidden="true" data-paper></div>
      <div class="q-print-form">
        <h2 id="q-print-title">${p.title}</h2>
        <label class="q-field"><span class="q-label">${p.per}</span><select class="q-input" data-per>${perPage.map((n) => `<option value="${n}"${n === 6 ? ' selected' : ''}>${p.each(n)}</option>`).join('')}</select></label>
        <div data-copies-box><label class="q-field"><span class="q-label">${p.copies}</span><input class="q-input num" type="number" min="1" max="600" step="1" value="1" inputmode="numeric" data-copies></label>
        <button class="q-plain" type="button" data-fill>${p.fill}</button></div>
        ${check('data-lines checked', p.lines)}
        <p class="q-hint" role="status" data-print-info></p>
        <div class="q-print-actions"><button class="btn" type="button" data-print-close>${p.close}</button><button class="btn btn-primary" type="button" data-print-go>${p.go}</button></div>
      </div>
    </div>
  </dialog>
</div>`
}
