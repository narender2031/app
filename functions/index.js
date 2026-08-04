var functions = require('firebase-functions');
var app = require('./app');

exports.api = functions.https.onRequest(app);

