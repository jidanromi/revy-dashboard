var master_display = "SELECT CAST(CASE WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 )) + \n\
                       (DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60))<= ((( LEFT(mt.chr_break1_start,2) * 3600 - \n\
                       LEFT(mt.chr_meeting_break_end,2) * 3600 )) + ( RIGHT(mt.chr_break1_start,2) * 60) - \n\
                       (RIGHT(mt.chr_meeting_break_end,2) * 60))THEN ROUND((((( DATE_FORMAT(NOW(),'%H') * 3600 - LEFT(mt.chr_meeting_break_end,2)* 3600 )) \n\
                       + (DATE_FORMAT(NOW(),'%i') * 60) - (RIGHT(mt.chr_meeting_break_end,2) * 60)) - (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) + \n\
                       SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + \n\
                       SUM(INT_JAM11) + SUM(INT_JAM12),0) bridging from disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id \n\
                       WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2) WHEN ((( DATE_FORMAT(NOW(),'%H') * 3600 - \n\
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
                       WHERE ls.INT_ID_LOSTTIME = 'LS14')) / mt.int_prdcount,2)ELSE 'underdevelopment'END AS UNSIGNED) AS actual_ct,  \n\
   chr_wcenter, CONCAT('SHIFT', chr_shift) AS chr_shift, chr_shift AS int_shift, CONCAT(RIGHT(chr_date,2),'/', MID(chr_date,5,2),'/', LEFT(chr_date,4)) AS chr_date, chr_pno, chr_backno, chr_part_name, int_qty_per_box, chr_doc_id, int_prdtarget, int_prdplan, int_prdcount , CAST(FLOOR((int_prdcount / int_prdplan) * 100) AS UNSIGNED) AS percent, CONCAT(IFNULL(CAST(FLOOR((int_prdcount / int_prdplan) * 100) AS UNSIGNED),0),'%') AS percentage, int_cycle_time, int_dandori_standard, int_man_power, int_id_losstime, int_total_pos, chr_npk, chr_lastman, chr_no_hp, int_plan_tt, ROUND(((int_plan_tt - int_prdcount) * int_cycle_time)/3600,2) AS ot, (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) + SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + SUM(INT_JAM11) + SUM(INT_JAM12),0) bridging FROM disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id ) downtime,  \n\
       CAST( (TIME_TO_SEC(TIMEDIFF(NOW(), int_timestamp_start)) - (SELECT IFNULL(SUM(INT_JAM1) + SUM(INT_JAM2) + SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + SUM(INT_JAM11) + SUM(INT_JAM12),0) FROM disp_ops_master mt INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = mt.chr_doc_id) -  \n\
       CASE WHEN int_flg_longshift = 1 THEN CASE WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break4_end,2) * 60 + RIGHT(chr_break4_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60  \n\
       + (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 + (LEFT(chr_break2_end,2) - LEFT(chr_break2_start,2)) * 3600 + (RIGHT(chr_break2_end,2) - RIGHT(chr_break2_start,2)) * 60 + (LEFT(chr_break3_end,2) - LEFT(chr_break3_start,2)) * 3600 + (RIGHT(chr_break3_end,2) - RIGHT(chr_break3_start,2)) * 60 + (LEFT(chr_break4_end,2) - LEFT(chr_break4_start,2)) * 3600 + (RIGHT(chr_break4_end,2) - RIGHT(chr_break4_start,2)) * 60 WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break3_end,2) * 60 + RIGHT(chr_break3_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60 + (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60  + (LEFT(chr_break2_end,2) - LEFT(chr_break2_start,2)) * 3600 + (RIGHT(chr_break2_end,2) - RIGHT(chr_break2_start,2)) * 60 + (LEFT(chr_break3_end,2) - LEFT(chr_break3_start,2)) * 3600 + (RIGHT(chr_break3_end,2) - RIGHT(chr_break3_start,2)) * 60 WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break2_end,2) * 60 + RIGHT(chr_break2_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60 + (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 + (LEFT(chr_break2_end,2) - LEFT(chr_break2_start,2)) * 3600 + (RIGHT(chr_break2_end,2) - RIGHT(chr_break2_start,2)) * 60 WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break1_end,2) * 60 + RIGHT(chr_break1_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60 + (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_meeting_break_end,2) * 60 + RIGHT(chr_meeting_break_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60 ELSE 0 END ELSE CASE WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break3_end,2) * 60 + RIGHT(chr_break3_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60 + (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 + (LEFT(chr_break2_end,2) - LEFT(chr_break2_start,2)) * 3600 + (RIGHT(chr_break2_end,2) - RIGHT(chr_break2_start,2)) * 60 + (LEFT(chr_break3_end,2) - LEFT(chr_break3_start,2)) * 3600 + (RIGHT(chr_break3_end,2) - RIGHT(chr_break3_start,2)) * 60 WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break2_end,2) * 60 + RIGHT(chr_break2_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60 + (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 + (LEFT(chr_break2_end,2) - LEFT(chr_break2_start,2)) * 3600 + (RIGHT(chr_break2_end,2) - RIGHT(chr_break2_start,2)) * 60 WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_break1_end,2) * 60 + RIGHT(chr_break1_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60  + (LEFT(chr_break1_end,2) - LEFT(chr_break1_start,2)) * 3600 + (RIGHT(chr_break1_end,2) - RIGHT(chr_break1_start,2)) * 60 WHEN LEFT(SUBSTRING(NOW(),12,5),2) * 60 + RIGHT(SUBSTRING(NOW(),12,5),2) > LEFT(chr_meeting_break_end,2) * 60 + RIGHT(chr_meeting_break_end,2) THEN (LEFT(chr_meeting_break_end,2) - LEFT(chr_meeting_break_start,2)) * 3600 + (RIGHT(chr_meeting_break_end,2) - RIGHT(chr_meeting_break_start,2)) * 60 ELSE 0 END END ) / int_cycle_time AS UNSIGNED) AS plan, \n\
       CAST(TIME_TO_SEC(TIMEDIFF(NOW(), int_timestamp_start)) / (tp.INT_MAX_LS) AS UNSIGNED) maxdowntime, CASE int_id_losstime WHEN 'LS1' THEN 'D A N D O R Y' WHEN 'LS2' THEN 'Q U A L I T Y' WHEN 'LS3' THEN 'T R I A L' WHEN 'LS4' THEN 'B R E A K D O W N' WHEN 'LS5' THEN 'B R E A K D O W N' WHEN 'LS6' THEN 'MAT. SHORTAGE' WHEN 'LS7' THEN 'NO KANBAN' WHEN 'LS8' THEN 'NO BOX' WHEN 'LS9' THEN 'GENBA / 3S' WHEN 'LS10' THEN 'H E N K A T E N' WHEN 'LS11' THEN 'WAIT HOIST' WHEN 'LS12' THEN 'NO MP' WHEN 'LS13' THEN 'O T H E R' WHEN 'LS14' THEN 'B R I D G I N G' WHEN 'LS18' THEN '5 M I N T A L K' ELSE 'N O R M A L' END AS  chr_losstime, LEFT(chr_jam_masuk,2) * 60 + RIGHT(chr_jam_masuk,2) AS 'jam_masuk', LEFT(chr_jam_pulang,2) * 60 + RIGHT(chr_jam_pulang,2) AS 'jam_pulang', LEFT(chr_meeting_break_start,2) * 60 + RIGHT(chr_meeting_break_start,2) AS 'meet_start1', LEFT(chr_meeting_break_end,2) * 60 + RIGHT(chr_meeting_break_end,2) AS 'meet_end1', LEFT(chr_break1_start,2) * 60 + RIGHT(chr_break1_start,2) AS 'break_start1', LEFT(chr_break1_end,2) * 60 + RIGHT(chr_break1_end,2) AS 'break_end1', LEFT(chr_break2_start,2) * 60 + RIGHT(chr_break2_start,2) AS 'break_start2', LEFT(chr_break2_end,2) * 60 + RIGHT(chr_break2_end,2) AS 'break_end2', LEFT(chr_break3_start,2) * 60 + RIGHT(chr_break3_start,2) AS 'break_start3', LEFT(chr_break3_end,2) * 60 + RIGHT(chr_break3_end,2) AS 'break_end3', LEFT(chr_break4_start,2) * 60 + RIGHT(chr_break4_start,2) AS 'break_start4', LEFT(chr_break4_end,2) * 60 + RIGHT(chr_break4_end,2) AS 'break_end4', chr_jam_masuk, chr_jam_pulang, int_timestamp_end, chr_meeting_break_start, chr_meeting_break_end, chr_break1_start, chr_break1_end, chr_break2_start, chr_break2_end, chr_break3_start, chr_break3_end, chr_break4_start, chr_break4_end, chr_message, chr_username, chr_created_date_message, chr_created_time_message, chr_created_time, LEFT(chr_target_time,5) chr_target_time, int_last_actual_timestamp, int_act_ct, int_flg_longshift, int_flg_midnight, int_flg_active, int_flg_refresh, mt.int_tt, int_flg_linestop, int_flg_panel FROM display.disp_ops_master mt INNER JOIN tm_target_production tp ON mt.chr_wcenter = tp.CHR_WORK_CENTER";

var eff = "SELECT \n\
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

var eff_plan = "SELECT CAST( \n\
      IFNULL(IFNULL(SUM(INT_JAM1 + INT_JAM2 + INT_JAM3 + INT_JAM4 + INT_JAM5 + INT_JAM6 + INT_JAM7 + INT_JAM8 + INT_JAM9 + INT_JAM10 + INT_JAM11 + INT_JAM12),0) / \n\
      TIME_TO_SEC(TIMEDIFF(NOW(), CONCAT(CURDATE(),' ',LEFT(chr_jam_masuk,2),':',RIGHT(chr_jam_masuk,2),':00'))) \n\
   * 100, 0) as UNSIGNED) as eff_plan_ls from disp_ops_master m  INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = m.chr_doc_id WHERE ls.INT_ID_LOSTTIME IN ('LS1','LS10','LS18','LS9');";
  
var eff_unplan = "SELECT CAST( \n\
      IFNULL(IFNULL(SUM(INT_JAM1 + INT_JAM2 + INT_JAM3 + INT_JAM4 + INT_JAM5 + INT_JAM6 + INT_JAM7 + INT_JAM8 + INT_JAM9 + INT_JAM10 + INT_JAM11 + INT_JAM12),0) / \n\
      TIME_TO_SEC(TIMEDIFF(NOW(), CONCAT(CURDATE(),' ',LEFT(chr_jam_masuk,2),':',RIGHT(chr_jam_masuk,2),':00'))) \n\
   * 100, 0) as UNSIGNED) as eff_plan_ls from disp_ops_master m  INNER JOIN tt_losttime ls ON ls.CHR_WO_NUMBER = m.chr_doc_id WHERE ls.INT_ID_LOSTTIME NOT IN ('LS1','LS10','LS18','LS9');";

var ls_detail = "SELECT m.int_flg_panel, m.chr_wcenter, CONCAT('SHIFT', m.chr_shift) AS chr_shift, \n\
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

var ls_dandori = "SELECT \n\
COUNT(*) AS FREKUENSI, \n\
    IFNULL(IF(SUM(INT_JAM1) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM1)*60),1,5)),'-') AS INT_JAM1, \n\
    IFNULL(IF(SUM(INT_JAM2) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM2)*60),1,5)),'-') AS INT_JAM2, \n\
    IFNULL(IF(SUM(INT_JAM3) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM3)*60),1,5)),'-') AS INT_JAM3, \n\
    IFNULL(IF(SUM(INT_JAM4) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM4)*60),1,5)),'-') AS INT_JAM4, \n\
    IFNULL(IF(SUM(INT_JAM5) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM5)*60),1,5)),'-') AS INT_JAM5, \n\
    IFNULL(IF(SUM(INT_JAM6) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM6)*60),1,5)),'-') AS INT_JAM6, \n\
    IFNULL(IF(SUM(INT_JAM7) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM7)*60),1,5)),'-') AS INT_JAM7, \n\
    IFNULL(IF(SUM(INT_JAM8) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM8)*60),1,5)),'-') AS INT_JAM8, \n\
    IFNULL(IF(SUM(INT_JAM9) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM9)*60),1,5)),'-') AS INT_JAM9, \n\
    IFNULL(IF(SUM(INT_JAM10) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM10)*60),1,5)),'-') AS INT_JAM10, \n\
    IFNULL(IF(SUM(INT_JAM11) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM11)*60),1,5)),'-') AS INT_JAM11, \n\
    IFNULL(IF(SUM(INT_JAM12) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM12)*60),1,5)),'-') AS INT_JAM12, \n\
    ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS INT_TOTAL \n\
    FROM tt_losttime WHERE CHR_WO_NUMBER = (SELECT chr_doc_id FROM disp_ops_master LIMIT 1) AND INT_ID_LOSTTIME  = 'LS1'";

var ls_henkaten = "SELECT \n\
COUNT(*) AS FREKUENSI, \n\
    IFNULL(IF(SUM(INT_JAM1) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM1)*60),1,5)),'-') AS INT_JAM1, \n\
    IFNULL(IF(SUM(INT_JAM2) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM2)*60),1,5)),'-') AS INT_JAM2, \n\
    IFNULL(IF(SUM(INT_JAM3) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM3)*60),1,5)),'-') AS INT_JAM3, \n\
    IFNULL(IF(SUM(INT_JAM4) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM4)*60),1,5)),'-') AS INT_JAM4, \n\
    IFNULL(IF(SUM(INT_JAM5) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM5)*60),1,5)),'-') AS INT_JAM5, \n\
    IFNULL(IF(SUM(INT_JAM6) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM6)*60),1,5)),'-') AS INT_JAM6, \n\
    IFNULL(IF(SUM(INT_JAM7) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM7)*60),1,5)),'-') AS INT_JAM7, \n\
    IFNULL(IF(SUM(INT_JAM8) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM8)*60),1,5)),'-') AS INT_JAM8, \n\
    IFNULL(IF(SUM(INT_JAM9) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM9)*60),1,5)),'-') AS INT_JAM9, \n\
    IFNULL(IF(SUM(INT_JAM10) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM10)*60),1,5)),'-') AS INT_JAM10, \n\
    IFNULL(IF(SUM(INT_JAM11) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM11)*60),1,5)),'-') AS INT_JAM11, \n\
    IFNULL(IF(SUM(INT_JAM12) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM12)*60),1,5)),'-') AS INT_JAM12, \n\
    ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS INT_TOTAL \n\
    FROM tt_losttime WHERE CHR_WO_NUMBER = (SELECT chr_doc_id FROM disp_ops_master LIMIT 1) AND INT_ID_LOSTTIME  IN ('LS10','LS18','LS9')";

var ls_qa = "SELECT \n\
COUNT(*) AS FREKUENSI, \n\
    IFNULL(IF(SUM(INT_JAM1) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM1)*60),1,5)),'-') AS INT_JAM1, \n\
    IFNULL(IF(SUM(INT_JAM2) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM2)*60),1,5)),'-') AS INT_JAM2, \n\
    IFNULL(IF(SUM(INT_JAM3) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM3)*60),1,5)),'-') AS INT_JAM3, \n\
    IFNULL(IF(SUM(INT_JAM4) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM4)*60),1,5)),'-') AS INT_JAM4, \n\
    IFNULL(IF(SUM(INT_JAM5) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM5)*60),1,5)),'-') AS INT_JAM5, \n\
    IFNULL(IF(SUM(INT_JAM6) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM6)*60),1,5)),'-') AS INT_JAM6, \n\
    IFNULL(IF(SUM(INT_JAM7) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM7)*60),1,5)),'-') AS INT_JAM7, \n\
    IFNULL(IF(SUM(INT_JAM8) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM8)*60),1,5)),'-') AS INT_JAM8, \n\
    IFNULL(IF(SUM(INT_JAM9) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM9)*60),1,5)),'-') AS INT_JAM9, \n\
    IFNULL(IF(SUM(INT_JAM10) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM10)*60),1,5)),'-') AS INT_JAM10, \n\
    IFNULL(IF(SUM(INT_JAM11) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM11)*60),1,5)),'-') AS INT_JAM11, \n\
    IFNULL(IF(SUM(INT_JAM12) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM12)*60),1,5)),'-') AS INT_JAM12, \n\
    ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS INT_TOTAL \n\
    FROM tt_losttime WHERE CHR_WO_NUMBER = (SELECT chr_doc_id FROM disp_ops_master LIMIT 1) AND INT_ID_LOSTTIME  = 'LS2'";

var ls_breakdown = "SELECT \n\
   COUNT(*) AS FREKUENSI, \n\
    IFNULL(IF(SUM(INT_JAM1) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM1)*60),1,5)),'-') AS INT_JAM1, \n\
    IFNULL(IF(SUM(INT_JAM2) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM2)*60),1,5)),'-') AS INT_JAM2, \n\
    IFNULL(IF(SUM(INT_JAM3) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM3)*60),1,5)),'-') AS INT_JAM3, \n\
    IFNULL(IF(SUM(INT_JAM4) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM4)*60),1,5)),'-') AS INT_JAM4, \n\
    IFNULL(IF(SUM(INT_JAM5) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM5)*60),1,5)),'-') AS INT_JAM5, \n\
    IFNULL(IF(SUM(INT_JAM6) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM6)*60),1,5)),'-') AS INT_JAM6, \n\
    IFNULL(IF(SUM(INT_JAM7) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM7)*60),1,5)),'-') AS INT_JAM7, \n\
    IFNULL(IF(SUM(INT_JAM8) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM8)*60),1,5)),'-') AS INT_JAM8, \n\
    IFNULL(IF(SUM(INT_JAM9) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM9)*60),1,5)),'-') AS INT_JAM9, \n\
    IFNULL(IF(SUM(INT_JAM10) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM10)*60),1,5)),'-') AS INT_JAM10, \n\
    IFNULL(IF(SUM(INT_JAM11) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM11)*60),1,5)),'-') AS INT_JAM11, \n\
    IFNULL(IF(SUM(INT_JAM12) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM12)*60),1,5)),'-') AS INT_JAM12, \n\
    ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS INT_TOTAL \n\
    FROM tt_losttime WHERE CHR_WO_NUMBER = (SELECT chr_doc_id FROM disp_ops_master LIMIT 1) AND INT_ID_LOSTTIME  IN ('LS4','LS5')";

var ls_shortage = "SELECT \n\
   COUNT(*) AS FREKUENSI, \n\
    IFNULL(IF(SUM(INT_JAM1) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM1)*60),1,5)),'-') AS INT_JAM1, \n\
    IFNULL(IF(SUM(INT_JAM2) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM2)*60),1,5)),'-') AS INT_JAM2, \n\
    IFNULL(IF(SUM(INT_JAM3) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM3)*60),1,5)),'-') AS INT_JAM3, \n\
    IFNULL(IF(SUM(INT_JAM4) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM4)*60),1,5)),'-') AS INT_JAM4, \n\
    IFNULL(IF(SUM(INT_JAM5) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM5)*60),1,5)),'-') AS INT_JAM5, \n\
    IFNULL(IF(SUM(INT_JAM6) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM6)*60),1,5)),'-') AS INT_JAM6, \n\
    IFNULL(IF(SUM(INT_JAM7) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM7)*60),1,5)),'-') AS INT_JAM7, \n\
    IFNULL(IF(SUM(INT_JAM8) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM8)*60),1,5)),'-') AS INT_JAM8, \n\
    IFNULL(IF(SUM(INT_JAM9) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM9)*60),1,5)),'-') AS INT_JAM9, \n\
    IFNULL(IF(SUM(INT_JAM10) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM10)*60),1,5)),'-') AS INT_JAM10, \n\
    IFNULL(IF(SUM(INT_JAM11) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM11)*60),1,5)),'-') AS INT_JAM11, \n\
    IFNULL(IF(SUM(INT_JAM12) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM12)*60),1,5)),'-') AS INT_JAM12, \n\
    ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS INT_TOTAL \n\
    FROM tt_losttime WHERE CHR_WO_NUMBER = (SELECT chr_doc_id FROM disp_ops_master LIMIT 1) AND INT_ID_LOSTTIME  = 'LS6'";

var ls_other = "SELECT \n\
   COUNT(*) AS FREKUENSI, \n\
   IFNULL(IF(SUM(INT_JAM1) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM1)*60),1,5)),'-') AS INT_JAM1, \n\
    IFNULL(IF(SUM(INT_JAM2) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM2)*60),1,5)),'-') AS INT_JAM2, \n\
    IFNULL(IF(SUM(INT_JAM3) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM3)*60),1,5)),'-') AS INT_JAM3, \n\
    IFNULL(IF(SUM(INT_JAM4) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM4)*60),1,5)),'-') AS INT_JAM4, \n\
    IFNULL(IF(SUM(INT_JAM5) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM5)*60),1,5)),'-') AS INT_JAM5, \n\
    IFNULL(IF(SUM(INT_JAM6) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM6)*60),1,5)),'-') AS INT_JAM6, \n\
    IFNULL(IF(SUM(INT_JAM7) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM7)*60),1,5)),'-') AS INT_JAM7, \n\
    IFNULL(IF(SUM(INT_JAM8) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM8)*60),1,5)),'-') AS INT_JAM8, \n\
    IFNULL(IF(SUM(INT_JAM9) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM9)*60),1,5)),'-') AS INT_JAM9, \n\
    IFNULL(IF(SUM(INT_JAM10) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM10)*60),1,5)),'-') AS INT_JAM10, \n\
    IFNULL(IF(SUM(INT_JAM11) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM11)*60),1,5)),'-') AS INT_JAM11, \n\
    IFNULL(IF(SUM(INT_JAM12) = 0,'-', MID(SEC_TO_TIME(SUM(INT_JAM12)*60),1,5)),'-') AS INT_JAM12, \n\
    ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS INT_TOTAL \n\
    FROM tt_losttime WHERE CHR_WO_NUMBER = (SELECT chr_doc_id FROM disp_ops_master LIMIT 1) AND INT_ID_LOSTTIME IN ('LS3','LS7','LS8','LS11','LS13','LS14')";

var ls_total = "SELECT SUM(INT_JAM1) + SUM(INT_JAM2)  + SUM(INT_JAM3) + SUM(INT_JAM4) + SUM(INT_JAM5) + SUM(INT_JAM6) + SUM(INT_JAM7) + SUM(INT_JAM8) + SUM(INT_JAM9) + SUM(INT_JAM10) + SUM(INT_JAM11) + SUM(INT_JAM12) AS total_num , ROUND((IFNULL(SUM(IFNULL(INT_JAM1,0)),0) + IFNULL(SUM(IFNULL(INT_JAM2,0)),0) + IFNULL(SUM(IFNULL(INT_JAM3,0)),0) + IFNULL(SUM(IFNULL(INT_JAM4,0)),0) + IFNULL(SUM(IFNULL(INT_JAM5,0)),0) + IFNULL(SUM(IFNULL(INT_JAM6,0)),0) + IFNULL(SUM(IFNULL(INT_JAM7,0)),0) + IFNULL(SUM(IFNULL(INT_JAM8,0)),0) + IFNULL(SUM(IFNULL(INT_JAM9,0)),0) + IFNULL(SUM(IFNULL(INT_JAM10,0)),0) + IFNULL(SUM(IFNULL(INT_JAM11,0)),0) + IFNULL(SUM(IFNULL(INT_JAM12,0)),0)) / 60,2) AS TOTAL FROM tt_losttime l INNER JOIN disp_ops_master m ON l.CHR_WO_NUMBER = m.chr_doc_id";

var q_comment = "SELECT concat('<div class=row><div class=col-lg-12><div class=media><a class=pull-left href=#><img class=','img-circle',' src=img/',LEFT(c.CHR_USERNAME, 4),'.jpg></a><div class=media-body><h5 class=media-heading>',SUBSTRING(c.CHR_USERNAME, 6,20),'<i> - ',LEFT(c.CHR_WO_NUMBER,6),'</i>','<span class=', 'pull-right','>',LEFT(c.CHR_START,5),' - ',LEFT(c.CHR_END,5),'</span></h5><p class=style_comment><i>ISSUE</i> : ',c.CHR_COMMENT,'<br> <i>C/A</i> : ',c.CHR_CORRECTIVE_ACTION,'</p></div></div></div></div><hr>') as comment  FROM tt_comment c INNER JOIN disp_ops_master m ON c.CHR_WO_NUMBER = m.chr_doc_id";

module.exports.query_master = master_display;

module.exports.query_eff = eff;
module.exports.query_eff_plan = eff_plan;
module.exports.query_eff_unplan = eff_unplan;

module.exports.query_ls_dandori = ls_dandori;
module.exports.query_ls_henkaten = ls_henkaten;
module.exports.query_ls_qa = ls_qa;
module.exports.query_ls_breakdown = ls_breakdown;
module.exports.query_ls_shortage = ls_shortage;
module.exports.query_ls_other = ls_other;

module.exports.query_ls_total = ls_total;
module.exports.query_ls_detail = ls_detail;

module.exports.query_qomment = q_comment;
