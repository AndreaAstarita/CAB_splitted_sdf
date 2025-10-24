/**
 * @NApiVersion 2.1
 * @NScriptType ScheduledScript
 */
define([
  'N/currentRecord',
  'N/log',
  'N/record',
  'N/search',
  'N/https',
  'N/runtime',
  'N/task',
  './../MODULES/SS_MODULE_V5'
], /**
 * @param{currentRecord} currentRecord
 * @param{log} log
 * @param{record} record
 * @param{search} search
 * @param{https} https
 * @param{runtime} runtime
 * @param{task} task
 */ (currentRecord, log, record, search, https, runtime, task,SS_MODULE) => {
    /**
     * Defines the Scheduled script trigger point.
     * @param {Object} scriptContext
     * @param {string} scriptContext.type - Script execution context. Use values from the scriptContext.InvocationType enum.
     * @since 2015.2
     */
    // Function that is executed periodically or on demand
    function execute(scriptContext) {

      log.debug("scriptContext", scriptContext)
      var savedSearchObj;
      var data = [];
      var dataToSend = [];
      var rectype = 'customsearchxxns_evasioni_mailbox'
      
      try {
        savedSearchObj = search.load({
          id: rectype,
        });

        // log the saved search object
        log.debug({
          title: 'savedSearchObj',
          details: savedSearchObj,
        });

        // run the saved search
        var resultSet = savedSearchObj.run();

        // log the search result
        log.debug({
          title: 'searchResult',
          details: resultSet,
        });

        var currentRange = resultSet.getRange({
          start: 0,
          end: 3,
        });

        var i = 0; // iterator for all search results
        var j = 0; // iterator for current result range 0..999

        // ciclo su tutti i risultati della saved search:
       // while (currentRange.length > 0) {
          // ciclo su tutti i risultati della currentRange:
          for (j = 0; j < currentRange.length; j++) {
            // creo un oggetto con i dati del record:
            var dataObj = {
              id: 1,
              type: rectype,
              values: {},
            };
            var dataObjToSend = {
              id: 1,
              type: rectype,
              values: {},
            };
            // ciclo su tutti i campi del record:
            for (var k = 0; k < currentRange[j].columns.length; k++) {
              dataObjToSend.values[currentRange[j].columns[k].label] =
                currentRange[j].getValue(currentRange[j].columns[k]);
              dataObj.values[currentRange[j].columns[k].label] = currentRange[
                j
              ].getValue(currentRange[j].columns[k]);
              // }
            }
            // aggiungo i dataObj.values a data:
            //data.push(dataObj.values);
            log.debug(dataObj.values);
            // aggiungo i dataObjToSend.values a dataToSend:
            //dataToSend.push(dataObjToSend.values);

            var ss_order_lines= 'customsearchxxns_linee_evasioni_mailbox';
            var ss = search.load({
                                            id: ss_order_lines
                                        });
                                        log.debug("ID filtro ",currentRange[j].getValue(currentRange[j].columns[0]));
                                        var dynamicFilters = [];
 
                                        var newFilter = search.createFilter({
                                            name: "internalid",
                                           // join: "vendor",
                                            operator: "anyof",
                                            values: currentRange[j].getValue(currentRange[j].columns[0])
                                        });
                                        dynamicFilters.push(newFilter);

                                        // Applico i filtri dinamici
                                        if (dynamicFilters.length > 0) {
                                            var defaultFilters = ss.filters;
                                            dynamicFilters.forEach(function (filter) {
                                                defaultFilters.push(filter);
                                            });
                                            ss.filters = defaultFilters;
                                        }
                                        /*
                var ss = search.load({
                                            id: ss_order_lines
                                        });
                                        var filtri = ss.filters;
                                        log.debug("ID filtro ",currentRange[j].getValue(currentRange[j].columns[0]));
     
                                        filtri.push(search.createFilter({
                                                name: 'internalid',
                                                operator: search.Operator.ANYOF,
                                                values: currentRange[j].getValue(currentRange[j].columns[0])
                                            }));
                                        ss.filters = filtri;
                                        log.debug({
                                        title: 'ss linee',
                                        details: ss,
                                        });
                                        */
                                        log.debug("filtri ", ss.filters);
                                        // run the saved search
                                        var r= ss.run();
                                            log.debug("r", r);
                                            // ciclo su tutti i campi del record:
                                        var currentRangeLines = r.getRange({
                                        start: 0,
                                        end: 100,
                                        });
                                        log.debug("numero linee", currentRangeLines.length);
                                        var dataLines = [];
                                        var dataToSendLines = [];
                                        for (var k = 0; k < currentRangeLines.length; k++) {
                                                    var dataObjLines = {
                                                    id: 1,
                                                    type: ss_order_lines,
                                                    values: {},
                                                    };
                                                    var dataObjToSendLines = {
                                                    id: 1,
                                                    type: ss_order_lines,
                                                    values: {},
                                                    };

                                            log.debug("numero colonne", currentRangeLines[k].columns.length);
                                            for (var z = 0; z < currentRangeLines[k].columns.length; z++) {
                                                dataObjToSendLines.values[currentRangeLines[k].columns[z].label] =
                                                    currentRangeLines[k].getValue(currentRangeLines[k].columns[z]);
                                                dataObjLines.values[currentRangeLines[k].columns[k].label] = 
                                                    currentRangeLines[k].getValue(currentRangeLines[k].columns[z]);
                                            }
                                            dataLines.push(dataObjLines.values);
                                            dataToSendLines.push(dataObjToSendLines.values);
                                           
                                        }         
                                         // aggiungo i dataObj.values a data:
                                            dataObj.values["items"]=dataLines;
                                            data.push(dataObj.values);
                                            // aggiungo i dataObjToSend.values a dataToSend:
                                            dataObjToSend.values["items"]=dataToSendLines;
                                            dataToSend.push(dataObjToSend.values);
                                            log.debug('dataToSend', dataToSend);      

                                        
          }
          
          // incremento l'iteratore i:
          i += 1000;
          // carico la currentRange successiva:
          currentRange = resultSet.getRange({
            start: i,
            end: i + 1000,
          });
       // }

        // ciò che segue deve essere eseguito solo se dataToSend non è vuoto
        if (dataToSend.length == 0) {
          log.debug({
            title: 'dataToSend',
            details: 'dataToSend is empty',
          });
          return;
        } else {
          // json stringified data
          var dataString = JSON.stringify(dataToSend);
          dataString= '{"orders":'+dataString+'}';
          // log the data string
          log.debug({
            title: 'dataString',
            details: dataString,
          });
        }
        /*
        var response = https.post({
          url: 'https://caleidomobile.gpi.it/CaleidoMobile/rest/nsUpdateProtocolloFatt',
          body: dataString,
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          }
        });
        log.debug("response.body", response.body)
        */
        return dataString;
      } catch (e) { log.debug(e.title, e.message) }
    }
    return {
      execute: execute,
    };
  });
