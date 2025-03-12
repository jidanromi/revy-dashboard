var gauge_ava_ASHV01;
var gauge_pro_ASHV01;
var gauge_qua_ASHV01;
var gauge_oee_ASHV01;

var gauge_ava_ASIM01;
var gauge_pro_ASIM01;
var gauge_qua_ASIM01;
var gauge_oee_ASIM01;

var gauge_ava_ASIM02;
var gauge_pro_ASIM02;
var gauge_qua_ASIM02;
var gauge_oee_ASIM02;

var gauge_ava_ASIM03;
var gauge_pro_ASIM03;
var gauge_qua_ASIM03;
var gauge_oee_ASIM03;

var gauge_ava_ASIM04;
var gauge_pro_ASIM04;
var gauge_qua_ASIM04;
var gauge_oee_ASIM04;

var gauge_ava_ASCH01;
var gauge_pro_ASCH01;
var gauge_qua_ASCH01;
var gauge_oee_ASCH01;

const mqtt_server = "mqtt.aisin-indonesia.co.id";
const mqtt_port = 8081;

const link_report = "https://ais.aisin-indonesia.co.id/v1/index.php/pes_new/report_prod_date_c/search_prod_entry/";
const link_comment = "https://ais.aisin-indonesia.co.id/v2/index.php/prd/production_comment_c/index";
const link_stream = "https://cctv.aisin-indonesia.co.id/mjpg/";

window.onload = function () {
  ASHV01Subscribe("ASHV01");
  ASIM01Subscribe("ASIM01");
  ASIM02Subscribe("ASIM02");
  ASIM03Subscribe("ASIM03");
  ASIM04Subscribe("ASIM04");
  ASCH01Subscribe("ASCH01");
};

