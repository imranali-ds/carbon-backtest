const el = id => document.getElementById(id);
const response = await fetch('./results.json');
if (!response.ok) throw new Error('Could not load the historical forecast results.');
const {rows} = await response.json();
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const select = el('year');
for (const year of new Set(rows.map(row => row.year))) select.add(new Option(year,year));
let revealed = false;
function draw() {
  const year = Number(select.value);
  const points = rows.filter(row => row.year === year);
  const series = [['baseline','#896044'],['model','#006a83']];
  if (revealed) series.push(['observed','#161e22']);
  const values = points.flatMap(row => series.map(([field]) => row[field]));
  const low = Math.floor(Math.min(...values)/2)*2;
  const high = Math.ceil(Math.max(...values)/2)*2;
  const x = i => 58+i*56;
  const y = value => 260-(value-low)/(high-low)*222;
  const svg = el('plot');
  svg.replaceChildren();
  function add(tag,attrs,label='') {
    const item = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [key,value] of Object.entries(attrs)) item.setAttribute(key,value);
    item.textContent=label;
    svg.append(item);
  }
  for(let tick=low;tick<=high;tick+=2){
    add('line',{x1:52,x2:680,y1:y(tick),y2:y(tick),stroke:'#dbe6e8'});
    add('text',{x:9,y:y(tick)+5},tick);
  }
  add('text',{x:9,y:19},'ppm');
  months.forEach((month,i)=>add('text',{x:x(i),y:290,'text-anchor':'middle'},month));
  for(const [field,color] of series){
    add('polyline',{points:points.map((r,i)=>x(i)+','+y(r[field])).join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-dasharray':field==='baseline'?'8 5':'none'});
  }
  el('audit').replaceChildren();
  for(const r of points){
    const tr=el('audit').insertRow();
    for(const value of [months[r.month-1],r.baseline.toFixed(2),r.model.toFixed(2),revealed?r.observed.toFixed(2):'Hidden'])tr.insertCell().textContent=value;
  }
  const mae = field => (points.reduce((sum,r)=>sum+Math.abs(r[field]-r.observed),0)/points.length).toFixed(2);
  el('heading').textContent='Mauna Loa · '+year;
  el('key').hidden=!revealed;
  el('toggle').textContent=revealed?'Hide observations':'Reveal observations';
  el('score').textContent=revealed?'Mean absolute error for '+year+' · Previous year '+mae('baseline')+' ppm · Growth-adjusted '+mae('model')+' ppm.':'Forecasts use data available through December '+(year-1)+'.';
}
select.onchange=()=>{revealed=false;draw();};
el('toggle').onclick=()=>{revealed=!revealed;draw();};
draw();
