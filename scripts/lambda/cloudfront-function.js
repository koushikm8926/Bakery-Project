// CloudFront viewer-request function "sandton-bakery-host".
// Sends the bare domain to www, and tells the site which address the visitor used.
function handler(event) {
  var request = event.request;
  var host = request.headers.host.value.toLowerCase();
  if (host === "sandtonbakery.com") {
    var query = Object.keys(request.querystring)
      .map(function (key) {
        var param = request.querystring[key];
        return (param.multiValue || [param]).map(function (v) { return key + "=" + v.value; }).join("&");
      })
      .join("&");
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: { location: { value: "https://www.sandtonbakery.com" + request.uri + (query ? "?" + query : "") } },
    };
  }
  request.headers["x-forwarded-host"] = { value: host };
  return request;
}
