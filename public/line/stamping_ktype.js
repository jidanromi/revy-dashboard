var gauge_ava_PR001A;
var gauge_pro_PR001A;
var gauge_qua_PR001A;
var gauge_oee_PR001A;

var gauge_ava_PR001B;
var gauge_pro_PR001B;
var gauge_qua_PR001B;
var gauge_oee_PR001B;

var gauge_ava_PR002A;
var gauge_pro_PR002A;
var gauge_qua_PR002A;
var gauge_oee_PR002A;

var gauge_ava_PR002B;
var gauge_pro_PR002B;
var gauge_qua_PR002B;
var gauge_oee_PR002B;

var gauge_ava_PR002C;
var gauge_pro_PR002C;
var gauge_qua_PR002C;
var gauge_oee_PR002C;

var gauge_ava_PR002D;
var gauge_pro_PR002D;
var gauge_qua_PR002D;
var gauge_oee_PR002D;

var gauge_ava_PR002E;
var gauge_pro_PR002E;
var gauge_qua_PR002E;
var gauge_oee_PR002E;

var gauge_ava_PR006I;
var gauge_pro_PR006I;
var gauge_qua_PR006I;
var gauge_oee_PR006I;

var gauge_ava_PR006Q;
var gauge_pro_PR006Q;
var gauge_qua_PR006Q;
var gauge_oee_PR006Q;

const mqtt_server = "mqtt.aisin-indonesia.co.id";
const mqtt_port = 8081;

const link_report = 'https://ais.aisin-indonesia.co.id/v1/index.php/pes_new/report_prod_date_c/search_prod_entry/';
const link_comment= 'https://ais.aisin-indonesia.co.id/v1/index.php/prd/production_comment_c/create_comment/';
const link_stream = 'https://10.8.8.221:81/mjpg/';

window.onload = function() {
    PR001ASubscribe('PR001A');
    PR001BSubscribe('PR001B');
    PR002ASubscribe('PR002A');
    PR002BSubscribe('PR002B');
    PR002CSubscribe('PR002C');
    PR002DSubscribe('PR002D');
    PR002ESubscribe('PR002E');
    PR006ISubscribe('PR006I');
    PR006QSubscribe('PR006Q');
}

