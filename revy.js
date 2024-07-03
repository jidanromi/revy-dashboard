require("dotenv").config();
const http = require("http");
const express = require("express");
const mysql = require("mysql");
const app = (module.exports.app = express());
const { db_display } = require("./config/db_config");
const server = http.createServer(app);
const io = require("socket.io")(server);

const mqtt = require("mqtt");
const mqtt_client = mqtt.connect("mqtts://mqtt.aisin-indonesia.co.id:8883", { rejectUnauthorized: false });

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

app.get("/bodyparts", function (req, res) {
  res.sendFile("views/revy/bodyparts.html", { root: __dirname });
});

app.get("/doorlock", function (req, res) {
  res.sendFile("views/revy/doorlock.html", { root: __dirname });
});

app.get("/welding_doorframe", function (req, res) {
  res.sendFile("views/revy/welding_doorframe.html", { root: __dirname });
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

app.get("/lemmon", function (req, res) {
  res.sendFile("views/lemmon/lemmon.html", { root: __dirname });
});

app.get("/lemmoneng", function (req, res) {
  res.sendFile("views/lemmon/lemmon_eng.html", { root: __dirname });
});

var pool = mysql.createPool(db_display);

setInterval(function () {
  pool.getConnection(function (err, connection) {
    if (err) {
    } else {
      connection.query(
        "SELECT prob.id, prob.work_center, prob.id_ls, problem AS problem_desc, flg_status, flg_read, \n\
            CASE flg_status WHEN 1 THEN 'Stand By' WHEN 2 THEN 'Need Followup' ELSE 'On Repair' END AS status, \n\
            IFNULL(follower,'-') follower,  problem_duration AS problem_duration_second, CAST(LEFT(TIME(problem_start),5) AS VARCHAR(5)) problem_start,  \n\
            SEC_TO_TIME(problem_duration) AS problem_duration FROM problem prob INNER JOIN master_problem mp ON mp.id_ls = prob.id_ls \n\
            LEFT JOIN production_result pr ON pr.wo_number = prob.wo_number AND flg_panel = 1 \n\
            WHERE prob.id_ls IN ('LS4','LS5','LS23','LS24') AND flg_status > 0",
        function (err, result) {
          var tr = "";
          var tr_eng = "";
          var message_whatapps = "";
          var flg_read = false;
          for (var i = 0; i < result.length; i++) {
            tr += "<tr style='font-weight:600;'>";
            if (result[i].problem_duration_second >= 7200) {
              tr +=
                "<td style='background:#A72185;color:#ffffff;'>" +
                result[i].work_center +
                "</td>";
            } else {
              if (result[i].flg_status == 3) {
                tr +=
                  "<td style='background:#2F318B;color:#ffffff;'>" +
                  result[i].work_center +
                  "</td>";
              } else if (result[i].flg_status == 2) {
                tr +=
                  "<td style='background:#ec3838;color:#ffffff;'>" +
                  result[i].work_center +
                  "</td>";
              } else {
                tr +=
                  "<td style='background:#FFF842;color:#403E10;'>" +
                  result[i].work_center +
                  "</td>";
              }
            }
            tr += "<td>" + result[i].problem_start + "</td>";
            tr += "<td>" + result[i].problem_desc + "</td>";
            tr += "<td>" + result[i].problem_duration + "</td>";
            tr += "<td>" + result[i].follower + "</td>";
            tr += "</tr>";

            if (result[i].id_ls == "LS4") {
              tr_eng += "<tr style='font-weight:600;'>";
              if (result[i].problem_duration_second >= 7200) {
                tr_eng +=
                  "<td style='background:#A72185;color:#ffffff;'>" +
                  result[i].work_center +
                  "</td>";
              } else {
                if (result[i].flg_status == 3) {
                  tr_eng +=
                    "<td style='background:#2F318B;color:#ffffff;'>" +
                    result[i].work_center +
                    "</td>";
                } else if (result[i].flg_status == 2) {
                  tr_eng +=
                    "<td style='background:#ec3838;color:#ffffff;'>" +
                    result[i].work_center +
                    "</td>";
                } else {
                  tr_eng +=
                    "<td style='background:#FFF842;color:#403E10;'>" +
                    result[i].work_center +
                    "</td>";
                }
              }
              tr_eng += "<td>" + result[i].problem_start + "</td>";
              tr_eng += "<td>" + result[i].problem_desc + "</td>";
              tr_eng += "<td>" + result[i].problem_duration + "</td>";
              tr_eng += "<td>" + result[i].follower + "</td>";
              tr_eng += "</tr>";
            }

            if (result[i].flg_read == 1) {
              message_whatapps +=
                "Work Center : *" +
                result[i].work_center +
                "*\n" +
                "Breakdown Desc. : " +
                result[i].problem_desc +
                "\n" +
                "Status : _" +
                result[i].status +
                "_\n" +
                "Start At : " +
                result[i].problem_start +
                "\n" +
                "Duration : " +
                result[i].problem_duration +
                "\n" +
                "Repaired By : " +
                result[i].follower +
                "\n\n";
              connection.query(
                "UPDATE problem SET flg_read = 0 WHERE id = ?",
                [result[i].id],
                (err) => {}
              );
              flg_read = true;
            }
          }

          // if (flg_read) {
          //   mqtt_client.publish(
          //     "PRODUCTION/DISPLAY/LINESTOP/ALL",
          //     JSON.stringify(message_whatapps)
          //   );
          // }

          io.emit("LINESTOP/DETAIL", tr);
          io.emit("LINESTOP/DETAIL/ENG", tr_eng);
        }
      );

      connection.release();
    }
  });
}, 10000);

io.on("connection", function (socket) {});

server.listen(process.env.PORT, function () {
  console.log("running on: " + process.env.URL + ":" + process.env.PORT);
});
