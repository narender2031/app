'use strict';

var assert = require('assert');
var item = require('../item');

function createResponse() {
  return {
    headers: {},
    statusCode: null,
    body: undefined,
    set: function(name, value) {
      this.headers[name] = value;
      return this;
    },
    setHeader: function(name, value) {
      this.headers[name] = value;
      return this;
    },
    status: function(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json: function(body) {
      this.body = body;
      return this;
    },
    send: function(body) {
      this.body = body;
      return this;
    }
  };
}

function runHandler(method) {
  var response = createResponse();
  item.handleGetItem({ method: method }, response);
  return response;
}

function testGetMockItemReturnsExpectedFieldsAndCopies() {
  var firstItem = item.getMockItem();
  var secondItem = item.getMockItem();

  assert.strictEqual(firstItem.id, 'mock-item-001');
  assert.strictEqual(firstItem.name, 'Sample Reward Item');
  assert.strictEqual(firstItem.category, 'rewards');
  assert.strictEqual(firstItem.currency, 'USD');
  assert.strictEqual(firstItem.inStock, true);
  assert.strictEqual(typeof firstItem.description, 'string');
  assert.strictEqual(typeof firstItem.price, 'number');
  assert.strictEqual(typeof firstItem.imageUrl, 'string');
  assert.strictEqual(typeof firstItem.createdAt, 'string');
  assert.strictEqual(typeof firstItem.updatedAt, 'string');

  firstItem.name = 'Changed by a caller';
  assert.strictEqual(secondItem.name, 'Sample Reward Item');
  assert.notStrictEqual(firstItem, secondItem);
}

function testGetReturnsItemJson() {
  var response = runHandler('GET');

  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.headers['Access-Control-Allow-Origin'], '*');
  assert.strictEqual(response.headers['Content-Type'], 'application/json');
  assert.deepStrictEqual(response.body, item.getMockItem());
}

function testNonGetReturnsMethodNotAllowed() {
  var response = runHandler('POST');

  assert.strictEqual(response.statusCode, 405);
  assert.strictEqual(response.headers.Allow, 'GET');
  assert.deepStrictEqual(response.body, {
    error: 'Method Not Allowed'
  });
}

function testOptionsReturnsCorsPreflight() {
  var response = runHandler('OPTIONS');

  assert.strictEqual(response.statusCode, 204);
  assert.strictEqual(response.headers['Access-Control-Allow-Origin'], '*');
  assert.strictEqual(response.headers['Access-Control-Allow-Methods'], 'GET, OPTIONS');
  assert.strictEqual(response.headers['Access-Control-Allow-Headers'], 'Content-Type');
  assert.strictEqual(response.body, '');
}

testGetMockItemReturnsExpectedFieldsAndCopies();
testGetReturnsItemJson();
testNonGetReturnsMethodNotAllowed();
testOptionsReturnsCorsPreflight();

console.log('item tests passed');
