const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db.config");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, farmLocation, apmcLicense } = req.body;

    // Check user
    const [existing] = await db.query("SELECT * FROM Users WHERE email = ?", [
      email,
    ]);
    if (existing.length > 0)
      return res.status(400).json({ message: "User already exists" });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Required for Sequelize model compatibility in raw SQL
    const createdAt = new Date();
    const updatedAt = new Date();
    const isApproved = false; // Default false as per original logic

    const query = `
            INSERT INTO Users (name, email, password, role, farmLocation, apmcLicense, isApproved, createdAt, updatedAt) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

    await db.query(query, [
      name,
      email,
      hashedPassword,
      role,
      farmLocation || null,
      apmcLicense || null,
      isApproved,
      createdAt,
      updatedAt,
    ]);

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const [users] = await db.query("SELECT * FROM Users WHERE email = ?", [
      email,
    ]);
    if (users.length === 0)
      return res.status(400).json({ message: "Invalid credentials" });

    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    // Check approval logic if needed (original code had it)
    if (!user.isApproved && user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Account pending approval from Admin" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
