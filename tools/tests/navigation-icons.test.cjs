const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname,'../..');
const js = fs.readFileSync(path.join(root,'assets/studyhub.js'),'utf8');
const css = fs.readFileSync(path.join(root,'assets/studyhub.css'),'utf8');
test('Review is a dropdown using Layers and the existing subject destinations',()=>{
  assert.ok(js.includes("popover('review', L('Wiederholen', 'Review'), false, 'layers')"));
  assert.ok(js.includes("navIcon('chevron-down', 'chevron')"));
  assert.ok(js.includes('destinations(s.id).review'));
  assert.ok(js.includes('destinations(null).review'));
});
test('appearance picker lives in More and retains sign-in gate',()=>{
  assert.ok(js.includes('aboutPop.panel.insertBefore(appearanceGroup'));
  assert.ok(js.includes('appearanceDetails.hidden = !signedIn'));
  assert.ok(!js.includes('panel.append(appearanceDetails)'));
  assert.ok(js.includes('window.SHAppearance.setTheme(value)'));
  assert.ok(js.includes('window.SHAppearance.setPalette(id)'));
});
test('navigation inherits palette colours and only the chevron rotates',()=>{
  assert.ok(js.includes('stroke="currentColor"'));
  assert.match(css,/\.study-row-icon\{[^}]*color:var\(--design-muted\)/);
  assert.match(css,/\.study-row-icon\{color:var\(--design-ink\)/);
  assert.ok(css.includes('.study-chevron-icon{transform:rotate(180deg)}'));
  assert.ok(css.includes('.study-nav-icon{display:none}'));
});

test('all available palettes provide readable navigation text and icons in both modes',()=>{
  const start = js.indexOf('  const palettes = ');
  const end = js.indexOf('\n  };',start)+4;
  const palettes = new Function(js.slice(start,end)+';return palettes')();
  const luminance = hex => {
    const h=hex.replace('#','');
    return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)
      .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
      .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  };
  const ratio=(a,b)=>{const x=luminance(a), y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  for (const [name,palette] of Object.entries(palettes)) for (const mode of ['light','dark']) {
    const p=palette[mode];
    for (const [fg,bg] of [['muted','surface'],['ink','surface'],['ink','soft'],['ink','bg']]) {
      assert.ok(ratio(p[fg],p[bg])>=4.5, name+' '+mode+' '+fg+'/'+bg);
    }
  }
});
