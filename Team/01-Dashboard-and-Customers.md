# Person 1 · Dashboard, Customers, and Shop Profile

## Open these files

| File | What to study |
| --- | --- |
| [Program.cs](../Program.cs) | App startup, registering the store, serving static files, and calling MapOverview |
| [OverviewEndpoints.cs](../Features/OverviewEndpoints.cs) | GET stats, GET customers, and GET/PUT shop profile |
| [ShopProfile.cs](../Models/ShopProfile.cs) | C# properties and default values |
| [RepairStore.cs](../Data/RepairStore.cs) | Reading JSON on startup and saving the profile |
| [overview.js](../wwwroot/overview.js) | Fetching stats and customer records and rendering the results |
| [index.html](../wwwroot/index.html) | The dashboard, customer directory, and profile dialog |

## Learn for the presentation

- An ASP.NET Core Minimal API maps a URL to a C# function. Program.cs registers one RepairStore instance and ASP.NET Core supplies it to the endpoint when a request arrives.
- The dashboard uses LINQ to count, sum, and order repairs. The customer directory groups repair records by phone, or by name when no phone is supplied. Its records come from repair history.
- A profile update binds JSON from the request to a ShopProfile object, checks it, and saves it to App_Data/profile.json.

## Demonstrate

Open the dashboard, show a recent repair and the totals, then open Customers and search for Demo. Open the shop profile and point out its currency setting. Explain how GET /api/stats turns saved records into the totals displayed on screen.
