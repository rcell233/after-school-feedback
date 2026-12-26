const drawings:Record<string,string>={
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  star:'<path fill="currentColor" stroke="none" d="m12 0 2.6 8.5L23 6l-6.4 6L23 18l-8.4-2.5L12 24l-2.6-8.5L1 18l6.4-6L1 6l8.4 2.5Z"/>',
  shine:'<path fill="currentColor" stroke="none" d="M12 0C9.5 9 9 9.5 0 12c9 2 10 3 12 12 2-9 3-10 12-12C15 10 14 9 12 0"/>',
  sun:'<circle cx="12" cy="12" r="4.8"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  day:'<circle cx="12" cy="12" r="4.8" fill="currentColor"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  sunset:'<path d="M1 16h22M4 20h16M12 2v3m8 1-2 2M4 6l2 2M1 12l2 1m20-1-2 1M6 16a6 6 0 0 1 12 0"/>',
  rain:'<path d="M18 15a4 4 0 0 0 0-8 7 7 0 0 0-13.3.9A4 4 0 0 0 6 15h12M8 18l-2 3m7-3-2 3m7-3-2 3"/>',
  night:'<path d="M19.9 15.4A9 9 0 0 1 8.4 3.5 9.3 9.3 0 1 0 19.9 15.4Z" fill="currentColor" stroke="none"/><path d="M17 2v6m-3-3h6m0 5v2m-1-1h2"/>',
  sound:'<path d="M3 10v4l4 1 5 4V5L7 9Zm13-2q3 4 0 8m3-11q6 7 0 14"/>',
  off:'<path d="M3 10v4l4 1 5 4V5L7 9Zm13-1 6 6m0-6-6 6"/>',
  frame:'<path d="M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4"/><path d="M8 12h8m-4-4v8"/>',
  cam:'<rect x="2" y="6" width="20" height="15" rx="2"/><circle cx="12" cy="13" r="4.5"/><path d="m7 6 2-3h6l2 3m1 3h1"/>',
  map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3Zm7-3v17m6-14v17"/>',
  diary:'<rect x="5" y="3" width="16" height="18" rx="2"/><path d="M2 7h5m-5 5h5m-5 5h5m5-8h5m-5 4h3"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  note:'<path d="M9 17V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="17" rx="3" ry="2.6" fill="currentColor"/><ellipse cx="18" cy="15" rx="3" ry="2.6" fill="currentColor"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  enter:'<path d="M3 12h11M9 7l5 5-5 5m3-14h8v18h-8"/>',
  swap:'<path d="M2 8h19l-4-4M22 16H3l4 4"/>',
  menu:'<path d="M3 6h18M3 12h14M3 18h18"/>',
  talk:'<path d="M6 18H4q-2 0-2-3V6q0-3 3-3h14q3 0 3 3v9q0 3-3 3h-8l-6 4Z"/><path d="M7 11h.1M12 11h.1M17 11h.1"/>',
  heart:'<path d="M20 5a5.2 5.2 0 0 0-8 .5A5.4 5.4 0 0 0 4 5C-1 10 6 16 12 21c6-5 13-11 8-16Z"/><path d="M3 11h5l2-2 3 5 2-3h6"/>',
  box:'<path d="m2 7 10-5 10 5v11l-10 5-10-5Zm0 0 10 5 10-5M12 12v10m-5-17 10 5v4"/>',
  glass:'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/>',
  play:'<path d="M6 3v18l14-9Z" fill="currentColor"/>',
  rail:'<rect x="5" y="2" width="14" height="16" rx="3"/><path d="M5 11h14M8 14h1m6 0h1M5 22l3-4m8 0 3 4"/>'
}
export const ico=(name:string)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+(drawings[name]??drawings.shine)+'</svg>'
export const cap=(text:string)=>'<kbd>'+text+'</kbd>'
export const button=(command:string,text:string,cls='',label='')=>'<button type="button" tabindex="-1" data-cmd="'+command+'" class="'+cls+'" '+(label?'title="'+label+'" aria-label="'+label+'"':'')+'>'+text+'</button>'
