var assert = require('assert');
var http = require('http');

var app = require('../app');

var server = app.listen(0, function () {
  var port = server.address().port;

  http.get({
    hostname: '127.0.0.1',
    port: port,
    path: '/users'
  }, function (response) {
    var body = '';

    response.setEncoding('utf8');
    response.on('data', function (chunk) {
      body += chunk;
    });
    response.on('end', function () {
      try {
        assert.strictEqual(response.statusCode, 200);
        assert.ok(/^application\/json/.test(response.headers['content-type']));

        var users = JSON.parse(body);
        assert.ok(Array.isArray(users));
        assert.ok(users.length > 0);

        users.forEach(function (user) {
          assert.strictEqual(typeof user.id, 'number');
          assert.strictEqual(typeof user.name, 'string');
          assert.strictEqual(typeof user.email, 'string');
        });

        assert.ok(users.some(function (user) {
          return user.id === 1 &&
            user.name === 'John Doe' &&
            user.email === 'john.doe@example.com';
        }));

        server.close(function () {
          console.log('GET /users returns mock users');
        });
      } catch (error) {
        server.close(function () {
          throw error;
        });
      }
    });
  }).on('error', function (error) {
    server.close(function () {
      throw error;
    });
  });
});
