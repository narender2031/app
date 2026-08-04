var functions = require('firebase-functions');

exports.users = functions.https.onRequest(function(request, response) {
  var users = [
    {
      id: 1,
      name: 'Alice Johnson',
      email: 'alice.johnson@example.com',
      age: 29,
      role: 'admin'
    },
    {
      id: 2,
      name: 'Ben Carter',
      email: 'ben.carter@example.com',
      age: 34,
      role: 'manager'
    },
    {
      id: 3,
      name: 'Carla Gomez',
      email: 'carla.gomez@example.com',
      age: 27,
      role: 'member'
    },
    {
      id: 4,
      name: 'David Lee',
      email: 'david.lee@example.com',
      age: 42,
      role: 'member'
    },
    {
      id: 5,
      name: 'Eva Smith',
      email: 'eva.smith@example.com',
      age: 31,
      role: 'guest'
    }
  ];

  return response.json(users);
});
