'use strict';

var SAMPLE_ITEM = {
  id: 'mock-item-001',
  name: 'Sample Reward Item',
  description: 'A stable mock item payload for client and integration testing.',
  category: 'rewards',
  price: 12.99,
  currency: 'USD',
  inStock: true,
  imageUrl: 'https://example.com/images/mock-item-001.png',
  createdAt: '2017-08-01T00:00:00.000Z',
  updatedAt: '2017-08-01T00:00:00.000Z'
};

function getMockItem() {
  return Object.assign({}, SAMPLE_ITEM);
}

function setHeader(response, name, value) {
  if (typeof response.set === 'function') {
    response.set(name, value);
    return;
  }

  response.setHeader(name, value);
}

function sendJson(response, statusCode, body) {
  response.status(statusCode).json(body);
}

function handleGetItem(request, response) {
  setHeader(response, 'Access-Control-Allow-Origin', '*');
  setHeader(response, 'Access-Control-Allow-Methods', 'GET, OPTIONS');
  setHeader(response, 'Access-Control-Allow-Headers', 'Content-Type');
  setHeader(response, 'Content-Type', 'application/json');

  if (request.method === 'OPTIONS') {
    response.status(204).send('');
    return;
  }

  if (request.method !== 'GET') {
    setHeader(response, 'Allow', 'GET');
    sendJson(response, 405, {
      error: 'Method Not Allowed'
    });
    return;
  }

  sendJson(response, 200, getMockItem());
}

module.exports = {
  getMockItem: getMockItem,
  handleGetItem: handleGetItem
};
