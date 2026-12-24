import assert from 'node:assert/strict'
import { createCategorySchema } from './CategoriesSchema.ts'
import { categoriesSeed, getCategoryStock, getProductCount } from './CategoriesData.ts'
const schema = createCategorySchema(categoriesSeed)
const valid = { name: 'Fresh & dried', description: '', status: 'Active' }
assert.equal(schema.safeParse(valid).success, true)
assert.equal(schema.parse({ ...valid, status: 'Inactive' }).status, 'Inactive')
for (const status of ['', '   ', 'active', 'Archived', '1', null, undefined]) {
  assert.equal(schema.safeParse({ ...valid, status }).success, false, String(status))
}
for (const name of ['', '   ', 'a', 'a'.repeat(41), '1', '<script>alert(1)</script>', ' berries ']) {
  assert.equal(schema.safeParse({ ...valid, name }).success, false, name)
}
assert.equal(schema.safeParse({ ...valid, description: 'a'.repeat(121) }).success, false)
assert.equal(
  createCategorySchema(categoriesSeed.filter(row => row.id !== 'c1')).safeParse(categoriesSeed[0]).success,
  true
)
assert.equal(
  createCategorySchema(categoriesSeed.filter(row => row.id !== 'c1')).parse({
    ...categoriesSeed[0],
    status: 'Inactive'
  }).status,
  'Inactive'
)
assert.deepEqual(schema.parse({ name: ' Fresh fruit ', description: ' Notes ', status: 'Active' }), {
  name: 'Fresh fruit',
  description: 'Notes',
  status: 'Active'
})
for (const name of ["Été's fruit", '水果 2', 'a'.repeat(40)])
  assert.equal(schema.safeParse({ ...valid, name }).success, true)
assert.deepEqual(getCategoryStock('Berries'), { quantity: 56, status: 'Low stock' })
assert.deepEqual(getCategoryStock('Citrus'), { quantity: 150, status: 'In stock' })
assert.deepEqual(getCategoryStock('New category'), { quantity: 0, status: 'Out of stock' })
assert.equal(getProductCount('New category'), 0)
assert.equal(
  categoriesSeed.reduce((total, category) => total + getProductCount(category.name), 0),
  12
)
console.log('Category validation checks passed.')
