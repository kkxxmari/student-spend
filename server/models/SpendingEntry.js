import mongoose from 'mongoose';
import { isSpendingDate, spendingGroups } from '../../shared/spending.js';

const spendingEntrySchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true, maxlength: 80 },
  group: { type: String, required: true, enum: spendingGroups },
  cents: { type: Number, required: true, min: 1, max: 999999, validate: Number.isInteger },
  spentOn: { type: String, required: true, validate: isSpendingDate },
}, { timestamps: true, versionKey: false });

spendingEntrySchema.index({ spentOn: -1, createdAt: -1 });

export const SpendingEntry = mongoose.model('SpendingEntry', spendingEntrySchema);
