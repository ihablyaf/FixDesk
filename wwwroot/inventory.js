let partRequest = 0;
async function loadParts() {
  const request = ++partRequest;
  const search = $('partSearch').value.trim();
  const lowOnly = $('lowOnly').checked;
  const data = await api('/api/parts?' + new URLSearchParams({ q: search }));
  if (request !== partRequest) return;
  const results = lowOnly ? data.filter(part => part.quantity <= part.reorderAt) : data;
  setResults('inventory', 'partEmpty', results.length, 'partResults',
    search || lowOnly ? 'No parts match these filters.' : 'No parts yet. Add your first part to track stock.');
  $('partRows').replaceChildren(...results.map(part => {
    const row = document.createElement('tr');
    const stock = part.quantity === 0 ? 'Out of stock' : part.quantity <= part.reorderAt ? 'Low stock' : 'In stock';
    row.innerHTML = `<td><strong>${esc(part.name)}</strong><small>${esc(part.sku || '—')}</small></td>
      <td>${esc(part.category)}</td><td><strong>${part.quantity}</strong> <span class="badge ${part.quantity <= part.reorderAt ? 'waitingforparts' : 'readyforpickup'}">${stock}</span></td>
      <td>${money(part.unitCost)}</td><td>${money(part.salePrice)}</td>
      <td><button class="row-action" type="button">Edit<span class="sr-only"> ${esc(part.name)}</span></button></td>`;
    row.querySelector('button').onclick = () => openPart(part);
    return row;
  }));
}

function openPart(part){$('partForm').reset();$('partId').value=part?.id||'';$('partModalTitle').textContent=part?'Edit part':'Add part';$('deletePart').hidden=!part;$('partError').textContent='';for(const [key,prop,def] of [['partName','name',''],['partSku','sku',''],['partCategory','category','General'],['partQuantity','quantity',0],['partReorderAt','reorderAt',2],['partUnitCost','unitCost',0],['partSalePrice','salePrice',0]])$(key).value=part?.[prop]??def;$('partDialog').showModal()}