function ASHV01Subscribe(work_center) {
  gauge_ava_ASHV01 = new JustGage({
    id: "availability_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "availability",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_pro_ASHV01 = new JustGage({
    id: "performance_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "performance",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_qua_ASHV01 = new JustGage({
    id: "quality_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "quality",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_oee_ASHV01 = new JustGage({
    id: "oee_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "oee",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  var clientID = work_center + new Date().getTime();
  client_ASHV01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASHV01.onConnectionLost = ASHV01OnConnectionLost;
  client_ASHV01.onMessageArrived = ASHV01OnMessageArrived;
  client_ASHV01.connect({ onSuccess: ASHV01OnSubscribe, useSSL: true });
}

function ASHV01OnSubscribe() {
  client_ASHV01.subscribe("PRODUCTION/ASHV01/DISPLAY/#");
}

function ASHV01OnMessageArrived(message) {
  var res = message.destinationName.split("/");
  var work_center = res[1];
  switch (message.destinationName) {
    case "PRODUCTION/" + work_center + "/DISPLAY/STATUS":
      var data = JSON.parse(message.payloadString);

      $("#line-" + work_center).text(" | " + work_center);
      $("#modal-title-" + work_center).text("DETAIL " + work_center);
      $("#flg-panel-" + work_center).val(data.flg_panel);

      if (data.flg_panel == false) {
        $("#modal-content-" + work_center).hide();
        $("#btn-comment-" + work_center).hide();
        $("#btn-report-perf-" + work_center).hide();
        $("#status-" + work_center).text("");
        $("#img-" + work_center).html("");
        $("#percentage-" + work_center).text("NO PROD");
        $("#shift-" + work_center).text("N O  P R O D U C T I V I T Y");
      } else {
        $("#modal-content-" + work_center).show();
        $("#btn-comment-" + work_center).show();
        $("#btn-report-perf-" + work_center).show();

        var url_report = link_report + data.date.substr(0, 6) + "/" + work_center;
        var url_comment = link_comment;
        var src_image = link_stream + work_center + "/video.mjpg";

        $("#status-" + work_center).text("");
        $("#shift-" + work_center).text(
          "SHIFT " + data.shift + " " + data.shift_type
        );

        $("#img-" + work_center).html('<img src="img/cross.svg"/>');

        $("#live-video-" + work_center).attr("src", src_image);
        $("#btn-report-perf-" + work_center).attr("href", url_report);
        $("#btn-comment-" + work_center).attr("href", url_comment);
        $("#date-" + work_center).text(data.production_date);
        $("#lastman-" + work_center).text(
          data.npk + " - " + data.last_man + " ( " + data.phone + " ) "
        );
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
        $("#target-" + work_center).text(data.target + " Pcs");
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");
        $("#plan-tt-" + work_center).text(data.plan_tt + " Pcs");
        $("#dandori-" + work_center).text(data.total_dandori);

        var jam = [];

        jam[0] = parseInt(data.start_prod);

        var i;
        var mid = 1;
        for (i = 1; i < 12; i++) {
          jam[i] = jam[0] + i;
          if (parseInt(jam[i]) > 24) {
            jam[i] = mid + 0;
            mid++;
          }
        }

        var sequence;
        for (sequence = 1; sequence < 13; sequence++) {
          if (jam[sequence - 1].toString().length == 1) {
            jam[sequence - 1] = "0" + String(jam[sequence - 1]);
          }
          $(".jam" + sequence + "-" + work_center).text(jam[sequence - 1]);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANCT":
      var data = JSON.parse(message.payloadString);
      var img = "";
      var status = "";

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");

        if (data.flg_ls != 1) {
          if (data.percent >= 90) {
            img = '<img src="img/round.svg"/>';
          } else if (data.percent >= 80 && data.percent < 90) {
            img = '<img src="img/triangle.svg"/>';
            status = "NO RECOVERY";
          } else {
            img = '<img src="img/cross.svg"/>';
            status = "NO RECOVERY";
          }

          $("#status-" + work_center).text(status);
          $("#img-" + work_center).html(img);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/SCAN":
      var data = JSON.parse(message.payloadString);

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/REJECT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-tt").text(data.plan_tt + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/COMMENT":
      var data = JSON.parse(message.payloadString);

      var comment = "";
      for (var i in data) {
        comment +=
          "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
          "<div class='media-body'><h5 class='media-heading'><span>" +
          data[i].commenter +
          "</span>" +
          "<span class='pull-right text-muted small vsmall'>" +
          data[i].created_time.substring(0, 2) +
          ":" +
          data[i].created_time.substring(4, 2) +
          "</span></h5>" +
          "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" +
          data[i].comment_message +
          "</i><br>" +
          "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" +
          data[i].corrective_action +
          "</i></h6></div><hr></div>";
      }

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#comment-" + work_center).html(comment);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/CHANGE":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#dandori-" + work_center).text(data.total_dandori);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        if (data.flg_status == 0) {
          $("#half-unit-" + work_center).css("background", "#3d3d3d");
          $("#half-unit-" + work_center).css(
            "background-image",
            "url('../img/sep-half.png')"
          );
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
          $("#status-" + work_center).text("");
        } else {
          if (data.id_ls == "LS14") {
            $("#status-" + work_center).text(data.problem_desc);
            $("#half-unit-" + work_center).css("background", "#2F318B");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          } else {
            $("#status-" + work_center).text(
              "LINE STOP - " + data.problem_desc
            );
            $("#half-unit-" + work_center).css("background", "#EF484F");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          }
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
        }
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP/SUMMARY":
      var data = JSON.parse(message.payloadString);
      for (var x = 0; x < data.length; x++) {
        $("#frekuensi-" + data[x].problem + "-" + work_center).text(
          data[x].frekuensi
        );
        $("#minutes-" + data[x].problem + "-" + work_center).text(
          data[x].problem_total
        );
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTOPERATINGTIME":
      var data = JSON.parse(message.payloadString);
      $("#plant-operating-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDPRODUCTIONTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-production-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/UNPLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#unplanned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIONRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#production-runtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TARGETRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#target-runtime-" + work_center).text(data + " Pcs");
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/AVAILABILITY":
      var data = JSON.parse(message.payloadString);
      gauge_ava_ASHV01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIVITY":
      var data = JSON.parse(message.payloadString);
      gauge_pro_ASHV01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/QUALITY":
      var data = JSON.parse(message.payloadString);
      gauge_qua_ASHV01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/OEE":
      var data = JSON.parse(message.payloadString);
      gauge_oee_ASHV01.refresh(data);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#percentage-" + work_center).text(data + "%");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TIMELINE":
      var data = JSON.parse(message.payloadString);
      $("#timeline-" + work_center).html(data);
      break;
  }
}

function ASHV01OnConnectionLost(responseObject) {
  if (responseObject.errorCode !== 0) {
    console.log(responseObject.errorMessage);
  }
  var clientID = "ASHV01" + new Date().getTime();
  client_ASHV01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASHV01.onConnectionLost = ASHV01OnConnectionLost;
  client_ASHV01.onMessageArrived = ASHV01OnMessageArrived;
  client_ASHV01.connect({ onSuccess: ASHV01OnSubscribe, useSSL: true });
  //location.reload();
}

function ASIM01Subscribe(work_center) {
  gauge_ava_ASIM01 = new JustGage({
    id: "availability_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "availability",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_pro_ASIM01 = new JustGage({
    id: "performance_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "performance",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_qua_ASIM01 = new JustGage({
    id: "quality_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "quality",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_oee_ASIM01 = new JustGage({
    id: "oee_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "oee",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  var clientID = work_center + new Date().getTime();
  client_ASIM01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASIM01.onConnectionLost = ASIM01OnConnectionLost;
  client_ASIM01.onMessageArrived = ASIM01OnMessageArrived;
  client_ASIM01.connect({ onSuccess: ASIM01OnSubscribe, useSSL: true });
}

function ASIM01OnSubscribe() {
  client_ASIM01.subscribe("PRODUCTION/ASIM01/DISPLAY/#");
}

function ASIM01OnMessageArrived(message) {
  var res = message.destinationName.split("/");
  var work_center = res[1];
  switch (message.destinationName) {
    case "PRODUCTION/" + work_center + "/DISPLAY/STATUS":
      var data = JSON.parse(message.payloadString);

      $("#line-" + work_center).text(" | " + work_center);
      $("#modal-title-" + work_center).text("DETAIL " + work_center);
      $("#flg-panel-" + work_center).val(data.flg_panel);

      if (data.flg_panel == false) {
        $("#modal-content-" + work_center).hide();
        $("#btn-comment-" + work_center).hide();
        $("#btn-report-perf-" + work_center).hide();
        $("#status-" + work_center).text("");
        $("#img-" + work_center).html("");
        $("#percentage-" + work_center).text("NO PROD");
        $("#shift-" + work_center).text("N O  P R O D U C T I V I T Y");
      } else {
        $("#modal-content-" + work_center).show();
        $("#btn-comment-" + work_center).show();
        $("#btn-report-perf-" + work_center).show();

        var url_report =
          link_report + data.date.substr(0, 6) + "/" + work_center;
        var url_comment = link_comment;
        var src_image = link_stream + work_center + "/video.mjpg";

        $("#status-" + work_center).text("");
        $("#shift-" + work_center).text(
          "SHIFT " + data.shift + " " + data.shift_type
        );

        $("#img-" + work_center).html('<img src="img/cross.svg"/>');

        $("#live-video-" + work_center).attr("src", src_image);
        $("#btn-report-perf-" + work_center).attr("href", url_report);
        $("#btn-comment-" + work_center).attr("href", url_comment);
        $("#date-" + work_center).text(data.production_date);
        $("#lastman-" + work_center).text(
          data.npk + " - " + data.last_man + " ( " + data.phone + " ) "
        );
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
        $("#target-" + work_center).text(data.target + " Pcs");
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");
        $("#plan-tt-" + work_center).text(data.plan_tt + " Pcs");
        $("#dandori-" + work_center).text(data.total_dandori);

        var jam = [];

        jam[0] = parseInt(data.start_prod);

        var i;
        var mid = 1;
        for (i = 1; i < 12; i++) {
          jam[i] = jam[0] + i;
          if (parseInt(jam[i]) > 24) {
            jam[i] = mid + 0;
            mid++;
          }
        }

        var sequence;
        for (sequence = 1; sequence < 13; sequence++) {
          if (jam[sequence - 1].toString().length == 1) {
            jam[sequence - 1] = "0" + String(jam[sequence - 1]);
          }
          $(".jam" + sequence + "-" + work_center).text(jam[sequence - 1]);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANCT":
      var data = JSON.parse(message.payloadString);
      var img = "";
      var status = "";

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");

        if (data.flg_ls != 1) {
          if (data.percent >= 90) {
            img = '<img src="img/round.svg"/>';
          } else if (data.percent >= 80 && data.percent < 90) {
            img = '<img src="img/triangle.svg"/>';
            status = "NO RECOVERY";
          } else {
            img = '<img src="img/cross.svg"/>';
            status = "NO RECOVERY";
          }

          $("#status-" + work_center).text(status);
          $("#img-" + work_center).html(img);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/SCAN":
      var data = JSON.parse(message.payloadString);

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/REJECT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-tt").text(data.plan_tt + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/COMMENT":
      var data = JSON.parse(message.payloadString);

      var comment = "";
      for (var i in data) {
        comment +=
          "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
          "<div class='media-body'><h5 class='media-heading'><span>" +
          data[i].commenter +
          "</span>" +
          "<span class='pull-right text-muted small vsmall'>" +
          data[i].created_time.substring(0, 2) +
          ":" +
          data[i].created_time.substring(4, 2) +
          "</span></h5>" +
          "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" +
          data[i].comment_message +
          "</i><br>" +
          "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" +
          data[i].corrective_action +
          "</i></h6></div><hr></div>";
      }

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#comment-" + work_center).html(comment);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/CHANGE":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#dandori-" + work_center).text(data.total_dandori);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        if (data.flg_status == 0) {
          $("#half-unit-" + work_center).css("background", "#3d3d3d");
          $("#half-unit-" + work_center).css(
            "background-image",
            "url('../img/sep-half.png')"
          );
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
          $("#status-" + work_center).text("");
        } else {
          if (data.id_ls == "LS14") {
            $("#status-" + work_center).text(data.problem_desc);
            $("#half-unit-" + work_center).css("background", "#2F318B");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          } else {
            $("#status-" + work_center).text(
              "LINE STOP - " + data.problem_desc
            );
            $("#half-unit-" + work_center).css("background", "#EF484F");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          }
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
        }
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP/SUMMARY":
      var data = JSON.parse(message.payloadString);
      for (var x = 0; x < data.length; x++) {
        $("#frekuensi-" + data[x].problem + "-" + work_center).text(
          data[x].frekuensi
        );
        $("#minutes-" + data[x].problem + "-" + work_center).text(
          data[x].problem_total
        );
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTOPERATINGTIME":
      var data = JSON.parse(message.payloadString);
      $("#plant-operating-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDPRODUCTIONTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-production-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/UNPLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#unplanned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIONRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#production-runtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TARGETRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#target-runtime-" + work_center).text(data + " Pcs");
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/AVAILABILITY":
      var data = JSON.parse(message.payloadString);
      gauge_ava_ASIM01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIVITY":
      var data = JSON.parse(message.payloadString);
      gauge_pro_ASIM01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/QUALITY":
      var data = JSON.parse(message.payloadString);
      gauge_qua_ASIM01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/OEE":
      var data = JSON.parse(message.payloadString);
      gauge_oee_ASIM01.refresh(data);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#percentage-" + work_center).text(data + "%");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TIMELINE":
      var data = JSON.parse(message.payloadString);
      $("#timeline-" + work_center).html(data);
      break;
  }
}

function ASIM01OnConnectionLost(responseObject) {
  if (responseObject.errorCode !== 0) {
    console.log(responseObject.errorMessage);
  }
  var clientID = "ASIM01" + new Date().getTime();
  client_ASIM01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASIM01.onConnectionLost = ASIM01OnConnectionLost;
  client_ASIM01.onMessageArrived = ASIM01OnMessageArrived;
  client_ASIM01.connect({ onSuccess: ASIM01OnSubscribe, useSSL: true });
  // location.reload();
}

function ASIM02Subscribe(work_center) {
  gauge_ava_ASIM02 = new JustGage({
    id: "availability_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "availability",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_pro_ASIM02 = new JustGage({
    id: "performance_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "performance",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_qua_ASIM02 = new JustGage({
    id: "quality_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "quality",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_oee_ASIM02 = new JustGage({
    id: "oee_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "oee",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  var clientID = work_center + new Date().getTime();
  client_ASIM02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASIM02.onConnectionLost = ASIM02OnConnectionLost;
  client_ASIM02.onMessageArrived = ASIM02OnMessageArrived;
  client_ASIM02.connect({ onSuccess: ASIM02OnSubscribe, useSSL: true });
}

function ASIM02OnSubscribe() {
  client_ASIM02.subscribe("PRODUCTION/ASIM02/DISPLAY/#");
}

function ASIM02OnMessageArrived(message) {
  var res = message.destinationName.split("/");
  var work_center = res[1];
  switch (message.destinationName) {
    case "PRODUCTION/" + work_center + "/DISPLAY/STATUS":
      var data = JSON.parse(message.payloadString);

      $("#line-" + work_center).text(" | " + work_center);
      $("#modal-title-" + work_center).text("DETAIL " + work_center);
      $("#flg-panel-" + work_center).val(data.flg_panel);

      if (data.flg_panel == false) {
        $("#modal-content-" + work_center).hide();
        $("#btn-comment-" + work_center).hide();
        $("#btn-report-perf-" + work_center).hide();
        $("#status-" + work_center).text("");
        $("#img-" + work_center).html("");
        $("#percentage-" + work_center).text("NO PROD");
        $("#shift-" + work_center).text("N O  P R O D U C T I V I T Y");
      } else {
        $("#modal-content-" + work_center).show();
        $("#btn-comment-" + work_center).show();
        $("#btn-report-perf-" + work_center).show();

        var url_report =
          link_report + data.date.substr(0, 6) + "/" + work_center;
        var url_comment = link_comment;
        var src_image = link_stream + work_center + "/video.mjpg";

        $("#status-" + work_center).text("");
        $("#shift-" + work_center).text(
          "SHIFT " + data.shift + " " + data.shift_type
        );

        $("#img-" + work_center).html('<img src="img/cross.svg"/>');

        $("#live-video-" + work_center).attr("src", src_image);
        $("#btn-report-perf-" + work_center).attr("href", url_report);
        $("#btn-comment-" + work_center).attr("href", url_comment);
        $("#date-" + work_center).text(data.production_date);
        $("#lastman-" + work_center).text(
          data.npk + " - " + data.last_man + " ( " + data.phone + " ) "
        );
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
        $("#target-" + work_center).text(data.target + " Pcs");
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");
        $("#plan-tt-" + work_center).text(data.plan_tt + " Pcs");
        $("#dandori-" + work_center).text(data.total_dandori);

        var jam = [];

        jam[0] = parseInt(data.start_prod);

        var i;
        var mid = 1;
        for (i = 1; i < 12; i++) {
          jam[i] = jam[0] + i;
          if (parseInt(jam[i]) > 24) {
            jam[i] = mid + 0;
            mid++;
          }
        }

        var sequence;
        for (sequence = 1; sequence < 13; sequence++) {
          if (jam[sequence - 1].toString().length == 1) {
            jam[sequence - 1] = "0" + String(jam[sequence - 1]);
          }
          $(".jam" + sequence + "-" + work_center).text(jam[sequence - 1]);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANCT":
      var data = JSON.parse(message.payloadString);
      var img = "";
      var status = "";

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");

        if (data.flg_ls != 1) {
          if (data.percent >= 90) {
            img = '<img src="img/round.svg"/>';
          } else if (data.percent >= 80 && data.percent < 90) {
            img = '<img src="img/triangle.svg"/>';
            status = "NO RECOVERY";
          } else {
            img = '<img src="img/cross.svg"/>';
            status = "NO RECOVERY";
          }

          $("#status-" + work_center).text(status);
          $("#img-" + work_center).html(img);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/SCAN":
      var data = JSON.parse(message.payloadString);

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/REJECT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-tt").text(data.plan_tt + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/COMMENT":
      var data = JSON.parse(message.payloadString);

      var comment = "";
      for (var i in data) {
        comment +=
          "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
          "<div class='media-body'><h5 class='media-heading'><span>" +
          data[i].commenter +
          "</span>" +
          "<span class='pull-right text-muted small vsmall'>" +
          data[i].created_time.substring(0, 2) +
          ":" +
          data[i].created_time.substring(4, 2) +
          "</span></h5>" +
          "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" +
          data[i].comment_message +
          "</i><br>" +
          "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" +
          data[i].corrective_action +
          "</i></h6></div><hr></div>";
      }

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#comment-" + work_center).html(comment);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/CHANGE":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#dandori-" + work_center).text(data.total_dandori);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        if (data.flg_status == 0) {
          $("#half-unit-" + work_center).css("background", "#3d3d3d");
          $("#half-unit-" + work_center).css(
            "background-image",
            "url('../img/sep-half.png')"
          );
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
          $("#status-" + work_center).text("");
        } else {
          if (data.id_ls == "LS14") {
            $("#status-" + work_center).text(data.problem_desc);
            $("#half-unit-" + work_center).css("background", "#2F318B");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          } else {
            $("#status-" + work_center).text(
              "LINE STOP - " + data.problem_desc
            );
            $("#half-unit-" + work_center).css("background", "#EF484F");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          }
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
        }
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP/SUMMARY":
      var data = JSON.parse(message.payloadString);
      for (var x = 0; x < data.length; x++) {
        $("#frekuensi-" + data[x].problem + "-" + work_center).text(
          data[x].frekuensi
        );
        $("#minutes-" + data[x].problem + "-" + work_center).text(
          data[x].problem_total
        );
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTOPERATINGTIME":
      var data = JSON.parse(message.payloadString);
      $("#plant-operating-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDPRODUCTIONTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-production-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/UNPLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#unplanned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIONRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#production-runtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TARGETRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#target-runtime-" + work_center).text(data + " Pcs");
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/AVAILABILITY":
      var data = JSON.parse(message.payloadString);
      gauge_ava_ASIM02.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIVITY":
      var data = JSON.parse(message.payloadString);
      gauge_pro_ASIM02.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/QUALITY":
      var data = JSON.parse(message.payloadString);
      gauge_qua_ASIM02.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/OEE":
      var data = JSON.parse(message.payloadString);
      gauge_oee_ASIM02.refresh(data);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#percentage-" + work_center).text(data + "%");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TIMELINE":
      var data = JSON.parse(message.payloadString);
      $("#timeline-" + work_center).html(data);
      break;
  }
}

function ASIM02OnConnectionLost(responseObject) {
  if (responseObject.errorCode !== 0) {
    console.log(responseObject.errorMessage);
  }
  var clientID = "ASIM02" + new Date().getTime();
  client_ASIM02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASIM02.onConnectionLost = ASIM02OnConnectionLost;
  client_ASIM02.onMessageArrived = ASIM02OnMessageArrived;
  client_ASIM02.connect({ onSuccess: ASIM02OnSubscribe, useSSL: true });
  // location.reload();
}

function ASIM03Subscribe(work_center) {
  gauge_ava_ASIM03 = new JustGage({
    id: "availability_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "availability",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_pro_ASIM03 = new JustGage({
    id: "performance_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "performance",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_qua_ASIM03 = new JustGage({
    id: "quality_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "quality",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_oee_ASIM03 = new JustGage({
    id: "oee_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "oee",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  var clientID = work_center + new Date().getTime();
  client_ASIM03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASIM03.onConnectionLost = ASIM03OnConnectionLost;
  client_ASIM03.onMessageArrived = ASIM03OnMessageArrived;
  client_ASIM03.connect({ onSuccess: ASIM03OnSubscribe, useSSL: true });
}

function ASIM03OnSubscribe() {
  // message = new Paho.MQTT.Message(JSON.stringify({topic: "PRODUCTION/ASIM03/DISPLAY/BGJOB", status: "connected mqtt"}));
  // message.destinationName = 'PRODUCTION/ASIM03/DISPLAY/BGJOB';
  // message.retained = false;
  // message.qos = 0;
  // client_ASIM03.send(message);

  client_ASIM03.subscribe("PRODUCTION/ASIM03/DISPLAY/#");
}

function ASIM03OnMessageArrived(message) {
  var res = message.destinationName.split("/");
  var work_center = res[1];
  switch (message.destinationName) {
    case "PRODUCTION/" + work_center + "/DISPLAY/STATUS":
      var data = JSON.parse(message.payloadString);

      $("#line-" + work_center).text(" | " + work_center);
      $("#modal-title-" + work_center).text("DETAIL " + work_center);
      $("#flg-panel-" + work_center).val(data.flg_panel);

      if (data.flg_panel == false) {
        $("#modal-content-" + work_center).hide();
        $("#btn-comment-" + work_center).hide();
        $("#btn-report-perf-" + work_center).hide();
        $("#status-" + work_center).text("");
        $("#img-" + work_center).html("");
        $("#percentage-" + work_center).text("NO PROD");
        $("#shift-" + work_center).text("N O  P R O D U C T I V I T Y");
      } else {
        $("#modal-content-" + work_center).show();
        $("#btn-comment-" + work_center).show();
        $("#btn-report-perf-" + work_center).show();

        var url_report =
          link_report + data.date.substr(0, 6) + "/" + work_center;
        var url_comment = link_comment;
        var src_image = link_stream + work_center + "/video.mjpg";

        $("#status-" + work_center).text("");
        $("#shift-" + work_center).text(
          "SHIFT " + data.shift + " " + data.shift_type
        );

        $("#img-" + work_center).html('<img src="img/cross.svg"/>');

        $("#live-video-" + work_center).attr("src", src_image);
        $("#btn-report-perf-" + work_center).attr("href", url_report);
        $("#btn-comment-" + work_center).attr("href", url_comment);
        $("#date-" + work_center).text(data.production_date);
        $("#lastman-" + work_center).text(
          data.npk + " - " + data.last_man + " ( " + data.phone + " ) "
        );
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
        $("#target-" + work_center).text(data.target + " Pcs");
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");
        $("#plan-tt-" + work_center).text(data.plan_tt + " Pcs");
        $("#dandori-" + work_center).text(data.total_dandori);

        var jam = [];

        jam[0] = parseInt(data.start_prod);

        var i;
        var mid = 1;
        for (i = 1; i < 12; i++) {
          jam[i] = jam[0] + i;
          if (parseInt(jam[i]) > 24) {
            jam[i] = mid + 0;
            mid++;
          }
        }

        var sequence;
        for (sequence = 1; sequence < 13; sequence++) {
          if (jam[sequence - 1].toString().length == 1) {
            jam[sequence - 1] = "0" + String(jam[sequence - 1]);
          }
          $(".jam" + sequence + "-" + work_center).text(jam[sequence - 1]);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANCT":
      var data = JSON.parse(message.payloadString);
      var img = "";
      var status = "";

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");

        if (data.flg_ls != 1) {
          if (data.percent >= 90) {
            img = '<img src="img/round.svg"/>';
          } else if (data.percent >= 80 && data.percent < 90) {
            img = '<img src="img/triangle.svg"/>';
            status = "NO RECOVERY";
          } else {
            img = '<img src="img/cross.svg"/>';
            status = "NO RECOVERY";
          }

          $("#status-" + work_center).text(status);
          $("#img-" + work_center).html(img);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/SCAN":
      var data = JSON.parse(message.payloadString);

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/REJECT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-tt").text(data.plan_tt + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/COMMENT":
      var data = JSON.parse(message.payloadString);

      var comment = "";
      for (var i in data) {
        comment +=
          "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
          "<div class='media-body'><h5 class='media-heading'><span>" +
          data[i].commenter +
          "</span>" +
          "<span class='pull-right text-muted small vsmall'>" +
          data[i].created_time.substring(0, 2) +
          ":" +
          data[i].created_time.substring(4, 2) +
          "</span></h5>" +
          "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" +
          data[i].comment_message +
          "</i><br>" +
          "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" +
          data[i].corrective_action +
          "</i></h6></div><hr></div>";
      }

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#comment-" + work_center).html(comment);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/CHANGE":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#dandori-" + work_center).text(data.total_dandori);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        if (data.flg_status == 0) {
          $("#half-unit-" + work_center).css("background", "#3d3d3d");
          $("#half-unit-" + work_center).css(
            "background-image",
            "url('../img/sep-half.png')"
          );
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
          $("#status-" + work_center).text("");
        } else {
          if (data.id_ls == "LS14") {
            $("#status-" + work_center).text(data.problem_desc);
            $("#half-unit-" + work_center).css("background", "#2F318B");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          } else {
            $("#status-" + work_center).text(
              "LINE STOP - " + data.problem_desc
            );
            $("#half-unit-" + work_center).css("background", "#EF484F");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          }
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
        }
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP/SUMMARY":
      var data = JSON.parse(message.payloadString);
      for (var x = 0; x < data.length; x++) {
        $("#frekuensi-" + data[x].problem + "-" + work_center).text(
          data[x].frekuensi
        );
        $("#minutes-" + data[x].problem + "-" + work_center).text(
          data[x].problem_total
        );
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTOPERATINGTIME":
      var data = JSON.parse(message.payloadString);
      $("#plant-operating-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDPRODUCTIONTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-production-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/UNPLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#unplanned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIONRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#production-runtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TARGETRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#target-runtime-" + work_center).text(data + " Pcs");
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/AVAILABILITY":
      var data = JSON.parse(message.payloadString);
      gauge_ava_ASIM03.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIVITY":
      var data = JSON.parse(message.payloadString);
      gauge_pro_ASIM03.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/QUALITY":
      var data = JSON.parse(message.payloadString);
      gauge_qua_ASIM03.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/OEE":
      var data = JSON.parse(message.payloadString);
      gauge_oee_ASIM03.refresh(data);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#percentage-" + work_center).text(data + "%");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TIMELINE":
      var data = JSON.parse(message.payloadString);
      $("#timeline-" + work_center).html(data);
      break;
  }
}

function ASIM03OnConnectionLost(responseObject) {
  if (responseObject.errorCode !== 0) {
    console.log(responseObject.errorMessage);
  }
  var clientID = "ASIM03" + new Date().getTime();
  client_ASIM03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASIM03.onConnectionLost = ASIM03OnConnectionLost;
  client_ASIM03.onMessageArrived = ASIM03OnMessageArrived;
  client_ASIM03.connect({ onSuccess: ASIM03OnSubscribe, useSSL: true });
  // location.reload();
}

function ASIM04Subscribe(work_center) {
  gauge_ava_ASIM04 = new JustGage({
    id: "availability_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "availability",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_pro_ASIM04 = new JustGage({
    id: "performance_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "performance",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_qua_ASIM04 = new JustGage({
    id: "quality_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "quality",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_oee_ASIM04 = new JustGage({
    id: "oee_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "oee",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  var clientID = work_center + new Date().getTime();
  client_ASIM04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASIM04.onConnectionLost = ASIM04OnConnectionLost;
  client_ASIM04.onMessageArrived = ASIM04OnMessageArrived;
  client_ASIM04.connect({ onSuccess: ASIM04OnSubscribe, useSSL: true });
}

function ASIM04OnSubscribe() {
  client_ASIM04.subscribe("PRODUCTION/ASIM04/DISPLAY/#");
}

function ASIM04OnMessageArrived(message) {
  var res = message.destinationName.split("/");
  var work_center = res[1];
  switch (message.destinationName) {
    case "PRODUCTION/" + work_center + "/DISPLAY/STATUS":
      var data = JSON.parse(message.payloadString);

      $("#line-" + work_center).text(" | " + work_center);
      $("#modal-title-" + work_center).text("DETAIL " + work_center);
      $("#flg-panel-" + work_center).val(data.flg_panel);

      if (data.flg_panel == false) {
        $("#modal-content-" + work_center).hide();
        $("#btn-comment-" + work_center).hide();
        $("#btn-report-perf-" + work_center).hide();
        $("#status-" + work_center).text("");
        $("#img-" + work_center).html("");
        $("#percentage-" + work_center).text("NO PROD");
        $("#shift-" + work_center).text("N O  P R O D U C T I V I T Y");
      } else {
        $("#modal-content-" + work_center).show();
        $("#btn-comment-" + work_center).show();
        $("#btn-report-perf-" + work_center).show();

        var url_report =
          link_report + data.date.substr(0, 6) + "/" + work_center;
        var url_comment = link_comment;
        var src_image = link_stream + work_center + "/video.mjpg";

        $("#status-" + work_center).text("");
        $("#shift-" + work_center).text(
          "SHIFT " + data.shift + " " + data.shift_type
        );

        $("#img-" + work_center).html('<img src="img/cross.svg"/>');

        $("#live-video-" + work_center).attr("src", src_image);
        $("#btn-report-perf-" + work_center).attr("href", url_report);
        $("#btn-comment-" + work_center).attr("href", url_comment);
        $("#date-" + work_center).text(data.production_date);
        $("#lastman-" + work_center).text(
          data.npk + " - " + data.last_man + " ( " + data.phone + " ) "
        );
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
        $("#target-" + work_center).text(data.target + " Pcs");
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");
        $("#plan-tt-" + work_center).text(data.plan_tt + " Pcs");
        $("#dandori-" + work_center).text(data.total_dandori);

        var jam = [];

        jam[0] = parseInt(data.start_prod);

        var i;
        var mid = 1;
        for (i = 1; i < 12; i++) {
          jam[i] = jam[0] + i;
          if (parseInt(jam[i]) > 24) {
            jam[i] = mid + 0;
            mid++;
          }
        }

        var sequence;
        for (sequence = 1; sequence < 13; sequence++) {
          if (jam[sequence - 1].toString().length == 1) {
            jam[sequence - 1] = "0" + String(jam[sequence - 1]);
          }
          $(".jam" + sequence + "-" + work_center).text(jam[sequence - 1]);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANCT":
      var data = JSON.parse(message.payloadString);
      var img = "";
      var status = "";

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");

        if (data.flg_ls != 1) {
          if (data.percent >= 90) {
            img = '<img src="img/round.svg"/>';
          } else if (data.percent >= 80 && data.percent < 90) {
            img = '<img src="img/triangle.svg"/>';
            status = "NO RECOVERY";
          } else {
            img = '<img src="img/cross.svg"/>';
            status = "NO RECOVERY";
          }

          $("#status-" + work_center).text(status);
          $("#img-" + work_center).html(img);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/SCAN":
      var data = JSON.parse(message.payloadString);

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/REJECT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-tt").text(data.plan_tt + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/COMMENT":
      var data = JSON.parse(message.payloadString);

      var comment = "";
      for (var i in data) {
        comment +=
          "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
          "<div class='media-body'><h5 class='media-heading'><span>" +
          data[i].commenter +
          "</span>" +
          "<span class='pull-right text-muted small vsmall'>" +
          data[i].created_time.substring(0, 2) +
          ":" +
          data[i].created_time.substring(4, 2) +
          "</span></h5>" +
          "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" +
          data[i].comment_message +
          "</i><br>" +
          "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" +
          data[i].corrective_action +
          "</i></h6></div><hr></div>";
      }

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#comment-" + work_center).html(comment);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/CHANGE":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#dandori-" + work_center).text(data.total_dandori);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        if (data.flg_status == 0) {
          $("#half-unit-" + work_center).css("background", "#3d3d3d");
          $("#half-unit-" + work_center).css(
            "background-image",
            "url('../img/sep-half.png')"
          );
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
          $("#status-" + work_center).text("");
        } else {
          if (data.id_ls == "LS14") {
            $("#status-" + work_center).text(data.problem_desc);
            $("#half-unit-" + work_center).css("background", "#2F318B");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          } else {
            $("#status-" + work_center).text(
              "LINE STOP - " + data.problem_desc
            );
            $("#half-unit-" + work_center).css("background", "#EF484F");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          }
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
        }
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP/SUMMARY":
      var data = JSON.parse(message.payloadString);
      for (var x = 0; x < data.length; x++) {
        $("#frekuensi-" + data[x].problem + "-" + work_center).text(
          data[x].frekuensi
        );
        $("#minutes-" + data[x].problem + "-" + work_center).text(
          data[x].problem_total
        );
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTOPERATINGTIME":
      var data = JSON.parse(message.payloadString);
      $("#plant-operating-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDPRODUCTIONTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-production-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/UNPLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#unplanned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIONRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#production-runtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TARGETRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#target-runtime-" + work_center).text(data + " Pcs");
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/AVAILABILITY":
      var data = JSON.parse(message.payloadString);
      gauge_ava_ASIM04.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIVITY":
      var data = JSON.parse(message.payloadString);
      gauge_pro_ASIM04.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/QUALITY":
      var data = JSON.parse(message.payloadString);
      gauge_qua_ASIM04.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/OEE":
      var data = JSON.parse(message.payloadString);
      gauge_oee_ASIM04.refresh(data);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#percentage-" + work_center).text(data + "%");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TIMELINE":
      var data = JSON.parse(message.payloadString);
      $("#timeline-" + work_center).html(data);
      break;
  }
}

function ASIM04OnConnectionLost(responseObject) {
  if (responseObject.errorCode !== 0) {
    console.log(responseObject.errorMessage);
  }
  var clientID = "ASIM04" + new Date().getTime();
  client_ASIM04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASIM04.onConnectionLost = ASIM04OnConnectionLost;
  client_ASIM04.onMessageArrived = ASIM04OnMessageArrived;
  client_ASIM04.connect({ onSuccess: ASIM04OnSubscribe, useSSL: true });
  // location.reload();
}


function ASCH01Subscribe(work_center) {
  gauge_ava_ASCH01 = new JustGage({
    id: "availability_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "availability",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_pro_ASCH01 = new JustGage({
    id: "performance_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "performance",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_qua_ASCH01 = new JustGage({
    id: "quality_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "quality",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  gauge_oee_ASCH01 = new JustGage({
    id: "oee_" + work_center,
    value: 0,
    min: 0,
    max: 100,
    label: "oee",
    valueFontColor: "#010101",
    levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
    textRenderer: (v) => {
      return v + "%";
    },
  });

  var clientID = work_center + new Date().getTime();
  client_ASCH01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASCH01.onConnectionLost = ASCH01OnConnectionLost;
  client_ASCH01.onMessageArrived = ASCH01OnMessageArrived;
  client_ASCH01.connect({ onSuccess: ASCH01OnSubscribe, useSSL: true });
}

function ASCH01OnSubscribe() {
  client_ASCH01.subscribe("PRODUCTION/ASCH01/DISPLAY/#");
}

function ASCH01OnMessageArrived(message) {
  var res = message.destinationName.split("/");
  var work_center = res[1];
  switch (message.destinationName) {
    case "PRODUCTION/" + work_center + "/DISPLAY/STATUS":
      var data = JSON.parse(message.payloadString);

      $("#line-" + work_center).text(" | " + work_center);
      $("#modal-title-" + work_center).text("DETAIL " + work_center);
      $("#flg-panel-" + work_center).val(data.flg_panel);

      if (data.flg_panel == false) {
        $("#modal-content-" + work_center).hide();
        $("#btn-comment-" + work_center).hide();
        $("#btn-report-perf-" + work_center).hide();
        $("#status-" + work_center).text("");
        $("#img-" + work_center).html("");
        $("#percentage-" + work_center).text("NO PROD");
        $("#shift-" + work_center).text("N O  P R O D U C T I V I T Y");
      } else {
        $("#modal-content-" + work_center).show();
        $("#btn-comment-" + work_center).show();
        $("#btn-report-perf-" + work_center).show();

        var url_report =
          link_report + data.date.substr(0, 6) + "/" + work_center;
        var url_comment = link_comment;
        var src_image = link_stream + work_center + "/video.mjpg";

        $("#status-" + work_center).text("");
        $("#shift-" + work_center).text(
          "SHIFT " + data.shift + " " + data.shift_type
        );

        $("#img-" + work_center).html('<img src="img/cross.svg"/>');

        $("#live-video-" + work_center).attr("src", src_image);
        $("#btn-report-perf-" + work_center).attr("href", url_report);
        $("#btn-comment-" + work_center).attr("href", url_comment);
        $("#date-" + work_center).text(data.production_date);
        $("#lastman-" + work_center).text(
          data.npk + " - " + data.last_man + " ( " + data.phone + " ) "
        );
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
        $("#target-" + work_center).text(data.target + " Pcs");
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");
        $("#plan-tt-" + work_center).text(data.plan_tt + " Pcs");
        $("#dandori-" + work_center).text(data.total_dandori);

        var jam = [];

        jam[0] = parseInt(data.start_prod);

        var i;
        var mid = 1;
        for (i = 1; i < 12; i++) {
          jam[i] = jam[0] + i;
          if (parseInt(jam[i]) > 24) {
            jam[i] = mid + 0;
            mid++;
          }
        }

        var sequence;
        for (sequence = 1; sequence < 13; sequence++) {
          if (jam[sequence - 1].toString().length == 1) {
            jam[sequence - 1] = "0" + String(jam[sequence - 1]);
          }
          $(".jam" + sequence + "-" + work_center).text(jam[sequence - 1]);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANCT":
      var data = JSON.parse(message.payloadString);
      var img = "";
      var status = "";

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-ct-" + work_center).text(data.plan_ct + " Pcs");

        if (data.flg_ls != 1) {
          if (data.percent >= 90) {
            img = '<img src="img/round.svg"/>';
          } else if (data.percent >= 80 && data.percent < 90) {
            img = '<img src="img/triangle.svg"/>';
            status = "NO RECOVERY";
          } else {
            img = '<img src="img/cross.svg"/>';
            status = "NO RECOVERY";
          }

          $("#status-" + work_center).text(status);
          $("#img-" + work_center).html(img);
        }
      }

      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/SCAN":
      var data = JSON.parse(message.payloadString);

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ok-" + work_center).text(data.total_ok + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/REJECT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#total-ng-" + work_center).text(data.total_ng + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTT":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#plan-tt").text(data.plan_tt + " Pcs");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/COMMENT":
      var data = JSON.parse(message.payloadString);

      var comment = "";
      for (var i in data) {
        comment +=
          "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
          "<div class='media-body'><h5 class='media-heading'><span>" +
          data[i].commenter +
          "</span>" +
          "<span class='pull-right text-muted small vsmall'>" +
          data[i].created_time.substring(0, 2) +
          ":" +
          data[i].created_time.substring(4, 2) +
          "</span></h5>" +
          "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" +
          data[i].comment_message +
          "</i><br>" +
          "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" +
          data[i].corrective_action +
          "</i></h6></div><hr></div>";
      }

      if ($("#flg-panel-" + work_center).val() == true) {
        $("#comment-" + work_center).html(comment);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/CHANGE":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#part-name-" + work_center).text(data.part_name);
        $("#part-no-" + work_center).text(data.part_no);
        $("#back-no-" + work_center).text(data.back_no);
        $("#mp-" + work_center).text(data.man_power + " MP");
        $("#ct-" + work_center).text(data.cycle_time + " s");
        $("#tt-" + work_center).text(data.takt_time + " s");
        $("#dandori-" + work_center).text(data.total_dandori);
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP":
      var data = JSON.parse(message.payloadString);
      if ($("#flg-panel-" + work_center).val() == true) {
        if (data.flg_status == 0) {
          $("#half-unit-" + work_center).css("background", "#3d3d3d");
          $("#half-unit-" + work_center).css(
            "background-image",
            "url('../img/sep-half.png')"
          );
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
          $("#status-" + work_center).text("");
        } else {
          if (data.id_ls == "LS14") {
            $("#status-" + work_center).text(data.problem_desc);
            $("#half-unit-" + work_center).css("background", "#2F318B");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          } else {
            $("#status-" + work_center).text(
              "LINE STOP - " + data.problem_desc
            );
            $("#half-unit-" + work_center).css("background", "#EF484F");
            $("#half-unit-" + work_center).css(
              "background-image",
              "url('../img/sep-half.png')"
            );
          }
          $("#img-" + work_center).html('<img src="img/cross.svg"/>');
        }
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/LINESTOP/SUMMARY":
      var data = JSON.parse(message.payloadString);
      for (var x = 0; x < data.length; x++) {
        $("#frekuensi-" + data[x].problem + "-" + work_center).text(
          data[x].frekuensi
        );
        $("#minutes-" + data[x].problem + "-" + work_center).text(
          data[x].problem_total
        );
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANTOPERATINGTIME":
      var data = JSON.parse(message.payloadString);
      $("#plant-operating-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PLANNEDPRODUCTIONTIME":
      var data = JSON.parse(message.payloadString);
      $("#planned-production-time-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/UNPLANNEDDOWNTIME":
      var data = JSON.parse(message.payloadString);
      $("#unplanned-downtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIONRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#production-runtime-" + work_center).text(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TARGETRUNTIME":
      var data = JSON.parse(message.payloadString);
      $("#target-runtime-" + work_center).text(data + " Pcs");
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/AVAILABILITY":
      var data = JSON.parse(message.payloadString);
      gauge_ava_ASCH01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/PRODUCTIVITY":
      var data = JSON.parse(message.payloadString);
      gauge_pro_ASCH01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/QUALITY":
      var data = JSON.parse(message.payloadString);
      gauge_qua_ASCH01.refresh(data);
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/OEE":
      var data = JSON.parse(message.payloadString);
      gauge_oee_ASCH01.refresh(data);
      if ($("#flg-panel-" + work_center).val() == true) {
        $("#percentage-" + work_center).text(data + "%");
      }
      break;
    case "PRODUCTION/" + work_center + "/DISPLAY/TIMELINE":
      var data = JSON.parse(message.payloadString);
      $("#timeline-" + work_center).html(data);
      break;
  }
}

function ASCH01OnConnectionLost(responseObject) {
  if (responseObject.errorCode !== 0) {
    console.log(responseObject.errorMessage);
  }
  var clientID = "ASCH01" + new Date().getTime();
  client_ASCH01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
  client_ASCH01.onConnectionLost = ASCH01OnConnectionLost;
  client_ASCH01.onMessageArrived = ASCH01OnMessageArrived;
  client_ASCH01.connect({ onSuccess: ASCH01OnSubscribe, useSSL: true });
  // location.reload();
}