var gauge_ava_PC003A;
var gauge_pro_PC003A;
var gauge_qua_PC003A;
var gauge_oee_PC003A;

var gauge_ava_PC003B;
var gauge_pro_PC003B;
var gauge_qua_PC003B;
var gauge_oee_PC003B;

var gauge_ava_PC003C;
var gauge_pro_PC003C;
var gauge_qua_PC003C;
var gauge_oee_PC003C;

var gauge_ava_PC003D;
var gauge_pro_PC003D;
var gauge_qua_PC003D;
var gauge_oee_PC003D;

var gauge_ava_PC003E;
var gauge_pro_PC003E;
var gauge_qua_PC003E;
var gauge_oee_PC003E;

var gauge_ava_PC003F;
var gauge_pro_PC003F;
var gauge_qua_PC003F;
var gauge_oee_PC003F;

var gauge_ava_PC003G;
var gauge_pro_PC003G;
var gauge_qua_PC003G;
var gauge_oee_PC003G;

var gauge_ava_PC003I;
var gauge_pro_PC003I;
var gauge_qua_PC003I;
var gauge_oee_PC003I;

const mqtt_server = "mqtt.aisin-indonesia.co.id";
const mqtt_port = 8081;

const link_report = 'https://ais.aisin-indonesia.co.id/v1/index.php/pes_new/report_prod_date_c/search_prod_entry/';
const link_comment= 'https://ais.aisin-indonesia.co.id/v1/index.php/prd/production_comment_c/create_comment/';
const link_stream = 'https://cctv.aisin-indonesia.co.id/mjpg/';

window.onload = function() {
    PC003ASubscribe('PC003A');
    PC003BSubscribe('PC003B');
    PC003CSubscribe('PC003C');
    PC003DSubscribe('PC003D');
    PC003ESubscribe('PC003E');
    PC003FSubscribe('PC003F');
    PC003GSubscribe('PC003G');
    PC003ISubscribe('PC003I');
}

