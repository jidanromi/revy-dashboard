var http = require('http');
var express = require('express');
var app = module.exports.app = express();
var server = http.createServer(app);
var io = require('socket.io')(server);
var mysql = require('mysql');
var NanoTimer = require('nanotimer');

//CORS handle error allowing differen server or etc
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header(
        "Access-Control-Allow-Headers", 
        "Origin, X-Requested-With, Content-Type, Accept, Authorization"
    );
    if(req.method === "OPTIONS"){
        res.header('Access-Control-Allow-Methods', 'PUT, POST, PATCH, DELETE, GET');
        return res.status(200).json({});
    }
    next();
});

var q_comment = "SELECT concat('<div class=row><div class=col-lg-12><div class=media><a class=pull-left href=#><img class=','img-circle',' src=img/',LEFT(c.CHR_USERNAME, 4),'.jpg></a><div class=media-body><h5 class=media-heading>',SUBSTRING(c.CHR_USERNAME, 6,20),'<i> - ',LEFT(c.CHR_WO_NUMBER,6),'</i>','<span class=', 'pull-right','>',LEFT(c.CHR_START,5),' - ',LEFT(c.CHR_END,5),'</span></h5><p class=style_comment><i>ISSUE</i> : ',c.CHR_COMMENT,'<br> <i>C/A</i> : ',c.CHR_CORRECTIVE_ACTION,'</p></div></div></div></div><hr>') as comment  FROM tt_comment c INNER JOIN disp_ops_master m ON c.CHR_WO_NUMBER = m.chr_doc_id";
var q_line_stop = "SELECT m.int_flg_panel, m.chr_wcenter, CONCAT('SHIFT', m.chr_shift) AS chr_shift, \n\
                    CASE m.int_flg_longshift WHEN '1' THEN 'LONG SHIFT' ELSE 'NORMAL' END chr_shift_type, m.int_id_losstime, m.int_flg_linestop, CASE m.int_id_losstime WHEN 'LS5' THEN 'MACHINE' WHEN 'LS4' THEN 'DIES/JIG' ELSE 'NON BREAKDOWN' END AS chr_linestop,\n\
                    INT_JAM1, INT_JAM2,  INT_JAM3, INT_JAM4, INT_JAM5, INT_JAM6, INT_JAM7, INT_JAM8, INT_JAM9, INT_JAM10, \n\
                    INT_JAM11, INT_JAM12, INT_JAM1 + INT_JAM2 + INT_JAM3 + INT_JAM4 + INT_JAM5 + INT_JAM6 + INT_JAM7 + \n\
                    INT_JAM8 + INT_JAM9 + INT_JAM10 + INT_JAM11 + INT_JAM12 AS TOTAL, \n\
                    FORMAT(((INT_JAM1 + INT_JAM2 + INT_JAM3 + INT_JAM4 + INT_JAM5 + INT_JAM6 + INT_JAM7 + INT_JAM8 + \n\
                    INT_JAM9 + INT_JAM10 + INT_JAM11 + INT_JAM12)/60),0) AS TOTAL_IN_MINUTE,	\n\
                    INT_FLG_FOLLOWUP, l.CHR_NPK , IFNULL(l.CHR_USERNAME,'-') CHR_USERNAME, \n\
                    IFNULL(CONCAT ( LEFT(l.CHR_LS_WAIT,2) , ':' , SUBSTRING(l.CHR_LS_WAIT,3,2) ),'-')  CHR_LS_WAIT, \n\
                    IFNULL(CONCAT ( LEFT(l.CHR_LS_START,2) , ':' , SUBSTRING(l.CHR_LS_START,3,2) ),'-')  CHR_LS_START FROM tt_losttime l \n\
                    INNER JOIN disp_ops_master m WHERE l.CHR_WO_NUMBER = m.chr_doc_id AND l.INT_ID_LOSTTIME = m.int_id_losstime \n\
                    AND m.int_flg_panel = 1 AND m.int_flg_linestop = 1 AND m.int_id_losstime IN ('LS4','LS5') ORDER BY l.INT_ID DESC LIMIT 1";

