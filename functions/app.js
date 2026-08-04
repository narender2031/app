var express = require('express');

var app = express();

var mockUsers = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com'
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@example.com'
  }
];

app.get('/users', function (request, response) {
  response.json(mockUsers);
});

module.exports = app;
