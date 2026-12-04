class Validator{constructor(fn,next){this.fn=fn;this.next=next;}check(v){const e=this.fn(v);if(e)throw Object.assign(new Error(e),{status:400,publicMessage:e});return this.next?this.next.check(v):true;}};
const required=(field)=>new Validator(v=>v[field]===undefined||v[field]===null||String(v[field]).trim()===''?`${field} es obligatorio`:null); module.exports={Validator,required};
