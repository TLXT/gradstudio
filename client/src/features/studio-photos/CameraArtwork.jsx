export function CameraArtwork() {
  return (
    <svg viewBox="-8 0 260 170" aria-hidden="true">
      <path className="appointments-camera-strap" d="M17 74C-4 117 2 152 45 154m180-80c28 32 11 76-23 81" />
      <path
        className="appointments-camera-shutter"
        id="ap-camera-shutter"
        d="M170 26v-9c0-4 4-6 8-6h16c5 0 8 2 8 6v9Z"
      />
      <path className="appointments-camera-top" d="M22 53V34c0-6 4-10 10-10h47l12-13h48l13 13h56c6 0 10 4 10 10v19Z" />
      <rect className="appointments-camera-body" x="18" y="44" width="204" height="105" rx="17" />
      <path className="appointments-camera-leather" d="M24 70h192v53H24Z" />
      <path className="appointments-camera-trim" d="M27 134h185M32 53h22m-24 7h4m173 0h4M30 128h4m173 0h4" />
      <rect className="appointments-camera-viewfinder" x="36" y="33" width="28" height="16" rx="3" />
      <rect className="appointments-camera-flash" id="ap-camera-flash" x="163" y="34" width="42" height="20" rx="3" />
      <path className="appointments-camera-flash-lines" d="M170 37v14m7-14v14m7-14v14m7-14v14m7-14v14" />
      <g className="appointments-camera-lens" id="ap-camera-lens">
        <circle cx="119" cy="86" r="49" />
        <circle cx="119" cy="86" r="40" />
        <circle cx="119" cy="86" r="31" />
        <circle cx="119" cy="86" r="23" />
        <path d="m116 64 19 12 2 21-18 11-20-11-1-22Z" />
        <ellipse cx="108" cy="74" rx="7" ry="4" />
      </g>
      <circle className="appointments-camera-indicator" cx="49" cy="91" r="5" />
      <path className="appointments-camera-slot" id="ap-camera-slot" d="M76 143h88v9H76Z" />
    </svg>
  );
}
