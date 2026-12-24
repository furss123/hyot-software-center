// 자리 뽑기 전용 그림: 도구 아이콘(24칸, 선 1.7), 명렬표 삽화, 가려진 자리의 의자 무늬.
// 데스크톱 앱(SeatPicker/src/art.ts)과 같은 파일.

const svg = (body: string) =>
  `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">${body}</svg>`

export const icons = {
  fullscreen: svg('<path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3"/>'),
  exitFullscreen: svg('<path d="M9 4v3a2 2 0 0 1-2 2H4M20 9h-3a2 2 0 0 1-2-2V4M15 20v-3a2 2 0 0 1 2-2h3M4 15h3a2 2 0 0 1 2 2v3"/>'),
  image: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="9.6" r="1.6"/><path d="m4 17.2 4.4-4a1.6 1.6 0 0 1 2.1 0l2.3 2.1 2.3-1.9a1.6 1.6 0 0 1 2 0l3.4 2.9"/>'),
  print: svg('<path d="M7 8.5V5.3c0-.9.7-1.6 1.6-1.6h6.8c.9 0 1.6.7 1.6 1.6v3.2"/><path d="M7 16.5H5.6a2.1 2.1 0 0 1-2.1-2.1v-3.8c0-1.2.9-2.1 2.1-2.1h12.8c1.2 0 2.1.9 2.1 2.1v3.8c0 1.2-.9 2.1-2.1 2.1H17"/><rect x="7" y="13" width="10" height="7.5" rx="1.4"/>'),
  soundOn: svg('<path d="M4.6 9.4h2.7l4.2-3.6v12.4l-4.2-3.6H4.6a1.1 1.1 0 0 1-1.1-1.1v-3a1.1 1.1 0 0 1 1.1-1.1z"/><path d="M15.2 9.3a3.9 3.9 0 0 1 0 5.4M17.8 6.9a7.4 7.4 0 0 1 0 10.2"/>'),
  soundOff: svg('<path d="M4.6 9.4h2.7l4.2-3.6v12.4l-4.2-3.6H4.6a1.1 1.1 0 0 1-1.1-1.1v-3a1.1 1.1 0 0 1 1.1-1.1z"/><path d="m15.6 9.6 4.8 4.8m0-4.8-4.8 4.8"/>'),
  shuffle: svg('<path d="M3.5 7.2h2.9c1.5 0 2.8.8 3.6 2l3.9 5.6c.8 1.2 2.1 2 3.6 2h2.8"/><path d="M3.5 16.8h2.9c1.5 0 2.8-.8 3.6-2l.5-.8M13.5 9.9l.5-.7c.8-1.2 2.1-2 3.6-2h2.8"/><path d="m17.9 4.6 2.5 2.6-2.5 2.6M17.9 14.2l2.5 2.6-2.5 2.6"/>'),
  undo: svg('<path d="M8.2 5 4.2 9l4 4"/><path d="M4.6 9h9.2a5.2 5.2 0 0 1 0 10.4H8.6"/>'),
  redo: svg('<path d="m15.8 5 4 4-4 4"/><path d="M19.4 9h-9.2a5.2 5.2 0 0 0 0 10.4h5.2"/>'),
  next: svg('<path d="M8.5 5.8v12.4c0 .8.9 1.3 1.6.8l8.8-6.2a1 1 0 0 0 0-1.6L10.1 5c-.7-.5-1.6 0-1.6.8z"/>'),
  skip: svg('<path d="m5 6.5 5.5 5.5L5 17.5M12.5 6.5 18 12l-5.5 5.5"/>'),
  auto: svg('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 4.6v3.9h-3.9"/>'),
  lock: svg('<rect x="5" y="10.4" width="14" height="9.6" rx="2.6"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>'),
  open: svg('<path d="M3.5 7.6c0-1.2.9-2.1 2.1-2.1h3.3c.6 0 1.1.2 1.5.6l1.3 1.4h6.7c1.2 0 2.1.9 2.1 2.1v7c0 1.2-.9 2.1-2.1 2.1H5.6a2.1 2.1 0 0 1-2.1-2.1z"/>'),
  download: svg('<path d="M12 4.2v10.3M7.6 10.3 12 14.7l4.4-4.4M5 19.6h14"/>'),
  close: svg('<path d="m7.2 7.2 9.6 9.6m0-9.6-9.6 9.6"/>'),
  paste: svg('<rect x="5.5" y="4.5" width="13" height="16" rx="2.4"/><path d="M9 4.5v-.7c0-.7.6-1.3 1.3-1.3h3.4c.7 0 1.3.6 1.3 1.3v.7M9 10h6M9 13.5h6M9 17h3.5"/>'),
  hash: svg('<path d="M10 4 8.4 20M15.6 4 14 20M4.8 9h15M4.2 15h15"/>'),
  check: svg('<path d="m5.5 12.5 4 4L18.5 7.5"/>'),
  back: svg('<path d="M14.5 6 8.5 12l6 6"/>'),
  edit: svg('<path d="M4.5 19.5h4l10-10a2.8 2.8 0 0 0-4-4l-10 10z"/><path d="m13 7 4 4"/>'),
  noSeat: svg('<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="m9.2 9.2 5.6 5.6m0-5.6-5.6 5.6"/>'),
}

