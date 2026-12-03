'use strict'

const tape = require('tape')
const { validator } = require('../../')

tape('oneOf $ref error is dropped when another branch matches (#185)', (t) => {
  const schema = {
    type: 'object',
    $defs: {
      level: {
        enum: ['error', 'info'],
      },
    },
    properties: {
      some_name: { type: 'string' },
      some_level: {
        oneOf: [{ const: null }, { $ref: '#/$defs/level' }],
      },
    },
  }

  const validate = validator(schema, { includeErrors: true, allErrors: true })
  t.equal(validate({ some_name: 3, some_level: null }), false)
  t.deepEqual(
    validate.errors.map((e) => e.instanceLocation),
    ['#/some_name']
  )

  t.equal(validate({ some_name: 'ok', some_level: null }), true)
  t.equal(validate.errors, null)

  t.equal(validate({ some_name: 'ok', some_level: 'nope' }), false)
  t.ok(validate.errors.some((e) => e.keywordLocation.endsWith('/oneOf')))

  t.end()
})
