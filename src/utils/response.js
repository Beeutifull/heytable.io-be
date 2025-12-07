const success = (res, data, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data
  });
};

const created = (res, data) => {
  return success(res, data, 201);
};

const noContent = (res) => {
  return res.status(204).send();
};

const paginated = (res, data, meta) => {
  return res.status(200).json({
    success: true,
    data,
    meta: {
      total: meta.total,
      page: meta.page,
      limit: meta.limit,
      totalPages: Math.ceil(meta.total / meta.limit)
    }
  });
};

const error = (res, message, statusCode = 500, code = 'INTERNAL_ERROR') => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message
    }
  });
};

module.exports = {
  success,
  created,
  noContent,
  paginated,
  error
};