var q_master_disp = "SELECT  CASE WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 )) +  \n\
(DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))<= ((( LEFT(mt.chr_break1_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))THEN ROUND((((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 ))  \n\
+ (DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) - (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) +  \n\
SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) +  \n\
SUM(INT_JAM11) + SUM(INT_JAM12),0) bridging from disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id  \n\
WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2) WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))>  \n\
((( LEFT(mt.chr_break1_start,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))&& ((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 )) +  \n\
(DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))<= ((( LEFT(mt.chr_break1_end,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))THEN ROUND((((( LEFT(mt.chr_break1_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) -  \n\
(SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) + SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) +  \n\
SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + SUM(INT_JAM11) +  \n\
SUM(INT_JAM12),0) bridging  \n\
from disp_ops_master mt  \n\
INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id  \n\
WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2)  \n\
WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 )) +  \n\
(DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))> ((( LEFT(mt.chr_break1_end,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) && ((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))<= ((( LEFT(mt.chr_break2_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))THEN ROUND((((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) - ((( LEFT(mt.chr_break1_end,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) + ((( LEFT(mt.chr_break1_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) - (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) + SUM(INT_JAM3) + SUM(INT_JAM4) +  \n\
SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + SUM(INT_JAM11) +  \n\
SUM(INT_JAM12),0) bridging from disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id  \n\
WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2)WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))> ((( LEFT(mt.chr_break2_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))&& ((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))<= ((( LEFT(mt.chr_break2_end,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))THEN ROUND((((( LEFT(mt.chr_break2_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) - ((( LEFT(mt.chr_break1_end,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) + ((( LEFT(mt.chr_break1_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) - (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) + SUM(INT_JAM3) + SUM(INT_JAM4) +  \n\
SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + SUM(INT_JAM11) +  \n\
SUM(INT_JAM12),0) bridging from disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id  \n\
WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2)WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))>  \n\
((( LEFT(mt.chr_break2_end,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))&& ((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 )) +  \n\
(DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))<= ((( LEFT(mt.chr_break3_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break3_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))  \n\
THEN ROUND((((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) - ((( LEFT(mt.chr_break1_end,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) +  \n\
( RIGHT(mt.chr_break1_end,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) + ((( LEFT(mt.chr_break1_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) -  \n\
((( LEFT(mt.chr_break2_end,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) + ((( LEFT(mt.chr_break2_start,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) +  \n\
( RIGHT(mt.chr_break2_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) - (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) +  \n\
SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) +  \n\
SUM(INT_JAM11) + SUM(INT_JAM12),0) bridging from disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id  \n\
WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2)WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) > ((( LEFT(mt.chr_break3_start,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) +  \n\
( RIGHT(mt.chr_break3_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))&& ((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) <= ((( LEFT(mt.chr_break3_end,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) +  \n\
( RIGHT(mt.chr_break3_end,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))THEN ROUND((((( LEFT(mt.chr_break3_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break3_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) -  \n\
((( LEFT(mt.chr_break1_end,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) + ((( LEFT(mt.chr_break1_start,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) +  \n\
( RIGHT(mt.chr_break1_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) - ((( LEFT(mt.chr_break2_end,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_end,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) +  \n\
((( LEFT(mt.chr_break2_start,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) - (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) + SUM(INT_JAM3) + SUM(INT_JAM4) +  \n\
SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + SUM(INT_JAM11) + SUM(INT_JAM12),0)  \n\
bridging from disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id  \n\
WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2)WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2)* 3600 )) + (DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) >  \n\
((( LEFT(mt.chr_break3_end,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break3_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60))THEN ROUND((((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 )) +  \n\
(DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) - ((( LEFT(mt.chr_break1_end,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_end,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) +  \n\
((( LEFT(mt.chr_break1_start,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_start,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) - ((( LEFT(mt.chr_break2_end,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) +  \n\
( RIGHT(mt.chr_break2_end,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) + ((( LEFT(mt.chr_break2_start,2) * 3600 -  \n\
LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break2_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) -  \n\
((( LEFT(mt.chr_break3_end,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break3_end,2) * 60) -  \n\
(RIGHT(mt.chr_meeting_break_end,2) * 60)) + ((( LEFT(mt.chr_break3_start,2) * 3600 - LEFT(mt.chr_meeting_break_end,2) * 3600 )) +  \n\
( RIGHT(mt.chr_break3_start,2) * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) - (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) +  \n\
SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) +  \n\
SUM(INT_JAM11) + SUM(INT_JAM12),0) bridging from disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id  \n\
WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2)ELSE 'underdevelopment'END AS actual_ct,  \n\
      mt.chr_wcenter,  \n\
COUNT(ls.INT_ID_LOSTTIME) AS frekuensi, CONCAT('SHIFT', mt.chr_shift) AS chr_shift, CONCAT(RIGHT(mt.chr_date,2),'/',  \n\
MID(mt.chr_date,5,2),'/', LEFT(mt.chr_date,4)) AS chr_date, CASE int_flg_longshift WHEN '1' THEN 'LONG SHIFT' ELSE 'NORMAL'  \n\
END chr_shift_type, IFNULL(mt.chr_pno,'-') as chr_pno,  \n\
        CASE mt.int_id_losstime   \n\
            WHEN 'LS1' THEN CONCAT('DANDORI (' , COUNT(ls.INT_ID_LOSTTIME) , ')')  \n\
            WHEN 'LS2' THEN CONCAT('QUALITY (' , COUNT(ls.INT_ID_LOSTTIME) , ')')  \n\
            WHEN 'LS3' THEN CONCAT('TRIAL (' , COUNT(ls.INT_ID_LOSTTIME) , ')')  \n\
            WHEN 'LS4' THEN CONCAT('BREAKDOWN (' , COUNT(ls.INT_ID_LOSTTIME) , ')')  \n\
            WHEN 'LS5' THEN CONCAT('BREAKDOWN (' , COUNT(ls.INT_ID_LOSTTIME) , ')')  \n\
            WHEN 'LS14' THEN CONCAT('BRIDGING (' , COUNT(ls.INT_ID_LOSTTIME) , ')')  \n\
        ELSE CONCAT('OTHERS (' , COUNT(ls.INT_ID_LOSTTIME) , ')') END AS line_stop,  \n\
ROUND(  \n\
    (  \n\
    (mt.int_prdcount * mt.int_cycle_time) / (  \n\
    ROUND(TIME_TO_SEC(TIMEDIFF(NOW(), int_timestamp_start)),2) -   \n\
    (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) + SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + SUM(INT_JAM11) + SUM(INT_JAM12),0) bridging FROM disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id WHERE ls.INT_ID_LOSTTIME <> 'LS14') -   \n\
CASE   \n\
WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break4_end,2) * 60 + RIGHT(chr_break4_end,2)    \n\
THEN (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 +   \n\
(LEFT(chr_break2_end,2) - LEFT(chr_break2_start,2)) * 3600 + (RIGHT(chr_break2_end,2) - RIGHT(chr_break2_start,2)) * 60 +  \n\
(LEFT(chr_break3_end,2) - LEFT(chr_break3_start,2)) * 3600 + (RIGHT(chr_break3_end,2) - RIGHT(chr_break3_start,2)) * 60 +  \n\
(LEFT(chr_break4_end,2) - LEFT(chr_break4_start,2)) * 3600 + (RIGHT(chr_break4_end,2) - RIGHT(chr_break4_start,2)) * 60  \n\
WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break3_end,2) * 60 + RIGHT(chr_break3_end,2)   \n\
THEN (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 +   \n\
(LEFT(chr_break2_end,2) - LEFT(chr_break2_start,2)) * 3600 + (RIGHT(chr_break2_end,2) - RIGHT(chr_break2_start,2)) * 60 +  \n\
(LEFT(chr_break3_end,2) - LEFT(chr_break3_start,2)) * 3600 + (RIGHT(chr_break3_end,2) - RIGHT(chr_break3_start,2)) * 60  \n\
WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break2_end,2) * 60 + RIGHT(chr_break2_end,2)   \n\
THEN (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 +   \n\
(LEFT(chr_break2_end,2) - LEFT(chr_break2_start,2)) * 3600 + (RIGHT(chr_break2_end,2) - RIGHT(chr_break2_start,2)) * 60  \n\
WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break1_end,2) * 60 + RIGHT(chr_break1_end,2)   \n\
THEN (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60  \n\
ELSE 0 END   \n\
    )  \n\
)  \n\
,2) * 100 AS oa,   \n\
mt.chr_backno, mt.chr_part_name, mt.int_qty_per_box, mt.int_prdtarget, mt.chr_jam_masuk,  \n\
mt.int_prdplan, mt.int_prdcount ,  \n\
IFNULL(CAST(FLOOR((mt.int_prdcount / mt.int_prdplan) * 100) AS UNSIGNED),0) AS percentage,  \n\
CONCAT(IFNULL(CAST(FLOOR((int_prdcount / int_prdplan) * 100) AS UNSIGNED),0),'%') AS percentage_string,  \n\
CASE mt.int_id_losstime WHEN 'LS1' THEN 'Dandori' WHEN 'LS2' THEN 'Quality' WHEN 'LS3' THEN 'trial' WHEN 'LS4' THEN 'Breakdown' WHEN 'LS5' THEN 'Breakdown' WHEN 'LS6' THEN 'mat. Shortage' WHEN 'LS7' THEN 'Others' WHEN 'LS8' THEN 'Others' WHEN 'LS9' THEN 'Henkaten/3S' WHEN 'LS10' THEN 'Henkaten/3S' WHEN 'LS11' THEN 'Others' WHEN 'LS12' THEN 'Others' WHEN 'LS13' THEN 'Others' WHEN 'LS14' THEN 'Bridging' WHEN 'LS15' THEN 'Others' WHEN 'LS16' THEN 'Others' WHEN 'LS16' THEN 'Others' WHEN 'LS17' THEN 'Others' WHEN 'LS18' THEN 'Henkaten/3S' WHEN 'LS19' THEN 'Others' WHEN 'LS20' THEN 'Others' WHEN 'LS21' THEN 'Others' ELSE 'Normal' END AS  chr_losstime,  \n\
ROUND(((mt.int_plan_tt - mt.int_prdcount) * mt.int_cycle_time)/3600,2) AS ot, mt.int_cycle_time, mt.chr_message,  \n\
mt.chr_username, LEFT(mt.chr_created_time,5) AS chr_created_time, mt.int_flg_longshift, mt.int_flg_linestop,  \n\
mt.int_flg_panel, mt.chr_npk, mt.chr_lastman, mt.chr_no_hp, mt.int_man_power,mt.int_id_losstime,  \n\
mt.int_plan_tt, mt.int_tt, ls.INT_FLG_FOLLOWUP, ls.CHR_USERNAME as CHR_FOLLOWUP_BY, mt.int_dandori_standard, mt.int_total_pos from disp_ops_master mt   \n\
INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id AND mt.int_id_losstime = ls.INT_ID_LOSTTIME";

var q_update_followup = "SELECT SUBSTRING(CHR_WO_NUMBER, 1, 6) AS CHR_WORK_CENTER, INT_FLG_FOLLOWUP, \n\
                    CHR_USERNAME FROM tt_losttime ORDER BY int_id DESC LIMIT 1";

