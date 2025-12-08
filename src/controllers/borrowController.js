const BorrowRecord = require('../models/BorrowRecord');
const Book = require('../models/Book');
const User = require('../models/User');

exports.borrowBook = async (req, res) => {
  try {
    const userId = req.params.userId;
    const bookId = req.body.bookId;
    
    // Проверяем существование пользователя и книги
    const user = await User.findById(userId);
    const book = await Book.findById(bookId);
    
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }
    if (!book.isAvailable) {
      return res.status(400).json({ error: 'Книга уже занята' });
    }
    
    // Создаем запись о выдаче
    const borrowRecord = new BorrowRecord({
      user: userId,
      book: bookId
    });
    
    await borrowRecord.save();
    
    // Обновляем статус книги
    book.isAvailable = false;
    book.borrowedBy = userId;
    await book.save();
    
    // Добавляем книгу к пользователю
    user.borrowedBooks.push(bookId);
    await user.save();
    
    res.status(201).json({
      recordId: borrowRecord._id,
      userId: user._id,
      bookId: book._id,
      message: 'Книга успешно выдана',
      borrowedAt: borrowRecord.borrowedAt
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при выдаче книги' });
  }
};

exports.returnBook = async (req, res) => {
  try {
    const { userId, recordId } = req.params;
    
    // Находим запись о выдаче
    const borrowRecord = await BorrowRecord.findOne({
      _id: recordId,
      user: userId,
      isActive: true
    });
    
    if (!borrowRecord) {
      return res.status(404).json({ error: 'Запись о выдаче не найдена' });
    }
    
    // Обновляем запись о выдаче
    borrowRecord.isActive = false;
    borrowRecord.returnedAt = new Date();
    await borrowRecord.save();
    
    // Обновляем статус книги
    const book = await Book.findById(borrowRecord.book);
    if (book) {
      book.isAvailable = true;
      book.borrowedBy = null;
      await book.save();
    }
    
    // Убираем книгу у пользователя
    await User.findByIdAndUpdate(userId, {
      $pull: { borrowedBooks: borrowRecord.book }
    });
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при возврате книги' });
  }
};

exports.getUserBorrowedBooks = async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Проверяем существование пользователя
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    // Находим все активные записи о выдаче для пользователя
    const borrowRecords = await BorrowRecord.find({
      user: userId,
      isActive: true
    }).populate('book', 'title author year');
    
    // Извлекаем книги из записей
    const borrowedBooks = borrowRecords.map(record => record.book);
    
    res.json(borrowedBooks);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при получении списка книг' });
  }
};