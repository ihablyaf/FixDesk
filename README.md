# FixDesk — PC Repair Manager

FixDesk is a lightweight local repair-shop manager built with ASP.NET Core (.NET 10) and a plain HTML/CSS/JavaScript interface. It does not need a hosted database or external NuGet packages.

## Rapport de projet

**[Ouvrir le rapport FixDesk (PDF)](Rapport-FixDesk.pdf)**

EMSI, Groupe G1, année universitaire 2026/2027. Projet réalisé par Ihabe Lyaf, BOUFRAD Abdallah et BOUGTAYA El Mehdi, sous l’encadrement de M. Youness.

Le rapport présente le cahier des charges, l’architecture ASP.NET Core, les écrans de l’application et la répartition du code entre les trois membres.

<a href="Rapport-FixDesk.pdf"><img src="docs/couverture-fixdesk.png" alt="Couverture du rapport FixDesk" width="330"></a>

## Run in VS Code

1. Install the .NET 10 SDK and open this folder in VS Code. The C# Dev Kit extension is recommended.
2. Run `dotnet run` in the integrated terminal, or press **F5** and select **.NET: Launch FixDesk**.
3. Open the local address printed in the terminal.

## Team of three

Everyone opens the full project folder. Each teammate follows their own guide for the C# files, front end files, and presentation walkthrough.

| Teammate | Pages and responsibilities | Guide |
| --- | --- | --- |
| 1 | Dashboard, customers, shop profile, and app startup | [Dashboard and Customers](Team/01-Dashboard-and-Customers.md) |
| 2 | Repair jobs, validation, and invoices | [Repair Jobs](Team/02-Repair-Jobs.md) |
| 3 | Parts inventory, stock, and pricing | [Parts Inventory](Team/03-Parts-Inventory.md) |

Shared files include the .NET project file, Program.cs, Data/RepairStore.cs, and the front end layout in wwwroot/index.html and wwwroot/styles.css. The JavaScript entry point, wwwroot/app.js, connects the views and forms to the feature scripts.

## Features

- Dashboard for jobs, repairs in progress, ready-for-pickup jobs, completed revenue, outstanding balances, customer count, and low-stock alerts.
- Repair jobs with customer and device details, status, due date, service/labor charge, payment received, and notes.
- Parts can be added to a repair job from inventory. The app prices each part at its current sale price and reserves the quantity from available stock. Editing or deleting an unfinished job adjusts stock accordingly; completed jobs keep their consumed parts allocated.
- Itemized print-ready invoice/receipt with repair service, parts, total, paid amount, and remaining balance. Use the browser print dialog to print or save as PDF.
- Customer directory derived from repair history, plus searchable parts inventory with SKU, category, stock, reorder threshold, and prices.
- Click the FixDesk wordmark to return to Dashboard. Click the shop card at the bottom of the sidebar to edit the shop name, contact details, and currency.
- A dedicated Repair Jobs page with search and status filters. The dashboard lists recent jobs, and inventory can show low stock items only.

## Demo data

The three files in `demo/` contain a fictional repair, a stock item, and a shop profile. To use them in a fresh checkout, copy them into `App_Data/` before starting the app. Live shop data in `App_Data/` is ignored by Git.

## Local data and settings

Data is stored in `App_Data/jobs.json`, `App_Data/parts.json`, and `App_Data/profile.json` under this project folder. Back up that folder to keep your records. The shop currency defaults to USD and can be changed in the shop profile.

This is a single-shop, single-user starter app. It has no sign-in, hosted database, tax configuration, or payment processor integration.
