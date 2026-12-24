/**
 * Small JSON Schema subset validator for this learning framework.
 * Supported keywords: type, required, properties, additionalProperties,
 * items, enum, minLength, minimum and maximum.
 * This is intentionally not a replacement for a full Draft 2020-12 validator.
 */
const typeChecks = {
  object: value => value !== null && typeof value === 'object' && !Array.isArray(value),
  array: Array.isArray,
  string: value => typeof value === 'string',
  number: value => typeof value === 'number' && Number.isFinite(value),
  integer: value => Number.isInteger(value),
  boolean: value => typeof value === 'boolean',
  null: value => value === null
};

export function validateSchema(value, schema, path = '$') {
  const errors = [];
  const add = message => errors.push(`${path} ${message}`);

  if (schema.type) {
    const allowedTypes = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!allowedTypes.some(type => typeChecks[type]?.(value))) {
      add(`must be ${allowedTypes.join(' or ')}`);
      return errors;
    }
  }

  if (schema.enum && !schema.enum.some(item => Object.is(item, value))) {
    add(`must be one of: ${schema.enum.join(', ')}`);
  }
  if (typeof value === 'string' && schema.minLength !== undefined && value.length < schema.minLength) {
    add(`must contain at least ${schema.minLength} characters`);
  }
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) add(`must be >= ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) add(`must be <= ${schema.maximum}`);
  }

  if (typeChecks.object(value)) {
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) errors.push(`${path}.${key} is required`);
    }
    for (const [key, childSchema] of Object.entries(schema.properties ?? {})) {
      if (Object.hasOwn(value, key)) {
        errors.push(...validateSchema(value[key], childSchema, `${path}.${key}`));
      }
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) {
        if (!Object.hasOwn(schema.properties ?? {}, key)) {
          errors.push(`${path}.${key} is not allowed`);
        }
      }
    }
  }

  if (Array.isArray(value) && schema.items) {
    value.forEach((item, index) => errors.push(...validateSchema(item, schema.items, `${path}[${index}]`)));
  }
  return errors;
}

export function assertSchema(value, schema, label = 'Response') {
  const errors = validateSchema(value, schema);
  if (errors.length) {
    throw new Error(`${label} does not match its contract:\n- ${errors.join('\n- ')}`);
  }
  return value;
}