//same
var query_eff = "SELECT \n\
    IFNULL(CAST(SUM(INT_ACT1) / INT_JAM1 * 100 AS UNSIGNED),'-') INT_ACT1, \n\
    IFNULL(CAST(SUM(INT_ACT2) / INT_JAM2 * 100 AS UNSIGNED),'-') INT_ACT2, \n\
    IFNULL(CAST(SUM(INT_ACT3) / INT_JAM3 * 100 AS UNSIGNED),'-') INT_ACT3, \n\
    IFNULL(CAST(SUM(INT_ACT4) / INT_JAM4 * 100 AS UNSIGNED),'-') INT_ACT4, \n\
    IFNULL(CAST(SUM(INT_ACT5) / INT_JAM5 * 100 AS UNSIGNED),'-') INT_ACT5, \n\
    IFNULL(CAST(SUM(INT_ACT6) / INT_JAM6 * 100 AS UNSIGNED),'-') INT_ACT6, \n\
    IFNULL(CAST(SUM(INT_ACT7) / INT_JAM7 * 100 AS UNSIGNED),'-') INT_ACT7, \n\
    IFNULL(CAST(SUM(INT_ACT8) / INT_JAM8 * 100 AS UNSIGNED),'-') INT_ACT8, \n\
    IFNULL(CAST(SUM(INT_ACT9) / INT_JAM9 * 100 AS UNSIGNED),'-') INT_ACT9, \n\
    IFNULL(CAST(SUM(INT_ACT10) / INT_JAM10 * 100 AS UNSIGNED),'-') INT_ACT10, \n\
    IFNULL(CAST(SUM(INT_ACT11) / INT_JAM11 * 100 AS UNSIGNED),'-') INT_ACT11, \n\
    IFNULL(CAST(SUM(INT_ACT12) / INT_JAM12 * 100 AS UNSIGNED),'-') INT_ACT12 \n\
    FROM tt_production_result tt INNER JOIN disp_ops_master m ON tt.CHR_WO_NUMBER = m.chr_doc_id";

var query_ls_breakdown = "SELECT COUNT(*) AS FREKUENSI,ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS TOTAL FROM tt_losttime l INNER JOIN disp_ops_master m ON l.CHR_WO_NUMBER = m.chr_doc_id WHERE INT_ID_LOSTTIME IN ('LS4','LS5')";
var query_ls_dandori = "SELECT COUNT(*) AS FREKUENSI,ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS TOTAL FROM tt_losttime l INNER JOIN disp_ops_master m ON l.CHR_WO_NUMBER = m.chr_doc_id WHERE INT_ID_LOSTTIME IN ('LS1')";
var query_ls_henkaten = "SELECT COUNT(*) AS FREKUENSI,ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS TOTAL FROM tt_losttime l INNER JOIN disp_ops_master m ON l.CHR_WO_NUMBER = m.chr_doc_id WHERE INT_ID_LOSTTIME IN ('LS9','LS10','LS18')";
var query_ls_quality = "SELECT COUNT(*) AS FREKUENSI,ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS TOTAL FROM tt_losttime l INNER JOIN disp_ops_master m ON l.CHR_WO_NUMBER = m.chr_doc_id WHERE INT_ID_LOSTTIME IN ('LS2')";
var query_ls_shortage = "SELECT COUNT(*) AS FREKUENSI,ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS TOTAL FROM tt_losttime l INNER JOIN disp_ops_master m ON l.CHR_WO_NUMBER = m.chr_doc_id WHERE INT_ID_LOSTTIME IN ('LS6')";
var query_ls_others = "SELECT COUNT(*) AS FREKUENSI,ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS TOTAL FROM tt_losttime l INNER JOIN disp_ops_master m ON l.CHR_WO_NUMBER = m.chr_doc_id WHERE INT_ID_LOSTTIME NOT IN ('LS1','LS2','LS4','LS5','LS6','LS9','LS10','LS18')";
var query_ls_total = "SELECT ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS TOTAL FROM tt_losttime l INNER JOIN disp_ops_master m ON l.CHR_WO_NUMBER = m.chr_doc_id";

app.use(express.static('public'));

//view untuk REALTIME MONITORING PRODUCTIVITY
app.get('/dashboard', function (req, res) {
    res.sendFile('revy/revy_dashboard.html', {root: __dirname});
});

app.get('/unitparts', function (req, res) {
    res.sendFile('revy/unitparts.html', {root: __dirname});
});

app.get('/doorframe', function (req, res) {
    res.sendFile('revy/doorframe.html', {root: __dirname});
});

app.get('/welding_doorframe', function (req, res) {
    res.sendFile('revy/welding_doorframe.html', {root: __dirname});
});

app.get('/bodyparts', function (req, res) {
    res.sendFile('revy/bodyparts.html', {root: __dirname});
});

app.get('/doorlock', function (req, res) {
    res.sendFile('revy/doorlock.html', {root: __dirname});
});

app.get('/welding_doorframe', function (req, res) {
    res.sendFile('revy/welding_doorframe.html', {root: __dirname});
});

app.get('/stamping_ctype', function (req, res) {
    res.sendFile('revy/stamping_ctype.html', {root: __dirname});
});

app.get('/stamping_ktype', function (req, res) {
    res.sendFile('revy/stamping_ktype.html', {root: __dirname});
});

app.get('/stamping_manual', function (req, res) {
    res.sendFile('revy/stamping_manual.html', {root: __dirname});
});

app.get('/injection70', function (req, res) {
    res.sendFile('revy/injection_70t.html', {root: __dirname});
});

app.get('/injection280', function (req, res) {
    res.sendFile('revy/injection_280t.html', {root: __dirname});
});

app.get('/injection', function (req, res) {
    res.sendFile('revy/injection.html', {root: __dirname});
});

app.get('/rollforming', function (req, res) {
    res.sendFile('revy/rollforming.html', {root: __dirname});
});

//view untuk MONITORING LINE
app.get('/lemmon_dashboard', function (req, res) {
    res.sendFile('lemmon/lemmon_dashboard.html', {root: __dirname});
});

app.get('/lemmon_unitparts', function (req, res) {
    res.sendFile('lemmon/lemmon_unitparts.html', {root: __dirname});
});

app.get('/lemmon_manufacture', function (req, res) {
    res.sendFile('lemmon/lemmon_manufacture.html', {root: __dirname});
});

app.get('/lemmon_subassy', function (req, res) {
    res.sendFile('lemmon/lemmon_subassy.html', {root: __dirname});
});

app.get('/map', function (req, res) {
    res.sendFile('map/map.html', {root: __dirname});
});


//handling error url
app.use(function(req, res, next){
    const error = new Error('Not Found');
    error.status = 404;
    next(error);
});

app.use(function(error, req, res, next){
    res.status(error.status || 505);
    res.json({
        error: {
            message : error.message
        }
    });
});

var db_config_pr001a = {
    host: '172.16.37.230',
    user: 'root',
    password: 'aisin',
    database: 'display'
};

var db_config_pr001b = {
    host: '172.16.37.230',
    user: 'root',
    password: 'aisin',
    database: 'display2'
};

var db_config_pr002a = {
    host: '172.16.37.232',
    user: 'root',
    password: 'aisin',
    database: 'display'
};

// var db_config_pr002b = {
//     host: '172.16.37.233',
//     user: 'root',
//     password: 'aisin',
//     database: 'display'
// };

var db_config_pr002d = {
    host: '172.16.37.231',
    user: 'root',
    password: 'aisin',
    database: 'display'
};

var db_config_pr002e = {
    host: '172.16.37.231',
    user: 'root',
    password: 'aisin',
    database: 'display2'
};

// var db_config_pr002c = {
//     host: '172.16.37.234',
//     user: 'root',
//     password: 'aisin',
//     database: 'display'
// };

// var db_config_pr003a = {
//     host: '172.16.37.235',
//     user: 'root',
//     password: 'aisin',
//     database: 'display'
// };

// var db_config_pr003b = {
//     host: '172.16.37.235',
//     user: 'root',
//     password: 'aisin',
//     database: 'display2'
// };

// var db_config_pr003c = {
//     host: '172.16.37.235',
//     user: 'root',
//     password: 'aisin',
//     database: 'display3'
// };

var db_config_pr004c = {
    host: '172.16.37.236',
    user: 'root',
    password: 'aisin',
    database: 'display2'
};

var db_config_pr005b = {
    host: '172.16.37.236',
    user: 'root',
    password: 'aisin',
    database: 'display'
};

var db_config_pr006i = {
    host: '172.16.37.232',
    user: 'root',
    password: 'aisin',
    database: 'display_pr006i'
};

