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
                        dataObjToSend.values[currentRange[j].columns[k].label] =
                            currentRange[j].getValue(currentRange[j].columns[k]);
                        dataObj.values[currentRange[j].columns[k].label] =
                            currentRange[j].getValue(currentRange[j].columns[k]);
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

                var dataToSendFormatted = JSON.stringify({ "orders": dataToSend }); // l'Input della chiamata deve essere una stringa JSON, quindi l'oggetto deve essere trasformato.

                log.debug('dataToSend final', dataToSendFormatted);



                // // Trasforma i dati nel formato richiesto dall'API Lime
                // var transformedOrders = [];
                // for (var t = 0; t < dataToSend.length; t++) {
                //     var currentData = dataToSend[t];

                //     // dataToSend contiene direttamente i values, non un oggetto con .values
                //     var values = currentData.values || currentData;

                //     log.debug('Processing order ' + t, {
                //         currentData: currentData,
                //         values: values,
                //         hasItems: values && values.items
                //     });

                //     // Formatta data
                //     var dateValue = values.date;
                //     var formattedDate = new Date().toISOString().split('T')[0];
                //     if (dateValue) {
                //         var date = new Date(dateValue);
                //         if (!isNaN(date.getTime())) {
                //             formattedDate = date.getFullYear() + '-' + 
                //                           String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                //                           String(date.getDate()).padStart(2, '0');
                //         }
                //     }

                //     // Trasforma items
                //     var transformedItems = [];
                //     var items = values.items;
                //     if (items && Array.isArray(items)) {
                //         for (var i = 0; i < items.length; i++) {
                //             var item = items[i];
                //             transformedItems.push({
                //                 "sku": (item && item.sku) || "DEFAULT_SKU",
                //                 "qty": (item && item.qty) || 1,
                //                 "row_number": i + 1,
                //                 "subrow_number": 1
                //             });
                //         }
                //     }

                //     var order = {
                //         "ID": values.ID || "ORDER_" + Date.now(),
                //         "customer_order_id": values.customer_order_id || null,
                //         "date": formattedDate,
                //         "requested_delivery_date": values.requested_delivery_date || null,
                //         "type": "OC",
                //         "shipping_name": values.shipping_name || "Default Name",
                //         "shipping_address": values.shipping_address || "Default Address",
                //         "shipping_city": values.shipping_city || "Default City",
                //         "shipping_province": values.shipping_province || "",
                //         "shipping_postal_code": values.shipping_postal_code || "00100",
                //         "shipping_country_code": "IT",
                //         "shipping_phone": values.shipping_phone || "",
                //         "shipping_email": values.shipping_email || "",
                //         "shipping_notes": values.shipping_notes || "",
                //         "shipping_name_2": values.shipping_name_2 || "",
                //         "operating_notes": values.operating_notes || "",
                //         "goods_value": values.goods_value || 0,
                //         "customs_charge": values.customs_charge || "1",
                //         "items": transformedItems
                //     };
                //     transformedOrders.push(order);
                // }

                // log.debug('Final transformedOrders', {
                //     count: transformedOrders.length,
                //     orders: transformedOrders
                // });

                // if (transformedOrders.length == 0) {
                //     log.debug('No valid orders to send');
                //     return;
                // }

                // var dataString = JSON.stringify({ "orders": transformedOrders });
                // log.debug({
                //     title: 'Transformed dataString',
                //     details: dataString,
                // });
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
                */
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

                // Ora devo solo associare questi indici a quelli dell'array che ho inviato per recuperare gli internalID dei record corrispondenti.
                // DA FARE.....

                // var response = https.post({
                //   url: 'https://caleidomobile.gpi.it/CaleidoMobile/rest/nsUpdateProtocolloFatt',
                //   body: dataString,
                //   headers: {
                //     "Content-Type": "application/json",
                //     "Accept": "application/json",
                //     "authorization": "Bearer YOUR_ACCESS_TOKEN"
                //   }
                // });
                log.debug("response", response)

                return dataToSendFormatted; // dataString;
            } catch (e) { log.debug(e.title, e.message) }
        }
        return {
            execute: execute,
        };
    });
