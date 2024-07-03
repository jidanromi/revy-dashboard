const mqtt_server = "mqtt.aisin-indonesia.co.id";
const mqtt_port = 8081;

window.onload = function() {
    ascc01Subscribe('ASCC01');
    ascc02Subscribe('ASCC02');
    ascc03Subscribe('ASCC03');
    ascc04Subscribe('ASCC04');
    ascc05Subscribe('ASCC05');
    ascd01Subscribe('ASCD01');
    ascd02Subscribe('ASCD02');
    ascd03Subscribe('ASCD03');
    asim01Subscribe('ASIM01');
    asim02Subscribe('ASIM02');
    asim03Subscribe('ASIM03');
    asim04Subscribe('ASIM04');
    asch01Subscribe('ASCH01');

    asca01Subscribe('ASCA01');
    asca02Subscribe('ASCA02');
    ashl01Subscribe('ASHL01');
    ashl02Subscribe('ASHL02');
    asdh01Subscribe('ASDH01');
    asdh02Subscribe('ASDH02');
    asrh01Subscribe('ASRH01');

    mads01Subscribe('MADS01');
    mads02Subscribe('MADS02');
    mads03Subscribe('MADS03');
    mads04Subscribe('MADS04');
    wecr02Subscribe('WECR02');
}

function asrh01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asrh01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asrh01.onConnectionLost = asrh01OnConnectionLost;
    client_asrh01.onMessageArrived = asrh01OnMessageArrived;
    client_asrh01.connect({onSuccess: asrh01OnSubscribe, useSSL: true });
}

function asrh01OnSubscribe() {
    client_asrh01.subscribe('PRODUCTION/ASRH01/DISPLAY/LINESTOP');
}

function asrh01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asrh01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asdh01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asdh01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asdh01.onConnectionLost = asdh01OnConnectionLost;
    client_asdh01.onMessageArrived = asdh01OnMessageArrived;
    client_asdh01.connect({onSuccess: asdh01OnSubscribe, useSSL: true });
}

function asdh01OnSubscribe() {
    client_asdh01.subscribe('PRODUCTION/ASDH01/DISPLAY/LINESTOP');
}

function asdh01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asdh01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asdh02Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asdh02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asdh02.onConnectionLost = asdh02OnConnectionLost;
    client_asdh02.onMessageArrived = asdh02OnMessageArrived;
    client_asdh02.connect({onSuccess: asdh02OnSubscribe, useSSL: true });
}

function asdh02OnSubscribe() {
    client_asdh02.subscribe('PRODUCTION/ASDH02/DISPLAY/LINESTOP');
}

function asdh02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asdh02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ashl01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ashl01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ashl01.onConnectionLost = ashl01OnConnectionLost;
    client_ashl01.onMessageArrived = ashl01OnMessageArrived;
    client_ashl01.connect({onSuccess: ashl01OnSubscribe, useSSL: true });
}

function ashl01OnSubscribe() {
    client_ashl01.subscribe('PRODUCTION/ASHL01/DISPLAY/LINESTOP');
}

function ashl01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ashl01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ashl02Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ashl02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ashl02.onConnectionLost = ashl02OnConnectionLost;
    client_ashl02.onMessageArrived = ashl02OnMessageArrived;
    client_ashl02.connect({onSuccess: ashl02OnSubscribe, useSSL: true });
}

function ashl02OnSubscribe() {
    client_ashl02.subscribe('PRODUCTION/ASHL02/DISPLAY/LINESTOP');
}

function ashl02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ashl02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asca01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asca01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asca01.onConnectionLost = asca01OnConnectionLost;
    client_asca01.onMessageArrived = asca01OnMessageArrived;
    client_asca01.connect({onSuccess: asca01OnSubscribe, useSSL: true });
}

function asca01OnSubscribe() {
    client_asca01.subscribe('PRODUCTION/ASCA01/DISPLAY/LINESTOP');
}

function asca01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asca01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asca02Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asca02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asca02.onConnectionLost = asca02OnConnectionLost;
    client_asca02.onMessageArrived = asca02OnMessageArrived;
    client_asca02.connect({onSuccess: asca02OnSubscribe, useSSL: true });
}

function asca02OnSubscribe() {
    client_asca02.subscribe('PRODUCTION/ASCA02/DISPLAY/LINESTOP');
}

function asca02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asca02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asim01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asim01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asim01.onConnectionLost = asim01OnConnectionLost;
    client_asim01.onMessageArrived = asim01OnMessageArrived;
    client_asim01.connect({onSuccess: asim01OnSubscribe, useSSL: true });
}

function asim01OnSubscribe() {
    client_asim01.subscribe('PRODUCTION/ASIM01/DISPLAY/LINESTOP');
}