// var db_config_pr006q = {
//     host: '172.16.37.237',
//     user: 'root',
//     password: 'aisin',
//     database: 'display'
// };

// var db_config_pr007c = {
//     host: '172.16.37.238',
//     user: 'root',
//     password: 'aisin',
//     database: 'display'
// };

// var db_config_pr008b = {
//     host: '172.16.37.239',
//     user: 'root',
//     password: 'aisin',
//     database: 'display'
// };

// var db_config_pr009b = {
//     host: '172.16.37.240',
//     user: 'root',
//     password: 'aisin',
//     database: 'display'
// };

var db_config_pc003a = {
    host: '172.16.37.156',
    user: 'root',
    password: 'aisin',
    database: 'display_pc003a'
};

var db_config_pc003b = {
    host: '172.16.37.157',
    user: 'root',
    password: 'aisin',
    database: 'display_pc003b'
};

var db_config_pc003c = {
    host: '172.16.37.158',
    user: 'root',
    password: 'aisin',
    database: 'display_pc003c'
};

var db_config_pc003d = {
    host: '172.16.37.207',
    user: 'root',
    password: 'aisin',
    database: 'display_pc003d'
};

var db_config_pc003e = {
    host: '172.16.37.122',
    user: 'root',
    password: 'aisin',
    database: 'display_pc003e'
};

var db_config_pc003f = {
    host: '172.16.37.124',
    user: 'root',
    password: 'aisin',
    database: 'display_pc003f'
};

var db_config_pc003g = {
    host: '172.16.37.125',
    user: 'root',
    password: 'aisin',
    database: 'display_pc003g'
};

var db_config_pc003i = {
    host: '172.16.37.123',
    user: 'root',
    password: 'aisin',
    database: 'display_pc003i'
};

// var db_config_pc001a = {
//     host: '172.16.38.52',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_pc001a'
// };

// var db_config_pc001b = {
//     host: '172.16.38.53',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_pc001b'
// };

// var db_config_pc001c = {
//     host: '172.16.38.54',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_pc001c'
// };

// var db_config_pc001d = {
//     host: '172.16.38.55',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_pc001d'
// };

// var db_config_wedf01 = {
//     host: '172.16.37.121',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_wedf01'
// };

// var db_config_wedf04 = {
//     host: '172.16.37.120',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_wedf04'
// };

// var db_config_wedf08 = {
//     host: '172.16.37.122',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_wedf08'
// };

// var db_config_wedf10 = {
//     host: '172.16.37.123',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_wedf10'
// };

// var db_config_wedf15 = {
//     host: '172.16.37.124',
//     user: 'root',
//     password: 'aisin',
//     database: 'display_wedf15'
// };

// var db_config_android = {
//     host: '192.168.0.249',
//     user: 'app_db_android',
//     password: 'YaPMLGhSFwVS2dza',
//     database: 'db_android'
// };

// Additional by : IJA
// Function : Update Lemmon x Preventive Schedule
var db_config_prev = {
    user: 'app_db_ais',
    password: 'VL2SvE4d6Syq5U5S',
    server: '192.168.0.223',
    database: 'DB_AIS'
};

var connection_prev;

var status_prev = 0;
function handleDisconnect_prev() {
    connection_prev = mysql.createPool(db_config_prev);
}
handleDisconnect_prev();

var connection_pr001a;
var connection_pr001b;
var connection_pr002a;
// var connection_pr002b;
// var connection_pr002c;
var connection_pr002d;
var connection_pr002e;
// var connection_pr003a;
// var connection_pr003b;
// var connection_pr003c;
var connection_pr004c;
var connection_pr005b;
var connection_pr006i;
// var connection_pr006q;
// var connection_pr007c;
// var connection_pr008b;
// var connection_pr009b;

var connection_pc003a;
var connection_pc003b;
var connection_pc003c;
var connection_pc003d;
var connection_pc003e;
var connection_pc003f;
var connection_pc003g;
var connection_pc003i;

// var connection_pc001a;
// var connection_pc001b;
// var connection_pc001c;
// var connection_pc001d;

// var connection_wedf01;
// var connection_wedf04;
// var connection_wedf08;
// var connection_wedf10;
// var connection_wedf15;

// var connection_android;

var status_pr001a = 0;
function handleDisconnect_pr001a() {
    connection_pr001a = mysql.createPool(db_config_pr001a);
}
handleDisconnect_pr001a();

var status_pr001b = 0;
function handleDisconnect_pr001b() {
    connection_pr001b = mysql.createPool(db_config_pr001b);
}
handleDisconnect_pr001b();

var status_pr002a = 0;
function handleDisconnect_pr002a() {
    connection_pr002a = mysql.createPool(db_config_pr002a);
}
handleDisconnect_pr002a();

// var status_pr002b = 0;
// function handleDisconnect_pr002b() {
//     connection_pr002b = mysql.createPool(db_config_pr002b);
// }
// handleDisconnect_pr002b();

// var status_pr002c = 0;
// function handleDisconnect_pr002c() {
//     connection_pr002c = mysql.createPool(db_config_pr002c);
// }
// handleDisconnect_pr002c();

var status_pr002d = 0;
function handleDisconnect_pr002d() {
    connection_pr002d = mysql.createPool(db_config_pr002d);
}
handleDisconnect_pr002d();

var status_pr002e = 0;
function handleDisconnect_pr002e() {
    connection_pr002e = mysql.createPool(db_config_pr002e);
}
handleDisconnect_pr002e();

// var status_pr003a = 0;
// function handleDisconnect_pr003a() {
//     connection_pr003a = mysql.createPool(db_config_pr003a);
// }
// handleDisconnect_pr003a();

// var status_pr003b = 0;
// function handleDisconnect_pr003b() {
//     connection_pr003b = mysql.createPool(db_config_pr003b);
// }
// handleDisconnect_pr003b();

// var status_pr003c = 0;
// function handleDisconnect_pr003c() {
//     connection_pr003c = mysql.createPool(db_config_pr003c);
// }
// handleDisconnect_pr003c();

var status_pr004c = 0;
function handleDisconnect_pr004c() {
    connection_pr004c = mysql.createPool(db_config_pr004c);
}
handleDisconnect_pr004c();

var status_pr005b = 0;
function handleDisconnect_pr005b() {
    connection_pr005b = mysql.createPool(db_config_pr005b);
}
handleDisconnect_pr005b();

// var status_pr006q = 0;
// function handleDisconnect_pr006q() {
//     connection_pr006q = mysql.createPool(db_config_pr006q);
// }
// handleDisconnect_pr006q();

var status_pr006i = 0;
function handleDisconnect_pr006i() {
    connection_pr006i = mysql.createPool(db_config_pr006i);
}
handleDisconnect_pr006i();

// var status_pr007c = 0;
// function handleDisconnect_pr007c() {
//     connection_pr007c = mysql.createPool(db_config_pr007c);
// }
// handleDisconnect_pr007c();

// var status_pr008b = 0;
// function handleDisconnect_pr008b() {
//     connection_pr008b = mysql.createPool(db_config_pr008b);
// }
// handleDisconnect_pr008b();

// var status_pr009b = 0;
// function handleDisconnect_pr009b() {
//     connection_pr009b = mysql.createPool(db_config_pr009b);
// }
// handleDisconnect_pr009b();


var status_pc003a = 0;
function handleDisconnect_pc003a() {
    connection_pc003a = mysql.createPool(db_config_pc003a);
}
handleDisconnect_pc003a();

var status_pc003b = 0;
function handleDisconnect_pc003b() {
    connection_pc003b = mysql.createPool(db_config_pc003b);
}
handleDisconnect_pc003b();

var status_pc003c = 0;
function handleDisconnect_pc003c() {
    connection_pc003c = mysql.createPool(db_config_pc003c);
}
handleDisconnect_pc003c();

var status_pc003d = 0;
function handleDisconnect_pc003d() {
    connection_pc003d = mysql.createPool(db_config_pc003d);
}
handleDisconnect_pc003d();

