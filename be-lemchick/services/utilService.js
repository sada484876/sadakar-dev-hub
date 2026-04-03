exports.success = (data, text) => {
  return { error: false, data: data, message: text };
};

exports.error = (data, text) => {
  return { error: true, data: data, message: text };
};