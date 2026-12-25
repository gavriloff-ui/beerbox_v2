'use strict'
const $=id=>document.getElementById(id),form=$('editor'),field=k=>form.elements.namedItem(k)
const key='pozamyslu.journal.v1',stockKey='pozamyslu.stock.v1'
const phases=['План','Варка','Брожение','Созревание','Готово']
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const fields=Array.from(form.querySelectorAll('[name]'),el=>el.name)
const number=v=>Number(v.trim().replace(',','.'))
const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:4})
const serial=n=>'№ '+String(n).padStart(3,'0')
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
for(const phase of phases)for(const el of [field('phase'),$('filter')])el.add(new Option(phase,phase))
let records=[],snapshot=null,current=null,stockSnapshot=null,dirty=false
function parse(text){
 const data=JSON.parse(text)
 if(data.type!=='journal-v1'||!Array.isArray(data.records))throw Error()
 const ids=new Set()
 for(const r of data.records){
  if(!Number.isSafeInteger(r.id)||r.id<=0||ids.has(r.id)||!phases.includes(r.phase)||
    !fields.every(k=>typeof r[k]==='string')||!r.name.trim()||!/^\d{4}-\d\d-\d\d$/.test(r.date)||
    !Array.isArray(r.samples)||!r.samples.every(s=>['date','sg','temp'].every(k=>typeof s[k]==='string'))||
    !Array.isArray(r.used)||!r.used.every(s=>typeof s==='string')||
    !['litres','plan','wort'].every(k=>Number.isFinite(+r[k])&&+r[k]>=0))throw Error()
  ids.add(r.id)
 }
 return data.records
}
try{
 snapshot=localStorage.getItem(key)
 if(snapshot)records=parse(snapshot)
}catch{ $('message').textContent='Не удалось прочитать журнал. Проверьте доступ к хранилищу.';snapshot=false }
const serialize=rows=>JSON.stringify({type:'journal-v1',records:rows})
function commit(rows){
 if(snapshot!==localStorage.getItem(key))throw Error('Журнал изменён или недоступен. Обновите страницу.')
 const next=serialize(rows)
 localStorage.setItem(key,next)
 snapshot=next;records=rows
}
function strength(og,fg){
 if(!og||!fg)return 'Крепость —'
 if(number(og)<number(fg))return 'Проверьте плотность'
 return '≈ '+fmt(Math.round((number(og)-number(fg))*13125)/100)+' % об.'
}
function render(){
 $('total').textContent=records.length
 $('ongoing').textContent=records.filter(r=>phases.slice(1,4).includes(r.phase)).length
 $('volume').textContent=fmt(records.reduce((sum,r)=>sum+Number(r.litres),0))
 $('empty').hidden=!!records.length
 const list=$('list'),q=$('search').value.toLowerCase().trim()
 list.replaceChildren()
 for(const r of [...records].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id)){
  if($('filter').value&&r.phase!==$('filter').value)continue
  if(![serial(r.id),r.name,r.style].join(' ').toLowerCase().includes(q))continue
  const card=node('article',''),open=node('button','Открыть')
  const row=node('div','')
  row.className='row'
  row.append(node('strong',serial(r.id)+' · '+r.name),open)
  card.append(row,node('small',[r.date.split('-').reverse().join('.'),r.phase,r.style,r.litres&&r.litres+' л',strength(r.og,r.fg)].filter(Boolean).join(' · ')))
  card.onclick=()=>edit(r)
  list.append(card)
 }
 if(records.length&&!list.children.length)list.append(node('p','Нет подходящих записей.'))
}
function sample(s={}){
 const row=node('div','')
 row.className='row'
 for(const [k,text,type] of [['date','Дата','date'],['sg','SG','text'],['temp','Пиво, °C','number']]){
  const label=node('label',text),input=document.createElement('input')
  input.type=type;input.dataset.key=k;input.step='any'
  if(k==='sg')input.inputMode='decimal'
  input.value=s[k]??(k==='date'?today():'')
  input.required=k==='date'
  label.append(input);row.append(label)
 }
 const del=node('button','×')
 del.type='button';del.ariaLabel='Удалить замер'
 del.onclick=()=>{row.remove();dirty=true}
 row.append(del);$('samples').append(row)
}
function edit(record){
 current=structuredClone(record)
 form.reset()
 for(const k of fields)field(k).value=current[k]||''
 $('title').textContent='Варка '+serial(current.id)
 $('samples').replaceChildren()
 current.samples.forEach(sample)
 $('home').hidden=true;form.hidden=false
 $('remove').hidden=!records.some(r=>r.id===current.id)
 $('strength').value=strength(field('og').value,field('fg').value)
 dirty=false;refreshStock();scrollTo(0,0)
}
function create(template){
 const id=records.reduce((max,r)=>Math.max(max,r.id),0)+1
 const r={id,phase:'План',date:today(),samples:[],used:[]}
 if(template)Object.assign(r,{name:'Колос',style:'Лёгкий Witbier',revision:'0.1',plan:'24',recipe:'План · 4,2% об. · 14 IBU. Апельсин и кориандр, мягкая пшеничная основа. Состав уточнить после инвентаризации.'})
 edit(r)
}
function readForm(){
 if(!form.reportValidity())return
 const r={...current}
 for(const k of fields)r[k]=field(k).value.trim()
 if(!r.name){field('name').focus();return}
 if(r.bottled&&r.bottled<r.date)return alert('Розлив раньше даты варки.')
 r.samples=Array.from($('samples').children,row=>Object.fromEntries(Array.from(row.querySelectorAll('input'),i=>[i.dataset.key,i.value.trim()])))
 if([r.og,r.fg,...r.samples.map(s=>s.sg)].some(v=>v&&!(number(v)>=0.9&&number(v)<=1.3)))return alert('Введите SG от 0,900 до 1,300.')
 if(r.og&&r.fg&&number(r.og)<number(r.fg))return alert('Конечная плотность выше начальной.')
 return r
}
function closeEditor(){
 dirty=false;form.hidden=true;$('home').hidden=false
 $('search').value=$('filter').value='';render();scrollTo(0,0)
}
function saveRecord(r){
 commit([...records.filter(item=>item.id!==r.id),r])
 current=r;dirty=false;$('remove').hidden=false
}
function refreshStock(){
 $('used').replaceChildren(...current.used.map(t=>node('p',t)))
 $('ingredient').replaceChildren();$('quantity').value=''
 try{
  stockSnapshot=localStorage.getItem(stockKey)
  const stock=JSON.parse(stockSnapshot)
  stock?.items.forEach((s,i)=>{
   if(s.qty>0)$('ingredient').add(new Option(s.name+' · '+fmt(s.qty)+' '+s.unit,i))
  })
 }catch{stockSnapshot=null}
 $('usage').hidden=!$('ingredient').length
 $('hint').textContent=$('usage').hidden?'На складе нет проверенных положительных остатков.':'Введите расход в единицах выбранного товара.'
}
$('deduct').onclick=()=>{
 const r=readForm()
 if(!r)return
 try{
  if(stockSnapshot!==localStorage.getItem(stockKey)){refreshStock();return alert('Остатки изменились. Проверьте их ещё раз.')}
  const stock=JSON.parse(stockSnapshot),item=stock.items[+$('ingredient').value],qty=number($('quantity').value)
  if(!(qty>0&&qty<=item.qty&&qty>=0.000001))return alert('Укажите положительный расход в пределах остатка.')
  const line=item.name+' · '+qty+' '+item.unit
  if(!confirm('Сохранить варку и списать '+line+'?'))return
  item.qty=Number((item.qty-qty).toFixed(9))
  r.used=[...r.used,today()+' · '+line]
  const before=localStorage.getItem(key)
  if(before!==snapshot)throw Error('Обновите журнал.')
  localStorage.setItem(stockKey,JSON.stringify(stock))
  try{saveRecord(r)}catch(error){localStorage.setItem(stockKey,stockSnapshot);throw error}
  refreshStock()
 }catch(e){alert('Списание не выполнено. '+e.message)}
}
form.oninput=()=>{dirty=true;$('strength').value=strength(field('og').value,field('fg').value)}
form.onsubmit=e=>{
 e.preventDefault()
 const r=readForm()
 if(r)try{saveRecord(r);closeEditor()}catch(err){alert('Не удалось сохранить. '+err.message)}
}
$('create').onclick=()=>create(false)
$('template').onclick=()=>create(true)
$('measure').onclick=()=>{sample();dirty=true}
$('cancel').onclick=()=>{if(!dirty||confirm('Закрыть без сохранения изменений?'))closeEditor()}
$('remove').onclick=()=>{
 if(confirm('Удалить запись? Списанные ингредиенты на склад не вернутся.')){
  try{commit(records.filter(r=>r.id!==current.id));closeEditor()}catch(err){alert(err.message)}
 }
}
$('search').oninput=$('filter').onchange=render
$('backup').onclick=()=>{
 const link=node('a','')
 link.href=URL.createObjectURL(new Blob([serialize(records)],{type:'application/json'}))
 link.download='varki-'+today()+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
  const rows=parse(await file.text())
  if(records.length&&!confirm('Заменить журнал записями из файла ('+rows.length+')? Склад останется без изменений.'))return
  commit(rows);closeEditor();$('message').textContent='Импортировано варок — '+rows.length
 }catch{$('message').textContent='Не удалось импортировать. Проверьте файл журнала и доступ к хранилищу.'}
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
render()
