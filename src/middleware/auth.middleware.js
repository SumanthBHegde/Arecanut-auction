const jwt = require("jsonwebtoken");

exports.verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(403).json({ message: "No token provided" });

  // Handle "Bearer <token>" format
  const start = token.startsWith("Bearer ") ? 7 : 0;
  const tokenString = token.substring(start);

  jwt.verify(
    tokenString,
    process.env.JWT_SECRET || "secret",
    (err, decoded) => {
      if (err) return res.status(401).json({ message: "Unauthorized" });
      req.user = decoded;
      next();
    },
  );
};

exports.verifyRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Require " + roles + " role" });
    }
    next();
  };
};
