const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack); // Log the error for debugging purposes

  const statusCode = err.statusCode || 500; // Internal server error if status is not provided
  const message =
    err.message || "Something went wrong, please try again later.";

  res.status(statusCode).json({
    err: "Y",
    msg: message,
  });
};

export default errorMiddleware;
