var gauge_ava_ASDL12;
var gauge_pro_ASDL12;
var gauge_qua_ASDL12;
var gauge_oee_ASDL12;

var gauge_ava_ASDL03;
var gauge_pro_ASDL03;
var gauge_qua_ASDL03;
var gauge_oee_ASDL03;

var gauge_ava_ASDL04;
var gauge_pro_ASDL04;
var gauge_qua_ASDL04;
var gauge_oee_ASDL04;

var gauge_ava_ASDL05;
var gauge_pro_ASDL05;
var gauge_qua_ASDL05;
var gauge_oee_ASDL05;

var gauge_ava_ASDL06;
var gauge_pro_ASDL06;
var gauge_qua_ASDL06;
var gauge_oee_ASDL06;

var gauge_ava_ASDL07;
var gauge_pro_ASDL07;
var gauge_qua_ASDL07;
var gauge_oee_ASDL07;

var gauge_ava_ASDL08;
var gauge_pro_ASDL08;
var gauge_qua_ASDL08;
var gauge_oee_ASDL08;

var gauge_ava_ASDL09;
var gauge_pro_ASDL09;
var gauge_qua_ASDL09;
var gauge_oee_ASDL09;

var gauge_ava_ASDL10;
var gauge_pro_ASDL10;
var gauge_qua_ASDL10;
var gauge_oee_ASDL10;

const mqtt_server = "mqtt.aisin-indonesia.co.id";
const mqtt_port = 8081;

const link_report = 'https://ais.aisin-indonesia.co.id/v1/index.php/pes_new/report_prod_date_c/search_prod_entry/';
const link_comment= 'https://ais.aisin-indonesia.co.id/v1/index.php/prd/production_comment_c/create_comment/';
const link_stream = 'https://10.8.8.221:81/mjpg/';

window.onload = function() {
    ASDL12Subscribe('ASDL12');
    ASDL06Subscribe('ASDL06');
    ASDL03Subscribe('ASDL03');
    ASDL04Subscribe('ASDL04');
    ASDL05Subscribe('ASDL05');
    ASDL07Subscribe('ASDL07');
    ASDL08Subscribe('ASDL08');
    ASDL09Subscribe('ASDL09');
    ASDL10Subscribe('ASDL10');
}

function ASDL12Subscribe(work_center) {

    gauge_ava_ASDL12 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' },
        donut: false
    });

    gauge_pro_ASDL12 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL12 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL12 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL12 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL12.onConnectionLost = ASDL12OnConnectionLost;
    client_ASDL12.onMessageArrived = ASDL12OnMessageArrived;
    client_ASDL12.connect({ onSuccess: ASDL12OnSubscribe, useSSL: true });
}

function ASDL12OnSubscribe() {
    client_ASDL12.subscribe('PRODUCTION/ASDL12/DISPLAY/#');
}

function ASDL12OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = 'http://10.8.8.221:81/mjpg/ASDL06/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL12.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL12.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL12.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL12.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}

function ASDL12OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL12' + new Date().getTime();
    client_ASDL12 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL12.onConnectionLost = ASDL12OnConnectionLost;
    client_ASDL12.onMessageArrived = ASDL12OnMessageArrived;
    client_ASDL12.connect({ onSuccess: ASDL12OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDL06Subscribe(work_center) {

    gauge_ava_ASDL06 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' },
        donut: false
    });

    gauge_pro_ASDL06 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL06 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL06 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL06 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL06.onConnectionLost = ASDL06OnConnectionLost;
    client_ASDL06.onMessageArrived = ASDL06OnMessageArrived;
    client_ASDL06.connect({ onSuccess: ASDL06OnSubscribe, useSSL: true });
}

function ASDL06OnSubscribe() {
    client_ASDL06.subscribe('PRODUCTION/ASDL06/DISPLAY/#');
}

function ASDL06OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = link_stream + work_center + '/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL06.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL06.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL06.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL06.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}

function ASDL06OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL06' + new Date().getTime();
    client_ASDL06 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL06.onConnectionLost = ASDL06OnConnectionLost;
    client_ASDL06.onMessageArrived = ASDL06OnMessageArrived;
    client_ASDL06.connect({ onSuccess: ASDL06OnSubscribe, useSSL: true });
    // location.reload();
}