export type IconName = keyof typeof icons

/** 명렬표 종이와 의자 배지. 색은 CSS(.art …)가 정한다. */
export const rosterArt = `<svg class="art" viewBox="0 0 96 76" width="96" height="76" aria-hidden="true" focusable="false">
  <rect class="art-shadow" x="23" y="11" width="46" height="58" rx="7"/>
  <rect class="art-paper" x="19" y="7" width="46" height="58" rx="7"/>
  <path class="art-band" d="M26 7h32a7 7 0 0 1 7 7v4H19v-4a7 7 0 0 1 7-7z"/>
  <g class="art-rows">
    <circle cx="27.5" cy="26.5" r="2.2"/><rect x="32.5" y="25" width="19" height="3" rx="1.5"/>
    <circle cx="27.5" cy="34.5" r="2.2"/><rect x="32.5" y="33" width="14" height="3" rx="1.5"/>
    <circle cx="27.5" cy="42.5" r="2.2"/><rect x="32.5" y="41" width="17" height="3" rx="1.5"/>
    <circle cx="27.5" cy="50.5" r="2.2"/><rect x="32.5" y="49" width="12" height="3" rx="1.5"/>
  </g>
  <circle class="art-badge" cx="66" cy="56" r="13"/>
  <g class="art-chair">
    <rect x="60.5" y="47.5" width="11" height="5.5" rx="1.6"/>
    <rect x="62" y="53" width="1.4" height="3.4" rx=".7"/><rect x="68.6" y="53" width="1.4" height="3.4" rx=".7"/>
    <rect x="59.5" y="56.2" width="13" height="2.4" rx="1.1"/>
    <rect x="60.3" y="58.4" width="1.5" height="5.3" rx=".75"/><rect x="70.2" y="58.4" width="1.5" height="5.3" rx=".75"/>
  </g>
</svg>`

/** 가려진 자리 가운데 의자 모양 (CSS mask) */
export const chairMask =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg fill='%23000'%3E%3Crect x='6' y='3' width='12' height='6.5' rx='1.8'/%3E%3Crect x='7.6' y='9.4' width='1.6' height='3.6' rx='.8'/%3E%3Crect x='14.8' y='9.4' width='1.6' height='3.6' rx='.8'/%3E%3Crect x='5' y='12.8' width='14' height='2.8' rx='1.3'/%3E%3Crect x='5.8' y='15.4' width='1.7' height='5.6' rx='.85'/%3E%3Crect x='16.5' y='15.4' width='1.7' height='5.6' rx='.85'/%3E%3C/g%3E%3C/svg%3E\")"

/** 앉지 않는 자리의 X (CSS mask) */
export const offMask =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 5l14 14M19 5L5 19' fill='none' stroke='%23000' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E\")"

/** data-icon="이름"이 붙은 요소에 아이콘을 넣는다. */
export function paintIcons(root: ParentNode) {
  for (const element of root.querySelectorAll<HTMLElement>('[data-icon]')) {
    const name = element.dataset.icon as IconName
    if (icons[name]) element.innerHTML = icons[name]
  }
}
