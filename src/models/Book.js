const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Заголовок обязателен'],
    minlength: [2, 'Заголовок должен быть не менее 2 символов']
  },
  author: {
    type: String,
    required: [true, 'Автор обязателен'],
    minlength: [2, 'Имя автора должно быть не менее 2 символов']
  },
  year: {
    type: Number,
    required: [true, 'Год выпуска обязателен'],
    min: [0, 'Год не может быть отрицательным']
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  borrowedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Book', bookSchema);