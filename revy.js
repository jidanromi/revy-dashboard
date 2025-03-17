require("dotenv").config();

const https = require("https");

const fs = require("fs");
var privateKey = fs.readFileSync(process.env.CERTIFICATE_KEY, "utf8");
var certificate = fs.readFileSync(process.env.CERTIFICATE_CRT, "utf8");
var credentials = { key: privateKey, cert: certificate };

const express = require("express");
const app = (module.exports.app = express());

const server = https.createServer(credentials, app);
const io = require("socket.io")(server, {
  cors: {
    origin: "*",
  },
});

const mqtt = require("mqtt");
const mqtt_client = mqtt.connect(
  "mqtts://" + process.env.MQTT_ADDRESS + ":" + process.env.MQTT_PORT,
  {
    rejectUnauthorized: false,
  }
);

const mysql = require("mysql");
const { db_display } = require("./config/db_config");

app.use(express.static("public"));

app.get("/cluthcover", function (req, res) {
  res.sendFile("views/revy/cluthcover.html", { root: __dirname });
});

app.get("/cluthdisk", function (req, res) {
  res.sendFile("views/revy/cluthdisk.html", { root: __dirname });
});

app.get("/", function (req, res) {
  res.sendFile("views/revy/imani.html", { root: __dirname });
});

app.get("/doorframe", function (req, res) {
  res.sendFile("views/revy/doorframe.html", { root: __dirname });
});

app.get("/welding_doorframe", function (req, res) {
  res.sendFile("views/revy/welding_doorframe.html", { root: __dirname });
});

app.get("/subassy_doorframe", function (req, res) {
  res.sendFile("views/revy/subassy_doorframe.html", { root: __dirname });
});

app.get("/bending_doorframe", function (req, res) {
  res.sendFile("views/revy/bending_doorframe.html", { root: __dirname });
});

app.get("/welding_doorframe", function (req, res) {
  res.sendFile("views/revy/welding_doorframe.html", { root: __dirname });
});

app.get("/bodyparts", function (req, res) {
  res.sendFile("views/revy/bodyparts.html", { root: __dirname });
});

app.get("/doorlock", function (req, res) {
  res.sendFile("views/revy/doorlock.html", { root: __dirname });
});

app.get("/stamping_ctype", function (req, res) {
  res.sendFile("views/revy/stamping_ctype.html", { root: __dirname });
});

app.get("/stamping_ktype", function (req, res) {
  res.sendFile("views/revy/stamping_ktype.html", { root: __dirname });
});

app.get("/stamping_manual", function (req, res) {
  res.sendFile("views/revy/stamping_manual.html", { root: __dirname });
});

app.get("/manufacture", function (req, res) {
  res.sendFile("views/revy/manufacture.html", { root: __dirname });
});

app.get("/injection70", function (req, res) {
  res.sendFile("views/revy/injection_70t.html", { root: __dirname });
});

app.get("/injection280", function (req, res) {
  res.sendFile("views/revy/injection_280t.html", { root: __dirname });
});

app.get("/injection", function (req, res) {
  res.sendFile("views/revy/injection.html", { root: __dirname });
});

app.get("/rollforming", function (req, res) {
  res.sendFile("views/revy/rollforming.html", { root: __dirname });
});

app.get("/machine", function (req, res) {
  res.sendFile("views/linestop/machine_linestop.html", { root: __dirname });
});

app.get("/jig", function (req, res) {
  res.sendFile("views/linestop/jig_linestop.html", { root: __dirname });
});

app.get("/mold", function (req, res) {
  res.sendFile("views/linestop/mold_linestop.html", { root: __dirname });
});

app.get("/dies", function (req, res) {
  res.sendFile("views/linestop/dies_linestop.html", { root: __dirname });
});

app.get("/lemmon", function (req, res) {
  res.sendFile("views/linestop/machine_linestop.html", { root: __dirname });
});

// var pool = mysql.createPool(db_display);

