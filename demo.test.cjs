const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const src = readFileSync(join(__dirname, 'demo.js'), 'utf8');
function boot(voices, supported = true) {
  const values = {text:'Hello',rate:'1'};
  const elements = {};
  function element(value = '') {
    return {value, textContent:'', disabled:true, children:[], handlers:{},
      addEventListener(name,fn){this.handlers[name]=fn;}, fire(name){this.handlers[name]();},
      replaceChildren(){this.children=[];}, append(x){this.children.push(x);}};
  }
  const document = {getElementById: id => elements[id] ||= element(values[id]), createElement:()=>element()};
  const synth={voiceList:voices,getVoices(){return this.voiceList;},addEventListener(_,fn){this.reload=fn;},
    speak(x){this.spoken=x;},pause(){this.paused=true;},resume(){this.paused=false;},cancel(){this.canceled=true;}};
  vm.runInNewContext(src,{document,speechSynthesis:supported?synth:null,SpeechSynthesisUtterance:class{constructor(text){this.text=text;}}});
  return {elements,synth};
}
const en={name:'Local English',lang:'en-US',voiceURI:'en',localService:true};
const fr={name:'Local French',lang:'fr-FR',voiceURI:'fr',localService:true};
test('lists only local voices, passes speed, pauses, resumes and stops',()=>{
  const {elements:e,synth:s}=boot([{...en,name:'Cloud',localService:false},en]);
  assert.equal(e.voice.children.length,1);
  assert.equal(e.voice.children[0].textContent,'Local English (en-US)');
  e.rate.value='1.2'; e.rate.fire('input');
  assert.equal(e.speed.textContent,'1.2×');
  e.play.fire('click'); assert.equal(s.spoken.text,'Hello'); assert.equal(s.spoken.rate,1.2);
  e.pause.fire('click'); assert.equal(s.paused,true);
  e.pause.fire('click'); assert.equal(s.paused,false);
  e.stop.fire('click'); assert.equal(s.canceled,true);
  s.spoken.onerror(); assert.equal(e.status.textContent,'Stopped.');
});
test('loads a matching sample voice and announces when a voice is missing',()=>{
  const {elements:e,synth:s}=boot([en,fr]);
  e.sample.value='fr'; e.sample.fire('change');
  assert.equal(e.voice.value,'1');
  e.play.fire('click'); assert.equal(s.spoken.lang,'fr-FR');
  s.spoken.onend(); assert.equal(e.status.textContent,'Finished.');
  e.sample.value='fa'; e.sample.fire('change');
  assert.match(e.status.textContent,/No matching/);
  assert.match(e.text.value,/دری/);
});
test('handles unsupported engines and loads voices when they arrive',()=>{
  assert.match(boot([],false).elements.status.textContent,/does not support/);
  const {elements:e,synth:s}=boot([]);
  assert.equal(e.play.disabled,true);
  s.voiceList=[en]; s.reload();
  assert.equal(e.play.disabled,false);
  e.text.value='  '; e.text.fire('input'); assert.equal(e.play.disabled,true);
});
