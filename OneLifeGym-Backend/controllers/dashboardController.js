import User from '../models/user.js';
import { check, failure } from '../services/planTerms.js';

const defaults = { String: '', Number: 0, Boolean: false, Date: null, Object: {}, Array: [] };

export async function addFieldToDocuments(req, res) {
  try {
    const { fieldName, fieldType } = req.body || {};
    check(typeof fieldName === 'string' && /^[a-zA-Z][a-zA-Z0-9_]{0,60}$/.test(fieldName) &&
      !User.schema.path(fieldName) && !User.schema.virtualpath(fieldName) &&
      !(fieldName in User.prototype) && !['role', 'prototype', 'then', 'toJSON'].includes(fieldName) &&
      typeof fieldType === 'string' && Object.hasOwn(defaults, fieldType), 'Invalid field name or type.');
    const value = fieldType === 'Date' ? new Date() : defaults[fieldType];
    const result = await User.updateMany(
      { gym_id: req.user.gym_id, [fieldName]: { $exists: false } },
      { $set: { [fieldName]: value } }, { strictQuery: false }
    );
    res.json({ message: 'Field added to ' + result.modifiedCount + ' documents.' });
  } catch (error) { failure(res, error); }
}
