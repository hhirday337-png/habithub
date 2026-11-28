// async controllers ke errors ko automatically error middleware tak pahunchata hai
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
