/**
 * @NApiVersion 2.x
 * @NScriptType ClientScript
 * Task          Date                Author                                         Remarks
 * DT-0000      01 Enero 2022       name lastname <examle@gmail.com>
 */
define(["N/log", "N/record", "N/currentRecord","N/url"], function (log, record, currentRecord, url) {
  function lineInit(ctx) {}

  function pageInit(ctx) {
  }

  // Funzione che recupera i parametri dall'URL
  function getParameterFromURL(param) {
    if (
      (param = new RegExp("[?&]" + encodeURIComponent(param) + "=([^&]*)").exec(
        location.search
      ))
    )
      return decodeURIComponent(param[1]);
  }
  // Client Script -- Contains the function to call the Suitelet to generate the PDF and pass the internal ID of the Employee record

  function CallforSuitelet() {
    var recId = getParameterFromURL('id');
    console.log({
      title: "[clientButton] parametri da passare alla Suitelet:",
      details: recId,
    });
    var suiteletURL = url.resolveScript({
      scriptId: "customscript_cab_sl_suitelet_prova", //Please make sure to replace this with the script ID of your Suitelet
      deploymentId: "customdeploy_cab_sl_suitelet_prova", //Please make sure to replace this with the deployment ID of your Suitelet
      params: {
        recId: recId
      },
    });
    document.location = suiteletURL;
  }

  function sayHello(name,age){
    alert("Hello there, " + name + "!");
    alert("You are " + age + " years old");
  }

  return {
    pageInit: pageInit,
    CallforSuitelet: CallforSuitelet,
    sayHello: sayHello
  };
});
