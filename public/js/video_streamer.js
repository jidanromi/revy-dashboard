function get_video(e) {

  var today = new Date();
  var dd = String(today.getDate()).padStart(2, "0");
  var mm = String(today.getMonth() + 1).padStart(2, "0");
  var yyyy = today.getFullYear();
  var h = today.getHours();
  var wc_array = e.className.split("-");
  var work_center = wc_array[1].toUpperCase();
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  var video = $("#video-player")[0];
  video.pause();
  var nexthour = parseInt(e.text) + 1;
  var title = "HOURLY CCTV " + work_center;
  var caption_title =
    "CCTV " + work_center + " Jam " + e.text + ":00 - " + nexthour + ":00 ";
  var caption_detail =
    " " + dd + " " + monthNames[today.getMonth()] + " " + yyyy;

  if (parseInt(e.text) == parseInt(h)) {
    $("#modal-title-vid").text(title);
    $("#modal-caption-vid").text("LOADING " + caption_title);
    $("#modal-caption-vid-detail").text(
      caption_detail + " (cannot play this video)"
    );
    $("#video-source").attr("src", "");
  } else {
    $("#modal-title-vid").text(title);
    $("#modal-caption-vid").text(caption_title);
    $("#modal-caption-vid-detail").text(caption_detail);

    switch (work_center) {
      case "ASHL02":
        work_center = "ASCA02";
        break;
      case "ASDH01":
        work_center = "ASRH01";
        break;
      case "ASDH02":
        work_center = "ASRH01";
        break;
      case "ASDL04":
        work_center = "ASDL03";
        break;
      case "ASDL08":
        work_center = "ASDL03";
        break;
      case "ASDL09":
        work_center = "ASDL03";
        break;
      case "ASDL12":
        work_center = "ASDL06";
        break;
      case "ASDF06":
        work_center = "ASDF05";
        break;
      case "ASDF07":
        work_center = "ASDF09";
        break;
      case "ASDF08":
        work_center = "ASDF09";
        break;
      case "WEDF04":
        work_center = "WEDF01";
        break;
      case "WEDF08":
        work_center = "WEDF01";
        break;
      case "WEDF10":
        work_center = "WEDF02";
        break;
      case "WEDF15":
        work_center = "WEDF02";
        break;
      case "RFDF04":
        work_center = "RFDF05";
        break;
      case "PC001B":
        work_center = "PC001A";
        break;
      case "PC001C":
        work_center = "PC001A";
        break;
      case "PC001D":
        work_center = "PC001A";
        break;
      case "PR003B":
        work_center = "PR003A";
        break;
      case "PR003C":
        work_center = "PR003A";
        break;
      case "PR004C":
        work_center = "PR003A";
        break;
      case "PR005B":
        work_center = "PR003A";
        break;
      case "PR006I":
        work_center = "PR006H";
        break;

      default:
        work_center = work_center;
    }

    var url = work_center + "/" + yyyy + mm + dd + "/" + e.text + "0000";

    $("#video-source").attr("src", "http://10.8.8.221:3000/video/" + url);
    video.load();
  }
}

function myFunction_doorframe() {
  document.getElementById("doorframe_dd").classList.toggle("show");
}

function myFunction() {
  document.getElementById("Stamping_dd").classList.toggle("show");
}

function myFunction_injection() {
  document.getElementById("Injection_dd").classList.toggle("show");
}

function unitPartDropDown() {
  document.getElementById("unitpart_dd").classList.toggle("show");
}

window.onclick = function(event) {
  if (!event.target.matches('.dropbtn')) {

      var dropdowns = document.getElementsByClassName("dropdown-content");
      var i;
      for (i = 0; i < dropdowns.length; i++) {
          var openDropdown = dropdowns[i];
          if (openDropdown.classList.contains('show')) {
              openDropdown.classList.remove('show');
          }
      }
  }
}