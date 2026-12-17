export function InterviewBot({ state }: { state: string }) {
  return <div className="iv-bot" data-state={state} aria-hidden="true">
    <svg viewBox="0 0 360 300" fill="none">
      <defs>
        <linearGradient id="shell" x2=".38" y2="1">
          <stop stopColor="#fff"/><stop offset=".55" stopColor="#d7ecff"/><stop offset="1" stopColor="#779fdc"/>
        </linearGradient>
        <linearGradient id="visor" x2=".25" y2="1">
          <stop stopColor="#244364"/><stop offset="1" stopColor="#071331"/>
        </linearGradient>
        <radialGradient id="halo"><stop stopColor="#6fe9ff" stopOpacity=".62"/><stop offset="1" stopColor="#3a84ff" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="180" cy="275" rx="92" ry="13" fill="url(#halo)"/>
      <g className="iv-float">
        <path d="M129 188 Q126 248 180 252 Q234 248 231 188Z" fill="url(#shell)"/>
        <path d="M113 191 Q86 195 88 229 Q93 249 112 220 Q128 195 113 191M247 191 Q274 195 272 229 Q267 249 248 220 Q232 195 247 191" fill="url(#shell)"/>
        <circle cx="180" cy="221" r="11" fill="#254c99"/><path d="M175 221h10m-5-5v10" stroke="#70f7ee" strokeWidth="3" strokeLinecap="round"/>
        <path d="M180 64V34" stroke="#c8e4ff" strokeWidth="6"/>
        <circle cx="180" cy="30" r="17" fill="url(#halo)"/><circle cx="180" cy="30" r="8" fill="#6cffee"/>
        <rect x="62" y="101" width="236" height="57" rx="24" fill="#428deb" />
        <rect x="79" y="52" width="202" height="147" rx="64" fill="url(#shell)" stroke="#dcefff" strokeWidth="2"/>
        <rect x="94" y="72" width="172" height="104" rx="47" fill="url(#visor)" stroke="#789ed9" strokeWidth="3"/>
        <path d="M110 104Q120 82 148 82H198" stroke="white" strokeOpacity=".19" strokeWidth="5" strokeLinecap="round"/>
        <g className="iv-eyes" fill="#71fbed">
          <rect x="133" y="106" width="16" height="30" rx="8"/><rect x="211" y="106" width="16" height="30" rx="8"/>
        </g>
        <path className="iv-mouth" d="M168 142 Q180 154 192 142" stroke="#71fbed" strokeWidth="5" strokeLinecap="round"/>
        <path d="M118 143h9m106 0h9" stroke="#7396ff" strokeWidth="4" strokeLinecap="round"/>
      </g>
    </svg>
  </div>;
}
