var assert = require('assert');
var fs = require('fs');
var path = require('path');
var Module = require('module');

var originalLoad = Module._load;

Module._load = function(request, parent, isMain) {
  if (request === 'firebase-functions') {
    return {
      https: {
        onRequest: function(handler) {
          return handler;
        }
      }
    };
  }

  return originalLoad.apply(this, arguments);
};

var functions = require('../index');

Module._load = originalLoad;

assert.strictEqual(typeof functions.users, 'function', 'exports.users should be a function');

var responseBody;
var response = {
  json: function(body) {
    responseBody = body;
    return body;
  }
};

var returned = functions.users({}, response);

assert.strictEqual(returned, responseBody, 'handler should return response.json result');
assert.ok(Array.isArray(responseBody), 'users response should be an array');
assert.strictEqual(responseBody.length, 5, 'users response should contain exactly five users');

var expectedFields = ['age', 'email', 'id', 'name', 'role'];

responseBody.forEach(function(user, index) {
  assert.deepStrictEqual(
    Object.keys(user).sort(),
    expectedFields,
    'user ' + (index + 1) + ' should contain only the expected fields'
  );

  assert.strictEqual(typeof user.id, 'number', 'user id should be a number');
  assert.strictEqual(typeof user.name, 'string', 'user name should be a string');
  assert.strictEqual(typeof user.email, 'string', 'user email should be a string');
  assert.strictEqual(typeof user.age, 'number', 'user age should be a number');
  assert.strictEqual(typeof user.role, 'string', 'user role should be a string');
});

var firebaseConfigPath = path.join(__dirname, '..', '..', 'firebase.json');
var firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));
var rewrites = firebaseConfig.hosting && firebaseConfig.hosting.rewrites;

assert.ok(Array.isArray(rewrites), 'firebase hosting rewrites should be configured');
assert.ok(
  rewrites.some(function(rewrite) {
    return rewrite.source === '/users' && rewrite.function === 'users';
  }),
  'firebase hosting should rewrite /users to the users function'
);

console.log('users smoke test passed');