// setInterval(function () {
//   pool.getConnection(function (err, connection) {
//     if (err) {
//     } else {
//       connection.query(
//         "SELECT prob.id, prob.work_center, prob.id_ls, problem AS problem_desc, flg_status, flg_read, flg_breakdown, \n\
//             CASE flg_status WHEN 1 THEN 'Stand By' WHEN 2 THEN 'Need Followup' ELSE 'On Repair' END AS status, \n\
//             IFNULL(follower,'-') follower,  problem_duration AS problem_duration_second, CAST(LEFT(TIME(problem_start),5) AS VARCHAR(5)) problem_start,  \n\
//             SEC_TO_TIME(problem_duration) AS problem_duration, SEC_TO_TIME(waiting_duration) AS waiting_duration, SEC_TO_TIME(repair_duration) AS repair_duration FROM problem prob INNER JOIN master_problem mp ON mp.id_ls = prob.id_ls \n\
//             LEFT JOIN production_result pr ON pr.wo_number = prob.wo_number AND flg_panel = 1 \n\
//             WHERE prob.id_ls IN ('LS4','LS5','LS23','LS24') AND flg_status > 0",
//         function (err, result) {
//           var message_whatapps = "";
//           var add_message_whatapps = "";
//           var bot = 0;

//           for (var i = 0; i < result.length; i++) {
//             prolog_message_whatapps = "";
//             add_message_whatapps = "";

//             if (result[i].flg_status == 2) {
//               prolog_message_whatapps += "⚠️ Terjadi breakdown > 30 menit di Line *"+ result[i].work_center +"*";
//               add_message_whatapps += "Waiting Duration : " + result[i].waiting_duration;
//             }

//             if (result[i].flg_status == 3) {
//               prolog_message_whatapps += "🛠️ Breakdown di Line *"+ result[i].work_center +"* sedang diperbaiki";
//               add_message_whatapps += "Waiting Duration : " + result[i].waiting_duration;
//               add_message_whatapps += "\n" + "Repair Duration : " + result[i].repair_duration;
//               add_message_whatapps += "\n" + "Repaired By : " + result[i].follower;
//             }

//             if (
//               result[i].problem_duration_second >= 1800 &&
//               result[i].flg_status > 1 &&
//               result[i].flg_breakdown == 0 &&
//               result[i].flg_read == 1
//             ) {
//               bot = 1;
//               connection.query(
//                 "UPDATE problem SET flg_breakdown = 1, flg_read = 0 WHERE id = ?",
//                 [result[i].id]
//               );
//             }

//             if (result[i].flg_breakdown == 1 && result[i].flg_read == 1) {
//               bot = 1;
//               connection.query(
//                 "UPDATE problem SET flg_breakdown = 1, flg_read = 0 WHERE id = ?",
//                 [result[i].id]
//               );
//             }

//             if (bot) {
//               message_whatapps +=
//                 prolog_message_whatapps +
//                 "\n\n" +
//                 "Id Number : " +
//                 result[i].id +
//                 "\n" +
//                 "Work Center : *" +
//                 result[i].work_center +
//                 "*\n" +
//                 "Status : *`" +
//                 result[i].status +
//                 "`*\n" +
//                 "Start At : " +
//                 result[i].problem_start +
//                 "\n" +
//                 "Breakdown Desc. : " +
//                 result[i].problem_desc +
//                 "\n" +
//                 "Breakdown Duration : " +
//                 result[i].problem_duration +
//                 "\n" +
//                 add_message_whatapps;

//               mqtt_client.publish(
//                 "/chatbot/sendmessage",
//                 JSON.stringify({
//                   to: "62818118406-1469409159@g.us",
//                   message: message_whatapps,
//                 }),{ retain: false }
//               );

//               bot = 0;
//             }
//           }

//           io.emit("LINESTOP/DETAIL_DATA", result);
//         }
//       );

//       connection.release();
//     }
//   });
// }, process.env.INTERVAL);

io.on("connection", function (socket) {});

server.listen(process.env.PORT, function () {
  console.log("running on: " + process.env.URL + ":" + process.env.PORT);
});
