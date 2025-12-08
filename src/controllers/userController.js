const User = require('../models/User');

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-__v');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при получении пользователей' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при получении пользователя' });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, lastName, username, email } = req.body;
    
    // Проверяем обязательные поля
    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Имя должно быть не менее 2 символов' });
    }
    if (!lastName || lastName.length < 2) {
      return res.status(400).json({ error: 'Фамилия должна быть не менее 2 символов' });
    }
    if (!username || username.length < 5) {
      return res.status(400).json({ error: 'Username должен быть не менее 5 символов' });
    }
    
    const user = new User({
      name,
      lastName,
      username,
      email: email || `${username}@example.com`
    });
    
    const savedUser = await user.save();
    
    // Возвращаем ответ в формате, который ожидает Postman
    res.status(201).json({
      id: savedUser._id,  // Используем id вместо _id
      name: savedUser.name,
      lastName: savedUser.lastName,
      username: savedUser.username,
      email: savedUser.email
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Username или email уже существует' });
    }
    res.status(500).json({ error: 'Ошибка при создании пользователя' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { name, lastName, username, email } = req.body;
    
    const updateData = {};
    if (name && name.length >= 2) updateData.name = name;
    if (lastName && lastName.length >= 2) updateData.lastName = lastName;
    if (username && username.length >= 5) updateData.username = username;
    if (email) updateData.email = email;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-__v');
    
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    res.json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Username или email уже существует' });
    }
    res.status(500).json({ error: 'Ошибка при обновлении пользователя' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при удалении пользователя' });
  }
};