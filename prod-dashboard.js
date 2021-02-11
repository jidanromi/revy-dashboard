require('dotenv').config();
const http = require('http');
const express = require('express');
const mysql = require('mysql');
const app = module.exports.app = express();
const {db_display} = require("./config/db_config");
const server = http.createServer(app);
const io = require('socket.io')(server);

app.use(express.static('public'));

app.get('/unitparts', function (req, res) {
    res.sendFile('views/revy/unitparts.html', {root: __dirname});
});

app.get('/doorframe', function (req, res) {
    res.sendFile('views/revy/doorframe.html', {root: __dirname});
});

app.get('/welding_doorframe', function (req, res) {
    res.sendFile('views/revy/welding_doorframe.html', {root: __dirname});
});

app.get('/bodyparts', function (req, res) {
    res.sendFile('views/revy/bodyparts.html', {root: __dirname});
});

app.get('/doorlock', function (req, res) {
    res.sendFile('views/revy/doorlock.html', {root: __dirname});
});

app.get('/welding_doorframe', function (req, res) {
    res.sendFile('views/revy/welding_doorframe.html', {root: __dirname});
});

app.get('/stamping_ctype', function (req, res) {
    res.sendFile('views/revy/stamping_ctype.html', {root: __dirname});
});

app.get('/stamping_ktype', function (req, res) {
    res.sendFile('views/revy/stamping_ktype.html', {root: __dirname});
});

app.get('/stamping_manual', function (req, res) {
    res.sendFile('views/revy/stamping_manual.html', {root: __dirname});
});

app.get('/manufacture', function (req, res) {
    res.sendFile('views/revy/manufacture.html', {root: __dirname});
});

app.get('/injection70', function (req, res) {
    res.sendFile('views/revy/injection_70t.html', {root: __dirname});
});

app.get('/injection280', function (req, res) {
    res.sendFile('views/revy/injection_280t.html', {root: __dirname});
});

app.get('/injection', function (req, res) {
    res.sendFile('views/revy/injection.html', {root: __dirname});
});

app.get('/rollforming', function (req, res) {
    res.sendFile('views/revy/rollforming.html', {root: __dirname});
});

app.get('/lemmon', function (req, res) {
    res.sendFile('views/lemmon/lemmon.html', {root: __dirname});
});

var pool = mysql.createPool(db_display);

setInterval(function () {
    
    pool.getConnection(function(err, connection) {
        if (err) {
        } else {

            connection.query("SELECT prob.work_center, prob.id_ls, problem AS problem_desc, flg_status, \n\
            IFNULL(follower,'-') follower,  problem_duration AS problem_duration_second, CAST(LEFT(TIME(problem_start),5) AS VARCHAR(5)) problem_start,  \n\
            SEC_TO_TIME(problem_duration) AS problem_duration FROM problem prob INNER JOIN master_problem mp ON mp.id_ls = prob.id_ls \n\
            INNER JOIN production_result pr ON pr.wo_number = prob.wo_number AND flg_panel = 1 \n\
            WHERE prob.id_ls IN ('LS4','LS5','LS23','LS24') AND flg_status > 0 ", function (err, result) {

                var tr = '';
                for (var i = 0; i < result.length; i++) {
                    tr += "<tr style='font-weight:600;'>";
                    if(result[i].problem_duration_second >= 7200){
                        tr += "<td style='background:#A72185;color:#ffffff;'>"+result[i].work_center+"</td>";
                    }else{
                        if(result[i].flg_status == 3){
                            tr += "<td style='background:#2F318B;color:#ffffff;'>"+result[i].work_center+"</td>";
                        }else if(result[i].flg_status == 2){
                            tr += "<td style='background:#ec3838;color:#ffffff;'>"+result[i].work_center+"</td>";
                        }else{
                            tr += "<td style='background:#FFF842;color:#403E10;'>"+result[i].work_center+"</td>";
                        }
                    }
                    tr += "<td>"+result[i].problem_start+"</td>";
                    tr += "<td>"+result[i].problem_desc+"</td>";
                    tr += "<td>"+result[i].problem_duration+"</td>";
                    tr += "<td>"+result[i].follower+"</td>";
                    tr += "</tr>";
                }

                io.emit('LINESTOP/DETAIL', tr);
                
            });

            connection.release();

        }
    });

}, 10000);

io.on('connection', function (socket) {
});

server.listen(process.env.PORT, function () {
    console.log('running on: ' + process.env.URL + ':' + process.env.PORT);
});