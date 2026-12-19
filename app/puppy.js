// Puppy drawing, taken from the approved mockup (mockups/index.html).
// Drawn in layers: body per breed, coat, eyes, ears, collar. Size scales the whole drawing.

export const BREEDS=[["Cavalier","cav"],["Labrador","lab"],["Husky","husky"]];
export const COATS=[["Golden","#E8B25E"],["Chocolate","#8A5A3B"],["Ruby","#C0643F"],["Cream","#F2E1BD"],["Grey","#A3ABB4"],["Charcoal","#62666E"]];
export const EYES=[["Brown","#6B3F22"],["Blue","#3E86D6"],["Green","#3E9E5A"],["Amber","#D38A1F"]];
export const EARS=["Floppy","Pointy","Round"];
export const SIZES=[["Small",.8],["Medium",.92],["Big",1.04]];
export const COLLARS=[["Red","#E5484D"],["Orange","#F38B2B"],["Yellow","#F5C518"],["Green","#3DBE6B"],["Teal","#1FB5B0"],["Blue","#3B7DDD"],["Purple","#8E5BD9"],["Pink","#F06BAA"]];

function shade(hex,k){let n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=c=>Math.max(0,Math.min(255,Math.round(k<0?c*(1+k):c+(255-c)*k)));return"rgb("+f(r)+","+f(g)+","+f(b)+")"}

export function puppy(p,mood,w){
 const coat=COATS[p.coat][1],dk=shade(coat,-.22),lt=shade(coat,.55),eye=EYES[p.eye][1],col=COLLARS[p.collar][1],s=SIZES[p.size][1],br=BREEDS[p.breed][1],ink="#3A2E2A";
 let g="";
 // tail
 g+=br=="husky"?`<path class="tail" d="M140 150 C168 140 170 110 150 104 C160 120 150 132 136 138Z" fill="${coat}" stroke="${dk}" stroke-width="3"/>`
   :`<path class="tail" d="M140 148 Q162 140 160 118" fill="none" stroke="${coat}" stroke-width="${br=='cav'?12:10}" stroke-linecap="round"/>`;
 // body + legs
 g+=`<ellipse cx="100" cy="150" rx="46" ry="30" fill="${coat}"/>`;
 if(br!="lab")g+=`<ellipse cx="100" cy="156" rx="24" ry="18" fill="${lt}"/>`;
 g+=`<rect x="74" y="158" width="18" height="28" rx="9" fill="${coat}"/><rect x="108" y="158" width="18" height="28" rx="9" fill="${coat}"/>`;
 g+=`<ellipse cx="83" cy="184" rx="11" ry="6" fill="${lt}"/><ellipse cx="117" cy="184" rx="11" ry="6" fill="${lt}"/>`;
 // ears behind head
 const ear=p.ear;
 if(ear==1)g+=`<path d="M64 78 L70 30 L96 60Z" fill="${dk}"/><path d="M136 78 L130 30 L104 60Z" fill="${dk}"/><path d="M70 68 L73 42 L88 60Z" fill="#F4A6A6"/><path d="M130 68 L127 42 L112 60Z" fill="#F4A6A6"/>`;
 if(ear==2)g+=`<circle cx="68" cy="60" r="17" fill="${dk}"/><circle cx="132" cy="60" r="17" fill="${dk}"/><circle cx="68" cy="60" r="9" fill="#F4A6A6"/><circle cx="132" cy="60" r="9" fill="#F4A6A6"/>`;
 // head
 const rx=br=="lab"?43:br=="husky"?40:38,ry=br=="lab"?37:38;
 g+=`<ellipse cx="100" cy="90" rx="${rx}" ry="${ry}" fill="${coat}"/>`;
 // markings
 if(br=="cav")g+=`<path d="M94 54 Q100 50 106 54 L104 96 L96 96Z" fill="${lt}"/>`;
 if(br=="husky")g+=`<path d="M62 96 Q66 70 88 78 Q100 92 112 78 Q134 70 138 96 Q136 126 100 128 Q64 126 62 96Z" fill="${lt}"/><ellipse cx="86" cy="72" rx="6" ry="4" fill="${lt}"/><ellipse cx="114" cy="72" rx="6" ry="4" fill="${lt}"/>`;
 // muzzle
 g+=`<ellipse cx="100" cy="106" rx="${br=='lab'?22:19}" ry="14" fill="${br=='lab'?shade(coat,.3):lt}"/>`;
 // eyes
 if(mood=="nap")g+=`<path d="M78 90 Q86 96 94 90" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><path d="M106 90 Q114 96 122 90" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
 else{g+=`<circle cx="86" cy="88" r="9" fill="${eye}"/><circle cx="114" cy="88" r="9" fill="${eye}"/><circle cx="86" cy="89" r="4.5" fill="#1E1A1A"/><circle cx="114" cy="89" r="4.5" fill="#1E1A1A"/><circle cx="89" cy="85" r="2.6" fill="#fff"/><circle cx="117" cy="85" r="2.6" fill="#fff"/>`;
  if(mood=="droopy")g+=`<path d="M77 80 L94 75" stroke="${dk}" stroke-width="3" stroke-linecap="round"/><path d="M123 80 L106 75" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`;}
 // nose, mouth, cheeks
 g+=`<ellipse cx="100" cy="100" rx="7" ry="5" fill="${ink}"/>`;
 g+=mood=="droopy"?`<path d="M91 115 Q100 109 109 115" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`
   :`<path d="M90 108 Q95 114 100 108 Q105 114 110 108" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>${mood=='nap'?'':`<path d="M96 112 Q100 122 104 112Z" fill="#F07A8C"/>`}`;
 g+=`<circle cx="74" cy="104" r="6" fill="#F49AA8" opacity=".45"/><circle cx="126" cy="104" r="6" fill="#F49AA8" opacity=".45"/>`;
 // floppy ears over head
 if(ear==0){const ly=br=="cav"?36:28;g+=`<ellipse cx="58" cy="${94+(br=='cav'?6:0)}" rx="14" ry="${ly}" fill="${dk}" transform="rotate(14 58 90)"/><ellipse cx="142" cy="${94+(br=='cav'?6:0)}" rx="14" ry="${ly}" fill="${dk}" transform="rotate(-14 142 90)"/>`;}
 // collar
 g+=`<rect x="70" y="122" width="60" height="10" rx="5" fill="${col}"/><circle cx="100" cy="138" r="6" fill="${p.collar==2?'#C9CED6':'#F5C518'}"/>`;
 if(mood=="nap")g+=`<text x="140" y="50" font-size="22" font-weight="800" fill="#5B8DEF">z</text><text x="154" y="34" font-size="16" font-weight="800" fill="#5B8DEF">z</text>`;
 return `<svg class="pup" width="${w}" height="${w}" viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(100 192) scale(${s}) translate(-100 -192)">${g}</g></svg>`;
}
