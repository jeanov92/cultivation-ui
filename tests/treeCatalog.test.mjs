import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { neutralTree, treeCatalog, treeSources } from '../src/features/cultivations/treeCatalog.ts'

const pine = {
  id: 'pine',
  label: 'Pine',
  thumbnail: 'pine/thumbnail.webp',
  image: 'pine/base.webp',
  variants: [
    { id: 'young', image: 'pine/young.webp' },
    { id: 'default', image: 'pine/base.webp' },
  ],
}

test('shipped species have unique keys and local assets', () => {
  const ids = new Set(treeCatalog.map(({ id }) => id))
  assert.equal(ids.size, treeCatalog.length)
  const files = [neutralTree]
  for (const species of treeCatalog) {
    assert.ok(species.id && species.label && species.thumbnail)
    files.push(species.thumbnail)
    if (species.image) files.push(species.image)
    for (const variant of species.variants ?? []) files.push(variant.image)
  }
  for (const file of files) {
    assert.ok(existsSync(new URL('../public/assets/trees/' + file, import.meta.url)), file)
  }
})

test('both initial species have dedicated card art', () => {
  for (const speciesId of ['oak', 'jacaranda']) {
    const species = treeCatalog.find(({ id }) => id === speciesId)
    assert.ok(species.image)
    assert.notEqual(species.image, species.thumbnail)
    assert.deepEqual(treeSources({ speciesId }), [species.image, neutralTree])
  }
})

test('unassigned, unknown and thumbnail-only species use neutral art', () => {
  assert.deepEqual(treeSources({}), [neutralTree])
  assert.deepEqual(treeSources({ speciesId: 'unknown' }), [neutralTree])
  assert.deepEqual(treeSources({ speciesId: 'pine' }, [{ ...pine, image: undefined }]), [neutralTree])
})

test('new species work through the manifest, independent of name and ordering', () => {
  const selection = { speciesId: 'pine' }
  const catalog = [...treeCatalog, pine]
  const expected = [pine.image, neutralTree]
  assert.deepEqual(treeSources({ ...selection, name: 'First' }, catalog), expected)
  assert.deepEqual(treeSources({ ...selection, name: 'Renamed' }, catalog.toReversed()), expected)
  assert.deepEqual(treeSources({ name: 'pine' }, catalog), [neutralTree])
})

test('an explicit variant falls back to base art and then neutral art', () => {
  const catalog = [pine]
  assert.deepEqual(treeSources({ speciesId: 'pine', variantId: 'young' }, catalog),
    ['pine/young.webp', pine.image, neutralTree])
  assert.deepEqual(treeSources({ speciesId: 'pine', variantId: 'missing' }, catalog),
    [pine.image, neutralTree])
})

test('shared sources are attempted only once', () => {
  assert.deepEqual(treeSources({ speciesId: 'pine', variantId: 'default' }, [pine]),
    [pine.image, neutralTree])
})
