const $=id=>document.getElementById(id), money=n=>new Intl.NumberFormat('vi-VN').format(Math.round(n||0))+' ₫', pad=n=>String(n).padStart(2,'0'), today=new Date(), monthKey=(d)=>d.slice(0,7), months=['Tháng 01','Tháng 02','Tháng 03','Tháng 04','Tháng 05','Tháng 06','Tháng 07','Tháng 08','Tháng 09','Tháng 10','Tháng 11','Tháng 12'];
const dateNow=`${today.getFullYear()}-${pad(today.getMonth()+1)}-${pad(today.getDate())}`;
let txs=JSON.parse(localStorage.getItem('fs_txs')||'null')||[
{id:1,name:'Tiền ăn trong tuần',type:'expense',category:'Ăn uống',amount:450000,date:dateNow},
{id:2,name:'Đi lại',type:'expense',category:'Đi lại',amount:180000,date:dateNow},
{id:3,name:'Hỗ trợ sinh hoạt',type:'fixed',category:'Lương/Trợ cấp',amount:2500000,date:dateNow},
{id:4,name:'Mua tài liệu học tập',type:'expense',category:'Học tập',amount:220000,date:dateNow},
{id:5,name:'Quà sinh nhật',type:'irregular',category:'Thưởng/Quà tặng',amount:300000,date:dateNow}
];
let budgets=JSON.parse(localStorage.getItem('fs_budgets')||'{}'), imported=[], editId=null, period='month', authMode='login', demoOtp=null, latestFile=null;
const save=()=>{localStorage.setItem('fs_txs',JSON.stringify(txs));localStorage.setItem('fs_budgets',JSON.stringify(budgets))};
const isIncome=t=>t.type!=='expense', sum=(arr,fn)=>arr.filter(fn).reduce((s,t)=>s+Number(t.amount||0),0), selectedMonth=()=> $('dashMonth').value||monthKey(dateNow);
function initSelects(){let years=[...new Set([today.getFullYear(),...txs.map(t=>+t.date.slice(0,4))])].sort((a,b)=>b-a);['dashYear','historyYear'].forEach(id=>$(id).innerHTML=years.map(y=>`<option>${y}</option>`).join(''));$('dashYear').value=today.getFullYear();$('historyYear').value=today.getFullYear();let opts=Array.from({length:12},(_,i)=>`<option value="${today.getFullYear()}-${pad(i+1)}">${months[i]}</option>`).join('');['dashMonth','budgetMonth'].forEach(id=>$(id).innerHTML=opts);$('historyMonth').innerHTML=months.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('');$('dashMonth').value=monthKey(dateNow);$('budgetMonth').value=monthKey(dateNow);$('historyMonth').value=today.getMonth()+1}
function monthTx(m){return txs.filter(t=>t.date.startsWith(m))}
function totals(arr){return {inc:sum(arr,t=>isIncome(t)),out:sum(arr,t=>t.type==='expense'),bal:sum(arr,t=>isIncome(t))-sum(arr,t=>t.type==='expense')}}
function renderDashboardAlerts(){let m=selectedMonth(),b=budgets[m]||{},arr=monthTx(m).filter(t=>t.type==='expense'),alerts=[];Object.entries(b).forEach(([c,n])=>{let spent=sum(arr,t=>t.category===c),pct=n?spent/n*100:0;if(n&&pct>=80)alerts.push({c,spent,limit:n,pct})});let box=$('dashboardAlerts');box.classList.toggle('hidden',!alerts.length);box.innerHTML=alerts.length?`<h4>⚑ Cảnh báo ngân sách</h4>${alerts.map(x=>`<p><b>${x.c}</b>: đã sử dụng ${x.pct.toFixed(0)}% ngân sách (${money(x.spent)} / ${money(x.limit)}). ${x.pct>=100?'Đã vượt giới hạn.':'Có nguy cơ vượt ngân sách.'}</p>`).join('')}`:''}
function renderDashboard(){let arr=monthTx(selectedMonth()),v=totals(arr);$('income').textContent=money(v.inc);$('expense').textContent=money(v.out);$('balance').textContent=money(v.bal);$('count').textContent=arr.length;let max=Math.max(v.inc,v.out,1);$('cashflow').innerHTML=`<div class="bar-group"><div class="bar-pair"><i class="bar in" style="height:${v.inc/max*100}%"></i><i class="bar out" style="height:${v.out/max*100}%"></i></div>Thu nhập / Chi tiêu</div><div class="bar-group" style="text-align:left"><div>Thu nhập: <b>${money(v.inc)}</b></div><div>Chi tiêu: <b>${money(v.out)}</b></div><small>Chênh lệch: ${money(v.bal)}</small></div>`;
let cats={};arr.filter(t=>t.type==='expense').forEach(t=>cats[t.category]=(cats[t.category]||0)+Number(t.amount));let sorted=Object.entries(cats).sort((a,b)=>b[1]-a[1]);$('categoryChart').innerHTML=sorted.length?sorted.map(([c,n])=>`<div class="cat-row"><span>${c}</span><div class="track"><i style="width:${Math.max(3,n/Math.max(...sorted.map(x=>x[1]))*100)}%"></i></div><strong>${money(n)}</strong></div>`).join(''):'<p class="hint">Chưa có khoản chi trong tháng này.</p>';
$('recent').innerHTML=txs.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(txRow).join('')||'<p class="hint">Chưa có giao dịch.</p>';renderBudgets();renderDashboardAlerts()}
function txRow(t){let plus=isIncome(t);return `<div class="transaction"><div><div class="tx-name">${esc(t.name)}</div><div class="tx-meta">${esc(t.category)} · ${t.date} · ${t.type==='fixed'?'Thu cố định':t.type==='irregular'?'Thu bất thường':'Chi tiêu'}${t.expectedDate?' · Dự kiến nhận '+t.expectedDate:''}</div></div><div class="amount ${plus?'plus':'minus'}">${plus?'+':'−'}${money(t.amount)}</div><div class="tx-actions"><button data-edit="${t.id}">Sửa</button><button data-delete="${t.id}">Xóa</button></div></div>`}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

