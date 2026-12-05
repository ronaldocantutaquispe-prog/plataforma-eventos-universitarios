const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const validarUuid = (paramName = 'id') => (req, res, next) => {
  const valor = req.params[paramName];
  if (!valor || !UUID_REGEX.test(valor)) {
    return res.status(400).json({
      error: `El parámetro '${paramName}' debe tener un formato UUID válido`
    });
  }
  return next();
};