var gauge_ava_MADS01;
var gauge_pro_MADS01;
var gauge_qua_MADS01;
var gauge_oee_MADS01;

var gauge_ava_MADS02;
var gauge_pro_MADS02;
var gauge_qua_MADS02;
var gauge_oee_MADS02;

var gauge_ava_MADS03;
var gauge_pro_MADS03;
var gauge_qua_MADS03;
var gauge_oee_MADS03;

var gauge_ava_MADS04;
var gauge_pro_MADS04;
var gauge_qua_MADS04;
var gauge_oee_MADS04;

var gauge_ava_HTCD01;
var gauge_pro_HTCD01;
var gauge_qua_HTCD01;
var gauge_oee_HTCD01;

var gauge_ava_HTDS01;
var gauge_pro_HTDS01;
var gauge_qua_HTDS01;
var gauge_oee_HTDS01;

var gauge_ava_HTDS02;
var gauge_pro_HTDS02;
var gauge_qua_HTDS02;
var gauge_oee_HTDS02;

var gauge_ava_HTST01;
var gauge_pro_HTST01;
var gauge_qua_HTST01;
var gauge_oee_HTST01;

var gauge_ava_WECR02;
var gauge_pro_WECR02;
var gauge_qua_WECR02;
var gauge_oee_WECR02;

const mqtt_server = "mqtt.aisin-indonesia.co.id";
const mqtt_port = 8081;

const link_report = 'https://ais.aisin-indonesia.co.id/v1/index.php/pes_new/report_prod_date_c/search_prod_entry/';
const link_comment= 'https://ais.aisin-indonesia.co.id/v1/index.php/prd/production_comment_c/create_comment/';
const link_stream = 'https://10.8.8.221:81/mjpg/';

window.onload = function() {
    MADS01Subscribe('MADS01');
    MADS02Subscribe('MADS02');
    MADS03Subscribe('MADS03');
    MADS04Subscribe('MADS04');
    HTCD01Subscribe('HTCD01');
    HTDS01Subscribe('HTDS01');
    HTDS02Subscribe('HTDS02');
    HTST01Subscribe('HTST01');
    WECR02Subscribe('WECR02');
}

