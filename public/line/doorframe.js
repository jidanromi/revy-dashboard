var gauge_ava_ASDF01;
var gauge_pro_ASDF01;
var gauge_qua_ASDF01;
var gauge_oee_ASDF01;

var gauge_ava_ASDF02;
var gauge_pro_ASDF02;
var gauge_qua_ASDF02;
var gauge_oee_ASDF02;

var gauge_ava_ASDF03;
var gauge_pro_ASDF03;
var gauge_qua_ASDF03;
var gauge_oee_ASDF03;

var gauge_ava_ASDF04;
var gauge_pro_ASDF04;
var gauge_qua_ASDF04;
var gauge_oee_ASDF04;

var gauge_ava_ASDF05;
var gauge_pro_ASDF05;
var gauge_qua_ASDF05;
var gauge_oee_ASDF05;

var gauge_ava_ASDF06;
var gauge_pro_ASDF06;
var gauge_qua_ASDF06;
var gauge_oee_ASDF06;

var gauge_ava_ASDF07;
var gauge_pro_ASDF07;
var gauge_qua_ASDF07;
var gauge_oee_ASDF07;

var gauge_ava_ASDF08;
var gauge_pro_ASDF08;
var gauge_qua_ASDF08;
var gauge_oee_ASDF08;

var gauge_ava_ASDF09;
var gauge_pro_ASDF09;
var gauge_qua_ASDF09;
var gauge_oee_ASDF09;

var gauge_ava_ASDF10;
var gauge_pro_ASDF10;
var gauge_qua_ASDF10;
var gauge_oee_ASDF10;

const mqtt_server = "mqtt.aisin-indonesia.co.id";
const mqtt_port = 8081;

const link_report = 'https://ais.aisin-indonesia.co.id/v1/index.php/pes_new/report_prod_date_c/search_prod_entry/';
const link_comment= 'https://ais.aisin-indonesia.co.id/v1/index.php/prd/production_comment_c/create_comment/';
const link_stream = 'https://10.8.8.221:81/mjpg/';

window.onload = function() {
    ASDF01Subscribe('ASDF01');
    ASDF02Subscribe('ASDF02');
    ASDF03Subscribe('ASDF03');
    ASDF04Subscribe('ASDF04');
    ASDF05Subscribe('ASDF05');
    ASDF06Subscribe('ASDF06');
    ASDF07Subscribe('ASDF07');
    ASDF08Subscribe('ASDF08');
    ASDF09Subscribe('ASDF09');
    ASDF10Subscribe('ASDF10');
}

function ASDF01Subscribe(work_center){
    
    gauge_ava_ASDF01 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF01 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF01 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF01 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF01.onConnectionLost = ASDF01OnConnectionLost;
    client_ASDF01.onMessageArrived = ASDF01OnMessageArrived;
    client_ASDF01.connect({useSSL: true, onSuccess: ASDF01OnSubscribe, useSSL: true });
}

function ASDF01OnSubscribe() {
    client_ASDF01.subscribe('PRODUCTION/ASDF01/DISPLAY/#');
}