const cats=['Ăn uống','Đi lại','Học tập','Mua sắm','Giải trí','Khác'];
function formatBudgetAmount(value){let digits=String(value??'').replace(/\D/g,'');return digits?digits.replace(/\B(?=(\d{3})+(?!\d))/g,'.'):'';}
function renderBudgetInputs(){let m=$('budgetMonth').value||monthKey(dateNow),b=budgets[m]||{},locked=Object.prototype.hasOwnProperty.call(budgets,m);$('budgetInputs').innerHTML=cats.map(c=>`<div class="budget-line"><label>${c}<input type="text" inputmode="numeric" autocomplete="off" name="${c}" value="${formatBudgetAmount(b[c]||'')}" placeholder="Ví dụ: 1.000.000" ${locked?'disabled':''}></label></div>`).join('');$('budgetForm').querySelector('button').disabled=locked;$('budgetLockNotice').classList.toggle('hidden',!locked);}
function renderBudgets(){let m=$('budgetMonth').value||monthKey(dateNow),b=budgets[m]||{},arr=monthTx(m).filter(t=>t.type==='expense');$('budgets').innerHTML=cats.map(c=>{let spent=sum(arr,t=>t.category===c),limit=Number(b[c]||0),pct=limit?spent/limit*100:0,cl=pct>=100?'danger':pct>=80?'warn':'';return `<div class="budget-item"><div class="budget-item-top"><b>${c}</b><span>${money(spent)} / ${limit?money(limit):'Chưa đặt hạn mức'}</span></div><div class="progress"><i class="${cl}" style="width:${Math.min(100,pct)}%"></i></div><small>${limit?(pct>=100?'Đã vượt giới hạn':pct>=80?'Cảnh báo: đã dùng từ 80% ngân sách':`Đã sử dụng ${pct.toFixed(0)}%`):'Hãy nhập hạn mức đầu tháng'}</small></div>`}).join('')}
function renderHistory(){let y=+$('historyYear').value,m=+$('historyMonth').value,arr=txs.filter(t=>+t.date.slice(0,4)===y&&(period==='year'||+t.date.slice(5,7)===m)),v=totals(arr);$('monthControl').classList.toggle('hidden',period==='year');$('histIncome').textContent=money(v.inc);$('histExpense').textContent=money(v.out);$('histBalance').textContent=money(v.bal);$('historyTitle').textContent=period==='year'?`Tổng kết năm ${y}`:`Tổng kết ${months[m-1]} năm ${y}`;
let rows=period==='year'?months.map((name,i)=>{let a=txs.filter(t=>t.date.startsWith(`${y}-${pad(i+1)}`)),z=totals(a);return `<div class="history-row"><b>${name} ${y}</b><span>Thu: ${money(z.inc)}</span><span>Chi: ${money(z.out)}</span></div>`}).join(''): `<div class="history-row"><b>${months[m-1]} ${y}</b><span>Thu: ${money(v.inc)}</span><span>Chi: ${money(v.out)}</span></div>`;$('historyRows').innerHTML=rows;$('historyTransactions').innerHTML=arr.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(txRow).join('')||'<p class="hint">Chưa có giao dịch trong kỳ này.</p>';
$('historyInsight').innerHTML=insightHtml(arr,period==='year'?`năm ${y}`:`${months[m-1]} năm ${y}`)}
function insightHtml(arr,label){let v=totals(arr),outs=arr.filter(t=>t.type==='expense'),catsum={};outs.forEach(t=>catsum[t.category]=(catsum[t.category]||0)+t.amount);let top=Object.entries(catsum).sort((a,b)=>b[1]-a[1])[0];return `<p><b>${label}:</b> tổng thu ${money(v.inc)}, tổng chi ${money(v.out)}, chênh lệch ${money(v.bal)}.</p><p>${top?`Danh mục chi nhiều nhất là <b>${top[0]}</b> (${money(top[1])}).`:'Chưa có dữ liệu chi tiêu để xác định danh mục nổi bật.'} ${v.bal<0?'Chi tiêu đang cao hơn thu nhập; nên rà soát các khoản không thiết yếu.':v.bal>0?'Dòng tiền đang dương; có thể dành một phần số dư cho mục tiêu tiết kiệm phù hợp.':'Thu và chi đang cân bằng hoặc chưa phát sinh giao dịch.'}</p>`}
function ai(kind,arr=monthTx(selectedMonth()),bud=budgets[selectedMonth()]||{}){let v=totals(arr),outs=arr.filter(t=>t.type==='expense'),by={};outs.forEach(t=>by[t.category]=(by[t.category]||0)+t.amount);let top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],alerts=Object.entries(bud).map(([c,n])=>({c,spent:by[c]||0,limit:+n,pct:n?(by[c]||0)/n*100:0})).filter(x=>x.limit&&x.pct>=80).sort((a,b)=>b.pct-a.pct);
if(kind==='analysis')return `<h4>✧ Nhận xét tình hình thu chi</h4><p>Tổng thu nhập <b>${money(v.inc)}</b>, tổng chi tiêu <b>${money(v.out)}</b>, số dư <b>${money(v.bal)}</b>.</p><p>${top?`Bạn chi nhiều nhất cho <b>${top[0]}</b> (${money(top[1])}), chiếm ${v.out?(top[1]/v.out*100).toFixed(1):0}% tổng chi.`:'Chưa có khoản chi để phân tích cơ cấu.'} ${v.bal<0?'Cần ưu tiên cân đối lại chi tiêu.':'Dòng tiền hiện không âm trong kỳ được chọn.'}</p>`;
if(kind==='warning')return `<h4>⚑ Cảnh báo ngân sách</h4>${alerts.length?`<ul>${alerts.map(x=>`<li><b>${x.c}</b>: đã dùng ${x.pct.toFixed(0)}% (${money(x.spent)} / ${money(x.limit)}). ${x.pct>=100?'Đã vượt giới hạn.':'Có nguy cơ vượt nếu tiếp tục chi ở tốc độ hiện tại.'}</li>`).join('')}</ul>`:'<p>Chưa phát hiện danh mục nào đạt ngưỡng cảnh báo 80%. Hãy thiết lập ngân sách để bật cảnh báo.</p>'}`;
return `<h4>↗ Gợi ý điều chỉnh ngân sách</h4><ul><li>${top?`Rà soát danh mục ${top[0]} vì đây là khoản chi lớn nhất.`:'Bắt đầu ghi nhận chi tiêu theo danh mục để có cơ sở đề xuất.'}</li><li>${alerts.length?`Ưu tiên giảm hoặc tạm dừng các khoản không thiết yếu ở ${alerts.map(x=>x.c).join(', ')}.`:'Duy trì giới hạn cho từng danh mục và kiểm tra giữa tháng.'}</li><li>${v.bal>0?`Có thể phân bổ một phần số dư ${money(v.bal)} cho mục tiêu tiết kiệm.`:'Lập kế hoạch chi tiêu theo mức thu nhập thực tế, tránh đặt ngân sách vượt khả năng.'}</li></ul><p class="hint">Gợi ý dựa trên dữ liệu đã nhập, không phải tư vấn tài chính chuyên nghiệp.</p>`}
function showPage(p){document.querySelectorAll('.page').forEach(x=>x.classList.add('hidden'));$(p).classList.remove('hidden');document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===p));let names={dashboard:'Tổng quan',budget:'Ngân sách',history:'Lịch sử thu chi',assistant:'Trợ lý AI',files:'Phân tích tệp'};$('pageTitle').textContent=names[p];if(p==='history')renderHistory();if(p==='budget'){renderBudgetInputs();renderBudgets()}}
function openTx(t){editId=t?.id||null;$('txDialogTitle').textContent=t?'Chỉnh sửa giao dịch':'Thêm giao dịch';$('txName').value=t?.name||'';$('txType').value=t?.type==='expense'||!t?'expense':'income';$('txCategory').value=t?.category||'Ăn uống';$('txAmount').value=t?.amount||'';$('txDate').value=t?.date||dateNow;$('incomeKind').value=t?.type==='irregular'?'irregular':'fixed';$('expectedDate').value=t?.expectedDate||'';toggleIncome();$('txDialog').showModal()}
function toggleIncome(){let inc=$('txType').value==='income';$('incomeExtra').classList.toggle('hidden',!inc);$('expectedDateWrap').classList.toggle('hidden',$('incomeKind').value!=='irregular')}
function saveTx(e){e.preventDefault();let type=$('txType').value,kind=type==='expense'?'expense':$('incomeKind').value,t={id:editId||Date.now(),name:$('txName').value.trim(),type:kind,category:$('txCategory').value,amount:+$('txAmount').value,date:$('txDate').value,expectedDate:kind==='irregular'?$('expectedDate').value:''};if(!t.name||!t.date||t.amount<=0)return;let idx=txs.findIndex(x=>x.id===editId);if(idx>=0)txs[idx]=t;else txs.push(t);save();$('txDialog').close();renderAll()}
function renderAll(){initSelects();renderDashboard();renderHistory()}
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>showPage(b.dataset.goto));
$('addTx').onclick=()=>openTx();$('cancelTx').onclick=$('cancelTx2').onclick=()=>$('txDialog').close();$('txType').onchange=toggleIncome;$('incomeKind').onchange=toggleIncome;$('txForm').onsubmit=saveTx;
$('dashMonth').onchange=renderDashboard;$('dashYear').onchange=()=>{let y=$('dashYear').value,m=$('dashMonth').value.slice(5);$('dashMonth').value=`${y}-${m}`;renderDashboard()};$('budgetMonth').onchange=()=>{renderBudgetInputs();renderBudgets()};$('budgetInputs').addEventListener('input',e=>{const input=e.target;if(!input.matches('input[name]'))return;const old=input.value,caret=input.selectionStart??old.length,digitsBefore=old.slice(0,caret).replace(/\D/g,'').length,formatted=formatBudgetAmount(old);input.value=formatted;let nextCaret=0,seen=0;while(nextCaret<formatted.length&&seen<digitsBefore){if(/\d/.test(formatted[nextCaret]))seen++;nextCaret++;}input.setSelectionRange(nextCaret,nextCaret);});$('budgetInputs').addEventListener('blur',e=>{if(e.target.matches('input[name]'))e.target.value=formatBudgetAmount(e.target.value);},true);$('budgetForm').onsubmit=e=>{e.preventDefault();let m=$('budgetMonth').value;if(Object.prototype.hasOwnProperty.call(budgets,m)){alert('Bạn chỉ được nhập giới hạn ngân sách một lần duy nhất trong tháng này.');return}let b={};cats.forEach(c=>{let raw=$('budgetInputs').querySelector(`[name="${c}"]`).value,n=Number(raw.replace(/\./g,''));if(n>0)b[c]=n});if(!Object.keys(b).length){alert('Vui lòng nhập ít nhất một giới hạn ngân sách.');return}budgets[m]=b;save();renderBudgetInputs();renderBudgets();alert('Đã lưu. Giới hạn ngân sách tháng này không thể chỉnh sửa.');}
document.addEventListener('click',e=>{let ed=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(ed){let t=txs.find(x=>x.id==ed.dataset.edit);openTx(t)}if(del&&confirm('Bạn có chắc muốn xóa giao dịch này?')){txs=txs.filter(x=>x.id!=del.dataset.delete);save();renderAll()}});
document.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{period=b.dataset.period;document.querySelectorAll('[data-period]').forEach(x=>x.classList.toggle('active',x===b));renderHistory()});$('historyYear').onchange=renderHistory;$('historyMonth').onchange=renderHistory;$('historyAI').onclick=()=>{$('historyInsight').innerHTML=insightHtml(txs.filter(t=>period==='year'?t.date.startsWith($('historyYear').value):t.date.startsWith(`${$('historyYear').value}-${pad($('historyMonth').value)}`)),period==='year'?'năm '+$('historyYear').value:`${months[$('historyMonth').value-1]} năm ${$('historyYear').value}`)};
document.querySelectorAll('[data-ai]').forEach(b=>b.onclick=()=>{let html=ai(b.dataset.ai);if(b.dataset.ai==='analysis')$('aiAnalysis').innerHTML=html;else $('aiSuggestion').innerHTML=html});
$('monthReview').onclick=()=>{let m=selectedMonth(),d=new Date(m+'-01T00:00:00'),next=new Date(d.getFullYear(),d.getMonth()+1,1),nextKey=`${next.getFullYear()}-${pad(next.getMonth()+1)}`,arr=monthTx(m),v=totals(arr);$('monthReviewResult').innerHTML=`<div class="ai-result" style="margin-top:12px">${insightHtml(arr,months[d.getMonth()]+' năm '+d.getFullYear())}<h4>Đề xuất cho ${months[next.getMonth()]} năm ${next.getFullYear()}</h4>${ai('suggest',arr,budgets[m]||{})}<p>Ngân sách tháng kế tiếp (${nextKey}) hiện ${budgets[nextKey]?'đã được thiết lập':'chưa được thiết lập'}. Hãy dựa trên chi tiêu kỳ này để nhập hạn mức mới.</p></div>`};
function answerQuestion(q){let arr=monthTx(selectedMonth()),v=totals(arr),out=arr.filter(t=>t.type==='expense'),cat={};out.forEach(t=>cat[t.category]=(cat[t.category]||0)+t.amount);let top=Object.entries(cat).sort((a,b)=>b[1]-a[1])[0],s=q.toLowerCase();if(s.includes('năm')){let y=$('dashYear').value,a=txs.filter(t=>t.date.startsWith(y)),z=totals(a);return `Năm ${y}: tổng thu ${money(z.inc)}, tổng chi ${money(z.out)}, số dư ${money(z.bal)}.`}if(s.includes('thu'))return `Tổng thu nhập tháng đã chọn là ${money(v.inc)}.`;if(s.includes('danh mục')||s.includes('nhiều nhất'))return top?`${top[0]} là danh mục chi nhiều nhất, với ${money(top[1])}.`:'Chưa có dữ liệu chi tiêu.';return `Tháng đã chọn: thu ${money(v.inc)}, chi ${money(v.out)}, số dư ${money(v.bal)}.`}
$('ask').onsubmit=e=>{e.preventDefault();let q=$('question').value.trim();if(!q)return;$('chat').innerHTML+=`<p class="bubble user">${esc(q)}</p><p class="bubble">${esc(answerQuestion(q))}</p>`;$('question').value=''};
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const SUPPORTED_EXTENSIONS = ['.xlsx','.xls','.csv','.docx','.pdf','.txt','.json','.md','.xml','.html','.htm','.pptx','.png','.jpg','.jpeg','.webp','.log','.tsv'];

