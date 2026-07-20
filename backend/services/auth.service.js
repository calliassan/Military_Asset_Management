const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const userRepository = require("../repositories/user.repository");
const ApiError = require("../utils/ApiError");

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      baseId: user.baseId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    },
  );
};

exports.register = async (payload) => {
  const { name, email, password, role, baseId } = payload;

  const existingUser = await userRepository.findByEmail(email);

  if (existingUser) {
    throw new ApiError(409, "User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await userRepository.create({
    name,
    email,
    password: hashedPassword,
    role,
    baseId,
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

exports.login = async (payload) => {
  const { email, password } = payload;

  const user = await userRepository.findByEmail(email);

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      baseId: user.baseId,
    },
  };
};

exports.getProfile = async (id) => {
  const user = await userRepository.findById(id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    base: user.base,
  };
};
