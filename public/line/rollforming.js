var gauge_ava_RFDF01;
var gauge_pro_RFDF01;
var gauge_qua_RFDF01;
var gauge_oee_RFDF01;

var gauge_ava_RFDF02;
var gauge_pro_RFDF02;
var gauge_qua_RFDF02;
var gauge_oee_RFDF02;

var gauge_ava_RFDF03;
var gauge_pro_RFDF03;
var gauge_qua_RFDF03;
var gauge_oee_RFDF03;

var gauge_ava_RFDF04;
var gauge_pro_RFDF04;
var gauge_qua_RFDF04;
var gauge_oee_RFDF04;

var gauge_ava_RFDF05;
var gauge_pro_RFDF05;
var gauge_qua_RFDF05;
var gauge_oee_RFDF05;

const mqtt_server = "mqtt.aisin-indonesia.co.id";
const mqtt_port = 8081;

const link_report = 'https://ais.aisin-indonesia.co.id/v1/index.php/pes_new/report_prod_date_c/search_prod_entry/';
const link_comment= 'https://ais.aisin-indonesia.co.id/v1/index.php/prd/production_comment_c/create_comment/';
const link_stream = 'https://10.8.8.221:81/mjpg/';

window.onload = function() {
    RFDF01Subscribe('RFDF01');
    RFDF02Subscribe('RFDF02');
    RFDF03Subscribe('RFDF03');
    RFDF04Subscribe('RFDF04');
    RFDF05Subscribe('RFDF05');
}

function RFDF01Subscribe(work_center){
    
    gauge_ava_RFDF01 = new JustGage({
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

    gauge_pro_RFDF01 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_RFDF01 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_RFDF01 = new JustGage({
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
    client_RFDF01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF01.onConnectionLost = RFDF01OnConnectionLost;
    client_RFDF01.onMessageArrived = RFDF01OnMessageArrived;
    client_RFDF01.connect({useSSL: true, onSuccess: RFDF01OnSubscribe, useSSL: true });
}

function RFDF01OnSubscribe() {
    client_RFDF01.subscribe('PRODUCTION/RFDF01/DISPLAY/#');
}

function RFDF01OnMessageArrived(message){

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
            gauge_ava_RFDF01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_RFDF01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_RFDF01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_RFDF01.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function RFDF01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'RFDF01' + new Date().getTime();
    client_RFDF01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF01.onConnectionLost =  RFDF01OnConnectionLost;
    client_RFDF01.onMessageArrived =  RFDF01OnMessageArrived;
    client_RFDF01.connect({useSSL: true, onSuccess: RFDF01OnSubscribe, useSSL: true });
    // location.reload();
}

function RFDF02Subscribe(work_center){

    gauge_ava_RFDF02 = new JustGage({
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

    gauge_pro_RFDF02 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_RFDF02 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_RFDF02 = new JustGage({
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
    client_RFDF02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF02.onConnectionLost = RFDF02OnConnectionLost;
    client_RFDF02.onMessageArrived = RFDF02OnMessageArrived;
    client_RFDF02.connect({useSSL: true, onSuccess: RFDF02OnSubscribe, useSSL: true });
}

function RFDF02OnSubscribe() {
    client_RFDF02.subscribe('PRODUCTION/RFDF02/DISPLAY/#');
}

function RFDF02OnMessageArrived(message){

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
            gauge_ava_RFDF02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_RFDF02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_RFDF02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_RFDF02.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function RFDF02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'RFDF02' + new Date().getTime();
    client_RFDF02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF02.onConnectionLost =  RFDF02OnConnectionLost;
    client_RFDF02.onMessageArrived =  RFDF02OnMessageArrived;
    client_RFDF02.connect({useSSL: true, onSuccess: RFDF02OnSubscribe, useSSL: true });
    // location.reload();
}


function RFDF03Subscribe(work_center){
    
    gauge_ava_RFDF03 = new JustGage({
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

    gauge_pro_RFDF03 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_RFDF03 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_RFDF03 = new JustGage({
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
    client_RFDF03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF03.onConnectionLost = RFDF03OnConnectionLost;
    client_RFDF03.onMessageArrived = RFDF03OnMessageArrived;
    client_RFDF03.connect({useSSL: true, onSuccess: RFDF03OnSubscribe, useSSL: true });
}

function RFDF03OnSubscribe() {
    client_RFDF03.subscribe('PRODUCTION/RFDF03/DISPLAY/#');
}

function RFDF03OnMessageArrived(message){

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
            gauge_ava_RFDF03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_RFDF03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_RFDF03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_RFDF03.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function RFDF03OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'RFDF03' + new Date().getTime();
    client_RFDF03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF03.onConnectionLost =  RFDF03OnConnectionLost;
    client_RFDF03.onMessageArrived =  RFDF03OnMessageArrived;
    client_RFDF03.connect({useSSL: true, onSuccess: RFDF03OnSubscribe, useSSL: true });
    // location.reload();
}

function RFDF04Subscribe(work_center){
    
    gauge_ava_RFDF04 = new JustGage({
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

    gauge_pro_RFDF04 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_RFDF04 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_RFDF04 = new JustGage({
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
    client_RFDF04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF04.onConnectionLost = RFDF04OnConnectionLost;
    client_RFDF04.onMessageArrived = RFDF04OnMessageArrived;
    client_RFDF04.connect({useSSL: true, onSuccess: RFDF04OnSubscribe, useSSL: true });
}

function RFDF04OnSubscribe() {
    client_RFDF04.subscribe('PRODUCTION/RFDF04/DISPLAY/#');
}

function RFDF04OnMessageArrived(message){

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
            var src_image = 'http://10.8.8.221:81/mjpg/RFDF05/video.mjpg';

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
            gauge_ava_RFDF04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_RFDF04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_RFDF04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_RFDF04.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function RFDF04OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'RFDF04' + new Date().getTime();
    client_RFDF04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF04.onConnectionLost =  RFDF04OnConnectionLost;
    client_RFDF04.onMessageArrived =  RFDF04OnMessageArrived;
    client_RFDF04.connect({useSSL: true, onSuccess: RFDF04OnSubscribe, useSSL: true });
    // location.reload();
}

function RFDF05Subscribe(work_center){

    gauge_ava_RFDF05 = new JustGage({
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

    gauge_pro_RFDF05 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_RFDF05 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_RFDF05 = new JustGage({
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
    client_RFDF05 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF05.onConnectionLost = RFDF05OnConnectionLost;
    client_RFDF05.onMessageArrived = RFDF05OnMessageArrived;
    client_RFDF05.connect({useSSL: true, onSuccess: RFDF05OnSubscribe, useSSL: true });
}

function RFDF05OnSubscribe() {
    client_RFDF05.subscribe('PRODUCTION/RFDF05/DISPLAY/#');
}

function RFDF05OnMessageArrived(message){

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
            gauge_ava_RFDF05.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_RFDF05.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_RFDF05.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_RFDF05.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function RFDF05OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'RFDF05' + new Date().getTime();
    client_RFDF05 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_RFDF05.onConnectionLost =  RFDF05OnConnectionLost;
    client_RFDF05.onMessageArrived =  RFDF05OnMessageArrived;
    client_RFDF05.connect({useSSL: true, onSuccess: RFDF05OnSubscribe, useSSL: true });
    // location.reload();
}