async function extractPptxText(buf){
 if(!window.JSZip) throw Error('Không tải được thư viện đọc PowerPoint. Hãy kiểm tra kết nối Internet.');
 const zip=await JSZip.loadAsync(buf), slideFiles=Object.keys(zip.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 let parts=[];
 for(const f of slideFiles){const xml=await zip.files[f].async('text');const doc=new DOMParser().parseFromString(xml,'application/xml');parts.push([...doc.getElementsByTagName('a:t')].map(x=>x.textContent).join(' '));}
 return parts.join('\n');
}
function readFile(file){return new Promise(async(resolve)=>{
 const name=file.name.toLowerCase(),ext='.'+name.split('.').pop();let text='',rows=[],extractedRows=null;
 try{
  if(file.size>MAX_FILE_SIZE) throw Error(`Tệp vượt quá giới hạn 20 MB (dung lượng hiện tại ${(file.size/1024/1024).toFixed(2)} MB).`);
  if(!SUPPORTED_EXTENSIONS.includes(ext)) throw Error(`Định dạng ${ext} hiện chưa được hỗ trợ phân tích. Hãy dùng PDF, Word DOCX, Excel, PowerPoint PPTX, CSV, TXT, JSON hoặc ảnh PNG/JPG/WEBP.`);
  const buf=await file.arrayBuffer();
  if(['.csv','.txt','.json','.md','.xml','.html','.htm','.log','.tsv'].includes(ext)) text=new TextDecoder('utf-8').decode(buf);
  else if(ext==='.xlsx'||ext==='.xls'){
   if(!window.XLSX) throw Error('Không tải được thư viện đọc Excel. Hãy kết nối Internet rồi tải lại trang.');
   const wb=XLSX.read(buf,{type:'array',cellDates:true});
    const sheets=wb.SheetNames.map(n=>({name:n,csv:XLSX.utils.sheet_to_csv(wb.Sheets[n])}));
    text=sheets.map(x=>`[${x.name}]\n${x.csv}`).join('\n\n');
    extractedRows=sheets.flatMap(x=>parseRows(x.csv));
  }else if(ext==='.docx'){
   if(!window.mammoth) throw Error('Không tải được thư viện đọc Word.');
   const r=await mammoth.extractRawText({arrayBuffer:buf});text=r.value;
  }else if(ext==='.pdf'){
   if(!window.pdfjsLib) throw Error('Không tải được thư viện đọc PDF.');
   pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
   const pdf=await pdfjsLib.getDocument({data:buf}).promise;
   for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i),c=await page.getTextContent();text+=c.items.map(x=>x.str).join(' ')+'\n';}
   if(!text.trim()){
    if(!window.Tesseract) throw Error('PDF có thể là bản scan. Cần thư viện OCR để nhận diện chữ; hãy kiểm tra kết nối Internet.');
    const ocrPages=Math.min(pdf.numPages,10);
    for(let i=1;i<=ocrPages;i++){
     const page=await pdf.getPage(i),viewport=page.getViewport({scale:1.5}),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
     canvas.width=viewport.width;canvas.height=viewport.height;await page.render({canvasContext:ctx,viewport}).promise;
     const result=await Tesseract.recognize(canvas,'vie+eng');text+=`[Trang ${i}]\\n${result.data.text}\\n`;canvas.width=canvas.height=0;
    }
    if(pdf.numPages>ocrPages) text+=`\\nChỉ OCR ${ocrPages} trang đầu tiên trong tổng số ${pdf.numPages} trang để tránh xử lý quá lâu.`;
   }
  }else if(ext==='.pptx') text=await extractPptxText(buf);
  else if(['.png','.jpg','.jpeg','.webp'].includes(ext)){
   if(!window.Tesseract) throw Error('Không tải được thư viện nhận diện chữ trong ảnh. Hãy kết nối Internet rồi thử lại.');
   const result=await Tesseract.recognize(file,'vie+eng');text=result.data.text||'Không nhận diện được văn bản trong ảnh.';
  }
  rows=extractedRows||(['.csv','.tsv'].includes(ext)?parseRows(text):[]);
  resolve({name,text,rows,error:null,size:file.size,type:ext});
 }catch(e){resolve({name,text,rows,error:e.message,size:file.size,type:ext});}
});}
function normalizeHeader(value){
 return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]/g,'');
}
function detectDelimiter(line){
 const opts=[',',';','\t','|'];
 return opts.map(d=>({d,n:splitDelimitedLine(line,d).length})).sort((a,b)=>b.n-a.n)[0].d;
}
function splitDelimitedLine(line,delimiter){
 let cells=[],cell='',quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'&&quoted&&line[i+1]==='"'){cell+='"';i++;}
  else if(ch==='"')quoted=!quoted;
  else if(ch===delimiter&&!quoted){cells.push(cell.trim());cell='';}
  else cell+=ch;
 }
 cells.push(cell.trim());return cells;
}
function parseFileDate(value){
 const v=String(value??'').trim();if(!v)return dateNow;
 if(/^\d{4,5}(\.\d+)?$/.test(v)){
  const n=Number(v);if(n>20000&&n<80000){const d=new Date(Date.UTC(1899,11,30)+Math.floor(n)*86400000);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`;}
 }
 let m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
 if(m)return `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
 m=v.match(/^(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})$/);
 if(m)return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
 return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:dateNow;
}
function parseMoney(value){
 let raw=String(value??'').trim().replace(/\s/g,'').replace(/[₫đvndVNĐ]/gi,'');
 if(!raw)return 0;
 const neg=/^-|\(.*\)/.test(raw);raw=raw.replace(/[^\d,.-]/g,'');
 if(raw.includes(',')&&raw.includes('.')){
  if(raw.lastIndexOf(',')>raw.lastIndexOf('.'))raw=raw.replace(/\./g,'').replace(',','.');
  else raw=raw.replace(/,/g,'');
 }else if(raw.includes(',')){
  const parts=raw.split(',');raw=parts.length===2&&parts[1].length<=2?parts[0]+'.'+parts[1]:parts.join('');
 }else if((raw.match(/\./g)||[]).length>1)raw=raw.replace(/\./g,'');
 else if(/\.\d{3}$/.test(raw))raw=raw.replace('.','');
 const n=Number(raw);return Number.isFinite(n)?(neg?-Math.abs(n):n):0;
}
function parseRows(text){
 const lines=String(text||'').replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()),out=[];
 if(!lines.length)return out;
 let headerAt=-1,delimiter=',',heads=[];
 for(let i=0;i<Math.min(lines.length,12);i++){
  const d=detectDelimiter(lines[i]),cells=splitDelimitedLine(lines[i],d),h=cells.map(normalizeHeader);
  const score=h.filter(x=>/(ngay|date|noidung|mota|diengiai|description|sotien|amount|income|expense|thu|chi|danhmuc|category|loaigiaodich|type)/.test(x)).length;
  if(score>=2){headerAt=i;delimiter=d;heads=h;break;}
 }
 if(headerAt<0){out.diagnostic='Không tìm thấy hàng tiêu đề phù hợp. Hãy có ít nhất tên cột Ngày và Số tiền (hoặc Thu/Chi), hoặc Nội dung và Loại.';return out;}
 const aliases={
  date:['ngaygiaodich','ngay','ngaythang','ngayhachtoan','ngaythanhtoan','ngaychi','ngaythu','date','transactiondate','transdate','valuedate','postingdate','createdat','time'],
  name:['noidung','mota','diengiai','ten','tengiaodich','chitiet','ghichu','description','detail','details','memo','remark','narrative','transactionname'],
  type:['loaigiaodich','loaikhoan','loaithuchi','loai','type','transactiontype','direction','drcr','debitcredit'],
  category:['danhmuc','nhom','nhomchitieu','loaichitieu','phanloai','category','subcategory','group'],
  amount:['sotien','thanhtien','giatri','tongtien','amount','money','value','transactionamount','total','vnd','sotiengiaodich','so tien'],
  income:['khoanthu','thu','thunhap','tienvao','sotienthu','income','credit','deposit','moneyin'],
  expense:['khoanchi','chi','chitieu','chitieu','tienra','sotienchi','expense','debit','withdrawal','moneyout']
 };
 const find=k=>heads.findIndex(h=>aliases[k].includes(h));
 const ix={date:find('date'),name:find('name'),type:find('type'),category:find('category'),amount:find('amount'),income:find('income'),expense:find('expense')};
 const detected=Object.entries(ix).filter(([k,v])=>v>=0).map(([k,v])=>`${k}: ${splitDelimitedLine(lines[headerAt],delimiter)[v]}`);
 if(ix.amount<0&&ix.income<0&&ix.expense<0){out.diagnostic='Đã tìm thấy tiêu đề nhưng chưa nhận diện cột Số tiền, Thu hoặc Chi. Hãy đổi tên cột theo quy ước hoặc dùng các tên tương đương.';out.detectedColumns=detected;return out;}
 for(const line of lines.slice(headerAt+1)){
  const c=splitDelimitedLine(line,delimiter);
  let amount=ix.amount>=0?parseMoney(c[ix.amount]):0;
  const inc=ix.income>=0?Math.abs(parseMoney(c[ix.income])):0;
  const exp=ix.expense>=0?Math.abs(parseMoney(c[ix.expense])):0;
  if(ix.income>=0||ix.expense>=0){if(inc||exp)amount=inc||-exp;}
  if(!amount)continue;
  const typ=ix.type>=0?normalizeHeader(c[ix.type]):'';
  const incomeWords=/thu|income|credit|deposit|tienvao|nhap/.test(typ);
  const expenseWords=/chi|expense|debit|withdraw|tienra/.test(typ);
  const isIncome=inc>0?true:exp>0?false:incomeWords?true:expenseWords?false:amount<0;
  out.push({id:Date.now()+Math.random(),name:ix.name>=0&&c[ix.name]?c[ix.name]:'Khoản nhập từ tệp',category:ix.category>=0&&c[ix.category]?c[ix.category]:'Khác',type:isIncome?'irregular':'expense',amount:Math.abs(amount),date:parseFileDate(ix.date>=0?c[ix.date]:'')});
 }
 out.detectedColumns=detected;out.headerFound=true;if(!out.length)out.diagnostic='Đã nhận diện tiêu đề nhưng không tìm thấy dòng có số tiền hợp lệ. Kiểm tra dữ liệu số tiền và các dòng trống.';return out;
}
$('fileInput').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;
 $('fileList').innerHTML='<div class="file-item">Đang đọc và phân tích tệp... Vui lòng chờ.</div>';
 latestFile=await readFile(f);imported=[latestFile];
 $('fileList').innerHTML=`<div class="file-item"><b>${esc(f.name)}</b><br><small>Dung lượng: ${(f.size/1024/1024).toFixed(2)} MB · Định dạng: ${esc(latestFile.type||'không xác định')}</small><br>${latestFile.error?`<span style="color:#b65c52">Lỗi: ${esc(latestFile.error)}</span>`:`<span style="color:#187653">Đã trích xuất nội dung (${latestFile.text.length.toLocaleString('vi-VN')} ký tự).</span> ${latestFile.rows.length?`Nhận diện ${latestFile.rows.length} dòng giao dịch. Cột nhận diện: ${esc((latestFile.rows.detectedColumns||[]).join(', ')||'Số tiền')}.`:esc(latestFile.rows.diagnostic||'Chưa nhận diện được bảng giao dịch theo mẫu tự động; bạn vẫn có thể xem nội dung trích xuất bên dưới.')}`}</div>`;
 if(!latestFile.error&&latestFile.text){const preview=document.createElement('details');preview.className='file-preview';const summary=document.createElement('summary');summary.textContent='Xem nội dung đã trích xuất';const pre=document.createElement('pre');pre.textContent=latestFile.text.slice(0,12000)+(latestFile.text.length>12000?'\n… Nội dung xem trước đã được rút gọn.':'');preview.append(summary,pre);$('fileList').appendChild(preview);}
 if(latestFile.rows.length){let b=document.createElement('button');b.className='secondary';b.textContent='Nhập '+latestFile.rows.length+' giao dịch vào FinSmart';b.onclick=()=>{txs.push(...latestFile.rows);save();renderAll();b.disabled=true;b.textContent='Đã nhập dữ liệu'};$('fileList').appendChild(b)}
 e.target.value='';
};
document.querySelectorAll('[data-file-ai]').forEach(b=>b.onclick=()=>{let good=imported.filter(f=>!f.error),all=good.flatMap(f=>f.rows),v=totals(all),cat={};all.filter(t=>t.type==='expense').forEach(t=>cat[t.category]=(cat[t.category]||0)+t.amount);let top=Object.entries(cat).sort((a,b)=>b[1]-a[1])[0],years=[...new Set(all.map(t=>t.date.slice(0,4)))].sort();let k=b.dataset.fileAi;$('fileAnalysis').innerHTML=good.length?`<h4>${k==='summary'?'✧ Tổng hợp dữ liệu lịch sử':k==='analysis'?'⚑ Xu hướng nhiều năm':'↗ Đề xuất cải thiện'}</h4><p>Đã đọc ${good.length} tệp, nhận diện ${all.length} dòng giao dịch. Giai đoạn dữ liệu: ${years.join(', ')||'chưa xác định'}.</p>${k==='summary'?`<p>Tổng thu ${money(v.inc)}, tổng chi ${money(v.out)}, chênh lệch ${money(v.bal)}.</p>`:k==='analysis'?`<p>${top?`Danh mục chi cao nhất trong dữ liệu đã nhập: ${top[0]} (${money(top[1])}).`:'Chưa đủ dữ liệu để xác định xu hướng theo danh mục.'}</p><p>Hãy so sánh từng năm sau khi kiểm tra ngày và loại giao dịch.</p>`:`<p>${top?`Rà soát các khoản thuộc ${top[0]} và đặt ngân sách dựa trên mức chi lịch sử.`:'Chuẩn hóa dữ liệu ngày, loại thu/chi và danh mục trước khi đặt ngân sách.'}</p><p>Nên duy trì nhập liệu hàng tháng để phát hiện thay đổi.</p>`}<p><b>Phân tích nội dung tệp:</b> ${good.reduce((n,f)=>n+(f.text||'').length,0).toLocaleString('vi-VN')} ký tự văn bản đã trích xuất từ ${good.length} tệp. ${all.length?'Có dữ liệu giao dịch có cấu trúc để tính tổng thu/chi.':'Tệp chưa có bảng giao dịch theo cấu trúc chuẩn; nội dung văn bản đã được trích xuất để kiểm tra, nhưng chưa thể tự tính tổng thu/chi đáng tin cậy.'}</p>${good.filter(f=>f.text).slice(0,3).map(f=>`<p><b>${esc(f.name)}:</b> ${esc(f.text.slice(0,500))}${f.text.length>500?'…':''}</p>`).join('')}`:'<p>Chưa có tệp nào đọc được. Hãy chọn tệp được hỗ trợ và kiểm tra dung lượng không vượt quá 20 MB.</p>'});
/* Account demo flow: demo credentials stay local; no real Google/OTP service is connected. */
function showAuth(mode){authMode=mode;$('auth').classList.remove('hidden');$('registerExtra').classList.toggle('hidden',mode!=='register');$('passwordError').textContent='';document.querySelectorAll('[data-auth]').forEach(b=>b.classList.toggle('active',b.dataset.auth===mode));$('authTitle').textContent=mode==='register'?'Tạo tài khoản mới':'Đăng nhập';$('authSubmit').textContent=mode==='register'?'Tạo tài khoản (demo)':'Đăng nhập (demo)'}
$('continueBtn').onclick=()=>{$('welcome').classList.add('hidden');showAuth('login')};$('closeAuth').onclick=()=>$('auth').classList.add('hidden');$('accountBtn').onclick=()=>{if(localStorage.getItem('fs_demo_user'))$('accountDialog').showModal();else showAuth('login')};$('closeAccount').onclick=()=>$('accountDialog').close();$('editAccount').onclick=()=>{let u=JSON.parse(localStorage.getItem('fs_demo_user')||'null');if(!u)return; $('accountDialog').close();showAuth('register');$('authContact').value=u.contact};$('logoutBtn').onclick=()=>{localStorage.removeItem('fs_logged_in');$('accountDialog').close();$('profileName').textContent='Người dùng';showAuth('login')};document.querySelectorAll('[data-auth]').forEach(b=>b.onclick=()=>showAuth(b.dataset.auth));$('guestBtn').onclick=()=>$('auth').classList.add('hidden');
$('sendOtp').onclick=()=>{demoOtp=String(Math.floor(100000+Math.random()*900000));$('otpHint').textContent='Mã OTP DEMO của phiên này: '+demoOtp+' · Không có email/SMS thật được gửi.'};
$('authSubmit').onclick=()=>{let contact=$('authContact').value.trim(),pw=$('authPassword').value,u=JSON.parse(localStorage.getItem('fs_demo_user')||'null');if(!contact||!pw){$('passwordError').textContent='';alert('Vui lòng nhập email/số điện thoại và mật khẩu.');return}if(authMode==='register'){if(!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(pw)){alert('Mật khẩu cần ít nhất 8 ký tự, có chữ hoa, chữ thường và ký tự đặc biệt.');return}if(pw!==$('confirmPassword').value){alert('Mật khẩu xác nhận không khớp.');return}if(!demoOtp||$('otp').value!==demoOtp){alert('Vui lòng tạo và nhập đúng mã OTP demo.');return}localStorage.setItem('fs_demo_user',JSON.stringify({contact,password:pw}));u={contact,password:pw};alert('Tạo tài khoản demo thành công. Chưa có xác minh email/SMS thật.')}else{if(!u||u.contact!==contact||u.password!==pw){$('passwordError').textContent='Mật khẩu sai';return}}localStorage.setItem('fs_logged_in','1');$('profileName').textContent=contact.split('@')[0]||contact;$('accountName').textContent=contact;$('auth').classList.add('hidden')};
$('googleBtn').onclick=()=>alert('Google OAuth chưa được cấu hình. Cần thiết lập Firebase/Google Cloud và xác thực phía máy chủ.');
if(localStorage.getItem('fs_logged_in')){let u=JSON.parse(localStorage.getItem('fs_demo_user')||'null');if(u){$('profileName').textContent=u.contact.split('@')[0]||u.contact;$('accountName').textContent=u.contact}}
$('welcome').classList.remove('hidden');
renderAll();
const currentMonth=monthKey(dateNow),notifyKey='fs_fixed_notice_'+currentMonth;if(today.getDate()<=3&&!localStorage.getItem(notifyKey)){let hasFixed=txs.some(t=>t.type==='fixed');if(hasFixed&&confirm('Đầu tháng mới: Thu nhập cố định của bạn có thay đổi so với tháng trước không? Chọn OK để cập nhật khoản thu cố định, hoặc Hủy để giữ nguyên kế hoạch.')){showPage('transactions');setTimeout(()=>openTx({type:'fixed',category:'Lương/Trợ cấp',date:dateNow}),150)}localStorage.setItem(notifyKey,'1')}
