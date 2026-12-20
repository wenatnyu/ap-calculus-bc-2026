// Permission follows the printed source. An unmarked exercise does not inherit
// the rules of a different edition, or of the latest AP exam.
window.BCCalculator = (() => {
 'use strict';
 const labels = {
  yes: '可用计算器', no: '禁用计算器',
  science: '仅限科学计算器', unknown: '未注明'
 };
 const permitted = ok => ok ? 'yes' : 'no';

 // College Board, notes to the released MCQ (1969–1998) and FRQ (1989–1997)
 // collections. The FRQ split changed again between 2010 and 2011.
 function released(year,kind,n){
  if(!n || !year)return 'unknown';
  if([1983,1984,1993,1994].includes(year))return 'science';
  if(year<1993)return 'no';
  if(kind==='FRQ'){
   if(year<2000)return 'yes';
   return permitted(n<=(year<=2010?3:2));
  }
  if(kind==='MCQ' && year>=1997)return permitted(n>=76);
  return 'unknown';
 }

 // The Course and Exam Description numbers its sample questions separately.
 function sample(kind,n){
  return permitted(kind==='FRQ' ? [1,3].includes(n) : [11,12,13,14,15,21,22].includes(n));
 }
 function white(q){
  const m=q.source.match(/^(\d{4}) (AB|BC|CED) (MCQ|FRQ) (\d+)/);
  if(!m)return 'unknown';
  if(m[2]==='CED')return m[1]==='2016'?'no':sample(m[3],+m[4]);
  return released(+m[1],m[3],+m[4]);
 }
 function barron(q){
  if(+q.unit===1)return permitted(q.n===35);
  if(+q.unit===5)return 'no';
  if(+q.unit===8)return 'yes';
  if(!['Part A','Part B'].includes(q.part))return 'unknown';
  return permitted(q.part===(q.kind==='FRQ'?'Part A':'Part B'));
 }
 function workbook(q){
  const s=q.source;
  if(s.endsWith('-cal') || s.startsWith('2021-DE-'))return 'yes';
  // This workbook cites an earlier Barron's edition. Some references give
  // the part and others give the continuous number within that chapter.
  const b=s.match(/^Barron Chapter (\d+)-([AB]?)(\d+)/);
  if(b){
   if(b[2])return permitted(b[2]==='B');
   const start={2:28,3:55,4:51,5:Infinity,6:36,7:43,8:1,9:34,10:21}[b[1]];
   return start ? permitted(+b[3]>=start) : 'unknown';
  }
  const ced=s.match(/CED-(MCQ|FRQ)-(\d+)/);
  if(ced)return sample(ced[1],+ced[2]);
  // "-calab" denotes Calculus AB, not calculator permission.
  const m=s.match(/^(\d{4})S?(?:[ -](?:sample|NA|INTL))?(?:-(?:FRQ|MCQ))?-(\d+)/i);
  return m ? released(+m[1],q.kind,+m[2]) : 'unknown';
 }
 function mock(q){
  if(q.part && typeof q.calc==='boolean')return permitted(q.calc);
  // 5 Steps diagnostic tests have no timed parts. Keep the numerical
  // exceptions separate from the blanket false flags in the source data.
  if(q.paper==='s14-d')return permitted([13,24,30,46,52,54,55].includes(q.n));
  if(q.paper==='s24-d' && (q.calc||q.n===53))return 'yes';
  return 'unknown';
 }
 function rule(q){
  if(q.paper)return mock(q);
  if(q.book==='barron')return barron(q);
  if(q.book==='white')return white(q);
  if(q.book==='workbook')return workbook(q);
  if(q.exercise)return q.id==='class-2.3-02'?'yes':'unknown';
  if(q.pdf)return null;
  return released(q.year,q.kind,q.n);
 }

 // FlippedMath packets: original calculator symbols and section directions.
 // A page prefix disambiguates repeated numbers in the Test Prep section.
 const marked={
  's-01-mid': {yes:'20'},
  's-02-end': {yes:'16 17 18 19 20',no:'15'},
  's-04-end': {yes:'6 7 8'},
  's-05-mid': {yes:'5'},
  's-05-mid-ca': {yes:'2 8 9 10'},
  's-05-end-ca': {yes:'1 2'},
  's-06-mid-ca': {yes:'2'},
  's-06-end': {yes:'20'},
  's-06-end-ca': {yes:'13 30'},
  's-08-mid': {yes:'7 8'},
  's-08-mid-ca': {yes:'2 4'},
  's-08-end': {yes:'1 2 3 4 5 6 7'},
  's-08-end-ca': {yes:'3 4 5 7 10 11'},
  's-09-end': {yes:'10 14 15 16 18'},
  's-09-end-ca': {yes:'2 6 8 11 14 17'},
  's-10-mid': {yes:'4'},
  's-10-mid-ca': {yes:'7'},
  'l-02-review': {yes:'11'},
  'l-03-review': {yes:'15'},
  'l-06-review': {yes:'9 10'},
  'l-07-review': {yes:'p3:4 p4:5 p4:6 p4:7',no:'p3:1 p3:2 p3:3'},
  'l-09-review': {yes:'12 16 19'},
  'l-11-review': {yes:'9 12 13 14 15'},
  // The compilation prints its own calculator instructions for 2011 Q3.
  'l-11-frq': {
   yes:'2002A1 2002B1 2003A1 2003B1 2004A2 2004B1 2005A1 2005B1 2006A1 2006B1 2007A1 2007B1 2008A1 2008B1 2011A3 2011B3 2012Q2 2014Q2 2015Q2',
   no:'2009A4 2009B4 2010A4 2010B4 2013Q5 2016Q5'
  }
 };
 function reviewRule(id,page,number){
  if(id==='l-00-review')return 'no';
  if(id==='l-6s-review')return permitted(number.startsWith('C'));
  const key=id==='l-07-review'?'p'+(page+1)+':'+number:number;
  for(const [value,list] of Object.entries(marked[id]||{})){
   if(list.split(' ').includes(key))return value;
  }
  return 'unknown';
 }
 const reviews=new Map();
 for(const [id,pages] of Object.entries(window.BCReviewPages)){
  reviews.set(id,pages.flatMap((tokens,page)=>!tokens?[]:tokens.split(' ').map((token,index)=>{
   const [number,tag,title='']=token.split(':');
   const packetOverride=id==='l-11-frq' && /^2011[AB]3$/.test(number);
   return {page,index,number,tag,title,tool:reviewRule(id,page,number),packetOverride};
  })));
 }
 const problems=(q,tool)=> (reviews.get(q.id)||[]).filter(x=>!tool||x.tool===tool);
 const matches=(q,tool)=>!tool || (q.pdf ? problems(q,tool).length>0 : q.tool===tool);
 const parse=v=>Object.hasOwn(labels,v)?v:'';
 return {rule,labels,problems,matches,parse};
})();