function ASDL03Subscribe(work_center) {

    gauge_ava_ASDL03 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' },
        donut: false
    });

    gauge_pro_ASDL03 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL03 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL03 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL03.onConnectionLost = ASDL03OnConnectionLost;
    client_ASDL03.onMessageArrived = ASDL03OnMessageArrived;
    client_ASDL03.connect({ onSuccess: ASDL03OnSubscribe, useSSL: true });
}

function ASDL03OnSubscribe() {
    client_ASDL03.subscribe('PRODUCTION/ASDL03/DISPLAY/#');
}

function ASDL03OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = link_stream + work_center + '/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL03.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL03.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL03.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL03.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}

function ASDL03OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL03' + new Date().getTime();
    client_ASDL03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL03.onConnectionLost = ASDL03OnConnectionLost;
    client_ASDL03.onMessageArrived = ASDL03OnMessageArrived;
    client_ASDL03.connect({ onSuccess: ASDL03OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDL04Subscribe(work_center) {

    gauge_ava_ASDL04 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' },
        donut: false
    });

    gauge_pro_ASDL04 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL04 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL04 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL04.onConnectionLost = ASDL04OnConnectionLost;
    client_ASDL04.onMessageArrived = ASDL04OnMessageArrived;
    client_ASDL04.connect({ onSuccess: ASDL04OnSubscribe, useSSL: true });
}

function ASDL04OnSubscribe() {
    client_ASDL04.subscribe('PRODUCTION/ASDL04/DISPLAY/#');
}

function ASDL04OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = 'http://10.8.8.221:81/mjpg/ASDL03/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL04.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL04.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL04.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL04.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}

function ASDL04OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL04' + new Date().getTime();
    client_ASDL04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL04.onConnectionLost = ASDL04OnConnectionLost;
    client_ASDL04.onMessageArrived = ASDL04OnMessageArrived;
    client_ASDL04.connect({ onSuccess: ASDL04OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDL05Subscribe(work_center) {

    gauge_ava_ASDL05 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' },
        donut: false
    });

    gauge_pro_ASDL05 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL05 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL05 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL05 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL05.onConnectionLost = ASDL05OnConnectionLost;
    client_ASDL05.onMessageArrived = ASDL05OnMessageArrived;
    client_ASDL05.connect({ onSuccess: ASDL05OnSubscribe, useSSL: true });
}

function ASDL05OnSubscribe() {
    client_ASDL05.subscribe('PRODUCTION/ASDL05/DISPLAY/#');
}

function ASDL05OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = link_stream + work_center + '/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL05.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL05.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL05.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL05.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}

function ASDL05OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL05' + new Date().getTime();
    client_ASDL05 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL05.onConnectionLost = ASDL05OnConnectionLost;
    client_ASDL05.onMessageArrived = ASDL05OnMessageArrived;
    client_ASDL05.connect({ onSuccess: ASDL05OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDL07Subscribe(work_center) {

    gauge_ava_ASDL07 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' },
        donut: false
    });

    gauge_pro_ASDL07 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL07 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL07 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL07 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL07.onConnectionLost = ASDL07OnConnectionLost;
    client_ASDL07.onMessageArrived = ASDL07OnMessageArrived;
    client_ASDL07.connect({ onSuccess: ASDL07OnSubscribe, useSSL: true });
}

function ASDL07OnSubscribe() {
    client_ASDL07.subscribe('PRODUCTION/ASDL07/DISPLAY/#');
}

function ASDL07OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = link_stream + work_center + '/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL07.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL07.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL07.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL07.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}


function ASDL07OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL07' + new Date().getTime();
    client_ASDL07 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL07.onConnectionLost = ASDL07OnConnectionLost;
    client_ASDL07.onMessageArrived = ASDL07OnMessageArrived;
    client_ASDL07.connect({ onSuccess: ASDL07OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDL08Subscribe(work_center) {

    gauge_ava_ASDL08 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' },
        donut: false
    });

    gauge_pro_ASDL08 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL08 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL08 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL08 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL08.onConnectionLost = ASDL08OnConnectionLost;
    client_ASDL08.onMessageArrived = ASDL08OnMessageArrived;
    client_ASDL08.connect({ onSuccess: ASDL08OnSubscribe, useSSL: true });
}

