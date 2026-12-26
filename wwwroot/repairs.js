let jobsRequest = 0;
async function loadJobs() {
  const request = ++jobsRequest;
  const search = $('search').value.trim();
  const status = $('filter').value;
  const query = new URLSearchParams({ q: search, status });
  const jobs = await api('/api/jobs?' + query);
  if (request !== jobsRequest) return;
  setResults('jobs', 'empty', jobs.length, 'jobCount',
    search || status !== 'All' ? 'No repair jobs match these filters.' : 'No repair jobs yet. Create your first repair job to get started.');
  $('rows').replaceChildren(...jobs.map(job => {
    const row = document.createElement('tr');
    const due = job.dueDate ? new Date(job.dueDate.slice(0, 10) + 'T00:00:00').toLocaleDateString() : '—';
    row.innerHTML = `<td><strong>${esc(job.customerName)}</strong><small>#${esc(job.id.slice(0, 8).toUpperCase())}</small></td>
      <td><strong>${esc(deviceName(job))}</strong><small class="truncate" title="${esc(job.issue)}">${esc(job.issue)}</small></td>
      <td>${statusBadge(job.status)}</td><td>${due}</td><td>${money(jobTotal(job))}</td><td>${money(job.amountPaid)}</td>
      <td><button class="row-action" type="button">Edit<span class="sr-only"> repair for ${esc(job.customerName)}</span></button></td>`;
    row.querySelector('button').onclick = () => openJob(job);
    return row;
  }));
}