var status_pc003e = 0;
function handleDisconnect_pc003e() {
    connection_pc003e = mysql.createPool(db_config_pc003e);
}
handleDisconnect_pc003e();

var status_pc003f = 0;
function handleDisconnect_pc003f() {
    connection_pc003f = mysql.createPool(db_config_pc003f);
}
handleDisconnect_pc003f();

var status_pc003g = 0;
function handleDisconnect_pc003g() {
    connection_pc003g = mysql.createPool(db_config_pc003g);
}
handleDisconnect_pc003g();

var status_pc003i = 0;
function handleDisconnect_pc003i() {
    connection_pc003i = mysql.createPool(db_config_pc003i);
}
handleDisconnect_pc003i();


// var status_pc001a = 0;
// function handleDisconnect_pc001a() {
//     connection_pc001a = mysql.createPool(db_config_pc001a);
// }
// handleDisconnect_pc001a();

// var status_pc001b = 0;
// function handleDisconnect_pc001b() {
//     connection_pc001b = mysql.createPool(db_config_pc001b);
// }
// handleDisconnect_pc001b();

// var status_pc001c = 0;
// function handleDisconnect_pc001c() {
//     connection_pc001c = mysql.createPool(db_config_pc001c);
// }
// handleDisconnect_pc001c();

// var status_pc001d = 0;
// function handleDisconnect_pc001d() {
//     connection_pc001d = mysql.createPool(db_config_pc001d);
// }
// handleDisconnect_pc001d();


// var status_wedf01 = 0;
// function handleDisconnect_wedf01() {
//     connection_wedf01 = mysql.createPool(db_config_wedf01);
// }
// handleDisconnect_wedf01();

// var status_wedf04 = 0;
// function handleDisconnect_wedf04() {
//     connection_wedf04 = mysql.createPool(db_config_wedf04);
// }
// handleDisconnect_wedf04();

// var status_wedf08 = 0;
// function handleDisconnect_wedf08() {
//     connection_wedf08 = mysql.createPool(db_config_wedf08);
// }
// handleDisconnect_wedf08();

// var status_wedf10 = 0;
// function handleDisconnect_wedf10() {
//     connection_wedf10 = mysql.createPool(db_config_wedf10);
// }
// handleDisconnect_wedf10();

// var status_wedf15 = 0;
// function handleDisconnect_wedf15() {
//     connection_wedf15 = mysql.createPool(db_config_wedf15);
// }
// handleDisconnect_wedf15();

// function handleDisconnect_android() {
//     connection_android = mysql.createPool(db_config_android);
//     connection_android.getConnection(function (err) {
//         if (err) {
//             setTimeout(handleDisconnect_android, 5000);
//         }
//     });
// }
// handleDisconnect_android();

// IJA
sql.connect(config);
var request = new sql.Request();

var modular = 0;
var today = '';
var jam = '';
var menit = '';
var line_stop_running = '';
var dd = '';
var mm = ''; 
var yyyy = '';

