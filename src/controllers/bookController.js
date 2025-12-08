const Book = require('../models/Book');

exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().select('-__v');
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при получении книг' });
  }
};

exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).select('-__v');
    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при получении книги' });
  }
};

exports.createBook = async (req, res) => {
  try {
    const { title, author, year } = req.body;
    
    if (!title || title.length < 2) {
      return res.status(400).json({ error: 'Заголовок должен быть не менее 2 символов' });
    }
    if (!author || author.length < 2) {
      return res.status(400).json({ error: 'Автор должен быть не менее 2 символов' });
    }
    if (!year || isNaN(year)) {
      return res.status(400).json({ error: 'Год выпуска обязателен и должен быть числом' });
    }
    
    const book = new Book({
      title,
      author,
      year: parseInt(year),
      isAvailable: true
    });
    
    const savedBook = await book.save();
    
    // Возвращаем в формате Postman
    res.status(201).json({
      id: savedBook._id,  // id вместо _id
      title: savedBook.title,
      author: savedBook.author,
      year: savedBook.year,
      isAvailable: savedBook.isAvailable
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при создании книги' });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const { title, author, year, isAvailable } = req.body;
    
    const updateData = {};
    if (title && title.length >= 2) updateData.title = title;
    if (author && author.length >= 2) updateData.author = author;
    if (year && !isNaN(year)) updateData.year = parseInt(year);
    if (typeof isAvailable === 'boolean') updateData.isAvailable = isAvailable;
    
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-__v');
    
    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }
    
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при обновлении книги' });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при удалении книги' });
  }
};