const ApiError = require("../error/ApiError");
const bcrypt = require("bcrypt");
const { User } = require("../models/model");
const jwt = require("jsonwebtoken");

const generateJwt = (id, username, email, role) => {
  return jwt.sign({ id, username, email, role }, process.env.SECRET_KEY, {
    expiresIn: "24h",
  });
};

class UserController {
  async create(req, res, next) {
    try {
      const { email, username, password } = req.body;

      if (!email) {
        return next(ApiError.badRequest("Некорректный email"));
      }

      const defaults = { email, username };
      if (password) {
        defaults.password = await bcrypt.hash(password, 10);
      }

      const [user] = await User.findOrCreate({
        where: { email },
        defaults,
      });

      const token = generateJwt(user.id, user.username, user.email, user.role);

      return res.json({ token });
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async check(req, res, next) {
    try {
      const userId = req.user.id;
      const user = await User.findByPk(userId, {
        attributes: ["id", "username", "email", "role"],
      });

      if (!user) {
        return next(ApiError.unauthorized("Пользователь не найден"));
      }

      return res.json({ user });
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return next(ApiError.badRequest("Email и пароль обязательны"));
      }

      const user = await User.findOne({ where: { email } });
      if (!user || !user.password) {
        return next(ApiError.notFound("Пользователь не найден"));
      }

      const comparePassword = await bcrypt.compare(password, user.password);
      if (!comparePassword) {
        return next(ApiError.badRequest("Неверный пароль"));
      }

      const token = generateJwt(user.id, user.username, user.email, user.role);
      return res.json({ token });
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }

  async getAll(req, res, next) {
    try {
      const users = await User.findAll({
        attributes: { exclude: ["password"] },
      });
      return res.json(users);
    } catch (err) {
      return next(ApiError.badRequest(err.message));
    }
  }
}

module.exports = new UserController();
