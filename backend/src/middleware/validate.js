import { AppError } from '../utils/AppError.js';

// Validates req.body / req.query / req.params against a zod schema.
// Usage: router.post('/', validate({ body: mySchema }), controller)
// On success the parsed (and type-coerced) values replace the originals.
export const validate = (schemas) => (req, _res, next) => {
  for (const key of ['body', 'query', 'params']) {
    if (!schemas[key]) continue;
    const result = schemas[key].safeParse(req[key]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
      throw new AppError('Validation failed', 400, details);
    }
    // Express 5 makes req.query a getter, so store parsed values on req.valid instead.
    req.valid = { ...req.valid, [key]: result.data };
  }
  next();
};
