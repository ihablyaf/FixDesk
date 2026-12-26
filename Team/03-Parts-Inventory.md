# Person 3 · Parts Inventory

## Open these files

| File | What to study |
| --- | --- |
| [InventoryEndpoints.cs](../Features/InventoryEndpoints.cs) | Search, add, edit, and delete stock items |
| [Part.cs](../Models/Part.cs) | Stock quantity, reorder threshold, cost, and sale price |
| [RepairStore.cs](../Data/RepairStore.cs) | Saving parts as JSON, reserving stock, and protecting referenced parts |
| [RepairValidation.cs](../Data/RepairValidation.cs) | Part name, quantity, and price rules |
| [inventory.js](../wwwroot/inventory.js) | Inventory search, low stock filter, and part form |
| [index.html](../wwwroot/index.html) | The parts inventory view and part dialog |

## Learn for the presentation

- A C# Part object represents a row. GET /api/parts applies the search to the name, SKU, and category. The page compares quantity with the reorder threshold to display the low stock badge.
- POST and PUT validate the part and save the inventory to App_Data/parts.json using System.Text.Json.
- A repair can reserve quantities from this stock. If a part is linked to a repair, the inventory API returns 409 Conflict when someone tries to delete it.

## Demonstrate

Open Parts Inventory, search for SSD, then turn on Low stock only to show the item at its reorder threshold. Open the part editor and point out the quantity, reorder threshold, cost, and sale price.
