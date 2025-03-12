function startTime() {
  var today = new Date();
  var year = today.getFullYear();
  var month = today.getMonth();

  month = parseInt(month) + 1;

  if (month < 10) {
    month = "0" + month;
  }
  var date = today.getDate();
  if (date < 10) {
    date = "0" + date;
  }
  var h = today.getHours();
  var m = today.getMinutes();
  var s = today.getSeconds();
  if (h < 10) {
    h = "0" + h;
  }
  if (m < 10) {
    m = "0" + m;
  }
  if (s < 10) {
    s = "0" + s;
  }
  $(".timer").html(h + ":" + m + ":" + s);
  var t = setTimeout(startTime, 500);
}
