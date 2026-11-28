import { Router } from 'express';
import { isObjectIdOrHexString } from 'mongoose';
import { SpendingEntry } from '../models/SpendingEntry.js';
import { isSpendingDate, spendingGroups } from '../../shared/spending.js';

export const spendingRoutes = Router();

spendingRoutes.get('/ledger', async (_request, response) => {
  const entries = await SpendingEntry.find().sort({ spentOn: -1, createdAt: -1 }).lean();
  response.json(entries);
});

spendingRoutes.post('/ledger', async (request, response) => {
  const { label, group, cents, spentOn } = request.body ?? {};
  const cleanedLabel = typeof label === 'string' ? label.trim() : '';
  if (!cleanedLabel || cleanedLabel.length > 80) {
    return response.status(400).json({ message: 'Enter a description of 1 to 80 characters.' });
  }
  if (!spendingGroups.includes(group)) {
    return response.status(400).json({ message: 'Choose a valid spending category.' });
  }
  if (!Number.isInteger(cents) || cents < 1 || cents > 999999) {
    return response.status(400).json({ message: 'Enter an amount between €0.01 and €9,999.99.' });
  }
  if (!isSpendingDate(spentOn)) {
    return response.status(400).json({ message: 'Enter a valid spending date.' });
  }
  const entry = await SpendingEntry.create({ label: cleanedLabel, group, cents, spentOn });
  return response.status(201).json(entry);
});

spendingRoutes.delete('/ledger/:entryId', async (request, response) => {
  const { entryId } = request.params;
  if (!isObjectIdOrHexString(entryId)) {
    return response.status(400).json({ message: 'Invalid spending entry ID.' });
  }
  const entry = await SpendingEntry.findByIdAndDelete(entryId);
  if (!entry) return response.status(404).json({ message: 'This expense is already gone.' });
  return response.status(204).end();
});

spendingRoutes.get('/month-diff', async (request, response) => {
  const { baseline, target } = request.query;
  const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
  const months = [baseline, target];
  if (months.some((month) => typeof month !== 'string' || !monthPattern.test(month)) || baseline === target) {
    return response.status(400).json({ message: 'Choose two different months.' });
  }

  const totals = await SpendingEntry.aggregate([
    { $match: { $or: months.map((month) => ({ spentOn: { $gte: month + '-01', $lte: month + '-31' } })) } },
    { $group: {
      _id: { month: { $substrBytes: ['$spentOn', 0, 7] }, group: '$group' },
      cents: { $sum: '$cents' },
      entries: { $sum: 1 },
    } },
  ]);
  const byMonthAndGroup = new Map(totals.map((row) => [row._id.month + ':' + row._id.group, row]));
  const rows = spendingGroups.map((group) => {
    const baselineCents = byMonthAndGroup.get(baseline + ':' + group)?.cents ?? 0;
    const targetCents = byMonthAndGroup.get(target + ':' + group)?.cents ?? 0;
    return { group, baselineCents, targetCents, changeCents: targetCents - baselineCents };
  });
  return response.json({
    rows,
    entryCount: totals.reduce((count, row) => count + row.entries, 0),
  });
});
