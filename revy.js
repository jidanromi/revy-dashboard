require('dotenv').config();
var http = require('http');
var express = require('express');
var app = module.exports.app = express();
var server = http.createServer(app);
var io = require('socket.io')(server);

app.use(express.static('public'));

app.get('/unitparts', function (req, res) {
    res.sendFile('views/unitparts.html', {root: __dirname});
});

app.get('/doorframe', function (req, res) {
    res.sendFile('views/doorframe.html', {root: __dirname});
});

app.get('/welding_doorframe', function (req, res) {
    res.sendFile('views/welding_doorframe.html', {root: __dirname});
});

app.get('/bodyparts', function (req, res) {
    res.sendFile('views/bodyparts.html', {root: __dirname});
});

app.get('/doorlock', function (req, res) {
    res.sendFile('views/doorlock.html', {root: __dirname});
});

app.get('/welding_doorframe', function (req, res) {
    res.sendFile('views/welding_doorframe.html', {root: __dirname});
});

app.get('/stamping_ctype', function (req, res) {
    res.sendFile('views/stamping_ctype.html', {root: __dirname});
});

app.get('/stamping_ktype', function (req, res) {
    res.sendFile('views/stamping_ktype.html', {root: __dirname});
});

app.get('/stamping_manual', function (req, res) {
    res.sendFile('views/stamping_manual.html', {root: __dirname});
});

app.get('/manufacture', function (req, res) {
    res.sendFile('views/manufacture.html', {root: __dirname});
});

app.get('/injection70', function (req, res) {
    res.sendFile('views/injection_70t.html', {root: __dirname});
});

app.get('/injection280', function (req, res) {
    res.sendFile('views/injection_280t.html', {root: __dirname});
});

app.get('/injection', function (req, res) {
    res.sendFile('views/injection.html', {root: __dirname});
});

app.get('/rollforming', function (req, res) {
    res.sendFile('views/rollforming.html', {root: __dirname});
});

app.get('/lemmon_dashboard', function (req, res) {
    res.sendFile('views/lemmon_dashboard.html', {root: __dirname});
});

app.get('/lemmon_unitparts', function (req, res) {
    res.sendFile('views/lemmon_unitparts.html', {root: __dirname});
});

app.get('/lemmon_manufacture', function (req, res) {
    res.sendFile('views/lemmon_manufacture.html', {root: __dirname});
});

app.get('/lemmon_subassy', function (req, res) {
    res.sendFile('views/lemmon_subassy.html', {root: __dirname});
});

io.on('connection', function (socket) {
});

server.listen(process.env.PORT, function () {
    console.log('running on: ' + process.env.URL + ':' + process.env.PORT);
});