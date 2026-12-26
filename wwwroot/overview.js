function renderProfile(){$('shopName').textContent=profile.name;$('shopAvatar').textContent=profile.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()||'').join('')||'RS'}
async function loadProfile(){try{profile=await api('/api/profile');renderProfile()}catch(e){toast(e.message)}}
async function openProfile(){try{profile=await api('/api/profile');$('profileName').value=profile.name;$('profileOwner').value=profile.ownerName||'';$('profilePhone').value=profile.phone||'';$('profileEmail').value=profile.email||'';$('profileCurrency').value=profile.currency||'USD';$('profileError').textContent='';$('profileDialog').showModal()}catch(e){toast(e.message)}}

async function loadStats() {
  const stats = await api('/api/stats');
  const values = {
    total: stats.total, active: stats.active, ready: stats.ready, revenue: money(stats.revenue),
    outstanding: money(stats.outstanding), customerCount: stats.customers,
    lowStock: stats.lowStock, navCount: stats.total
  };
  for (const [id, value] of Object.entries(values)) $(id).textContent = value;
  $('recentEmpty').hidden = Boolean(stats.recent.length);
  $('recentJobs').replaceChildren(...stats.recent.map(job => {
    const item = document.createElement('li');
    item.innerHTML = `<div><strong>${esc(job.customerName)}</strong><small>${esc(deviceName(job))}</small></div>
      ${statusBadge(job.status)}<button class="row-action" type="button">Open<span class="sr-only"> repair for ${esc(job.customerName)}</span></button>`;
    item.querySelector('button').onclick = () => openJob(job);
    return item;
  }));
}

let customerRequest = 0;
async function loadCustomers() {
  const request = ++customerRequest;
  const search = $('customerSearch').value.trim();
  const customers = await api('/api/customers?' + new URLSearchParams({ q: search }));
  if (request !== customerRequest) return;
  setResults('customers', 'customerEmpty', customers.length, 'customerResults',
    search ? 'No customers match your search.' : 'Customer records appear after you create a repair job.');
  $('customerRows').replaceChildren(...customers.map(customer => {
    const row = document.createElement('tr');
    row.innerHTML = `<td><div class="identity"><span class="avatar" aria-hidden="true">${esc(initials(customer.name))}</span><strong>${esc(customer.name)}</strong></div></td>
      <td>${esc(customer.phone || '—')}<small>${esc(customer.email || '')}</small></td>
      <td>${esc(customer.devices.join(', '))}</td><td>${customer.jobs}</td><td>${new Date(customer.lastVisit).toLocaleDateString()}</td>`;
    return row;
  }));
}
