#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {inspect, compare, freshness} = require('./bilingual-content.cjs');
const blob = bytes => crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const validPage = name => /^[a-zA-Z0-9][a-zA-Z0-9_.-]*\.html$/.test(name);
function audit(root, page) {
  if (!validPage(page)) throw new Error('Expected a root HTML filename: '+page);
  const source = path.join(root,page), translation = path.join(root,'de',page);
  const metadata = path.join(root,'tools','translation-sources',page+'.json');
  const report = {page, sourceBlob:null, translationBlob:null, status:'missing-pair', issues:[]};
  for (const [label,file] of [['English',source],['German',translation]]) {
    if (!fs.existsSync(file)) report.issues.push({severity:'error',code:'MISSING_PAGE',section:'@page',message:label+' page missing'});
  }
  if (report.issues.length) return report;
  const en = fs.readFileSync(source), de = fs.readFileSync(translation);
  report.sourceBlob = blob(en); report.translationBlob = blob(de);
  let record = null;
  try {
    if (fs.existsSync(metadata)) {
      record = JSON.parse(fs.readFileSync(metadata,'utf8'));
      if (!record || record.source !== page || record.translation !== 'de/'+page) throw new Error('Incorrect metadata paths');
    }
    report.status = freshness(record,report.sourceBlob,report.translationBlob);
  } catch(e) {
    report.status = 'invalid';
    report.issues.push({severity:'error',code:'METADATA',section:'@page',message:e.message});
  }
  report.issues.push(...compare(inspect(en.toString('utf8'),page),inspect(de.toString('utf8'),'de/'+page)));
  return report;
}
function recordSource(root,page,sourceSha) {
  const report = audit(root,page);
  if (report.status==='missing-pair') throw new Error('Cannot record a missing pair');
  if (sourceSha !== report.sourceBlob) throw new Error('Pinned English SHA does not match current English bytes; reconcile first');
  const dir = path.join(root,'tools','translation-sources');
  fs.mkdirSync(dir,{recursive:true});
  const data = {schema:1,source:page,translation:'de/'+page,sourceBlob:report.sourceBlob,translationBlob:report.translationBlob};
  fs.writeFileSync(path.join(dir,page+'.json'),JSON.stringify(data,null,2)+'\n');
  return data;
}
function main(args) {
  const pages=[];let root=path.resolve(__dirname,'..'),strict=false,json=false,record=false,sourceSha=null,all=false;
  while(args.length) {
    const x=args.shift();
    if(x==='--repo') {if(!args.length)throw new Error('--repo needs a path');root=path.resolve(args.shift());}
    else if(x==='--strict')strict=true;
    else if(x==='--json')json=true;
    else if(x==='--all')all=true;
    else if(x==='--record')record=true;
    else if(x==='--source-sha'){if(!args.length)throw new Error('--source-sha needs a SHA');sourceSha=args.shift();}
    else if(x.startsWith('-'))throw new Error('Unknown option: '+x);
    else pages.push(x.endsWith('.html')?x:x+'.html');
  }
  if(record){
    if(all||pages.length!==1||!sourceSha)throw new Error('--record requires exactly one page and --source-sha from the reviewed English source');
    console.log(JSON.stringify(recordSource(root,pages[0],sourceSha),null,2));return 0;
  }
  if(sourceSha)throw new Error('--source-sha requires --record');
  if(all){
    if(pages.length)throw new Error('Use --all or explicit pages, not both');
    pages.push(...fs.readdirSync(path.join(root,'de'),{withFileTypes:true}).filter(e=>e.isFile()&&validPage(e.name)).map(e=>e.name).sort());
    // Include recorded pairs even if a translation was deleted.
    const dir=path.join(root,'tools','translation-sources');
    if(fs.existsSync(dir))for(const f of fs.readdirSync(dir))if(f.endsWith('.html.json')&&!pages.includes(f.slice(0,-5)))pages.push(f.slice(0,-5));
  }
  if(!pages.length)throw new Error('Usage: node tools/check_bilingual.cjs --all [--json] [--strict] OR PAGE... OR --record PAGE --source-sha SHA');
  const reports=[...new Set(pages)].map(p=>audit(root,p));
  if(json)console.log(JSON.stringify(reports,null,2));
  else {
    for(const r of reports){
      console.log(r.page+' '+r.status+' ('+r.issues.length+' findings)');
      for(const i of r.issues)console.log('  '+i.severity+' '+i.code+' '+i.section+': '+i.message);
    }
    const tally={};for(const r of reports)tally[r.status]=(tally[r.status]||0)+1;
    console.log('Freshness: '+JSON.stringify(tally));
  }
  return strict&&reports.some(r=>r.status!=='current'||r.issues.some(i=>i.severity==='error'))?1:0;
}
module.exports={blob,audit,recordSource,main};
if(require.main===module){try{process.exitCode=main(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=2;}}
