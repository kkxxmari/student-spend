# Technical Notes

I built Student Spend around a single spending-entry model. Each entry has a description, category, amount in integer cents and spending date. Storing cents as integers keeps addition and subtraction exact. I store the spending date as a calendar day in `YYYY-MM-DD` format, so it does not shift when a user is in a different time zone.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/ledger` | Read expenses from newest to oldest |
| POST | `/api/ledger` | Validate and save an expense |
| DELETE | `/api/ledger/:entryId` | Delete the specified expense |
| GET | `/api/month-diff?baseline=2026-10&target=2026-11` | Compare totals by category for two months |

## Month comparison

The Express route checks that the two months are valid and different. It then uses a MongoDB aggregation pipeline to select expenses during those months and sum their amounts by month and category. Express fills in zero for categories with no matching expenses and subtracts the baseline total from the comparison total. React displays the category differences and highlights the largest absolute change.

`SpendingChart` takes the same totals as the table. It finds the largest amount in either month and uses it as the full bar width. Each bar width is its amount divided by that maximum, multiplied by 100. This keeps both months and all categories on the same scale.

## Technology references

- [React](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Vite](https://vite.dev/)
- [Axios](https://axios-http.com/)
- [Express](https://expressjs.com/)
- [Mongoose](https://mongoosejs.com/)
- [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)
