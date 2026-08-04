var assert = require('assert');
var http = require('http');
var app = require('./app');

var server = app.listen(0, function() {
  var address = server.address();
  var options = {
    hostname: '127.0.0.1',
    port: address.port,
    path: '/users',
    method: 'GET'
  };

  var req = http.request(options, function(res) {
    var body = '';

    res.setEncoding('utf8');
    res.on('data', function(chunk) {
      body += chunk;
    });

    res.on('end', function() {
      try {
        assert.strictEqual(res.statusCode, 200);
        assert.ok(/^application\/json/.test(res.headers['content-type']));

        var users = JSON.parse(body);
        assert.ok(Array.isArray(users));
        assert.ok(users.length > 0);
        assert.ok(users[0].id);
        assert.ok(users[0].name);
        assert.ok(users[0].email);
      } catch (err) {
        server.close(function() {
          throw err;
        });
        return;
      }

      server.close(function() {
        console.log('GET /users smoke test passed');
      });
    });
  });

  req.on('error', function(err) {
    server.close(function() {
      throw err;
    });
  });

  req.end();
});