function countDown(){

    modular = 0;
    today = new Date();
    dd = today.getDate();
    mm = today.getMonth()+1; 
    yyyy = today.getFullYear();
    jam = today.getHours();
    menit = today.getMinutes();
    

    if(modular == 1000000000){
        modular = 0;
    }

    // IJA
    connection_prev.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_prev was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_prev has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_prev was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_prev was time out.')
            }

            status_prev = 0;

            io.emit('error_prev', status_prev);

            setTimeout(handleDisconnect_prev, 5000);

        }
        else {

            request.execute('[MTE].[zsp_get_preventive_mte_schedule_2]', function (err, data) {
                io.emit('data_prev_mte', data.recordset);
                //console.log(data.recordset);
            });

            connection.release();

            status_prev = 1;
            
            io.emit('error_prev', status_prev);
        }
        
    });
    

    connection_pr001a.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pr001a was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pr001a has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pr001a was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pr001a was time out.')
            }

            status_pr001a = 0;

            io.emit('error_pr001a', status_pr001a);

            setTimeout(handleDisconnect_pr001a, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pr001a', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pr001a', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pr001a', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pr001a', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pr001a', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pr001a', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pr001a', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pr001a', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pr001a', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pr001a', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pr001a', result[0]);
                }else{
                    io.emit('linestop_pr001a', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pr001a', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr001a', data); });

            connection.release();

            status_pr001a = 1;

            io.emit('error_pr001a', status_pr001a);

        }
        
    });

    connection_pr001b.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pr001b was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pr001b has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pr001b was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pr001b was time out.')
            }

            status_pr001b = 0;

            io.emit('error_pr001b', status_pr001b);

            setTimeout(handleDisconnect_pr001b, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pr001b', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pr001b', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pr001b', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pr001b', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pr001b', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pr001b', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pr001b', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pr001b', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pr001b', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pr001b', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pr001b', result[0]);
                }else{
                    io.emit('linestop_pr001b', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pr001b', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr001b', data); });

            connection.release();

            status_pr001b = 1;

            io.emit('error_pr001b', status_pr001b);

        }
        
    });

    connection_pr002a.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pr002a was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pr002a has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pr002a was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pr002a was time out.')
            }

            status_pr002a = 0;

            io.emit('error_pr002a', status_pr002a);

            setTimeout(handleDisconnect_pr002a, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pr002a', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pr002a', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pr002a', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pr002a', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pr002a', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pr002a', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pr002a', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pr002a', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pr002a', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pr002a', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pr002a', result[0]);
                }else{
                    io.emit('linestop_pr002a', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pr002a', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr002a', data); });

            connection.release();

            status_pr002a = 1;

            io.emit('error_pr002a', status_pr002a);

        }
        
    });

    // connection_pr002b.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr002b was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr002b has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr002b was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr002b was time out.')
    //         }

    //         status_pr002b = 0;

    //         io.emit('error_pr002b', status_pr002b);

    //         setTimeout(handleDisconnect_pr002b, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr002b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr002b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr002b', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr002b', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr002b', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr002b', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr002b', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr002b', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr002b', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr002b', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr002b', result[0]);
    //             }else{
    //                 io.emit('linestop_pr002b', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr002b', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr002b', data); });

    //         connection.release();

    //         status_pr002b = 1;

    //         io.emit('error_pr002b', status_pr002b);

    //     }
        
    // });

    // connection_pr002c.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr002c was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr002c has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr002c was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr002c was time out.')
    //         }

    //         status_pr002c = 0;

    //         io.emit('error_pr002c', status_pr002c);

    //         setTimeout(handleDisconnect_pr002c, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr002c', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr002c', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr002c', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr002c', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr002c', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr002c', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr002c', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr002c', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr002c', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr002c', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr002c', result[0]);
    //             }else{
    //                 io.emit('linestop_pr002c', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr002c', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr002c', data); });

    //         connection.release();

    //         status_pr002c = 1;

    //         io.emit('error_pr002c', status_pr002c);

    //     }
        
    // });

    connection_pr002d.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pr002d was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pr002d has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pr002d was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pr002d was time out.')
            }

            status_pr002d = 0;

            io.emit('error_pr002d', status_pr002d);

            setTimeout(handleDisconnect_pr002d, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pr002d', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pr002d', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pr002d', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pr002d', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pr002d', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pr002d', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pr002d', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pr002d', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pr002d', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pr002d', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pr002d', result[0]);
                }else{
                    io.emit('linestop_pr002d', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pr002d', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr002d', data); });

            connection.release();

            status_pr002d = 1;

            io.emit('error_pr002d', status_pr002d);

        }
        
    });

    connection_pr002e.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pr002e was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pr002e has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pr002e was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pr002e was time out.')
            }

            status_pr002e = 0;

            io.emit('error_pr002e', status_pr002e);

            setTimeout(handleDisconnect_pr002e, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pr002e', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pr002e', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pr002e', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pr002e', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pr002e', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pr002e', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pr002e', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pr002e', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pr002e', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pr002e', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pr002e', result[0]);
                }else{
                    io.emit('linestop_pr002e', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pr002e', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr002e', data); });

            connection.release();

            status_pr002e = 1;

            io.emit('error_pr002e', status_pr002e);

        }
        
    });

    // connection_pr003a.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr003a was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr003a has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr003a was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr003a was time out.')
    //         }

    //         status_pr003a = 0;

    //         io.emit('error_pr003a', status_pr003a);

    //         setTimeout(handleDisconnect_pr003a, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr003a', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr003a', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr003a', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr003a', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr003a', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr003a', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr003a', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr003a', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr003a', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr003a', data);
    //         // });
            
    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr003a', result[0]);
    //             }else{
    //                 io.emit('linestop_pr003a', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr003a', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr003a', data); });

    //         connection.release();

    //         status_pr003a = 1;

    //         io.emit('error_pr003a', status_pr003a);

    //     }
        
    // });

    // connection_pr003b.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr003b was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr003b has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr003b was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr003b was time out.')
    //         }

    //         status_pr003b = 0;

    //         io.emit('error_pr003b', status_pr003b);

    //         setTimeout(handleDisconnect_pr003b, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr003b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr003b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr003b', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr003b', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr003b', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr003b', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr003b', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr003b', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr003b', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr003b', data);
    //         // });
                        
    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr003b', result[0]);
    //             }else{
    //                 io.emit('linestop_pr003b', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr003b', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr003b', data); });

    //         connection.release();

    //         status_pr003b = 1;

    //         io.emit('error_pr003b', status_pr003b);

    //     }
        
    // });

    // connection_pr003c.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr003c was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr003c has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr003c was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr003c was time out.')
    //         }

    //         status_pr003c = 0;

    //         io.emit('error_pr003c', status_pr003c);

    //         setTimeout(handleDisconnect_pr003c, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr003c', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr003c', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr003c', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr003c', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr003c', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr003c', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr003c', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr003c', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr003c', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr003c', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr003c', result[0]);
    //             }else{
    //                 io.emit('linestop_pr003c', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr003c', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr003c', data); });

    //         connection.release();

    //         status_pr003c = 1;

    //         io.emit('error_pr003c', status_pr003c);

    //     }
        
    // });

    connection_pr004c.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pr004c was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pr004c has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pr004c was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pr004c was time out.')
            }

            status_pr004c = 0;

            io.emit('error_pr004c', status_pr004c);

            setTimeout(handleDisconnect_pr004c, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pr004c', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pr004c', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pr004c', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pr004c', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pr004c', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pr004c', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pr004c', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pr004c', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pr004c', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pr004c', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pr004c', result[0]);
                }else{
                    io.emit('linestop_pr004c', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pr004c', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr004b', data); });

            connection.release();

            status_pr004c = 1;

            io.emit('error_pr004c', status_pr004c);

        }
        
    });

    connection_pr005b.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pr005b was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pr005b has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pr005b was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pr005b was time out.')
            }

            status_pr005b = 0;

            io.emit('error_pr005b', status_pr005b);

            setTimeout(handleDisconnect_pr005b, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pr005b', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pr005b', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pr005b', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pr005b', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pr005b', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pr005b', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pr005b', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pr005b', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pr005b', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pr005b', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pr005b', result[0]);
                }else{
                    io.emit('linestop_pr005b', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pr005b', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr005b', data); });

            connection.release();

            status_pr005b = 1;

            io.emit('error_pr005b', status_pr005b);

        }
        
    });

    connection_pr006i.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pr006i was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pr006i has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pr006i was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pr006i was time out.')
            }

            status_pr006i = 0;

            io.emit('error_pr006i', status_pr006i);

            setTimeout(handleDisconnect_pr006i, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pr006i', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pr006i', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pr006i', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pr006i', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pr006i', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pr006i', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pr006i', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pr006i', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pr006i', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pr006i', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pr006i', result[0]);
                }else{
                    io.emit('linestop_pr006i', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pr006i', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr006i', data); });

            connection.release();

            status_pr006i = 1;

            io.emit('error_pr006i', status_pr006i);

        }
        
    });

    // connection_pr006q.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr006q was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr006q has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr006q was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr006q was time out.')
    //         }

    //         status_pr006q = 0;

    //         io.emit('error_pr006q', status_pr006q);

    //         setTimeout(handleDisconnect_pr006q, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr006q', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr006q', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr006q', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr006q', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr006q', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr006q', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr006q', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr006q', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr006q', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr006q', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr006q', result[0]);
    //             }else{
    //                 io.emit('linestop_pr006q', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr006q', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr006q', data); });

    //         connection.release();

    //         status_pr006q = 1;

    //         io.emit('error_pr006q', status_pr006q);

    //     }
        
    // });

    // connection_pr007c.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr007c was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr007c has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr007c was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr007c was time out.')
    //         }

    //         status_pr007c = 0;

    //         io.emit('error_pr007c', status_pr007c);

    //         setTimeout(handleDisconnect_pr007c, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr007c', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr007c', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr007c', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr007c', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr007c', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr007c', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr007c', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr007c', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr007c', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr007c', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr007c', result[0]);
    //             }else{
    //                 io.emit('linestop_pr007c', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr007c', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr007c', data); });

    //         connection.release();

    //         status_pr007c = 1;

    //         io.emit('error_pr007c', status_pr007c);

    //     }
        
    // });

    // connection_pr008b.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr008b was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr008b has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr008b was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr008b was time out.')
    //         }

    //         status_pr008b = 0;

    //         io.emit('error_pr008b', status_pr008b);

    //         setTimeout(handleDisconnect_pr008b, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr008b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr008b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr008b', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr008b', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr008b', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr008b', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr008b', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr008b', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr008b', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr008b', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr008b', result[0]);
    //             }else{
    //                 io.emit('linestop_pr008b', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr008b', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr008b', data); });

    //         connection.release();

    //         status_pr008b = 1;

    //         io.emit('error_pr008b', status_pr008b);

    //     }
        
    // });

    // connection_pr009b.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pr009b was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pr009b has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pr009b was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pr009b was time out.')
    //         }

    //         status_pr009b = 0;

    //         io.emit('error_pr009b', status_pr009b);

    //         setTimeout(handleDisconnect_pr009b, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pr009b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pr009b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pr009b', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pr009b', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pr009b', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pr009b', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pr009b', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pr009b', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pr009b', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pr009b', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pr009b', result[0]);
    //             }else{
    //                 io.emit('linestop_pr009b', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pr009b', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pr009b', data); });

    //         connection.release();

    //         status_pr009b = 1;

    //         io.emit('error_pr009b', status_pr009b);

    //     }
        
    // });

    connection_pc003a.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pc003a was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pc003a has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pc003a was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pc003a was time out.')
            }

            status_pc003a = 0;

            io.emit('error_pc003a', status_pc003a);

            setTimeout(handleDisconnect_pc003a, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pc003a', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pc003a', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pc003a', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pc003a', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pc003a', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pc003a', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pc003a', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pc003a', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pc003a', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pc003a', data);
            // });
            
            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pc003a', result[0]);
                }else{
                    io.emit('linestop_pc003a', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pc003a', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc003a', data); });

            connection.release();

            status_pc003a = 1;

            io.emit('error_pc003a', status_pc003a);

        }
        
    });

    connection_pc003b.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pc003b was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pc003b has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pc003b was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pc003b was time out.')
            }

            status_pc003b = 0;

            io.emit('error_pc003b', status_pc003b);

            setTimeout(handleDisconnect_pc003b, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pc003b', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pc003b', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pc003b', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pc003b', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pc003b', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pc003b', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pc003b', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pc003b', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pc003b', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pc003b', data);
            // });
                        
            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pc003b', result[0]);
                }else{
                    io.emit('linestop_pc003b', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pc003b', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc003b', data); });

            connection.release();

            status_pc003b = 1;

            io.emit('error_pc003b', status_pc003b);

        }
        
    });

    connection_pc003c.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pc003c was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pc003c has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pc003c was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pc003c was time out.')
            }

            status_pc003c = 0;

            io.emit('error_pc003c', status_pc003c);

            setTimeout(handleDisconnect_pc003c, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pc003c', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pc003c', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pc003c', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pc003c', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pc003c', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pc003c', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pc003c', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pc003c', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pc003c', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pc003c', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pc003c', result[0]);
                }else{
                    io.emit('linestop_pc003c', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pc003c', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc003c', data); });

            connection.release();

            status_pc003c = 1;

            io.emit('error_pc003c', status_pc003c);

        }
        
    });

    connection_pc003d.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pc003d was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pc003d has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pc003d was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pc003d was time out.')
            }

            status_pc003d = 0;

            io.emit('error_pc003d', status_pc003d);

            setTimeout(handleDisconnect_pc003d, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pc003d', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pc003d', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pc003d', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pc003d', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pc003d', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pc003d', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pc003d', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pc003d', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pc003d', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pc003d', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pc003d', result[0]);
                }else{
                    io.emit('linestop_pc003d', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pc003d', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc003d', data); });

            connection.release();

            status_pc003d = 1;

            io.emit('error_pc003d', status_pc003d);

        }
        
    });

    connection_pc003e.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pc003e was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pc003e has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pc003e was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pc003e was time out.')
            }

            status_pc003e = 0;

            io.emit('error_pc003e', status_pc003e);

            setTimeout(handleDisconnect_pc003e, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pc003e', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pc003e', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pc003e', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pc003e', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pc003e', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pc003e', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pc003e', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pc003e', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pc003e', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pc003e', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pc003e', result[0]);
                }else{
                    io.emit('linestop_pc003e', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pc003e', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc003e', data); });

            connection.release();

            status_pc003e = 1;

            io.emit('error_pc003e', status_pc003e);

        }
        
    });

    connection_pc003f.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pc003f was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pc003f has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pc003f was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pc003f was time out.')
            }

            status_pc003f = 0;

            io.emit('error_pc003f', status_pc003f);

            setTimeout(handleDisconnect_pc003f, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pc003f', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pc003f', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pc003f', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pc003f', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pc003f', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pc003f', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pc003f', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pc003f', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pc003f', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pc003f', data);
            // });
            
            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pc003f', result[0]);
                }else{
                    io.emit('linestop_pc003f', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pc003f', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc003f', data); });

            connection.release();

            status_pc003f = 1;

            io.emit('error_pc003f', status_pc003f);

        }
        
    });

    connection_pc003g.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pc003g was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pc003g has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pc003g was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pc003g was time out.')
            }

            status_pc003g = 0;

            io.emit('error_pc003g', status_pc003g);

            setTimeout(handleDisconnect_pc003g, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pc003g', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pc003g', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pc003g', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pc003g', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pc003g', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pc003g', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pc003g', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pc003g', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pc003g', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pc003g', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pc003g', result[0]);
                }else{
                    io.emit('linestop_pc003g', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pc003g', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc003g', data); });

            connection.release();

            status_pc003g = 1;

            io.emit('error_pc003g', status_pc003g);

        }
        
    });

    connection_pc003i.getConnection(function(err, connection) {
        if (err) {
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                //console.error('Database connection connection_pc003i was closed.')
            }
            if (err.code === 'ER_CON_COUNT_ERROR') {
                //console.error('Database connection_pc003i has too many connections.')
            }
            if (err.code === 'ECONNREFUSED') {
                //console.error('Database connection connection_pc003i was refused.')
            }
            if (err.code === 'ETIMEDOUT') {
                //console.error('Database connection connection_pc003i was time out.')
            }

            status_pc003i = 0;

            io.emit('error_pc003i', status_pc003i);

            setTimeout(handleDisconnect_pc003i, 5000);

        } else {

            connection.query(q_master_disp).on('result', function (data) {
                io.emit('data_pc003i', data);
                //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
            });

            connection.query(q_update_followup).on('result', function (data){
                io.emit('ls_followup_pc003i', data);
                //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
            });

            connection.query(query_ls_breakdown).on('result', function (data) {
                io.emit('ls_breakdown_pc003i', data);
            });

            connection.query(query_ls_dandori).on('result', function (data) {
                io.emit('ls_dandori_pc003i', data);
            });

            connection.query(query_ls_henkaten).on('result', function (data) {
                io.emit('ls_henkaten_pc003i', data);
            });

            connection.query(query_ls_quality).on('result', function (data) {
                io.emit('ls_quality_pc003i', data);
            });

            connection.query(query_ls_shortage).on('result', function (data) {
                io.emit('ls_shortage_pc003i', data);
            });

            connection.query(query_ls_others).on('result', function (data) {
                io.emit('ls_other_pc003i', data);
            });

            connection.query(query_ls_total).on('result', function (data) {
                io.emit('ls_total_pc003i', data);
            });

            // connection.query(q_line_stop).on('result', function (data) {
            //     io.emit('linestop_pc003i', data);
            // });

            connection.query(q_line_stop, function(error, result, fields){
                if(result[0]){
                    io.emit('linestop_pc003i', result[0]);
                }else{
                    io.emit('linestop_pc003i', 0);
                }
            });

            connection.query(q_comment, function (err, rows, fields) {
                
                var data_comment = '';
                for (var i in rows) {
                    data_comment += rows[i].comment;
                }

                io.emit('comment_pc003i', data_comment);
            });

            connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc003i', data); });

            connection.release();

            status_pc003i = 1;

            io.emit('error_pc003i', status_pc003i);

        }
        
    });

    // connection_pc001a.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pc001a was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pc001a has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pc001a was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pc001a was time out.')
    //         }

    //         status_pc001a = 0;

    //         io.emit('error_pc001a', status_pc001a);

    //         setTimeout(handleDisconnect_pc001a, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pc001a', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pc001a', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pc001a', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pc001a', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pc001a', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pc001a', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pc001a', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pc001a', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pc001a', data);
    //         });
            
    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pc001a', result[0]);
    //             }else{
    //                 io.emit('linestop_pc001a', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pc001a', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc001a', data); });

    //         connection.release();

    //         status_pc001a = 1;

    //         io.emit('error_pc001a', status_pc001a);

    //     }
        
    // });

    // connection_pc001b.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pc001b was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pc001b has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pc001b was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pc001b was time out.')
    //         }

    //         status_pc001b = 0;

    //         io.emit('error_pc001b', status_pc001b);

    //         setTimeout(handleDisconnect_pc001b, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pc001b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pc001b', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pc001b', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pc001b', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pc001b', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pc001b', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pc001b', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pc001b', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pc001b', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pc001b', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pc001b', result[0]);
    //             }else{
    //                 io.emit('linestop_pc001b', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pc001b', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc001b', data); });

    //         connection.release();

    //         status_pc001b = 1;

    //         io.emit('error_pc001b', status_pc001b);

    //     }
        
    // });

    // connection_pc001c.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pc001c was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pc001c has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pc001c was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pc001c was time out.')
    //         }

    //         status_pc001c = 0;

    //         io.emit('error_pc001c', status_pc001c);

    //         setTimeout(handleDisconnect_pc001c, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pc001c', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pc001c', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pc001c', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pc001c', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pc001c', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pc001c', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pc001c', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pc001c', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pc001c', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pc001c', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pc001c', result[0]);
    //             }else{
    //                 io.emit('linestop_pc001c', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pc001c', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc001c', data); });

    //         connection.release();

    //         status_pc001c = 1;

    //         io.emit('error_pc001c', status_pc001c);

    //     }
        
    // });

    // connection_pc001d.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_pc001d was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_pc001d has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_pc001d was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_pc001d was time out.')
    //         }

    //         status_pc001d = 0;

    //         io.emit('error_pc001d', status_pc001d);

    //         setTimeout(handleDisconnect_pc001d, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_pc001d', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_pc001d', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_pc001d', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_pc001d', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_pc001d', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_pc001d', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_pc001d', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_pc001d', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_pc001d', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_pc001d', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_pc001d', result[0]);
    //             }else{
    //                 io.emit('linestop_pc001d', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_pc001d', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_pc001d', data); });

    //         connection.release();

    //         status_pc001d = 1;

    //         io.emit('error_pc001d', status_pc001d);

    //     }
        
    // });
    
    // connection_wedf01.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_wedf01 was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_wedf01 has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_wedf01 was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_wedf01 was time out.')
    //         }

    //         status_wedf01 = 0;

    //         io.emit('error_wedf01', status_wedf01);

    //         setTimeout(handleDisconnect_wedf01, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_wedf01', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_wedf01', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_wedf01', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_wedf01', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_wedf01', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_wedf01', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_wedf01', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_wedf01', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_wedf01', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_wedf01', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_wedf01', result[0]);
    //             }else{
    //                 io.emit('linestop_wedf01', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_wedf01', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_wedf01', data); });

    //         connection.release();

    //         status_wedf01 = 1;

    //         io.emit('error_wedf01', status_wedf01);

    //     }
        
    // });

    // connection_wedf04.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_wedf04 was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_wedf04 has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_wedf04 was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_wedf04 was time out.')
    //         }

    //         status_wedf04 = 0;

    //         io.emit('error_wedf04', status_wedf04);

    //         setTimeout(handleDisconnect_wedf04, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_wedf04', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_wedf04', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_wedf04', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_wedf04', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_wedf04', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_wedf04', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_wedf04', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_wedf04', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_wedf04', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_wedf04', data);
    //         // });
            
    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_wedf04', result[0]);
    //             }else{
    //                 io.emit('linestop_wedf04', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_wedf04', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_wedf04', data); });

    //         connection.release();

    //         status_wedf04 = 1;

    //         io.emit('error_wedf04', status_wedf04);

    //     }
        
    // });

    // connection_wedf08.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_wedf08 was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_wedf08 has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_wedf08 was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_wedf08 was time out.')
    //         }

    //         status_wedf08 = 0;

    //         io.emit('error_wedf08', status_wedf08);

    //         setTimeout(handleDisconnect_wedf08, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_wedf08', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_wedf08', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_wedf08', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_wedf08', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_wedf08', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_wedf08', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_wedf08', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_wedf08', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_wedf08', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_wedf08', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_wedf08', result[0]);
    //             }else{
    //                 io.emit('linestop_wedf08', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_wedf08', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_wedf08', data); });

    //         connection.release();

    //         status_wedf08 = 1;

    //         io.emit('error_wedf08', status_wedf08);

    //     }
        
    // });

    // connection_wedf10.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_wedf10 was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_wedf10 has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_wedf10 was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_wedf10 was time out.')
    //         }

    //         status_wedf10 = 0;

    //         io.emit('error_wedf10', status_wedf10);

    //         setTimeout(handleDisconnect_wedf10, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_wedf10', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_wedf10', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
                
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_wedf10', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_wedf10', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_wedf10', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_wedf10', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_wedf10', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_wedf10', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_wedf10', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_wedf10', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_wedf10', result[0]);
    //             }else{
    //                 io.emit('linestop_wedf10', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_wedf10', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_wedf10', data); });

    //         connection.release();

    //         status_wedf10 = 1;

    //         io.emit('error_wedf10', status_wedf10);

    //     }
        
    // });

    // connection_wedf15.getConnection(function(err, connection) {
    //     if (err) {
    //         if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    //             //console.error('Database connection connection_wedf15 was closed.')
    //         }
    //         if (err.code === 'ER_CON_COUNT_ERROR') {
    //             //console.error('Database connection_wedf15 has too many connections.')
    //         }
    //         if (err.code === 'ECONNREFUSED') {
    //             //console.error('Database connection connection_wedf15 was refused.')
    //         }
    //         if (err.code === 'ETIMEDOUT') {
    //             //console.error('Database connection connection_wedf15 was time out.')
    //         }

    //         status_wedf15 = 0;

    //         io.emit('error_wedf15', status_wedf15);

    //         setTimeout(handleDisconnect_wedf15, 5000);

    //     } else {

    //         connection.query(q_master_disp).on('result', function (data) {
    //             io.emit('data_wedf15', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_QTY_TARGET = ?, INT_QTY_PLAN = ?, INT_QTY_TOTAL = ?, CHR_PERCENTAGE = ?, CHR_DATE = ?, CHR_SHIFT = ?, INT_SHIFT_TYPE = ?, CHR_BACK_NO = ?, CHR_PART_NO = ?, CHR_PART_NAME = ?,INT_QTY_PER_BOX = ?, INT_FLG_LS = ?, CHR_USERNAME = ?, CHR_NPK = ?, CHR_NO_HP = ?, CHR_MODIFIED_TIME = ?, INT_FLG_DISPLAY = ?, CHR_MESSAGE = ?, INT_MP = ?, CHR_LS_ID = ? WHERE CHR_WORK_CENTER = ?", [data.int_prdtarget, data.int_prdplan, data.int_prdcount, data.percentage_string, data.chr_date, data.chr_shift, data.int_flg_longshift, data.chr_backno, data.chr_pno, data.chr_part_name, data.int_qty_per_box, data.int_flg_linestop, data.chr_lastman, data.chr_npk, data.chr_no_hp, data.chr_created_time, data.int_flg_panel, data.chr_message, data.int_man_power, data.line_stop, data.chr_wcenter]);
    //         });

    //         connection.query(q_update_followup).on('result', function (data){
    //             io.emit('ls_followup_wedf15', data);
    //             //connection_android.query("UPDATE tw_production_display SET INT_FLG_FOLLOW_UP = ?, CHR_FOLLOW_UP_BY = ? WHERE CHR_WORK_CENTER = ?", [data.INT_FLG_FOLLOWUP, data.CHR_USERNAME, data.CHR_WORK_CENTER]);
    //         });

    //         connection.query(query_ls_breakdown).on('result', function (data) {
    //             io.emit('ls_breakdown_wedf15', data);
    //         });

    //         connection.query(query_ls_dandori).on('result', function (data) {
    //             io.emit('ls_dandori_wedf15', data);
    //         });

    //         connection.query(query_ls_henkaten).on('result', function (data) {
    //             io.emit('ls_henkaten_wedf15', data);
    //         });

    //         connection.query(query_ls_quality).on('result', function (data) {
    //             io.emit('ls_quality_wedf15', data);
    //         });

    //         connection.query(query_ls_shortage).on('result', function (data) {
    //             io.emit('ls_shortage_wedf15', data);
    //         });

    //         connection.query(query_ls_others).on('result', function (data) {
    //             io.emit('ls_other_wedf15', data);
    //         });

    //         connection.query(query_ls_total).on('result', function (data) {
    //             io.emit('ls_total_wedf15', data);
    //         });

    //         // connection.query(q_line_stop).on('result', function (data) {
    //         //     io.emit('linestop_wedf15', data);
    //         // });

    //         connection.query(q_line_stop, function(error, result, fields){
    //             if(result[0]){
    //                 io.emit('linestop_wedf15', result[0]);
    //             }else{
    //                 io.emit('linestop_wedf15', 0);
    //             }
    //         });

    //         connection.query(q_comment, function (err, rows, fields) {
                
    //             var data_comment = '';
    //             for (var i in rows) {
    //                 data_comment += rows[i].comment;
    //             }

    //             io.emit('comment_wedf15', data_comment);
    //         });

    //         connection.query(query_eff).on('result', function (data) {  io.emit('data_eff_wedf15', data); });

    //         connection.release();

    //         status_wedf15 = 1;

    //         io.emit('error_wedf15', status_wedf15);

    //     }
        
    // });

    if(dd<10) {
        dd = '0'+dd
    } 

    if(mm<10) {
        mm = '0'+mm
    } 

    today = dd + '/' + mm + '/' + yyyy;
    io.emit('today', today);

    modular++;
}

function main(){
    var timer = new NanoTimer();
 
    timer.setInterval(countDown, '', '2s');
   
}

main();


io.on('connection', function (socket) {
    //console.log('connected server');
});

server.listen(8080, function () {
    //console.log('Connected Port: 8080');
});