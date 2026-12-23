// Regenera assets/ia/voz-worker.js desde el paquete vosk-browser 0.0.8 (Apache 2.0).
// Extrae solo el motor y sustituye la generación de código en tiempo de ejecución (new Function)
// por funciones normales, para que funcione con una política de seguridad estricta.
// Uso: npm pack vosk-browser@0.0.8 && tar xzf vosk-browser-0.0.8.tgz && node tools/voz-worker.mjs package/dist/vosk.js
import fs from 'node:fs'; import { createHash } from 'node:crypto';
const src = fs.readFileSync(process.argv[2]);
const sha = createHash('sha256').update(src).digest('hex'), SHA = '29504515526e974f4cb053cf08811c4de5fb2a74007c0a5a957db50eaa8d5d0c';
if (sha !== SHA) throw new Error(`vosk.js no es la versión revisada: ${sha}`);
// El motor viaja como la cadena base64 más larga del archivo (buscada a mano: es demasiado grande para una expresión regular).
const text = src.toString('latin1'); let b64 = '';
for (const part of text.split(/['"`]/)) if (part.length > b64.length && part.length > 1e6) b64 = part;
let w = Buffer.from(b64, 'base64').toString('utf8');
const swap = (a, b) => { if (w.split(a).length !== 2) throw new Error('No encaja: ' + a.slice(0, 60)); w = w.replace(a, () => b); };
/** Sustituye el cuerpo de una función entre dos marcas únicas. */
const between = (a, z, b) => { const i = w.indexOf(a), j = w.indexOf(z, i); if (i < 0 || j < 0 || w.indexOf(a, i + 1) >= 0) throw new Error('No encaja: ' + a); w = w.slice(0, i) + b + w.slice(j); };
between('function createNamedFunction(name,body){', 'var emval_free_list', 'function createNamedFunction(name,body){var f=function(){return body.apply(this,arguments)};Object.defineProperty(f,"name",{value:makeLegalFunctionName(name)});return f}');
between('function craftInvokerFunction(', 'function heap32VectorToArray(', `function craftInvokerFunction(humanName,argTypes,classType,invoker,fn){
var n=argTypes.length;if(n<2)throwBindingError("argTypes array size mismatch!");
var isMethod=argTypes[1]!==null&&classType!==null,needs=argTypes.slice(1).some(function(t){return t!==null&&t.destructorFunction===undefined}),returns=argTypes[0].name!=="void";
return function(){if(arguments.length!==n-2)throwBindingError("function "+humanName+" called with "+arguments.length+" arguments, expected "+(n-2));
var d=needs?[]:null,wired=[],call=[fn];if(isMethod){wired[1]=argTypes[1].toWireType(d,this);call.push(wired[1])}
for(var i=2;i<n;++i){wired[i]=argTypes[i].toWireType(d,arguments[i-2]);call.push(wired[i])}
var rv=invoker.apply(null,call);
if(needs)runDestructors(d);else for(var k=isMethod?1:2;k<n;++k)if(argTypes[k].destructorFunction!==null)argTypes[k].destructorFunction(wired[k]);
if(returns)return argTypes[0].fromWireType(rv)}}`);
between('function __emval_get_method_caller(', 'function __emval_incref(', `function __emval_get_method_caller(argCount,argTypes){var types=__emval_lookupTypes(argCount,argTypes),ret=types[0],rest=types.slice(1);
return __emval_addMethodCaller(function(handle,name,destructors,args){var off=0,a=rest.map(function(t){var v=t.readValueFromPointer(args+off);off+=t.argPackAdvance;return v});
var rv=handle[name].apply(handle,a);rest.forEach(function(t,i){if(t.deleteObject)t.deleteObject(a[i])});if(!ret.isVoid)return ret.toWireType(destructors,rv)})}`);
// El modelo se guarda en el equipo con un nombre fijo: una versión nueva de la app no lo duplica.
swap('storagePath + "/" + modelUrl.replace(/[\\W]/g, "_")', 'storagePath + "/es_042"');
if (/new Function|new_\(Function|\beval\(/.test(w)) throw new Error('Queda código generado en tiempo de ejecución');
fs.writeFileSync('assets/ia/voz-worker.js', w); console.log('✔ assets/ia/voz-worker.js', w.length);
