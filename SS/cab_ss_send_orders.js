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
 */ (currentRecord, log, record, search, https, runtime, task, SS_MODULE) => {
        /**
         * Defines the Scheduled script trigger point.
         * @param {Object} scriptContext
         * @param {string} scriptContext.type - Script execution context. Use values from the scriptContext.InvocationType enum.
         * @since 2015.2
         */

        // Passaggio da anglosassone a date normali:
        function EuropeoAnglosassone(dataSearch) {
            log.debug('dataSearch: ' + dataSearch);
            var cmdArray = dataSearch.split("/");
            for (var i = 0; i < cmdArray.length; i++) {
                msgText = cmdArray[i];
            }
            newDate = String(cmdArray[1] + '/' + cmdArray[0] + '/' + cmdArray[2]);
            log.debug('newDate: ' + newDate);

            return newDate;
        }
        function getShortProvinceName(dataToSend) {
            // Per ogni elemento dell'array dataToSend estraggo l'attributo shipping_province.
            for (var k = 0; k < dataToSend.length; k++) {
                var shippingProvince = dataToSend[k].shipping_province;
                log.debug('shippingProvince', shippingProvince);
                var stateSearchObj = search.create({
                    type: "state",
                    filters: [
                        ["fullname", "is", shippingProvince]
                    ],
                    columns: [
                        search.createColumn({ name: "shortname" }),
                        search.createColumn({ name: "fullname" })
                    ]
                });

                var searchResult = stateSearchObj.run().getRange({
                    start: 0,
                    end: 1
                });

                if (searchResult.length > 0) {
                    var shortName = searchResult[0].getValue({ name: "shortname" });
                    var fullName = searchResult[0].getValue({ name: "fullname" });
                }
                dataToSend[k].shipping_province = shortName;
                log.debug('Converted shippingProvince', shortName);
            }
        } // Fine Funzione getShortProvinceName

        function removeForeignProvinceName(dataToSend) {
            // Per ogni elemento dell'array dataToSend estraggo l'attributo shipping_province.
            for (var k = 0; k < dataToSend.length; k++) {
                log.debug('shipping_country_code', dataToSend[k].shipping_country_code);
                if (dataToSend[k].shipping_country_code !== 'IT') {
                    // elimino l'attributo shipping_province
                    log.debug('shipping_province', dataToSend[k].shipping_province);
                    // Devo rimuovere l'attributo shipping_province dall'elemento dell'array dei dati da inviare
                    delete dataToSend[k].shipping_province;
                    log.debug('Converted shippingProvince', dataToSend[k].shipping_province);
                }
            }
        } // Fine Funzione getShortProvinceName

        // Function that is executed periodically or on demand
        function execute(scriptContext) {

            log.debug("scriptContext", scriptContext)
            var savedSearchObj;
            var data = [];
            var dataToSend = [];

            // var rectype = 'customsearchxxns_evasioni_mailbox'
            var rectype = 'customsearch_so_campi_mailbox_group_head'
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
                // Se la saved search non restituisce risultati esco dalla funzione:
                var countResults = resultSet.length;
                log.debug('countResults', countResults);
                if (countResults === 0) {
                    return;
                }
                // log the search result
                log.debug({
                    title: 'searchResult',
                    details: resultSet,
                });

                var scriptObj = runtime.getCurrentScript();
                var numSO = scriptObj.getParameter({ name: 'custscript_n_so_per_time' });

                var currentRange = resultSet.getRange({
                    start: 0,
                    end: numSO, // Numero di ordini da inviare per ciascuna chiamata (il cliente ha detto che deve essere MAX 30, ma per sicurezza lo inserisco come parametro)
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
                        // Il campo Type deve restituire una stringa e non un id numerico: poi dobbiamo fare una tabella di trascodifica.
                        // OC No Ecommerce
                        // OE Ecommerce
                        // OG Store

                        if (currentRange[j].columns[k].label == 'type') {
                            dataObjToSend.values[currentRange[j].columns[k].label] =
                                currentRange[j].getText(currentRange[j].columns[k]);
                            dataObj.values[currentRange[j].columns[k].label] =
                                currentRange[j].getText(currentRange[j].columns[k]);
                            //Creo la tabella di transcodifica ti tutti i tipi di Sales Order
                            if (dataObjToSend.values[currentRange[j].columns[k].label] == 'No Ecommerce') {
                                dataObjToSend.values[currentRange[j].columns[k].label] = 'OC';
                                dataObj.values[currentRange[j].columns[k].label] = 'OC';
                            } else if (dataObjToSend.values[currentRange[j].columns[k].label] == 'Ecommerce') {
                                dataObjToSend.values[currentRange[j].columns[k].label] = 'OE';
                                dataObj.values[currentRange[j].columns[k].label] = 'OE';
                            } else if (dataObjToSend.values[currentRange[j].columns[k].label] == 'Store') {
                                dataObjToSend.values[currentRange[j].columns[k].label] = 'OG';
                                dataObj.values[currentRange[j].columns[k].label] = 'OG';
                            }
                        } else {
                            dataObjToSend.values[currentRange[j].columns[k].label] =
                                currentRange[j].getValue(currentRange[j].columns[k]);
                            dataObj.values[currentRange[j].columns[k].label] =
                                currentRange[j].getValue(currentRange[j].columns[k]);
                        }
                        // // TRASFORMAZIONE DELLA DATA NEL FORMATO CORRETTO:
                        if (currentRange[j].columns[k].label == 'date') {
                            var dataNormale = currentRange[j].getValue(currentRange[j].columns[k]);
                            // Trasformo la data:
                            var dataInglese = EuropeoAnglosassone(dataNormale);
                            var dataInputNetSuite = new Date(dataInglese).toISOString().split('T')[0]; // questa è la data che va inserita nei campi del record di NetSuite
                            dataObj.values[currentRange[j].columns[k].label] = dataInputNetSuite;
                            dataObjToSend.values[currentRange[j].columns[k].label] = dataInputNetSuite;
                        }
                    }
                    // aggiungo i dataObj.values a data:
                    //data.push(dataObj.values);
                    log.debug(dataObj.values);
                    // aggiungo i dataObjToSend.values a dataToSend:
                    //dataToSend.push(dataObjToSend.values);

                    var ss_order_lines = 'customsearchxxns_linee_evasioni_mailbox';
                    var ss = search.load({
                        id: ss_order_lines
                    });
                    log.debug("ID filtro ", currentRange[j].getValue(currentRange[j].columns[0]));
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

                    log.debug("filtri ", ss.filters);
                    // run the saved search
                    var r = ss.run();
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
                        log.debug('Processing line:', currentRangeLines[k].columns);
                        for (var z = 0; z < currentRangeLines[k].columns.length; z++) {
                            log.debug('Riga ' + k + ',<br> Colonna ' + z, currentRangeLines[k].columns[z].label + '<br>' +
                                currentRangeLines[k].getValue(currentRangeLines[k].columns[z]));

                            dataObjToSendLines.values[currentRangeLines[k].columns[z].label] =
                                currentRangeLines[k].getValue(currentRangeLines[k].columns[z]);

                            dataObjLines.values[currentRangeLines[k].columns[z].label] =
                                currentRangeLines[k].getValue(currentRangeLines[k].columns[z]);
                        }
                        dataLines.push(dataObjLines.values);
                        dataToSendLines.push(dataObjToSendLines.values);

                    }
                    // aggiungo i dataObj.values a data:
                    dataObj.values["items"] = dataLines;
                    data.push(dataObj.values);
                    // aggiungo i dataObjToSend.values a dataToSend:
                    dataObjToSend.values["items"] = dataToSendLines;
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
                }
                // tipo dellla variabile dataToSend
                log.debug('Type of dataToSend', typeof dataToSend);
                log.debug('dataToSend - 0', dataToSend[0]);


                // Se il campo è vuoto, possiamo ometterlo dal Payload
                // Aggiungiamo una tabella di transcofìdifica delle province


                var shortName = ''; // Inizializzo la variabile per la provincia abbreviata

                // if (dataToSend[k].shipping_country_code !== 'IT') {
                //     dataToSend[k].shipping_province = shortName;
                //     log.debug('Converted shippingProvince', shortName);
                // }
                removeForeignProvinceName(dataToSend)
                // Chiamo la funzione per convertire le province in codice a 2 caratteri
                // getShortProvinceName(dataToSend);

                var dataToSendFormatted = JSON.stringify({ "orders": dataToSend }); // l'Input della chiamata deve essere una stringa JSON, quindi l'oggetto deve essere trasformato.

                log.debug('dataToSend final', dataToSendFormatted);

                // tipo dellla variabile dataToSendFormatted
                log.debug('Type of dataToSendFormatted', typeof dataToSendFormatted);





                // Ripristina il collegamento HTTPS e invia i dati in due parti
                // Ottieni credenziali dai parametri dello script
                var scriptObj = runtime.getCurrentScript();
                var email = scriptObj.getParameter({ name: 'custscript_lime_email' });
                var password = scriptObj.getParameter({ name: 'custscript_lime_password' });
                var companyCode = scriptObj.getParameter({ name: 'custscript_lime_company_code' }) || 'XX';

                // chiamata per identificare il Token di login:
                var bodyLogin = JSON.stringify({
                    "email": email,
                    "password": password
                });

                log.debug("Login request", {
                    url: 'https://lime.grupposinergia.net/api/login',
                    body: bodyLogin,
                    companyCode: companyCode
                });

                var response_login = https.post({
                    url: 'https://lime.grupposinergia.net/api/login',
                    body: bodyLogin,
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                        "Company-Code": companyCode
                    }
                });

                log.debug("Login response code", response_login.code);
                log.debug("Login response body", response_login.body);

                // Verifica se il login è andato a buon fine
                if (response_login.code !== 200) {
                    log.error("Login failed", {
                        code: response_login.code,
                        body: response_login.body
                    });
                    return;
                }

                // Parse the JSON response from login
                var loginResponse = JSON.parse(response_login.body);
                log.debug("Login response parsed", loginResponse);
                var temporary_token = loginResponse.token;

                log.debug("Sending orders request", {
                    url: 'https://lime.grupposinergia.net/api/v2/orders',
                    token: temporary_token,
                    companyCode: companyCode,
                    dataLength: dataToSendFormatted.length
                });

                // Chiamata per passare i dati:
                var response = https.post({
                    url: 'https://lime.grupposinergia.net/api/v2/orders',
                    body: dataToSendFormatted, // dataString,
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                        "Authorization": "Bearer " + temporary_token, // ATTENZIONE: bisogna scrivere il tipo di protocollo "Bearer" con lo spazio e il token. NON BASTA SOLO IL TOKEN!!
                        "Company-Code": companyCode
                    }
                });

                log.debug("Orders response code", response.code);
                log.debug("Orders response body", response.body);
                var responseObj = JSON.parse(response.body);
                log.debug("Orders response parsed", responseObj);

                // Creo un array con tutti gli errori di ciascun Sales Order inviato. 
                // Ogni record può avere più errori. Raggruppo gli errori per record.
                var errorLog = {};
                // struttura base di responseObj:
                /*
                {
                    error: {
                        "orders.0.type": [
                            "The selected orders.0.type is invalid."
                        ],
                        "orders.1.type": [
                            "The selected orders.1.type is invalid."
                        ],
                        "orders.1.shipping_country_code": [
                            "The orders.1.shipping_country_code must be 2 characters."
                        ]
                    }
                }

                // oppure, in caso di successo:
                {
                    "message": "Orders inserted successfully!"
                }
                */


                // Attenzione: Se ho inviato più di un Sales Order, posso avere errori specifici per ciascun record
                // PEr questa ragione assegno gli errori e i flag di errori in base all'indice dell'array inviato.
                if (numSO > 1) {
                    if (responseObj.error) {
                        for (var field in responseObj.error) {

                            var recordId = field.split('.')[1]; // Estrae l'ID del record dall'errore

                            if (!errorLog[recordId]) {
                                errorLog[recordId] = [];
                            }
                            errorLog[recordId].push(responseObj.error[field][0]);
                        }
                    }

                    log.debug("Error Log", errorLog);
                    // id FLAG PER GLI ERRORI: custbodyxxns_transazione_errata


                    // Ora devo solo associare questi indici a quelli dell'array che ho inviato per recuperare gli internalID dei record corrispondenti.
                    if (responseObj.error) {
                        for (var recordIndex in errorLog) {
                            var errors = errorLog[recordIndex];
                            log.debug("dataToSend[" + recordIndex + "]", dataToSend[recordIndex]);

                            var internalId = dataToSend[recordIndex].ID;
                            log.debug("Record Internal ID: " + internalId, errors);

                            if (!internalId) {
                                log.error("Internal ID not found for record index: " + recordIndex, dataToSend[recordIndex]);
                                continue;
                            }

                            var soRecord = record.load({
                                type: record.Type.SALES_ORDER,
                                id: internalId,
                                isDynamic: true,
                            });
                            soRecord.setValue({
                                fieldId: 'custbodyxxns_transazione_errata',
                                value: true,
                            });
                            soRecord.save();
                        }
                    } else {
                        for (var recordIndex in dataToSend) {
                            log.debug("No errors for single record", responseObj);
                            var soRecord = record.load({
                                type: record.Type.SALES_ORDER,
                                id: dataToSend[recordIndex].ID,
                                isDynamic: true,
                            });
                            soRecord.setValue({
                                fieldId: 'externalid',
                                value: "EXT_" + dataToSend[recordIndex].ID, // imposto l'externalid con il valore ritornato da Lime
                            });
                            soRecord.save();
                        }
                    }
                }
                // Se invece invio un record alla volta devo solo verificare se c'è un errore e settare il flag sul singolo record.
                else {
                    if (responseObj.error) {
                        var internalId = dataToSend[0].ID;
                        log.debug("Single Record Internal ID: " + internalId, responseObj.error);
                        var soRecord = record.load({
                            type: record.Type.SALES_ORDER,
                            id: internalId,
                            isDynamic: true,
                        });
                        soRecord.setValue({
                            fieldId: 'custbodyxxns_transazione_errata',
                            value: true,
                        });
                        soRecord.save();
                    }
                    else {
                        log.debug("No errors for single record", responseObj);
                        var internalId = dataToSend[0].ID;
                        var soRecord = record.load({
                            type: record.Type.SALES_ORDER,
                            id: internalId,
                            isDynamic: true,
                        });
                        soRecord.setValue({
                            fieldId: 'externalid',
                            value: "EXT_" + dataToSend[0].ID, // imposto l'externalid con il valore ritornato da Lime
                        });
                        soRecord.save();
                    }
                }



                // var response = https.post({
                //   url: 'https://caleidomobile.gpi.it/CaleidoMobile/rest/nsUpdateProtocolloFatt',
                //   body: dataString,
                //   headers: {
                //     "Content-Type": "application/json",
                //     "Accept": "application/json",
                //     "authorization": "Bearer YOUR_ACCESS_TOKEN"
                //   }
                // });
                log.debug("response", response);


                // Richiamo nuovamente lo stesso script se ci sono ancora record da elaborare


                var schTask = task.create({
                    taskType: task.TaskType.SCHEDULED_SCRIPT,
                    scriptId: scriptObj.id,
                    deploymentId: scriptObj.deploymentId,
                });
                var schTaskId = schTask.submit();
                log.debug("Scheduled Script Task ID", schTaskId);


                log.debug("Remaining Usage", runtime.getCurrentScript().getRemainingUsage());
                return dataToSendFormatted; // dataString;


            } catch (e) { log.debug(e.title, e.message) }
        }
        return {
            execute: execute,
        };
    });
