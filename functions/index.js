var functions = require('firebase-functions');
var item = require('./item');

exports.getItem = functions.https.onRequest(item.handleGetItem);