function ASDL08OnSubscribe() {
    client_ASDL08.subscribe('PRODUCTION/ASDL08/DISPLAY/#');
}

function ASDL08OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = 'http://10.8.8.221:81/mjpg/ASDL03/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL08.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL08.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL08.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL08.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}

function ASDL08OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL08' + new Date().getTime();
    client_ASDL08 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL08.onConnectionLost = ASDL08OnConnectionLost;
    client_ASDL08.onMessageArrived = ASDL08OnMessageArrived;
    client_ASDL08.connect({ onSuccess: ASDL08OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDL09Subscribe(work_center) {

    gauge_ava_ASDL09 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }

    });

    gauge_pro_ASDL09 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL09 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL09 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL09 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL09.onConnectionLost = ASDL09OnConnectionLost;
    client_ASDL09.onMessageArrived = ASDL09OnMessageArrived;
    client_ASDL09.connect({ onSuccess: ASDL09OnSubscribe, useSSL: true });
}

function ASDL09OnSubscribe() {
    client_ASDL09.subscribe('PRODUCTION/ASDL09/DISPLAY/#');
}

function ASDL09OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = 'http://10.8.8.221:81/mjpg/ASDL03/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL09.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL09.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL09.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL09.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}

function ASDL09OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL09' + new Date().getTime();
    client_ASDL09 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL09.onConnectionLost = ASDL09OnConnectionLost;
    client_ASDL09.onMessageArrived = ASDL09OnMessageArrived;
    client_ASDL09.connect({ onSuccess: ASDL09OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDL10Subscribe(work_center) {

    gauge_ava_ASDL10 = new JustGage({
        id: 'availability_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' },
        donut: false
    });

    gauge_pro_ASDL10 = new JustGage({
        id: 'performance_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_qua_ASDL10 = new JustGage({
        id: 'quality_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    gauge_oee_ASDL10 = new JustGage({
        id: 'oee_' + work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%' }
    });

    var clientID = work_center + new Date().getTime();
    client_ASDL10 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL10.onConnectionLost = ASDL10OnConnectionLost;
    client_ASDL10.onMessageArrived = ASDL10OnMessageArrived;
    client_ASDL10.connect({ onSuccess: ASDL10OnSubscribe, useSSL: true });
}

function ASDL10OnSubscribe() {
    client_ASDL10.subscribe('PRODUCTION/ASDL10/DISPLAY/#');
}

function ASDL10OnMessageArrived(message) {

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch (message.destinationName) {
        case 'PRODUCTION/' + work_center + '/DISPLAY/STATUS':

            var data = JSON.parse(message.payloadString);

            $('#line-' + work_center).text(' | ' + work_center);
            $('#modal-title-' + work_center).text('DETAIL ' + work_center);
            $('#flg-panel-' + work_center).val(data.flg_panel);

            if (data.flg_panel == false) {
                $('#modal-content-' + work_center).hide();
                $('#btn-comment-' + work_center).hide();
                $('#btn-report-perf-' + work_center).hide();
                $('#status-' + work_center).text('');
                $('#img-' + work_center).html('');
                $('#percentage-' + work_center).text('NO PROD');
                $('#shift-' + work_center).text('N O  P R O D U C T I V I T Y');
            } else {
                $('#modal-content-' + work_center).show();
                $('#btn-comment-' + work_center).show();
                $('#btn-report-perf-' + work_center).show();

                var url_report = link_report + data.date.substr(0, 6) + '/' + work_center;
                var url_comment = link_comment + work_center;
                var src_image = link_stream + work_center + '/video.mjpg';

                $('#status-' + work_center).text('');
                $('#shift-' + work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#img-' + work_center).html('<img src="img/cross.png"/>');

                $('#live-video-' + work_center).attr('src', src_image);
                $('#btn-report-perf-' + work_center).attr('href', url_report);
                $('#btn-comment-' + work_center).attr('href', url_comment);
                $('#date-' + work_center).text(data.production_date);
                $('#lastman-' + work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
                $('#target-' + work_center).text(data.target + ' Pcs');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');
                $('#plan-tt-' + work_center).text(data.plan_tt + ' Pcs');
                $('#dandori-' + work_center).text(data.total_dandori);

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
                        jam[sequence - 1] = '0' + String(jam[sequence - 1]);
                    }
                    $('.jam' + sequence + '-' + work_center).text(jam[sequence - 1]);
                }
            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANCT':

            var data = JSON.parse(message.payloadString);
            var img = '';
            var status = '';

            if ($('#flg-panel-' + work_center).val() == true) {

                $('#percentage-' + work_center).text(data.percent + '%');
                $('#plan-ct-' + work_center).text(data.plan_ct + ' Pcs');

                if (data.flg_ls != 1) {
                    if (data.percent >= 90) {
                        img = '<img src="img/round.png"/>';
                    } else if (data.percent >= 80 && data.percent < 90) {
                        img = '<img src="img/triangle.png"/>';
                        status = 'NO RECOVERY';
                    } else {
                        img = '<img src="img/cross.png"/>';
                        status = 'NO RECOVERY';
                    }

                    $('#status-' + work_center).text(status);
                    $('#img-' + work_center).html(img);
                }

            }

            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/SCAN':
            var data = JSON.parse(message.payloadString);

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#percentage-' + work_center).text(data.percent + '%');
                $('#total-ok-' + work_center).text(data.total_ok + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/REJECT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#total-ng-' + work_center).text(data.total_ng + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>" +
                    "<div class='media-body'><h5 class='media-heading'><span>" + data[i].commenter + "</span>" +
                    "<span class='pull-right text-muted small vsmall'>" + data[i].created_time.substring(0, 2) + ':' + data[i].created_time.substring(4, 2) + "</span></h5>" +
                    "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>" + data[i].comment_message + "</i><br>" +
                    "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>" + data[i].corrective_action + "</i></h6></div><hr></div>"
            }

            if ($('#flg-panel-' + work_center).val() == true) {
                $('#comment-' + work_center).html(comment);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                $('#part-name-' + work_center).text(data.part_name);
                $('#part-no-' + work_center).text(data.part_no);
                $('#back-no-' + work_center).text(data.back_no);
                $('#mp-' + work_center).text(data.man_power + ' MP');
                $('#ct-' + work_center).text(data.cycle_time + ' s');
                $('#tt-' + work_center).text(data.takt_time + ' s');
                $('#dandori-' + work_center).text(data.total_dandori);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP':
            var data = JSON.parse(message.payloadString);
            if ($('#flg-panel-' + work_center).val() == true) {
                if (data.flg_status == 0) {
                    $('#half-unit-' + work_center).css("background", "#3d3d3d");
                    $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                    $('#status-' + work_center).text('');

                } else {
                    if (data.id_ls == 'LS14') {
                        $('#status-' + work_center).text(data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#2F318B");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    } else {
                        $('#status-' + work_center).text('LINE STOP - ' + data.problem_desc);
                        $('#half-unit-' + work_center).css("background", "#EF484F");
                        $('#half-unit-' + work_center).css("background-image", "url('../img/sep-half.png')");
                    }
                    $('#img-' + work_center).html('<img src="img/cross.png"/>');
                }
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for (var x = 0; x < data.length; x++) {
                $('#frekuensi-' + data[x].problem + '-' + work_center).text(data[x].frekuensi);
                $('#minutes-' + data[x].problem + '-' + work_center).text(data[x].problem_total);
            }
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-' + work_center).text(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-' + work_center).text(data + ' Pcs');
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDL10.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDL10.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDL10.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDL10.refresh(data);
            break;
        case 'PRODUCTION/' + work_center + '/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-' + work_center).html(data);
            break;
    }

}

function ASDL10OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDL10' + new Date().getTime();
    client_ASDL10 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDL10.onConnectionLost = ASDL10OnConnectionLost;
    client_ASDL10.onMessageArrived = ASDL10OnMessageArrived;
    client_ASDL10.connect({ onSuccess: ASDL10OnSubscribe, useSSL: true });
    // location.reload();
}