function asim01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asim01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asim02Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asim02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asim02.onConnectionLost = asim02OnConnectionLost;
    client_asim02.onMessageArrived = asim02OnMessageArrived;
    client_asim02.connect({onSuccess: asim02OnSubscribe, useSSL: true });
}

function asim02OnSubscribe() {
    client_asim02.subscribe('PRODUCTION/ASIM02/DISPLAY/LINESTOP');
}

function asim02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);


    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asim02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asim03Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asim03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asim03.onConnectionLost = asim03OnConnectionLost;
    client_asim03.onMessageArrived = asim03OnMessageArrived;
    client_asim03.connect({onSuccess: asim03OnSubscribe, useSSL: true });
}

function asim03OnSubscribe() {
    client_asim03.subscribe('PRODUCTION/ASIM03/DISPLAY/LINESTOP');
}

function asim03OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asim03OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asim04Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asim04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asim04.onConnectionLost = asim04OnConnectionLost;
    client_asim04.onMessageArrived = asim04OnMessageArrived;
    client_asim04.connect({onSuccess: asim04OnSubscribe, useSSL: true });
}

function asim04OnSubscribe() {
    client_asim04.subscribe('PRODUCTION/ASIM04/DISPLAY/LINESTOP');
}

function asim04OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asim04OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function asch01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_asch01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_asch01.onConnectionLost = asch01OnConnectionLost;
    client_asch01.onMessageArrived = asch01OnMessageArrived;
    client_asch01.connect({onSuccess: asch01OnSubscribe, useSSL: true });
}

function asch01OnSubscribe() {
    client_asch01.subscribe('PRODUCTION/ASCH01/DISPLAY/LINESTOP');
}

function asch01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function asch01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascc01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascc01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascc01.onConnectionLost = ascc01OnConnectionLost;
    client_ascc01.onMessageArrived = ascc01OnMessageArrived;
    client_ascc01.connect({onSuccess: ascc01OnSubscribe, useSSL: true });
}

function ascc01OnSubscribe() {
    client_ascc01.subscribe('PRODUCTION/ASCC01/DISPLAY/LINESTOP');
}

function ascc01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascc01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascc02Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascc02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascc02.onConnectionLost = ascc02OnConnectionLost;
    client_ascc02.onMessageArrived = ascc02OnMessageArrived;
    client_ascc02.connect({onSuccess: ascc02OnSubscribe, useSSL: true });
}

function ascc02OnSubscribe() {
    client_ascc02.subscribe('PRODUCTION/ASCC02/DISPLAY/LINESTOP');
}

function ascc02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascc02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascc03Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascc03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascc03.onConnectionLost = ascc03OnConnectionLost;
    client_ascc03.onMessageArrived = ascc03OnMessageArrived;
    client_ascc03.connect({onSuccess: ascc03OnSubscribe, useSSL: true });
}

function ascc03OnSubscribe() {
    client_ascc03.subscribe('PRODUCTION/ASCC03/DISPLAY/LINESTOP');
}

function ascc03OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascc03OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascc04Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascc04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascc04.onConnectionLost = ascc04OnConnectionLost;
    client_ascc04.onMessageArrived = ascc04OnMessageArrived;
    client_ascc04.connect({onSuccess: ascc04OnSubscribe, useSSL: true });
}

function ascc04OnSubscribe() {
    client_ascc04.subscribe('PRODUCTION/ASCC04/DISPLAY/LINESTOP');
}

function ascc04OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascc04OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascc05Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascc05 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascc05.onConnectionLost = ascc05OnConnectionLost;
    client_ascc05.onMessageArrived = ascc05OnMessageArrived;
    client_ascc05.connect({onSuccess: ascc05OnSubscribe, useSSL: true });
}

function ascc05OnSubscribe() {
    client_ascc05.subscribe('PRODUCTION/ASCC05/DISPLAY/LINESTOP');
}

function ascc05OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascc05OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascd01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascd01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascd01.onConnectionLost = ascd01OnConnectionLost;
    client_ascd01.onMessageArrived = ascd01OnMessageArrived;
    client_ascd01.connect({onSuccess: ascd01OnSubscribe, useSSL: true });
}

function ascd01OnSubscribe() {
    client_ascd01.subscribe('PRODUCTION/ASCD01/DISPLAY/LINESTOP');
}

function ascd01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascd01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascd02Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascd02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascd02.onConnectionLost = ascd02OnConnectionLost;
    client_ascd02.onMessageArrived = ascd02OnMessageArrived;
    client_ascd02.connect({onSuccess: ascd02OnSubscribe, useSSL: true });
}

function ascd02OnSubscribe() {
    client_ascd02.subscribe('PRODUCTION/ASCD02/DISPLAY/LINESTOP');
}