function PC003ASubscribe(work_center){
    
    gauge_ava_PC003A = new JustGage({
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

    gauge_pro_PC003A = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PC003A = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PC003A = new JustGage({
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
    client_PC003A = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003A.onConnectionLost = PC003AOnConnectionLost;
    client_PC003A.onMessageArrived = PC003AOnMessageArrived;
    client_PC003A.connect({useSSL: true, onSuccess: PC003AOnSubscribe, useSSL: true });
}

function PC003AOnSubscribe() {
    client_PC003A.subscribe('PRODUCTION/PC003A/DISPLAY/#');
}

function PC003AOnMessageArrived(message){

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
            gauge_ava_PC003A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PC003A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PC003A.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PC003A.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PC003AOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PC003A' + new Date().getTime();
    client_PC003A = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003A.onConnectionLost =  PC003AOnConnectionLost;
    client_PC003A.onMessageArrived =  PC003AOnMessageArrived;
    client_PC003A.connect({useSSL: true, onSuccess: PC003AOnSubscribe, useSSL: true });
    // location.reload();
}

function PC003BSubscribe(work_center){

    gauge_ava_PC003B = new JustGage({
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

    gauge_pro_PC003B = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PC003B = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PC003B = new JustGage({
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
    client_PC003B = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003B.onConnectionLost = PC003BOnConnectionLost;
    client_PC003B.onMessageArrived = PC003BOnMessageArrived;
    client_PC003B.connect({useSSL: true, onSuccess: PC003BOnSubscribe, useSSL: true });
}

function PC003BOnSubscribe() {
    client_PC003B.subscribe('PRODUCTION/PC003B/DISPLAY/#');
}

function PC003BOnMessageArrived(message){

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
            gauge_ava_PC003B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PC003B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PC003B.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PC003B.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PC003BOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PC003B' + new Date().getTime();
    client_PC003B = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003B.onConnectionLost =  PC003BOnConnectionLost;
    client_PC003B.onMessageArrived =  PC003BOnMessageArrived;
    client_PC003B.connect({useSSL: true, onSuccess: PC003BOnSubscribe, useSSL: true });
    // location.reload();
}


function PC003CSubscribe(work_center){
    
    gauge_ava_PC003C = new JustGage({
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

    gauge_pro_PC003C = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PC003C = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PC003C = new JustGage({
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
    client_PC003C = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003C.onConnectionLost = PC003COnConnectionLost;
    client_PC003C.onMessageArrived = PC003COnMessageArrived;
    client_PC003C.connect({useSSL: true, onSuccess: PC003COnSubscribe, useSSL: true });
}

function PC003COnSubscribe() {
    client_PC003C.subscribe('PRODUCTION/PC003C/DISPLAY/#');
}

function PC003COnMessageArrived(message){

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
            gauge_ava_PC003C.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PC003C.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PC003C.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PC003C.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PC003COnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PC003C' + new Date().getTime();
    client_PC003C = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003C.onConnectionLost =  PC003COnConnectionLost;
    client_PC003C.onMessageArrived =  PC003COnMessageArrived;
    client_PC003C.connect({useSSL: true, onSuccess: PC003COnSubscribe, useSSL: true });
    // location.reload();
}

function PC003DSubscribe(work_center){
    
    gauge_ava_PC003D = new JustGage({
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

    gauge_pro_PC003D = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PC003D = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PC003D = new JustGage({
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
    client_PC003D = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003D.onConnectionLost = PC003DOnConnectionLost;
    client_PC003D.onMessageArrived = PC003DOnMessageArrived;
    client_PC003D.connect({useSSL: true, onSuccess: PC003DOnSubscribe, useSSL: true });
}

function PC003DOnSubscribe() {
    client_PC003D.subscribe('PRODUCTION/PC003D/DISPLAY/#');
}

function PC003DOnMessageArrived(message){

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
            gauge_ava_PC003D.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PC003D.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PC003D.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PC003D.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PC003DOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PC003D' + new Date().getTime();
    client_PC003D = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003D.onConnectionLost =  PC003DOnConnectionLost;
    client_PC003D.onMessageArrived =  PC003DOnMessageArrived;
    client_PC003D.connect({useSSL: true, onSuccess: PC003DOnSubscribe, useSSL: true });
    // location.reload();
}

function PC003ESubscribe(work_center){

    gauge_ava_PC003E = new JustGage({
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

    gauge_pro_PC003E = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PC003E = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PC003E = new JustGage({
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
    client_PC003E = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003E.onConnectionLost = PC003EOnConnectionLost;
    client_PC003E.onMessageArrived = PC003EOnMessageArrived;
    client_PC003E.connect({useSSL: true, onSuccess: PC003EOnSubscribe, useSSL: true });
}

function PC003EOnSubscribe() {
    client_PC003E.subscribe('PRODUCTION/PC003E/DISPLAY/#');
}

function PC003EOnMessageArrived(message){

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
            gauge_ava_PC003E.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PC003E.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PC003E.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PC003E.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PC003EOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PC003E' + new Date().getTime();
    client_PC003E = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003E.onConnectionLost =  PC003EOnConnectionLost;
    client_PC003E.onMessageArrived =  PC003EOnMessageArrived;
    client_PC003E.connect({useSSL: true, onSuccess: PC003EOnSubscribe, useSSL: true });
    // location.reload();
}

function PC003FSubscribe(work_center){

    gauge_ava_PC003F = new JustGage({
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

    gauge_pro_PC003F = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PC003F = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PC003F = new JustGage({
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
    client_PC003F = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003F.onConnectionLost = PC003FOnConnectionLost;
    client_PC003F.onMessageArrived = PC003FOnMessageArrived;
    client_PC003F.connect({useSSL: true, onSuccess: PC003FOnSubscribe, useSSL: true });
}

function PC003FOnSubscribe() {
    client_PC003F.subscribe('PRODUCTION/PC003F/DISPLAY/#');
}

function PC003FOnMessageArrived(message){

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
            gauge_ava_PC003F.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PC003F.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PC003F.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PC003F.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PC003FOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PC003F' + new Date().getTime();
    client_PC003F = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003F.onConnectionLost =  PC003FOnConnectionLost;
    client_PC003F.onMessageArrived =  PC003FOnMessageArrived;
    client_PC003F.connect({useSSL: true, onSuccess: PC003FOnSubscribe, useSSL: true });
    // location.reload();
}


function PC003GSubscribe(work_center){

    gauge_ava_PC003G = new JustGage({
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

    gauge_pro_PC003G = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PC003G = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PC003G = new JustGage({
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
    client_PC003G = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003G.onConnectionLost = PC003GOnConnectionLost;
    client_PC003G.onMessageArrived = PC003GOnMessageArrived;
    client_PC003G.connect({useSSL: true, onSuccess: PC003GOnSubscribe, useSSL: true });
}

function PC003GOnSubscribe() {
    client_PC003G.subscribe('PRODUCTION/PC003G/DISPLAY/#');
}

function PC003GOnMessageArrived(message){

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
            gauge_ava_PC003G.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PC003G.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PC003G.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PC003G.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}


function PC003GOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PC003G' + new Date().getTime();
    client_PC003G = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003G.onConnectionLost =  PC003GOnConnectionLost;
    client_PC003G.onMessageArrived =  PC003GOnMessageArrived;
    client_PC003G.connect({useSSL: true, onSuccess: PC003GOnSubscribe, useSSL: true });
    // location.reload();
}

function PC003ISubscribe(work_center){

    gauge_ava_PC003I = new JustGage({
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

    gauge_pro_PC003I = new JustGage({
        id: 'performance_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "performance",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_qua_PC003I = new JustGage({
        id: 'quality_'+work_center,
        value: 0,
        min: 0,
        max: 100,
        label: "quality",
        valueFontColor: '#010101',
        levelColors: ["#ff0000", "#f9c802", "#a9d70b"],
        textRenderer: (v) => { return v + '%'}
    });

    gauge_oee_PC003I = new JustGage({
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
    client_PC003I = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003I.onConnectionLost = PC003IOnConnectionLost;
    client_PC003I.onMessageArrived = PC003IOnMessageArrived;
    client_PC003I.connect({useSSL: true, onSuccess: PC003IOnSubscribe, useSSL: true });
}

function PC003IOnSubscribe() {
    client_PC003I.subscribe('PRODUCTION/PC003I/DISPLAY/#');
}

function PC003IOnMessageArrived(message){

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
            gauge_ava_PC003I.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/PRODUCTIVITY':
            var data = JSON.parse(message.payloadString);
            gauge_pro_PC003I.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/QUALITY':
            var data = JSON.parse(message.payloadString);
            gauge_qua_PC003I.refresh(data);
        break;
    case 'PRODUCTION/'+work_center+'/DISPLAY/OEE':
            var data = JSON.parse(message.payloadString);
            gauge_oee_PC003I.refresh(data);
        break;
        case 'PRODUCTION/'+work_center+'/DISPLAY/TIMELINE':
            var data = JSON.parse(message.payloadString);
            $('#timeline-'+work_center).html(data);
        break;
    }

}

function PC003IOnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    var clientID = 'PC003I' + new Date().getTime();
    client_PC003I = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_PC003I.onConnectionLost =  PC003IOnConnectionLost;
    client_PC003I.onMessageArrived =  PC003IOnMessageArrived;
    client_PC003I.connect({useSSL: true, onSuccess: PC003IOnSubscribe, useSSL: true });
    // location.reload();
}