function PR001ASubscribe(work_center){
    
    gauge_ava_PR001A = new JustGage({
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

    gauge_pro_PR001A = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR001A = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR001A = new JustGage({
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
    client_PR001A = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR001A.onConnectionLost = PR001AOnConnectionLost;
    client_PR001A.onMessageArrived = PR001AOnMessageArrived;
    client_PR001A.connect({useSSL: true, onSuccess: PR001AOnSubscribe, useSSL: true });
}

function PR001AOnSubscribe() {
    client_PR001A.subscribe('PRODUCTION/PR001A/DISPLAY/#');
}

function PR001AOnMessageArrived(message){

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
            gauge_ava_PR001A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR001A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR001A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR001A.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PR001AOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR001A' + new Date().getTime();
    client_PR001A = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR001A.onConnectionLost =  PR001AOnConnectionLost;
    client_PR001A.onMessageArrived =  PR001AOnMessageArrived;
    client_PR001A.connect({useSSL: true, onSuccess: PR001AOnSubscribe, useSSL: true });
    // location.reload();
}

function PR001BSubscribe(work_center){

    gauge_ava_PR001B = new JustGage({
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

    gauge_pro_PR001B = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR001B = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR001B = new JustGage({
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
    client_PR001B = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR001B.onConnectionLost = PR001BOnConnectionLost;
    client_PR001B.onMessageArrived = PR001BOnMessageArrived;
    client_PR001B.connect({useSSL: true, onSuccess: PR001BOnSubscribe, useSSL: true });
}

function PR001BOnSubscribe() {
    client_PR001B.subscribe('PRODUCTION/PR001B/DISPLAY/#');
}

function PR001BOnMessageArrived(message){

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
            gauge_ava_PR001B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR001B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR001B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR001B.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PR001BOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR001B' + new Date().getTime();
    client_PR001B = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR001B.onConnectionLost =  PR001BOnConnectionLost;
    client_PR001B.onMessageArrived =  PR001BOnMessageArrived;
    client_PR001B.connect({useSSL: true, onSuccess: PR001BOnSubscribe, useSSL: true });
    // location.reload();
}

function PR002ASubscribe(work_center){
    
    gauge_ava_PR002A = new JustGage({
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

    gauge_pro_PR002A = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR002A = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR002A = new JustGage({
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
    client_PR002A = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002A.onConnectionLost = PR002AOnConnectionLost;
    client_PR002A.onMessageArrived = PR002AOnMessageArrived;
    client_PR002A.connect({useSSL: true, onSuccess: PR002AOnSubscribe, useSSL: true });
}

function PR002AOnSubscribe() {
    client_PR002A.subscribe('PRODUCTION/PR002A/DISPLAY/#');
}

function PR002AOnMessageArrived(message){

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
            gauge_ava_PR002A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR002A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR002A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR002A.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PR002AOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR002A' + new Date().getTime();
    client_PR002A = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002A.onConnectionLost =  PR002AOnConnectionLost;
    client_PR002A.onMessageArrived =  PR002AOnMessageArrived;
    client_PR002A.connect({useSSL: true, onSuccess: PR002AOnSubscribe, useSSL: true });
    // location.reload();
}

function PR002BSubscribe(work_center){
    
    gauge_ava_PR002B = new JustGage({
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

    gauge_pro_PR002B = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR002B = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR002B = new JustGage({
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
    client_PR002B = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002B.onConnectionLost = PR002BOnConnectionLost;
    client_PR002B.onMessageArrived = PR002BOnMessageArrived;
    client_PR002B.connect({useSSL: true, onSuccess: PR002BOnSubscribe, useSSL: true });
}

function PR002BOnSubscribe() {
    client_PR002B.subscribe('PRODUCTION/PR002B/DISPLAY/#');
}

function PR002BOnMessageArrived(message){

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
            gauge_ava_PR002B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR002B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR002B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR002B.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PR002BOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR002B' + new Date().getTime();
    client_PR002B = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002B.onConnectionLost =  PR002BOnConnectionLost;
    client_PR002B.onMessageArrived =  PR002BOnMessageArrived;
    client_PR002B.connect({useSSL: true, onSuccess: PR002BOnSubscribe, useSSL: true });
    // location.reload();
}

function PR002CSubscribe(work_center){

    gauge_ava_PR002C = new JustGage({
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

    gauge_pro_PR002C = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR002C = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR002C = new JustGage({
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
    client_PR002C = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002C.onConnectionLost = PR002COnConnectionLost;
    client_PR002C.onMessageArrived = PR002COnMessageArrived;
    client_PR002C.connect({useSSL: true, onSuccess: PR002COnSubscribe, useSSL: true });
}

function PR002COnSubscribe() {
    client_PR002C.subscribe('PRODUCTION/PR002C/DISPLAY/#');
}

function PR002COnMessageArrived(message){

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
            gauge_ava_PR002C.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR002C.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR002C.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR002C.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PR002COnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR002C' + new Date().getTime();
    client_PR002C = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002C.onConnectionLost =  PR002COnConnectionLost;
    client_PR002C.onMessageArrived =  PR002COnMessageArrived;
    client_PR002C.connect({useSSL: true, onSuccess: PR002COnSubscribe, useSSL: true });
    // location.reload();
}

function PR002DSubscribe(work_center){

    gauge_ava_PR002D = new JustGage({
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

    gauge_pro_PR002D = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR002D = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR002D = new JustGage({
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
    client_PR002D = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002D.onConnectionLost = PR002DOnConnectionLost;
    client_PR002D.onMessageArrived = PR002DOnMessageArrived;
    client_PR002D.connect({useSSL: true, onSuccess: PR002DOnSubscribe, useSSL: true });
}

function PR002DOnSubscribe() {
    client_PR002D.subscribe('PRODUCTION/PR002D/DISPLAY/#');
}

function PR002DOnMessageArrived(message){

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
            gauge_ava_PR002D.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR002D.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR002D.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR002D.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PR002DOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR002D' + new Date().getTime();
    client_PR002D = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002D.onConnectionLost =  PR002DOnConnectionLost;
    client_PR002D.onMessageArrived =  PR002DOnMessageArrived;
    client_PR002D.connect({useSSL: true, onSuccess: PR002DOnSubscribe, useSSL: true });
    // location.reload();
}


function PR002ESubscribe(work_center){

    gauge_ava_PR002E = new JustGage({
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

    gauge_pro_PR002E = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR002E = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR002E = new JustGage({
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
    client_PR002E = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002E.onConnectionLost = PR002EOnConnectionLost;
    client_PR002E.onMessageArrived = PR002EOnMessageArrived;
    client_PR002E.connect({useSSL: true, onSuccess: PR002EOnSubscribe, useSSL: true });
}

function PR002EOnSubscribe() {
    client_PR002E.subscribe('PRODUCTION/PR002E/DISPLAY/#');
}

function PR002EOnMessageArrived(message){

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
            gauge_ava_PR002E.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR002E.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR002E.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR002E.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}


function PR002EOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR002E' + new Date().getTime();
    client_PR002E = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR002E.onConnectionLost =  PR002EOnConnectionLost;
    client_PR002E.onMessageArrived =  PR002EOnMessageArrived;
    client_PR002E.connect({useSSL: true, onSuccess: PR002EOnSubscribe, useSSL: true });
    // location.reload();
}

function PR006ISubscribe(work_center){

    gauge_ava_PR006I = new JustGage({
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

    gauge_pro_PR006I = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR006I = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR006I = new JustGage({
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
    client_PR006I = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR006I.onConnectionLost = PR006IOnConnectionLost;
    client_PR006I.onMessageArrived = PR006IOnMessageArrived;
    client_PR006I.connect({useSSL: true, onSuccess: PR006IOnSubscribe, useSSL: true });
}

function PR006IOnSubscribe() {
    client_PR006I.subscribe('PRODUCTION/PR006I/DISPLAY/#');
}

function PR006IOnMessageArrived(message){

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
            var src_image = 'http://10.8.8.221:81/mjpg/PR006H/video.mjpg';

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
            gauge_ava_PR006I.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR006I.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR006I.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR006I.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PR006IOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR006I' + new Date().getTime();
    client_PR006I = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR006I.onConnectionLost =  PR006IOnConnectionLost;
    client_PR006I.onMessageArrived =  PR006IOnMessageArrived;
    client_PR006I.connect({useSSL: true, onSuccess: PR006IOnSubscribe, useSSL: true });
    // location.reload();
}

function PR006QSubscribe(work_center){

    gauge_ava_PR006Q = new JustGage({
        id: 'availability_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "availability",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
       
    });

    gauge_pro_PR006Q = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PR006Q = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PR006Q = new JustGage({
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
    client_PR006Q = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR006Q.onConnectionLost = PR006QOnConnectionLost;
    client_PR006Q.onMessageArrived = PR006QOnMessageArrived;
    client_PR006Q.connect({useSSL: true, onSuccess: PR006QOnSubscribe, useSSL: true });
}

function PR006QOnSubscribe() {
    client_PR006Q.subscribe('PRODUCTION/PR006Q/DISPLAY/#');
}

function PR006QOnMessageArrived(message){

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
            gauge_ava_PR006Q.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PR006Q.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PR006Q.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PR006Q.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PR006QOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PR006Q' + new Date().getTime();
    client_PR006Q = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PR006Q.onConnectionLost =  PR006QOnConnectionLost;
    client_PR006Q.onMessageArrived =  PR006QOnMessageArrived;
    client_PR006Q.connect({useSSL: true, onSuccess: PR006QOnSubscribe, useSSL: true });
    // location.reload();
}
