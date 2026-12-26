const $=id=>document.getElementById(id);
const pretty=s=>({WaitingForParts:'Waiting for parts',InRepair:'In repair',ReadyForPickup:'Ready for pickup'}[s]||s);
let profile={name:'Repair shop',ownerName:'',phone:'',email:'',currency:'USD'};
const money=n=>new Intl.NumberFormat(undefined,{style:'currency',currency:profile.currency||'USD'}).format(Number(n||0));
let parts=[],usedPartsDraft=[],editingJob=null;
const jobTotal=j=>Number(j.cost||0)+(j.usedParts||[]).reduce((sum,p)=>sum+p.quantity*p.unitPrice,0);
async function api(url,opts){const r=await fetch(url,{headers:{'Content-Type':'application/json'},...opts});if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.error||'Request failed.')}return r.status===204?null:r.json()}
function esc(x=''){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}
const pageNames = { dashboard: 'Dashboard', jobs: 'Repair jobs', customers: 'Customers', inventory: 'Parts inventory' };
let currentView = 'dashboard';

function setResults(view, empty, count, label, message) {
  document.querySelector('#' + view + 'View table').hidden = !count;
  $(empty).hidden = Boolean(count);
  $(empty).textContent = message;
  $(label).textContent = count + (count === 1 ? ' result' : ' results');
}

function statusBadge(status) {
  return '<span class="badge ' + esc(status.toLowerCase()) + '">' + esc(pretty(status)) + '</span>';
}

function deviceName(job) {
  return [job.brand, job.device, job.model].filter(Boolean).join(' ');
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => word.charAt(0).toUpperCase()).join('');
}

async function refresh() {
  try {
    await Promise.all([loadStats(), currentView === 'dashboard' ? undefined : pageLoaders[currentView]()]);
  } catch (error) {
    toast(error.message);
  }
}

const pageLoaders = { dashboard: loadStats, jobs: loadJobs, customers: loadCustomers, inventory: loadParts };

async function showPage() {
  const hash = location.hash.slice(1);
  if (hash === 'content') return;
  currentView = Object.hasOwn(pageLoaders, hash) ? hash : 'dashboard';
  $('currentPage').textContent = pageNames[currentView];
  for (const nav of document.querySelectorAll('[data-view]')) {
    if (nav.dataset.view === currentView) nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  }
  for (const view of document.querySelectorAll('.view')) view.hidden = view.id !== currentView + 'View';
  window.scrollTo(0, 0);
  try { await pageLoaders[currentView](); }
  catch (error) { toast(error.message); }
}

function watchSearch(id, load) {
  let timer;
  $(id).oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => load().catch(error => toast(error.message)), 200);
  };
}

window.addEventListener('hashchange', showPage);
$('newJob').onclick = $('panelNew').onclick = () => openJob();
$('printInvoice').onclick = printInvoice;
$('addPartToJob').onclick = addPartToJob;
$('cost').oninput = updateTotalPreview;
$('close').onclick = $('cancel').onclick = () => $('jobDialog').close();
watchSearch('search', loadJobs);
watchSearch('customerSearch', loadCustomers);
watchSearch('partSearch', loadParts);
$('filter').onchange = () => loadJobs().catch(error => toast(error.message));
$('lowOnly').onchange = () => loadParts().catch(error => toast(error.message));

$('jobForm').onsubmit=async e=>{e.preventDefault();const id=$('jobId').value,data={};for(const k of ['customerName','phone','email','device','brand','model','serialNumber','status','issue','notes'])data[k]=$(k).value.trim();data.cost=Number($('cost').value||0);data.amountPaid=Number($('amountPaid').value||0);data.usedParts=usedPartsDraft;data.dueDate=$('dueDate').value?new Date($('dueDate').value).toISOString():null;try{await api(id?`/api/jobs/${id}`:'/api/jobs',{method:id?'PUT':'POST',body:JSON.stringify(data)});$('jobDialog').close();await refresh();toast(id?'Repair job updated':'Repair job created')}catch(err){$('formError').textContent=err.message}};
$('deleteJob').onclick=async()=>{const id=$('jobId').value;if(!id||!confirm('Delete this repair job?'))return;try{await api('/api/jobs/'+id,{method:'DELETE'});$('jobDialog').close();await refresh();toast('Repair job deleted')}catch(e){$('formError').textContent=e.message}};
$('newPart').onclick=()=>openPart();$('partClose').onclick=$('partCancel').onclick=()=>$('partDialog').close();$('partForm').onsubmit=async e=>{e.preventDefault();const id=$('partId').value,data={name:$('partName').value.trim(),sku:$('partSku').value.trim(),category:$('partCategory').value.trim(),quantity:Number($('partQuantity').value),reorderAt:Number($('partReorderAt').value),unitCost:Number($('partUnitCost').value),salePrice:Number($('partSalePrice').value)};try{await api(id?'/api/parts/'+id:'/api/parts',{method:id?'PUT':'POST',body:JSON.stringify(data)});$('partDialog').close();await refresh();toast(id?'Part updated':'Part added')}catch(err){$('partError').textContent=err.message}};
$('deletePart').onclick=async()=>{const id=$('partId').value;if(!id||!confirm('Delete this inventory item?'))return;try{await api('/api/parts/'+id,{method:'DELETE'});$('partDialog').close();await refresh();toast('Part deleted')}catch(e){$('partError').textContent=e.message}};
$('openProfile').onclick=openProfile;$('profileClose').onclick=$('profileCancel').onclick=()=>$('profileDialog').close();
$('profileForm').onsubmit=async e=>{e.preventDefault();const data={name:$('profileName').value.trim(),ownerName:$('profileOwner').value.trim(),phone:$('profilePhone').value.trim(),email:$('profileEmail').value.trim(),currency:$('profileCurrency').value};try{profile=await api('/api/profile',{method:'PUT',body:JSON.stringify(data)});$('profileDialog').close();renderProfile();await refresh();toast('Shop profile saved')}catch(err){$('profileError').textContent=err.message}};
$('today').textContent=new Intl.DateTimeFormat(undefined,{month:'long',day:'numeric',year:'numeric'}).format(new Date()).toUpperCase();loadProfile().then(async () => {
  await showPage();
  if (currentView !== "dashboard") await loadStats().catch(error => toast(error.message));
});
