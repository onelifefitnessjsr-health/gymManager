/**
 * Explicit cutover step only. No connection or index changes on import.
 * The unique index applies to the entire users collection, across gyms.
 */
export async function prepareSharedPhones(collection, { apply = false } = {}) {
  const indexes = await collection.indexes();
  const uniquePhones = indexes.filter(i => i.unique && Object.hasOwn(i.key, 'phone_number'));
  if (!uniquePhones.length) return 'already compatible';
  const [legacy] = uniquePhones;
  if (uniquePhones.length !== 1 || legacy.name !== 'gym_id_1_phone_number_1' ||
      JSON.stringify(legacy.key) !== JSON.stringify({ gym_id: 1, phone_number: 1 })) {
    throw new Error('Unexpected unique phone index. Review before migration.');
  }
  if (!apply) return 'legacy index present';
  await collection.dropIndex(legacy.name);
  return 'legacy index removed';
}