function ASDF01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = link_stream+work_center+'/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF01.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF01' + new Date().getTime();
    client_ASDF01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF01.onConnectionLost =  ASDF01OnConnectionLost;
    client_ASDF01.onMessageArrived =  ASDF01OnMessageArrived;
    client_ASDF01.connect({useSSL: true, onSuccess: ASDF01OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDF02Subscribe(work_center){

    gauge_ava_ASDF02 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF02 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF02 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF02 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF02.onConnectionLost = ASDF02OnConnectionLost;
    client_ASDF02.onMessageArrived = ASDF02OnMessageArrived;
    client_ASDF02.connect({useSSL: true, onSuccess: ASDF02OnSubscribe, useSSL: true });
}

function ASDF02OnSubscribe() {
    client_ASDF02.subscribe('PRODUCTION/ASDF02/DISPLAY/#');
}

function ASDF02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = link_stream+work_center+'/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF02.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF02' + new Date().getTime();
    client_ASDF02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF02.onConnectionLost =  ASDF02OnConnectionLost;
    client_ASDF02.onMessageArrived =  ASDF02OnMessageArrived;
    client_ASDF02.connect({useSSL: true, onSuccess: ASDF02OnSubscribe, useSSL: true });
    // location.reload();
}


function ASDF03Subscribe(work_center){
    
    gauge_ava_ASDF03 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF03 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF03 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF03 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF03.onConnectionLost = ASDF03OnConnectionLost;
    client_ASDF03.onMessageArrived = ASDF03OnMessageArrived;
    client_ASDF03.connect({useSSL: true, onSuccess: ASDF03OnSubscribe, useSSL: true });
}

function ASDF03OnSubscribe() {
    client_ASDF03.subscribe('PRODUCTION/ASDF03/DISPLAY/#');
}

function ASDF03OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = link_stream+work_center+'/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF03.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF03OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF03' + new Date().getTime();
    client_ASDF03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF03.onConnectionLost =  ASDF03OnConnectionLost;
    client_ASDF03.onMessageArrived =  ASDF03OnMessageArrived;
    client_ASDF03.connect({useSSL: true, onSuccess: ASDF03OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDF04Subscribe(work_center){
    
    gauge_ava_ASDF04 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF04 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF04 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF04 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF04.onConnectionLost = ASDF04OnConnectionLost;
    client_ASDF04.onMessageArrived = ASDF04OnMessageArrived;
    client_ASDF04.connect({useSSL: true, onSuccess: ASDF04OnSubscribe, useSSL: true });
}

function ASDF04OnSubscribe() {
    client_ASDF04.subscribe('PRODUCTION/ASDF04/DISPLAY/#');
}

function ASDF04OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = link_stream+work_center+'/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF04.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF04OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF04' + new Date().getTime();
    client_ASDF04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF04.onConnectionLost =  ASDF04OnConnectionLost;
    client_ASDF04.onMessageArrived =  ASDF04OnMessageArrived;
    client_ASDF04.connect({useSSL: true, onSuccess: ASDF04OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDF05Subscribe(work_center){

    gauge_ava_ASDF05 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF05 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF05 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF05 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF05 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF05.onConnectionLost = ASDF05OnConnectionLost;
    client_ASDF05.onMessageArrived = ASDF05OnMessageArrived;
    client_ASDF05.connect({useSSL: true, onSuccess: ASDF05OnSubscribe, useSSL: true });
}

function ASDF05OnSubscribe() {
    client_ASDF05.subscribe('PRODUCTION/ASDF05/DISPLAY/#');
}

function ASDF05OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = link_stream+work_center+'/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;    
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF05.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF05.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF05.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF05.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF05OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF05' + new Date().getTime();
    client_ASDF05 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF05.onConnectionLost =  ASDF05OnConnectionLost;
    client_ASDF05.onMessageArrived =  ASDF05OnMessageArrived;
    client_ASDF05.connect({useSSL: true, onSuccess: ASDF05OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDF06Subscribe(work_center){

    gauge_ava_ASDF06 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF06 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF06 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF06 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF06 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF06.onConnectionLost = ASDF06OnConnectionLost;
    client_ASDF06.onMessageArrived = ASDF06OnMessageArrived;
    client_ASDF06.connect({useSSL: true, onSuccess: ASDF06OnSubscribe, useSSL: true });
}

function ASDF06OnSubscribe() {
    client_ASDF06.subscribe('PRODUCTION/ASDF06/DISPLAY/#');
}

function ASDF06OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = 'http://10.8.8.221:81/mjpg/ASDF05/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF06.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF06.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF06.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF06.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF06OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF06' + new Date().getTime();
    client_ASDF06 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF06.onConnectionLost =  ASDF06OnConnectionLost;
    client_ASDF06.onMessageArrived =  ASDF06OnMessageArrived;
    client_ASDF06.connect({useSSL: true, onSuccess: ASDF06OnSubscribe, useSSL: true });
    // location.reload();
}


function ASDF07Subscribe(work_center){

    gauge_ava_ASDF07 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF07 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF07 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF07 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF07 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF07.onConnectionLost = ASDF07OnConnectionLost;
    client_ASDF07.onMessageArrived = ASDF07OnMessageArrived;
    client_ASDF07.connect({useSSL: true, onSuccess: ASDF07OnSubscribe, useSSL: true });
}

function ASDF07OnSubscribe() {
    client_ASDF07.subscribe('PRODUCTION/ASDF07/DISPLAY/#');
}

function ASDF07OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = 'http://10.8.8.221:81/mjpg/ASDF09/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF07.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF07.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF07.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF07.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}


function ASDF07OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF07' + new Date().getTime();
    client_ASDF07 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF07.onConnectionLost =  ASDF07OnConnectionLost;
    client_ASDF07.onMessageArrived =  ASDF07OnMessageArrived;
    client_ASDF07.connect({useSSL: true, onSuccess: ASDF07OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDF08Subscribe(work_center){

    gauge_ava_ASDF08 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF08 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF08 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF08 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF08 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF08.onConnectionLost = ASDF08OnConnectionLost;
    client_ASDF08.onMessageArrived = ASDF08OnMessageArrived;
    client_ASDF08.connect({useSSL: true, onSuccess: ASDF08OnSubscribe, useSSL: true });
}

function ASDF08OnSubscribe() {
    client_ASDF08.subscribe('PRODUCTION/ASDF08/DISPLAY/#');
}

function ASDF08OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = 'http://10.8.8.221:81/mjpg/ASDF09/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF08.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF08.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF08.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF08.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF08OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF08' + new Date().getTime();
    client_ASDF08 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF08.onConnectionLost =  ASDF08OnConnectionLost;
    client_ASDF08.onMessageArrived =  ASDF08OnMessageArrived;
    client_ASDF08.connect({useSSL: true, onSuccess: ASDF08OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDF09Subscribe(work_center){

    gauge_ava_ASDF09 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
       
    });

    gauge_pro_ASDF09 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF09 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF09 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF09 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF09.onConnectionLost = ASDF09OnConnectionLost;
    client_ASDF09.onMessageArrived = ASDF09OnMessageArrived;
    client_ASDF09.connect({useSSL: true, onSuccess: ASDF09OnSubscribe, useSSL: true });
}

function ASDF09OnSubscribe() {
    client_ASDF09.subscribe('PRODUCTION/ASDF09/DISPLAY/#');
}

function ASDF09OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = link_stream+work_center+'/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF09.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF09.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF09.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF09.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF09OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF09' + new Date().getTime();
    client_ASDF09 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF09.onConnectionLost =  ASDF09OnConnectionLost;
    client_ASDF09.onMessageArrived =  ASDF09OnMessageArrived;
    client_ASDF09.connect({useSSL: true, onSuccess: ASDF09OnSubscribe, useSSL: true });
    // location.reload();
}

function ASDF10Subscribe(work_center){

    gauge_ava_ASDF10 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'},
        donut: false
    });

    gauge_pro_ASDF10 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_ASDF10 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_ASDF10 = new JustGage({
        id: 'oee_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "oee",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    var clientID = work_center + new Date().getTime();
    client_ASDF10 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF10.onConnectionLost = ASDF10OnConnectionLost;
    client_ASDF10.onMessageArrived = ASDF10OnMessageArrived;
    client_ASDF10.connect({useSSL: true, onSuccess: ASDF10OnSubscribe, useSSL: true });
}

function ASDF10OnSubscribe() {
    client_ASDF10.subscribe('PRODUCTION/ASDF10/DISPLAY/#');
}

function ASDF10OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    switch(message.destinationName) {
    case 'PRODUCTION/'+work_center+'/DISPLAY/STATUS':

        var data = JSON.parse(message.payloadString);

        $('#line-'+work_center).text(' | ' + work_center);
        $('#modal-title-'+work_center).text('DETAIL ' + work_center);
        $('#flg-panel-'+work_center).val(data.flg_panel);

        if (data.flg_panel == false) {
            $('#modal-content-'+work_center).hide();
            $('#btn-comment-'+work_center).hide();
            $('#btn-report-perf-'+work_center).hide();
            $('#status-'+work_center).text('');
            $('#img-'+work_center).html('');
            $('#percentage-'+work_center).text('NO PROD');
            $('#shift-'+work_center).text('N O  P R O D U C T I V I T Y');
        }else{
            $('#modal-content-'+work_center).show();
            $('#btn-comment-'+work_center).show();
            $('#btn-report-perf-'+work_center).show();

            var url_report = link_report+data.date.substr(0, 6)+'/'+work_center;
            var url_comment = link_comment+work_center;
            var src_image = link_stream+work_center+'/video.mjpg';

            $('#status-'+work_center).text('');
            $('#shift-'+work_center).text('SHIFT ' + data.shift + ' ' + data.shift_type);
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#img-'+work_center).html('<img src="img/cross.png"/>');

            $('#live-video-'+work_center).attr('src', src_image);
            $('#btn-report-perf-'+work_center).attr('href', url_report);
            $('#btn-comment-'+work_center).attr('href', url_comment);
            $('#date-'+work_center).text(data.production_date);
            $('#lastman-'+work_center).text(data.npk + " - " + data.last_man + " ( " + data.phone + " ) ");
            $('#part-name-'+work_center).text(data.part_name);
            $('#part-no-'+work_center).text(data.part_no);
            $('#back-no-'+work_center).text(data.back_no);
            $('#mp-'+work_center).text(data.man_power + ' MP');
            $('#ct-'+work_center).text(data.cycle_time + ' s');
            $('#tt-'+work_center).text(data.takt_time + ' s');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
            $('#target-'+work_center).text(data.target + ' Pcs');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');
            $('#plan-tt-'+work_center).text(data.plan_tt + ' Pcs');
            $('#dandori-'+work_center).text(data.total_dandori);

            var jam = [];
            
            jam[0] = parseInt(data.start_prod);

            var i;
            var mid = 1;
            for (i = 1; i < 12; i++) {
                jam[i] = jam[0] + i;
                if(parseInt(jam[i]) > 24){
                    jam[i] = mid + 0;
                    mid++;
                }
            }

            var sequence;
            for(sequence = 1; sequence < 13;sequence++){
                if(jam[sequence-1].toString().length == 1){
                    jam[sequence-1] = '0' + String(jam[sequence-1]);
                }
                $('.jam'+sequence+'-'+work_center).text(jam[sequence-1]);
            }
        }
    
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANCT':
        
        var data = JSON.parse(message.payloadString);
        var img = '';
        var status = '';

        if($('#flg-panel-'+work_center).val() == true){
            
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#plan-ct-'+work_center).text(data.plan_ct + ' Pcs');

            if(data.flg_ls != 1){
                if (data.percent >= 90) {
                    img = '<img src="img/round.png"/>';
                } else if (data.percent >= 80 && data.percent < 90) {
                    img = '<img src="img/triangle.png"/>';
                    status = 'NO RECOVERY';
                } else {
                    img = '<img src="img/cross.png"/>';
                    status = 'NO RECOVERY';
                }

                $('#status-'+work_center).text(status);
                $('#img-'+work_center).html(img);
            }

        }

        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/SCAN':
        var data = JSON.parse(message.payloadString);

        if($('#flg-panel-'+work_center).val() == true){
            $('#percentage-'+work_center).text(data.percent + '%');
            $('#total-ok-'+work_center).text(data.total_ok + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/REJECT':
        var data = JSON.parse(message.payloadString);
        if($('#flg-panel-'+work_center).val() == true){
            $('#total-ng-'+work_center).text(data.total_ng + ' Pcs');
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTT':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#plan-tt').text(data.plan_tt + ' Pcs');
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/COMMENT':
            var data = JSON.parse(message.payloadString);

            var comment = '';
            for (var i in data) {
                comment += "<div class='media'><a class='pull-left'><img class='img-circle' src='img/user/0000.jpg'></a>"+
                "<div class='media-body'><h5 class='media-heading'><span>"+data[i].commenter+"</span>"+
                "<span class='pull-right text-muted small vsmall'>"+data[i].created_time.substring(0, 2)+':'+data[i].created_time.substring(4, 2)+"</span></h5>"+
                "<h6 class='media-list'><span class='text-muted dt'>Issues</span>&nbsp;:&nbsp;<i>"+data[i].comment_message+"</i><br>"+
                "<span class='text-muted dt'>Action</span>&nbsp;:&nbsp;<i>"+data[i].corrective_action+"</i></h6></div><hr></div>"
            }

            if($('#flg-panel-'+work_center).val() == true){
                $('#comment-'+work_center).html(comment);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/CHANGE':
            var data = JSON.parse(message.payloadString);
            if($('#flg-panel-'+work_center).val() == true){
                $('#part-name-'+work_center).text(data.part_name);
                $('#part-no-'+work_center).text(data.part_no);
                $('#back-no-'+work_center).text(data.back_no);
                $('#mp-'+work_center).text(data.man_power + ' MP');
                $('#ct-'+work_center).text(data.cycle_time + ' s');
                $('#tt-'+work_center).text(data.takt_time + ' s');
                $('#dandori-'+work_center).text(data.total_dandori);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP':
        var data = JSON.parse(message.payloadString); 
        if($('#flg-panel-'+work_center).val() == true){
            if(data.flg_status == 0){
                $('#half-unit-'+work_center).css("background", "#3d3d3d");
                $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
                $('#status-'+work_center).text('');
                
            }else{
                if(data.id_ls == 'LS14'){
                    $('#status-'+work_center).text(data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#2F318B");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }else{
                    $('#status-'+work_center).text('LINE STOP - ' + data.problem_desc);
                    $('#half-unit-'+work_center).css("background", "#EF484F");
                    $('#half-unit-'+work_center).css("background-image", "url('../img/sep-half.png')");
                }
                $('#img-'+work_center).html('<img src="img/cross.png"/>');
            }
        }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/LINESTOP/SUMMARY':
            var data = JSON.parse(message.payloadString);
            for(var x = 0; x < data.length; x++){
                $('#frekuensi-'+data[x].problem+'-'+work_center).text(data[x].frekuensi);
                $('#minutes-'+data[x].problem+'-'+work_center).text(data[x].problem_total);
            }
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANTOPERATINGTIME':
            var data = JSON.parse(message.payloadString);
            $('#plant-operating-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PLANNEDPRODUCTIONTIME':
            var data = JSON.parse(message.payloadString);
            $('#planned-production-time-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/UNPLANNEDDOWNTIME':
            var data = JSON.parse(message.payloadString);
            $('#unplanned-downtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIONRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#production-runtime-'+work_center).text(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/TARGETRUNTIME':
            var data = JSON.parse(message.payloadString);
            $('#target-runtime-'+work_center).text(data + ' Pcs');
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/AVAILABILITY':
            var data = JSON.parse(message.payloadString);
            gauge_ava_ASDF10.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_ASDF10.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_ASDF10.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_ASDF10.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function ASDF10OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'ASDF10' + new Date().getTime();
    client_ASDF10 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ASDF10.onConnectionLost =  ASDF10OnConnectionLost;
    client_ASDF10.onMessageArrived =  ASDF10OnMessageArrived;
    client_ASDF10.connect({useSSL: true, onSuccess: ASDF10OnSubscribe, useSSL: true });
    // location.reload();
}
