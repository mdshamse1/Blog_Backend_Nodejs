// controller/notfound.js

const notfound = (req, res, next) => {
  res.status(404).json({
    code:404,
    success: false,
    message: "Route not found",
  });
};

module.exports = notfound;