function MADS01Subscribe(work_center){
    
    gauge_ava_MADS01 = new JustGage({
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

    gauge_pro_MADS01 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_MADS01 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_MADS01 = new JustGage({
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
    client_MADS01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_MADS01.onConnectionLost = MADS01OnConnectionLost;
    client_MADS01.onMessageArrived = MADS01OnMessageArrived;
    client_MADS01.connect({useSSL: true, onSuccess: MADS01OnSubscribe, useSSL: true });
}

function MADS01OnSubscribe() {
    client_MADS01.subscribe('PRODUCTION/MADS01/DISPLAY/#');
}

function MADS01OnMessageArrived(message){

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
            gauge_ava_MADS01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_MADS01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_MADS01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_MADS01.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function MADS01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'MADS01' + new Date().getTime();
    client_MADS01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_MADS01.onConnectionLost =  MADS01OnConnectionLost;
    client_MADS01.onMessageArrived =  MADS01OnMessageArrived;
    client_MADS01.connect({useSSL: true, onSuccess: MADS01OnSubscribe, useSSL: true });
    // location.reload();
}

function MADS02Subscribe(work_center){

    gauge_ava_MADS02 = new JustGage({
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

    gauge_pro_MADS02 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_MADS02 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_MADS02 = new JustGage({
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
    client_MADS02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_MADS02.onConnectionLost = MADS02OnConnectionLost;
    client_MADS02.onMessageArrived = MADS02OnMessageArrived;
    client_MADS02.connect({useSSL: true, onSuccess: MADS02OnSubscribe, useSSL: true });
}

function MADS02OnSubscribe() {
    client_MADS02.subscribe('PRODUCTION/MADS02/DISPLAY/#');
}

function MADS02OnMessageArrived(message){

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
            gauge_ava_MADS02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_MADS02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_MADS02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_MADS02.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function MADS02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'MADS02' + new Date().getTime();
    client_MADS02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_MADS02.onConnectionLost =  MADS02OnConnectionLost;
    client_MADS02.onMessageArrived =  MADS02OnMessageArrived;
    client_MADS02.connect({useSSL: true, onSuccess: MADS02OnSubscribe, useSSL: true });
    // location.reload();
}


function MADS03Subscribe(work_center){
    
    gauge_ava_MADS03 = new JustGage({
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

    gauge_pro_MADS03 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_MADS03 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_MADS03 = new JustGage({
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
    client_MADS03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_MADS03.onConnectionLost = MADS03OnConnectionLost;
    client_MADS03.onMessageArrived = MADS03OnMessageArrived;
    client_MADS03.connect({useSSL: true, onSuccess: MADS03OnSubscribe, useSSL: true });
}

function MADS03OnSubscribe() {
    client_MADS03.subscribe('PRODUCTION/MADS03/DISPLAY/#');
}

function MADS03OnMessageArrived(message){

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
            gauge_ava_MADS03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_MADS03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_MADS03.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_MADS03.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function MADS03OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'MADS03' + new Date().getTime();
    client_MADS03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_MADS03.onConnectionLost =  MADS03OnConnectionLost;
    client_MADS03.onMessageArrived =  MADS03OnMessageArrived;
    client_MADS03.connect({useSSL: true, onSuccess: MADS03OnSubscribe, useSSL: true });
    // location.reload();
}

function MADS04Subscribe(work_center){
    
    gauge_ava_MADS04 = new JustGage({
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

    gauge_pro_MADS04 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_MADS04 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_MADS04 = new JustGage({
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
    client_MADS04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_MADS04.onConnectionLost = MADS04OnConnectionLost;
    client_MADS04.onMessageArrived = MADS04OnMessageArrived;
    client_MADS04.connect({useSSL: true, onSuccess: MADS04OnSubscribe, useSSL: true });
}

function MADS04OnSubscribe() {
    client_MADS04.subscribe('PRODUCTION/MADS04/DISPLAY/#');
}

function MADS04OnMessageArrived(message){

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
            gauge_ava_MADS04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_MADS04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_MADS04.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_MADS04.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function MADS04OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'MADS04' + new Date().getTime();
    client_MADS04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_MADS04.onConnectionLost =  MADS04OnConnectionLost;
    client_MADS04.onMessageArrived =  MADS04OnMessageArrived;
    client_MADS04.connect({useSSL: true, onSuccess: MADS04OnSubscribe, useSSL: true });
    // location.reload();
}

function HTCD01Subscribe(work_center){

    gauge_ava_HTCD01 = new JustGage({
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

    gauge_pro_HTCD01 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_HTCD01 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_HTCD01 = new JustGage({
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
    client_HTCD01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_HTCD01.onConnectionLost = HTCD01OnConnectionLost;
    client_HTCD01.onMessageArrived = HTCD01OnMessageArrived;
    client_HTCD01.connect({useSSL: true, onSuccess: HTCD01OnSubscribe, useSSL: true });
}

function HTCD01OnSubscribe() {
    client_HTCD01.subscribe('PRODUCTION/HTCD01/DISPLAY/#');
}

function HTCD01OnMessageArrived(message){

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
            gauge_ava_HTCD01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_HTCD01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_HTCD01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_HTCD01.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function HTCD01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'HTCD01' + new Date().getTime();
    client_HTCD01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_HTCD01.onConnectionLost =  HTCD01OnConnectionLost;
    client_HTCD01.onMessageArrived =  HTCD01OnMessageArrived;
    client_HTCD01.connect({useSSL: true, onSuccess: HTCD01OnSubscribe, useSSL: true });
    // location.reload();
}

function HTDS01Subscribe(work_center){

    gauge_ava_HTDS01 = new JustGage({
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

    gauge_pro_HTDS01 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_HTDS01 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_HTDS01 = new JustGage({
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
    client_HTDS01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_HTDS01.onConnectionLost = HTDS01OnConnectionLost;
    client_HTDS01.onMessageArrived = HTDS01OnMessageArrived;
    client_HTDS01.connect({useSSL: true, onSuccess: HTDS01OnSubscribe, useSSL: true });
}

function HTDS01OnSubscribe() {
    client_HTDS01.subscribe('PRODUCTION/HTDS01/DISPLAY/#');
}

function HTDS01OnMessageArrived(message){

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
            gauge_ava_HTDS01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_HTDS01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_HTDS01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_HTDS01.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function HTDS01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'HTDS01' + new Date().getTime();
    client_HTDS01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_HTDS01.onConnectionLost =  HTDS01OnConnectionLost;
    client_HTDS01.onMessageArrived =  HTDS01OnMessageArrived;
    client_HTDS01.connect({useSSL: true, onSuccess: HTDS01OnSubscribe, useSSL: true });
    // location.reload();
}


function HTDS02Subscribe(work_center){

    gauge_ava_HTDS02 = new JustGage({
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

    gauge_pro_HTDS02 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_HTDS02 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_HTDS02 = new JustGage({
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
    client_HTDS02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_HTDS02.onConnectionLost = HTDS02OnConnectionLost;
    client_HTDS02.onMessageArrived = HTDS02OnMessageArrived;
    client_HTDS02.connect({useSSL: true, onSuccess: HTDS02OnSubscribe, useSSL: true });
}

function HTDS02OnSubscribe() {
    client_HTDS02.subscribe('PRODUCTION/HTDS02/DISPLAY/#');
}

function HTDS02OnMessageArrived(message){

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
            gauge_ava_HTDS02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_HTDS02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_HTDS02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_HTDS02.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }
}

function HTDS02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'HTDS02' + new Date().getTime();
    client_HTDS02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_HTDS02.onConnectionLost =  HTDS02OnConnectionLost;
    client_HTDS02.onMessageArrived =  HTDS02OnMessageArrived;
    client_HTDS02.connect({useSSL: true, onSuccess: HTDS02OnSubscribe, useSSL: true });
    // location.reload();
}

function HTST01Subscribe(work_center){

    gauge_ava_HTST01 = new JustGage({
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

    gauge_pro_HTST01 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_HTST01 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_HTST01 = new JustGage({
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
    client_HTST01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_HTST01.onConnectionLost = HTST01OnConnectionLost;
    client_HTST01.onMessageArrived = HTST01OnMessageArrived;
    client_HTST01.connect({useSSL: true, onSuccess: HTST01OnSubscribe, useSSL: true });
}

function HTST01OnSubscribe() {
    client_HTST01.subscribe('PRODUCTION/HTST01/DISPLAY/#');
}

function HTST01OnMessageArrived(message){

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
            gauge_ava_HTST01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_HTST01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_HTST01.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_HTST01.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function HTST01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'HTST01' + new Date().getTime();
    client_HTST01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_HTST01.onConnectionLost =  HTST01OnConnectionLost;
    client_HTST01.onMessageArrived =  HTST01OnMessageArrived;
    client_HTST01.connect({useSSL: true, onSuccess: HTST01OnSubscribe, useSSL: true });
    // location.reload();
}

function WECR02Subscribe(work_center){

    gauge_ava_WECR02 = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
       
    });

    gauge_pro_WECR02 = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_WECR02 = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_WECR02 = new JustGage({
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
    client_WECR02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_WECR02.onConnectionLost = WECR02OnConnectionLost;
    client_WECR02.onMessageArrived = WECR02OnMessageArrived;
    client_WECR02.connect({useSSL: true, onSuccess: WECR02OnSubscribe, useSSL: true });
}

function WECR02OnSubscribe() {
    client_WECR02.subscribe('PRODUCTION/WECR02/DISPLAY/#');
}

function WECR02OnMessageArrived(message){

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
            gauge_ava_WECR02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_WECR02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_WECR02.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_WECR02.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function WECR02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'WECR02' + new Date().getTime();
    client_WECR02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_WECR02.onConnectionLost =  WECR02OnConnectionLost;
    client_WECR02.onMessageArrived =  WECR02OnMessageArrived;
    client_WECR02.connect({useSSL: true, onSuccess: WECR02OnSubscribe, useSSL: true });
    // location.reload();
}

