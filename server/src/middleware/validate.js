'use strict';
const { AppError } = require('../errors');

// Schema: { field: { type, required, minLength, maxLength, min, max, enum, pattern, trim, messages } }
// types: string | integer | number | boolean | array | object
// Validated (and, for query/params, converted) values are put on req.valid.<source>.
// Every field that fails gets exactly one message in fieldErrors; fields not in the schema are refused.

const DEFAULT_MESSAGES = {
  required: 'Trường này là bắt buộc.',
  type: 'Giá trị không đúng kiểu dữ liệu.',
  minLength: 'Giá trị quá ngắn.',
  maxLength: 'Giá trị quá dài.',
  min: 'Giá trị nhỏ hơn mức cho phép.',
  max: 'Giá trị lớn hơn mức cho phép.',
  enum: 'Giá trị không nằm trong danh sách cho phép.',
  pattern: 'Giá trị không đúng định dạng.',
  unknown: 'Trường không được hỗ trợ.',
};

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// query/params arrive as strings: convert when the schema asks for a number or boolean.
function coerce(value, type) {
  if (typeof value !== 'string') return value;
  if (type === 'integer') return /^-?\d+$/.test(value) ? Number(value) : value;
  if (type === 'number') return value.trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : value;
  if (type === 'boolean') return value === 'true' ? true : value === 'false' ? false : value;
  return value;
}

function checkType(value, type) {
  switch (type) {
    case 'string':
      return typeof value === 'string';
    case 'integer':
      return Number.isInteger(value);
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'array':
      return Array.isArray(value);
    case 'object':
      return isPlainObject(value);
    default:
      return false;
  }
}

function checkField(raw, rule, convert) {
  const msg = (key) => (rule.messages && rule.messages[key]) || DEFAULT_MESSAGES[key];
  let value = convert ? coerce(raw, rule.type) : raw;
  if (
    value === undefined ||
    (rule.type === 'string' && typeof value === 'string' && value.trim() === '' && rule.required)
  ) {
    return rule.required ? { error: msg('required') } : { skip: true };
  }
  if (!checkType(value, rule.type)) return { error: msg('type') };
  if (rule.type === 'string') {
    if (rule.trim) value = value.trim();
    const length = [...value].length; // Unicode code points, as the contract counts them
    if (rule.minLength !== undefined && length < rule.minLength) return { error: msg('minLength') };
    if (rule.maxLength !== undefined && length > rule.maxLength) return { error: msg('maxLength') };
    if (rule.pattern && !rule.pattern.test(value)) return { error: msg('pattern') };
  }
  if (rule.type === 'integer' || rule.type === 'number') {
    if (rule.min !== undefined && value < rule.min) return { error: msg('min') };
    if (rule.max !== undefined && value > rule.max) return { error: msg('max') };
  }
  if (rule.type === 'array') {
    if (rule.minItems !== undefined && value.length < rule.minItems) return { error: msg('minLength') };
    if (rule.maxItems !== undefined && value.length > rule.maxItems) return { error: msg('maxLength') };
  }
  if (rule.enum && !rule.enum.includes(value)) return { error: msg('enum') };
  return { value };
}

function validateSource(source, schema) {
  return (req, res, next) => {
    let input = req[source];
    const convert = source !== 'body';
    if (source === 'body') {
      if (input === undefined) input = {};
      if (!isPlainObject(input)) {
        return next(
          new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', { body: 'Body phải là object JSON.' }),
        );
      }
    }
    const fieldErrors = {};
    const out = {};
    for (const [name, rule] of Object.entries(schema)) {
      const result = checkField(input[name], rule, convert);
      if (result.error) fieldErrors[name] = result.error;
      else if (!result.skip) out[name] = result.value;
    }
    for (const key of Object.keys(input)) {
      if (!Object.hasOwn(schema, key)) fieldErrors[key] = DEFAULT_MESSAGES.unknown;
    }
    if (Object.keys(fieldErrors).length > 0) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', fieldErrors));
    }
    req.valid = req.valid || {};
    req.valid[source] = out;
    return next();
  };
}

module.exports = {
  validateBody: (schema) => validateSource('body', schema),
  validateQuery: (schema) => validateSource('query', schema),
  validateParams: (schema) => validateSource('params', schema),
};
