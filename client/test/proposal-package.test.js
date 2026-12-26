import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasFixedPrice, packageProblem } from '../src/features/admin-scheduling/packages.js';

const premium = { id: 'p', name: 'Premium', priceVnd: 1800000, priceUnit: 'booking', isStartingPrice: false };
const packages = [
  { ...premium, photoQuota: 30 },
  { ...premium, id: 'from', name: 'Chân dung/CV', isStartingPrice: true, photoQuota: null },
];

test('only a fixed price per booking with a photo quota can be proposed', () => {
  assert.equal(hasFixedPrice(packages[0]), true);
  for (const change of [{ isStartingPrice: true }, { priceUnit: 'person' }, { priceVnd: null }, { photoQuota: null }])
    assert.equal(hasFixedPrice({ ...packages[0], ...change }), false, JSON.stringify(change));
});

test('Admin is asked for a package only when the current one cannot be proposed', () => {
  assert.equal(packageProblem('p', packages), null);
  assert.match(packageProblem('from', packages), /“Chân dung\/CV” chưa có giá cố định/);
  assert.match(packageProblem('gone', packages), /của hội thoại chưa có giá cố định/);
  assert.match(packageProblem(null, null), /Chọn gói/);
  // Catalogue still loading, or it failed: the API still checks the package.
  assert.equal(packageProblem('from', null), null);
});
