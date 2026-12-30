var { deepEqual } = require('../tests/util')

module.exports = {
	plugin: require('./compression'),
	setup: setup,
}

function setup(store) {
	test('string compression size', function() {
		var str = 'foo'
		var serialized = store._serialize(str)
		store.set('foo', str)
		assert(store.raw.get('foo').length < serialized.length, 'compressed string should be smaller than uncompressed')
		assert(deepEqual(store.get('foo'), str), 'value should be equal')
	})

	test('object compression', function () {
		var obj = { one: { two: 3 }}
		var serialized = store._serialize(obj)
		store.set('foo', obj)
		assert(store.raw.get('foo').length < serialized.length, 'compressed object should be smaller than uncompressed')
		assert(deepEqual(store.get('foo'), obj), 'should deep equal original object')
		store.remove('foo')
	})

	test('decompress uncopmressed data', function () {
		store.raw.set('foo', 'baz')
		assert(store.get('foo') == 'baz', 'value should be baz')
		store.remove('foo')
	})

	test('decompress uncompressed non-string JSON data', function () {
		var cases = [
			['num', 123],
			['bool', true],
			['obj', { a: 1 }],
			['arr', [1, 2]],
		]
		for (var i = 0; i < cases.length; i++) {
			var key = cases[i][0]
			var val = cases[i][1]
			store.raw.set(key, val)
			assert(deepEqual(store.get(key), val), 'value should fall back without throwing for ' + key)
			store.remove(key)
		}
	})

	test('decompress non-existing data', function () {
		assert(store.get('bar') == undefined, 'value should be undefined')
		store.remove('bar')
	})

}
