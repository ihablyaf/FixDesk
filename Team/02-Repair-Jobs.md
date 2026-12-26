# Person 2 · Repair Jobs and Invoices

## Open these files

| File | What to study |
| --- | --- |
| [RepairsEndpoints.cs](../Features/RepairsEndpoints.cs) | Search, create, update, delete, and invoice routes |
| [RepairJob.cs](../Models/RepairJob.cs) | The job model, repair statuses, parts used, and invoice response |
| [RepairStore.cs](../Data/RepairStore.cs) | SaveJob and DeleteJob, including the link to inventory |
| [RepairValidation.cs](../Data/RepairValidation.cs) | Validation rules for a repair job |
| [repairs.js](../wwwroot/repairs.js) | The repair list, intake form, parts picker, and printable invoice |
| [index.html](../wwwroot/index.html) | The repair jobs view and job dialog |

## Learn for the presentation

- GET reads jobs, POST creates a job, PUT saves edits, and DELETE removes a job. A GUID identifies one repair in the URL.
- ASP.NET Core binds the submitted JSON to a RepairJob. C# validation rejects missing fields and invalid amounts. The API can return 201 for creation, 400 for validation errors, or 404 for a missing repair.
- The store reserves parts from stock and calculates the total from labor and parts. The invoice route returns the remaining balance and payment status.

## Demonstrate

Open Repair Jobs, use the status filter, then open a sample job. Show customer, device, payment, and status fields. Open Print invoice for that saved repair and explain where its totals come from.
