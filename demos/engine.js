/* Browser-only, deterministic synthetic-data processing. No server or external services. */
(function (G) {
"use strict";
const str=v=>String(v??"");
const count = xs => {const m=Object.create(null);for(const x of xs)m[x]=(m[x]||0)+1;return m};
const numeric = v => {let s=str(v).trim();if(s.includes(",")){if(!/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d+)?$/.test(s))return null;s=s.replace(/,/g,"");}return s&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)&&Number.isFinite(Number(s))?Number(s):null;};
const err = s => {throw Error(s)};
function parseCSV(text,name="uploaded.csv"){
 text=str(text).replace(/^\uFEFF/,'');if(text.length>8*1024*1024)err("CSV exceeds 8 MB.");
 let rows=[],r=[],cell="",quoted=false,after=false;
 for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;after=true;}}else cell+=c;continue;}
 if(after&&c!==','&&c!=='\n'&&c!=='\r')err("Invalid characters after quoted CSV field.");
 if(c==='"'){if(cell!=="")err("Unexpected quote in unquoted CSV field.");quoted=true;after=false;}else if(c===','){r.push(cell);cell="";after=false;}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;r.push(cell);rows.push(r);r=[];cell="";after=false;}else cell+=c;
 }
 if(quoted)err("Unclosed CSV quote.");if(r.length||cell!==""||after){r.push(cell);rows.push(r);}
 if(!rows.length)err("CSV is empty.");const headers=rows.shift().map(x=>x.trim());
 if(!headers.length||headers.length>150||headers.some(x=>!x||x==="_row"||x==="_errors")||new Set(headers).size!==headers.length)err("Use unique nonempty headers.");
 const data=[];rows.forEach((x,i)=>{if(!x.some(v=>v.trim()))return;if(x.length!==headers.length)err("Row "+(i+2)+" does not match header count.");const o=Object.create(null);o._row=i+2;headers.forEach((h,j)=>o[h]=x[j]);data.push(o);});
 if(data.length>10000)err("Maximum 10,000 records.");return {name,headers,rows:data};
}
function dateOK(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return !isNaN(d)&&d.toISOString().slice(0,10)===s;}
function validate(p){
 const d=p.dataset,headers=d.headers,rows=d.rows,rules=p.rules||[],baseline=p.baseline||[],column=p.total_column;
 if(!headers?.length||!Array.isArray(rows)||rules.length>100)err("Invalid dataset or rule list.");
 const kinds=new Set(["required","unique","number","min","max","email","date","one_of"]);
 for(const r of rules)if(!headers.includes(r.column)||!kinds.has(r.kind)||(["min","max"].includes(r.kind)&&numeric(r.value)===null))err("A rule has an invalid field, type or numeric limit.");
 let trimmed=0;const clean=rows.map((row,i)=>{let r=Object.create(null);r._row=row._row??i+2;for(const h of headers){let s=str(row[h]);if(p.trim&&s!==s.trim()){trimmed++;s=s.trim();}r[h]=s;}return r;});
 const dup=Object.create(null);for(const r of rules.filter(x=>x.kind==="unique"))dup[r.column]=count(clean.map(x=>x[r.column]).filter(Boolean));
 let errors=[],accepted_rows=[],rejected_rows=[],counts=Object.create(null);
 for(const row of clean){const f=[];const add=(h,rule,message)=>{f.push([h,message]);errors.push({row:row._row,column:h,rule,value:row[h],message});counts[rule]=(counts[rule]||0)+1;};
 for(const h of headers)if(row[h].startsWith("="))add(h,"formula","Formula not evaluated: provide a value.");
 for(const r of rules){const h=r.column,k=r.kind,v=row[h],n=numeric(v),lim=numeric(r.value);let m="";
 if(k==="required"&&!v)m="Required value is missing.";else if(k==="unique"&&v&&dup[h][v]>1)m="Duplicate value (all occurrences flagged).";else if(["number","min","max"].includes(k)&&v&&n===null)m="Not a finite number.";else if(k==="min"&&v&&n!==null&&n<lim)m="Value violates min "+lim+".";else if(k==="max"&&v&&n!==null&&n>lim)m="Value violates max "+lim+".";else if(k==="email"&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))m="Invalid email format.";else if(k==="date"&&v&&!dateOK(v))m="Expected ISO date (YYYY-MM-DD).";else if(k==="one_of"&&v&&!str(r.value).split("|").map(x=>x.trim()).includes(v))m="Value is outside the allowed list.";
 if(m)add(h,k,m);
 }
 if(f.length)rejected_rows.push({...row,_errors:f.map(x=>x.join(": ")).join("; ")});else accepted_rows.push(row);
 }
 let totals=null;if(column){if(!headers.includes(column))err("Unknown total column.");const agg=rs=>{const a=rs.map(r=>numeric(r[column])).filter(x=>x!==null);return {sum:a.reduce((n,x)=>n+x,0),numeric:a.length,non_numeric:rs.length-a.length}};const input=agg(clean),accepted=agg(accepted_rows),rejected=agg(rejected_rows);totals={column,input,accepted,rejected,balanced:Math.abs(input.sum-accepted.sum-rejected.sum)<=Math.max(1,Math.abs(input.sum))*1e-10};}
 const schema={missing:baseline.filter(h=>!headers.includes(h)),added:baseline.length?headers.filter(h=>!baseline.includes(h)):[]};
 return {name:d.name,headers,total:clean.length,accepted:accepted_rows.length,rejected:rejected_rows.length,trimmed_cells:trimmed,schema,errors,counts,accepted_rows,rejected_rows,totals,ready:clean.length>0&&!rejected_rows.length&&!schema.missing.length,rules};
}
function diff(old,now){
 const a=old.split(/\r?\n/),b=now.split(/\r?\n/);if(a.length>300||b.length>300)err("Browser preview supports up to 300 lines per document.");
 const l=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)l[i][j]=a[i]===b[j]?l[i+1][j+1]+1:Math.max(l[i+1][j],l[i][j+1]);
 let i=0,j=0,changes=[],oldLines=[],newLines=[];const flush=()=>{if(oldLines.length||newLines.length)changes.push({type:oldLines.length&&newLines.length?"replace":oldLines.length?"delete":"insert",old:oldLines,new:newLines});oldLines=[];newLines=[];};
 while(i<a.length||j<b.length){if(i<a.length&&j<b.length&&a[i]===b[j]){flush();i++;j++;}else if(i<a.length&&(j===b.length||l[i+1][j]>=l[i][j+1])){oldLines.push({line:i+1,text:a[i++]});}else newLines.push({line:j+1,text:b[j++]});}flush();return changes;
}
function simulate(p){
 let d=p.dataset,r=p.rule,old=str(p.old_text),now=str(p.new_text);const a=numeric(r.old_threshold),b=numeric(r.new_threshold);const ops={">=":(x,y)=>x>=y,">":(x,y)=>x>y,"<=":(x,y)=>x<=y,"<":(x,y)=>x<y,"==":(x,y)=>x===y,"!=":(x,y)=>x!==y};
 if(!d.headers.includes(r.field)||!ops[r.operator]||a===null||b===null)err("Select valid numeric thresholds and an existing field.");
 let t=str(r.true_label).trim(),f=str(r.false_label).trim();if(!t||!f||t===f)err("Use distinct decision labels.");
 const outcomes=d.rows.map((x,i)=>{let n=numeric(x[r.field]),before=n===null?"Unverified":ops[r.operator](n,a)?t:f,after=n===null?"Unverified":ops[r.operator](n,b)?t:f;return {row:x._row??i+2,request:x["Request ID"]??x[d.headers[0]],value:str(x[r.field]),before,after,status:n===null?"Unverified":before!==after?"Changed":"Unchanged"};});
 const c=count(outcomes.map(x=>x.status));const source=(s,n)=>{const a=s.split(/\r?\n/);n=Number(n);return Number.isInteger(n)&&n>=1&&n<=a.length?{line:n,text:a[n-1]}:null;};
 return {name:d.name,total:outcomes.length,changed:c.Changed||0,unchanged:c.Unchanged||0,unverified:c.Unverified||0,diff:diff(old,now),rule:r,evidence:{old:source(old,r.source_old),new:source(now,r.source_new)},outcomes,dependencies:(p.dependencies||[]).filter(x=>str(x.name).trim()).map(x=>({...x,review:a!==b?"Review required":"No threshold change"})),threshold_changed:a!==b,before_counts:count(outcomes.map(x=>x.before)),after_counts:count(outcomes.map(x=>x.after))};
}
function evaluate(p){
 const m=p.manifest,a=p.source.rows,b=p.output.rows,key=p.key;if(!m||!Array.isArray(m.steps)||m.steps.length>150||!p.source.headers.includes(key)||!p.output.headers.includes(key))err("Provide a valid manifest and shared ID column.");
 const sc=count(a.map(x=>str(x[key]).trim())),oc=count(b.map(x=>str(x[key]).trim())),keys=[...new Set([...Object.keys(sc),...Object.keys(oc)])].sort();let issues=[],verified=0,missing=0,extra=0;
 for(const k of keys){let x=sc[k]||0,y=oc[k]||0;const add=issue=>issues.push({key:k||"(blank)",expected:x,actual:y,issue});if(!k){add("Blank identifier");continue;}if(x>1)add("Duplicate source ID");if(y>1)add("Duplicate output ID");if(y<x){add("Missing output record");missing+=x-y;}if(y>x){add("Unexpected or extra output record");extra+=y-x;}if(x===1&&y===1)verified++;}
 let prev=null,timeline_issues=m.steps.length?0:1,reported_fail=0;
 const dt=s=>{s=str(s);const m=s.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})$/);if(!m||!dateOK(m[1])||+m[2]>23||+m[3]>59||+m[4]>59)return null;const z=m[5];if(z!=="Z"&&(+z.slice(1,3)>23||+z.slice(4)>59))return null;const v=Date.parse(s);return Number.isFinite(v)?v:null;};
 const steps=m.steps.map(s=>{let st=dt(s.start),en=dt(s.end),problems=[],status=str(s.status||"unknown").toLowerCase();if(st===null||en===null)problems.push("Missing/invalid timezone-aware timestamp");else if(en<st)problems.push("End precedes start");if(st!==null&&prev!==null&&st<prev)problems.push("Overlapping or out-of-order step");if(en!==null)prev=en;if(["failed","error","partial","blocked"].includes(status))reported_fail++;else if(!["success","completed","passed","skipped"].includes(status))problems.push("Unknown step status");timeline_issues+=problems.length;return {name:str(s.name||"Unnamed"),status,start:str(s.start),end:str(s.end),seconds:st!==null&&en!==null&&en>=st?(en-st)/1000:null,message:str(s.message),problems};});
 let hashes={};for(const k of ["source","output"]){let actual=str(p[k+"_hash"]),declared=str(m[k+"_sha256"]);hashes[k]={actual,declared,status:!actual||!declared?"Not supplied":actual.toLowerCase()===declared.toLowerCase()?"Match":"Mismatch"};}
 const report=str(m.reported_status||"unknown").toLowerCase(),declared=m.processed_records,count_conflict=declared!=null&&(!Number.isInteger(declared)||declared!==b.length);return {run_name:str(m.name||"Untitled run"),reported_status:report,verdict:issues.length||timeline_issues||reported_fail||count_conflict||Object.values(hashes).some(x=>x.status==="Mismatch")||report!=="success"?"Mismatch":a.length?"Matched records":"No input records",source_rows:a.length,output_rows:b.length,verified,coverage:a.length?Math.round(verified/a.length*10000)/100:null,missing,extra,issues,steps,timeline_issues,declared_processed:declared,count_conflict,hashes,key,scope:"Unique ID reconciliation, declared timeline and supplied file hashes. Not proof of downstream posting or semantic correctness."};
}
function csv(rows,headers){const to=v=>{let s=str(v);if(/^[\t\r]/.test(s)||/^[=+\-@]/.test(s.trimStart())&&!/^[+-]?\d+(?:\.\d+)?$/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return [headers.map(to).join(","),...rows.map(r=>headers.map(h=>to(r[h])).join(","))].join("\r\n");}
G.DemoEngine={parseCSV,validate,simulate,evaluate,csv,diff};
})(globalThis);