function ascd02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascd02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascd03Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascd03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascd03.onConnectionLost = ascd03OnConnectionLost;
    client_ascd03.onMessageArrived = ascd03OnMessageArrived;
    client_ascd03.connect({onSuccess: ascd03OnSubscribe, useSSL: true });
}

function ascd03OnSubscribe() {
    client_ascd03.subscribe('PRODUCTION/ASCD03/DISPLAY/LINESTOP');
}

function ascd03OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascd03OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function ascd04Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_ascd04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_ascd04.onConnectionLost = ascd04OnConnectionLost;
    client_ascd04.onMessageArrived = ascd04OnMessageArrived;
    client_ascd04.connect({onSuccess: ascd04OnSubscribe, useSSL: true });
}

function ascd04OnSubscribe() {
    client_ascd04.subscribe('PRODUCTION/ASCD04/DISPLAY/LINESTOP');
}

function ascd04OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function ascd04OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function mads01Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_mads01 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_mads01.onConnectionLost = mads01OnConnectionLost;
    client_mads01.onMessageArrived = mads01OnMessageArrived;
    client_mads01.connect({onSuccess: mads01OnSubscribe, useSSL: true });
}

function mads01OnSubscribe() {
    client_mads01.subscribe('PRODUCTION/MADS01/DISPLAY/LINESTOP');
}

function mads01OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function mads01OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function mads02Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_mads02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_mads02.onConnectionLost = mads02OnConnectionLost;
    client_mads02.onMessageArrived = mads02OnMessageArrived;
    client_mads02.connect({onSuccess: mads02OnSubscribe, useSSL: true });
}

function mads02OnSubscribe() {
    client_mads02.subscribe('PRODUCTION/MADS02/DISPLAY/LINESTOP');
}

function mads02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function mads02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function mads03Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_mads03 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_mads03.onConnectionLost = mads03OnConnectionLost;
    client_mads03.onMessageArrived = mads03OnMessageArrived;
    client_mads03.connect({onSuccess: mads03OnSubscribe, useSSL: true });
}

function mads03OnSubscribe() {
    client_mads03.subscribe('PRODUCTION/MADS03/DISPLAY/LINESTOP');
}

function mads03OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function mads03OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function mads04Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_mads04 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_mads04.onConnectionLost = mads04OnConnectionLost;
    client_mads04.onMessageArrived = mads04OnMessageArrived;
    client_mads04.connect({onSuccess: mads04OnSubscribe, useSSL: true });
}

function mads04OnSubscribe() {
    client_mads04.subscribe('PRODUCTION/MADS04/DISPLAY/LINESTOP');
}

function mads04OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function mads04OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}

function wecr02Subscribe(work_center){
    var clientID = work_center + new Date().getTime();
    client_wecr02 = new Paho.MQTT.Client(mqtt_server, mqtt_port, clientID);
    client_wecr02.onConnectionLost = wecr02OnConnectionLost;
    client_wecr02.onMessageArrived = wecr02OnMessageArrived;
    client_wecr02.connect({onSuccess: wecr02OnSubscribe, useSSL: true });
}

function wecr02OnSubscribe() {
    client_wecr02.subscribe('PRODUCTION/WECR02/DISPLAY/LINESTOP');
}

function wecr02OnMessageArrived(message){

    var res = message.destinationName.split('/');
    var work_center = res[1];
    var data = JSON.parse(message.payloadString);

    if(data.flg_status != 0){

        if(data.id_ls == 'LS4' || data.id_ls == 'LS5' || data.id_ls == 'LS23' || data.id_ls == 'LS24'){
    
            $('#tr-' + work_center).show();
    
            if(data.problem_duration_second >= 7200){
                $('#td-' + work_center).css('background','#A72185');
                $('#td-' + work_center).css('color','#ffffff');
            }else{
                if(data.flg_status == 3){
                    $('#td-' + work_center).css('background','#2F318B');
                    $('#td-' + work_center).css('color','#ffffff');
                }else if(data.flg_status == 2){
                    $('#td-' + work_center).css('background','#ec3838');
                    $('#td-' + work_center).css('color','#ffffff');
                }else{
                    $('#td-' + work_center).css('background','#FFF842');
                    $('#td-' + work_center).css('color','#403E10');
                }
            }
    
            $('#td-' + work_center).text(work_center);
            $('#td-start-time-' + work_center).text(data.problem_start);
            $('#td-problem-' + work_center).text(data.problem_desc);
            $('#td-problem-duration-' + work_center).text(data.problem_duration);
            $('#td-followup-' + work_center).text(data.follower);
    
        }

    }

}

function wecr02OnConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log(responseObject.errorMessage);
    }
    location.reload();
}