async function openJob(job){$('jobForm').reset();editingJob=job||null;usedPartsDraft=(job?.usedParts||[]).map(p=>({partId:p.partId,quantity:p.quantity}));$('jobId').value=job?.id||'';$('modalTitle').textContent=job?'Edit repair job':'New repair job';$('deleteJob').hidden=!job;$('printInvoice').hidden=!job;$('formError').textContent='';for(const key of ['customerName','phone','email','device','brand','model','serialNumber','status','cost','amountPaid','issue','notes'])$(key).value=job?.[key]??({device:'Laptop',status:'Received',cost:0,amountPaid:0}[key]??'');$('dueDate').value=job?.dueDate?.slice(0,10)||'';$('partPick').replaceChildren(new Option('Choose a part from inventory', ''));$('usedPartsList').replaceChildren();$('jobTotalPreview').textContent='';$('jobDialog').showModal();try{parts=await api('/api/parts');renderPartPicker()}catch(e){toast(e.message)}}
function renderPartPicker(){const select=$('partPick');select.innerHTML='<option value="">Choose a part from inventory</option>'+parts.map(p=>{const allocated=(editingJob?.usedParts||[]).filter(x=>x.partId===p.id).reduce((s,x)=>s+x.quantity,0);return `<option value="${p.id}">${esc(p.name)} · ${p.quantity+allocated} available · ${money(p.salePrice)}</option>`}).join('');const list=$('usedPartsList');list.innerHTML=usedPartsDraft.map(line=>{const p=parts.find(x=>x.id===line.partId);if(!p)return '';const allocated=(editingJob?.usedParts||[]).filter(x=>x.partId===p.id).reduce((s,x)=>s+x.quantity,0);return `<div class="usedpart-row"><span>${esc(p.name)} · ${money(p.salePrice)} each</span><input aria-label="${esc(p.name)} quantity" type="number" min="1" max="${p.quantity+allocated}" value="${line.quantity}" data-qty="${p.id}"><button type="button" class="row-action" data-remove="${p.id}" aria-label="Remove part">×</button></div>`}).join('');list.querySelectorAll('[data-qty]').forEach(input=>input.onchange=()=>{const line=usedPartsDraft.find(p=>p.partId===input.dataset.qty);line.quantity=Math.max(1,Number(input.value)||1);updateTotalPreview()});list.querySelectorAll('[data-remove]').forEach(button=>button.onclick=()=>{usedPartsDraft=usedPartsDraft.filter(p=>p.partId!==button.dataset.remove);renderPartPicker();updateTotalPreview()});updateTotalPreview()}
function updateTotalPreview(){const partsTotal=usedPartsDraft.reduce((sum,line)=>{const p=parts.find(x=>x.id===line.partId);return sum+(p?p.salePrice*line.quantity:0)},0);const preview=$('jobTotalPreview');if(preview)preview.textContent=`Job total: ${money(Number($('cost').value||0)+partsTotal)}`}
function addPartToJob(){const id=$('partPick').value,qty=Math.max(1,Number($('partQty').value)||1);if(!id)return;const existing=usedPartsDraft.find(x=>x.partId===id);if(existing)existing.quantity+=qty;else usedPartsDraft.push({partId:id,quantity:qty});$('partPick').value='';renderPartPicker()}
async function printInvoice(){
 const id=$('jobId').value;if(!id)return;const win=window.open('','_blank');if(!win){toast('Allow pop-ups to print the invoice.');return}
 try{
  const invoice=await api(`/api/jobs/${id}/invoice`),j=invoice.job;
  const date=new Date(j.createdAt).toLocaleDateString();
  const rows=[];
  if(j.cost>0)rows.push(`<tr><td>Repair service</td><td>${money(j.cost)}</td></tr>`);
  for(const p of j.usedParts||[])rows.push(`<tr><td>${esc(p.name)} × ${p.quantity}</td><td>${money(p.unitPrice*p.quantity)}</td></tr>`);
  win.document.open();
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(invoice.invoiceNumber)} | ${esc(profile.name)}</title><style>body{font:14px Arial,sans-serif;color:#202b35;margin:0 auto;padding:48px;max-width:760px}header{display:flex;justify-content:space-between;border-bottom:2px solid #326be7;padding-bottom:20px}h1{font-size:28px;margin:0 0 5px}h2{font-size:16px;margin:32px 0 12px}.muted{color:#73808d}.meta{text-align:right}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{text-align:left;padding:12px;border-bottom:1px solid #e5e9ed}th{font-size:11px;color:#73808d;text-transform:uppercase}.totals{width:280px;margin:20px 0 0 auto}.totals div{display:flex;justify-content:space-between;padding:7px}.balance{font-weight:bold;border-top:2px solid #263746;margin-top:5px;padding-top:12px!important}.status{display:inline-block;padding:5px 9px;border-radius:12px;background:#edf4ff;color:#326be7;font-size:12px}.thanks{text-align:center;margin-top:60px;color:#73808d}@media print{body{padding:18px}}</style></head><body><header><div><h1>Repair invoice</h1><div class="muted">${esc(profile.name)} · PC repair management</div></div><div class="meta"><strong>${esc(invoice.invoiceNumber)}</strong><br><span class="muted">Created ${esc(date)}</span></div></header><h2>Customer</h2><div><strong>${esc(j.customerName)}</strong></div><div class="muted">${esc(j.phone||'')}</div><div class="muted">${esc(j.email||'')}</div><h2>Repair details</h2><div><strong>${esc([j.brand,j.device,j.model].filter(Boolean).join(' '))}</strong></div><div class="muted">Serial: ${esc(j.serialNumber||'—')}</div><div class="muted">Issue: ${esc(j.issue)}</div><div style="margin-top:12px"><span class="status">${esc(pretty(j.status))}</span></div><table><thead><tr><th>Item</th><th>Amount</th></tr></thead><tbody>${rows.join('')}</tbody></table><div class="totals"><div><span>Job total</span><strong>${money(invoice.total)}</strong></div><div><span>Paid</span><span>${money(j.amountPaid)}</span></div><div class="balance"><span>Balance due</span><span>${money(invoice.balanceDue)}</span></div></div><div class="thanks">${invoice.paidInFull?'Thank you for your payment.':'Thank you for choosing FixDesk.'}</div></body></html>`);
  win.document.close();setTimeout(()=>{win.focus();win.print()},300)
 }catch(e){win.close();toast(e.message)}
}
