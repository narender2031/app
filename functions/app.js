var express = require('express');

var app = express();

var mockUsers = [
  {
    id: 1,
    name: 'Ada Lovelace',
    email: 'ada@example.com'
  },
  {
    id: 2,
    name: 'Grace Hopper',
    email: 'grace@example.com'
  },
  {
    id: 3,
    name: 'Katherine Johnson',
    email: 'katherine@example.com'
  }
];

app.get('/users', function(req, res) {
  res.json(mockUsers);
});

module.exports = app;
