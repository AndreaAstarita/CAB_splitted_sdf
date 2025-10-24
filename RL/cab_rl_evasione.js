/**
 * @NApiVersion 2.1
 * @NScriptType Restlet
 */
define(['N/https', 'N/log', 'N/search', 'N/record', 'N/error'],
    /**
 * @param{https} https
 * @param{log} log
 * @param{search} search
 */
    (https, log, search, record, ERR) => {

        
        /**
         * Defines the function that is executed when a GET request is sent to a RESTlet.
         * @param {Object} requestParams - Parameters from HTTP request URL; parameters passed as an Object (for all supported
         *     content types)
         * @returns {string | Object} HTTP response body; returns a string when request Content-Type is 'text/plain'; returns an
         *     Object when request Content-Type is 'application/json' or 'application/xml'
         * @since 2015.2
         */





        /**
         * Defines the function that is executed when a POST request is sent to a RESTlet.
         * @param {string | Object} requestBody - The HTTP request body; request body is passed as a string when request
         *     Content-Type is 'text/plain' or parsed into an Object when request Content-Type is 'application/json' (in which case
         *     the body must be a valid JSON)
         * @returns {string | Object} HTTP response body; returns a string when request Content-Type is 'text/plain'; returns an
         *     Object when request Content-Type is 'application/json' or 'application/xml'
         * @since 2015.2
         */
        function manageError(etichetta, jsonPayload, payload_log) {

            //var response = [];
            var errorState = false
            if (!(etichetta in jsonPayload)) {
                errorState = true;
            }
            else {
                if (jsonPayload[etichetta] == "") {
                    errorState = true;
                }
            }
            if (errorState) {
                log.error("Non è presente o non è valorizzato " + etichetta + " nel payload", jsonPayload);
                var data = {}
                if(!etichetta == "externalid") {
                data["externalid"] = externalId;
                }
                data["internal_id_NS"] = "";
                data["status"] = "error";
                data["status_code"] = "400";
                data["error_msg"] ="Non è presente o non è valorizzato " + etichetta + " nel payload";
                data["custrecordxxns__payload"] = jsonPayload;
                //response.push(data)

                payload_log["custrecordxxns_errore_titolo"] = data["status_code"]
                payload_log["custrecordxxns_errore_descrizione"] = data["error_msg"]

                //LOG Manage
                var logRecord = record.create({
                    type: "customrecordxxns_evasione_ordini_log",
                    isDynamic: true,
                })

                for (const [key, value] of Object.entries(payload_log)) {
                    logRecord.setValue({
                        fieldId: key,
                        value: value
                    })
                }
                var logId = logRecord.save();

                var resp = ERR.create({
                    name: 400,
                    message: data["error_msg"],
                    notifyOff: true
                })
                throw resp.cause
            }
        }

        function raiseError(itemFul, payload_log, errorString) {
            var responseError = []
            log.error(errorString);
            var data = {}
            data["externalid"] = itemFul["externalid"];
                data["internal_id_NS"] = itemFul["internal_id"];;
                data["status"] = "error";
                data["status_code"] = "400";
                data["error_msg"] =errorString;
            responseError.push(data)

            payload_log["custrecordxxns_errore_titolo"] = data["status_code"]
            payload_log["custrecordxxns_errore_descrizione"] = data["error_msg"]

            //LOG Manage
            var logRecord = record.create({
                type: "customrecordxxns_evasione_ordini_log",
                isDynamic: true,
            })

            for (const [key, value] of Object.entries(payload_log)) {
                logRecord.setValue({
                    fieldId: key,
                    value: value
                })
            }
            var logId = logRecord.save();
            //log.error("payload_log", payload_log)

            var resp = ERR.create({
                name: 400,
                message: data["error_msg"],
                notifyOff: true
            })
            throw resp.cause
            //return JSON.stringify(responseError)
        }
        var recordLog = ""//inserire record di log

        const post = (requestBody) => {

            //log.debug("requestBody", requestBody);


            var itemFul = requestBody["evasione"];

            //log.debug("itemFul", itemFul);

            var response = []

            //log.debug("itemFul", itemFul);



            var payload_log = {
                //"custrecord_xxns_record_origin_evasione": orderId,
                "custrecordxxns__payload": JSON.stringify(itemFul),
                //"custrecord_xxns_internalid_evasione": "",
                //"custrecordxxns_errore_descr_evasione": data["error"]["descrizione"],
                //"custrecord_xxns_errore_titolo_evasione": data["error"]["titolo"],
                //"custrecord_xxns_externalid_evasione": externalId
            }

            //var errorState = false;

            //var responseError = manageError("transaction_type", itemFul, payload_log)

            //var transaction_type = itemFul["transaction_type"];
           // payload_log["custrecord_xxns_trans_evasione"] = transaction_type;

            responseError = manageError("externalid", itemFul, payload_log)
            var ssExtId = search.load({
                                            id: "customsearchxxns_item_fulfill_external"
                                        });
                                        var extId ="";
                                        var filtri = [];
                                        var f1 = search.createFilter({
                                                name: 'externalid',
                                                operator: search.Operator.IS,
                                                values: itemFul["externalid"] 
                                            });
                                        filtri.push(f1);
                                        ssExtId.filters = ssExtId.filters.concat(filtri);

                                        ssExtId.run().each(function (r) {
                                            //log.debug("r", r);
                                            extId = r.getValue({
                                                name: "externalid",
                                            })
                                            log.debug("extId", extId);
                                            return true;
                                        });
                                        
                                        if (extId != "") {
                                            var etichetta = "External Id"
                                            log.error("Il valore di externalid fornito è già stato caricato in Netsuite", itemFul);
                                            var data = {}
                                            data["externalid"] = extId;
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Il valore di externalid fornito è già stato caricato in Netsuite";

                                            payload_log["custrecordxxns_errore_titolo"] = data["error_msg"]
                                            payload_log["custrecordxxns_errore_descrizione"] = JSON.stringify(itemFul)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_evasione_ordini_log",
                                                isDynamic: true,
                                            })

                                            for (const [key, value] of Object.entries(payload_log)) {
                                                logRecord.setValue({
                                                    fieldId: key,
                                                    value: value
                                                });
                                            }
                                            var logId = logRecord.save();
                                            response.push(data);
                                            return JSON.stringify(response)
                                        }
            try {
                var externalId = itemFul["externalid"]
                payload_log["custrecordxxns_externalid"] = externalId;
                var orderId = "";
                if(itemFul["internal_id"] == ""){
                    if(itemFul["shopify_id"] == ""){
                        log.error("shopify id null", v_shopify);
                    responseError = manageError("internal_id", itemFul, payload_log)
                    }else{
                        //recupero internal id da shopify id
                        log.debug("recupero internal id da shopify id", v_shopify);
                        payload_log["custrecordxxns_idshopify"] = itemFul["shopify_id"];
                        var v_shopify = itemFul["shopify_id"];
                        var ss = search.load({
                                            id: "customsearchxxns_shopify_id_order_id"
                                        });
                                        log.debug("shopify ", v_shopify);
                                        var dynamicFilters = [];
 
                                        var newFilter = search.createFilter({
                                            name: "custbody_shopify_order_id",
                                           // join: "vendor",
                                            operator: "equalto",
                                            values: v_shopify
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
                                        var newFilterExpression = ss.filterExpression;
                                        // //add filter
                                        if (newFilterExpression.length !== 0) {
                                            newFilterExpression.push('and');
                                            //newFilterExpression.push(['externalid', 'is', externalId]);
                                             newFilterExpression.push(['custbody_shopify_order_id', 'is', v_shopify]);
                                         }
                                         else {
                                             newFilterExpression.push(['custbody_shopify_order_id', 'is', v_shopify]);
                                         }
                                         ss.filterExpression = newFilterExpression; //set new filters
                                        /*var filtri = ss.filters;
                                        filtri.push( search.createFilter({
                                                name: 'custbody_shopify_order_id',
                                                operator: search.Operator.IS,
                                                values: parseFloat(v_shopify)
                                            }));
                                        ss.filters = filtri;
                                        */
                                        log.debug("ss ", ss);
                                        ss.run().each(function (r) {
                                            //log.debug("r", r);
                                            orderId = r.getValue({
                                                name: "internalid"
                                            });
                                            //log.debug("orderId", orderId);
                                            return true;
                                        });
                                        if (orderId == "" || orderId == null) {
                                            log.error("order id da shopify null", orderId);
                                            /*
                                            var etichetta = "Shopify"
                                            log.error("Non è stato estratto nessun ordine dallo shopify fornito", itemFul);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stato estratto nessun ordine dallo shopify fornito";

                                            payload_log["custrecordxxns_err_titolo_evasione"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descri_evasione"] = JSON.stringify(itemFul)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_evasione_ordini_log",
                                                isDynamic: true,
                                            })

                                            for (const [key, value] of Object.entries(payload_log)) {
                                                logRecord.setValue({
                                                    fieldId: key,
                                                    value: value
                                                })
                                            }
                                            var logId = logRecord.save();
                                            response.push(data)
                                            return JSON.stringify(response)
                                            */
                                           raiseError(itemFul, payload_log, "Non è stato estratto nessun ordine dallo shopify fornito")
                                        }
                    }
                }else{
                    orderId = itemFul["internal_id"]
                }
            }
            catch (e) {

                  var data = {}
                data["externalid"] = externalId;
                data["internal_id_NS"] = "";


                if (e.message) {
                    log.error("error", e.message)
                    data["status"] = "error";
                    data["status_code"] = "400";
                    data["error_msg"] = e.message;
                }
                else {
                    log.error("error", e)
                    data["status"] = "error";
                    data["status_code"] = "400";
                    data["error_msg"] = e;
                    }

                payload_log["custrecordxxns_errore_titolo"] = data["status_code"]
                payload_log["custrecordxxns_errore_descrizione"] = JSON.stringify(data["error_msg"])

                response.push(data)

                var logRecord = record.create({
                    type: "customrecordxxns_evasione_ordini_log",
                    isDynamic: true,
                })

                for (const [key, value] of Object.entries(payload_log)) {
                    logRecord.setValue({
                        fieldId: key,
                        value: value
                    })
                }
                var logId = logRecord.save();

                //log.debug("payload_log", payload_log)
                //log.debug("response", response)
                /*
                var resp = ERR.create({
                    name: 400,
                    message: data["error_msg"],
                    notifyOff: true
                })
                throw resp.cause
                */
            }

           // payload_log["custrecordxxns_irnalid"] = externalId;
            

           //itemFul = processItemSerialNumbers(itemFul, 3000, 6)
            // log.debug("itemFul", itemFul)

            //return JSON.stringify(itemFul)

            //filtro gestione kit
            /*
            if ("item" in itemFul) {
                itemFul = checkForKitQuantity(itemFul, payload_log)
            }
            else {
                var errorString = "campo item non presente in payload"
                raiseError(itemFul, payload_log, errorString)
            }
                */




            //TODO: se non passano internalid, creare ss e scommentare
            // var orderId = ""
            // //creazione della search
            // var ss = search.load({
            //     id: "customsearch_int_id_da_ext_id",
            // });
            // //log.debug('searchChOfAccount', searchChOfAccount)
            // var newFilterExpression = ss.filterExpression;
            // //add filter
            // if (newFilterExpression.length !== 0) {
            //     newFilterExpression.push('and');
            //     newFilterExpression.push(['externalid', 'is', externalId]);
            //     //newFilterExpression.push(['appliedToTransaction.internalid', 'is', idordine]);
            // }
            // else {
            //     newFilterExpression.push(['externalid', 'is', externalId]);
            // }
            // ss.filterExpression = newFilterExpression; //set new filters

            // //log.debug("ss.filterExpression", ss.filterExpression);
            // var searchResultCount = ss.runPaged().count;

            // //log.debug("searchResultCount", searchResultCount);

            // ss.run().each(function (res) {
            //     //var result = {}
            //     //id fattura
            //     orderId = res.getValue({
            //         name: "internalid",
            //     })
            // })
            //log.debug("orderId", orderId);





            //creaiamo un item fulfillments

            try{
                payload_log["custrecordxxns_sales_order_associato"] = orderId
                payload_log["custrecordxxns_idshopify"] = itemFul["shopify_id"]
                //var shipStatus = itemFul["xxns_ship_status_wms"]

                  //  responseError = manageError("tranid", itemFul, payload_log)

                 //   var tranid = itemFul["tranid"]



                    responseError = manageError("date", itemFul, payload_log)

                    var trandate = itemFul["date"]



                  //  if (transaction_type == "IF") {
                        if(orderId === ""){
                           raiseError(itemFul, payload_log, "Non è stato estratto nessun ordine dallo shopify fornito")
                        }
                        
                        var objRecord = record.transform({
                            fromType: "salesorder",
                            fromId: orderId,
                            toType: "itemfulfillment",
                            isDynamic: true,
                        });
                        /*
                        var hasSerialNum = hasValidSerialNumbers(itemFul)
                        log.debug("hasValidSerialNumbers(itemFul)", hasSerialNum)

                        if (hasSerialNum) {
                            objRecord.setValue({
                                fieldId: "custbodyxxns_seriali_if",
                                value: true
                            });
                        }
                        */
                        // //filtro gestione kit
                        // if ("item" in itemFul) {
                        //     itemFul = checkForKitQuantity(itemFul, payload_log)
                        // }
                        // else {
                        //     var errorString = "campo item non presente in payload"
                        //     raiseError(itemFul, payload_log, errorString)
                        // }
                    //}

                    //array contenete le linee inviate nel payload
                    var lineeGestite = [];
                    for (const [key, value] of Object.entries(itemFul)) {

                        if ((typeof value) == "object" && (value != null)) {
                            for (var z = 0; z < value.length; z++) {

                                //var lineid = value[z].line
                                var lineid = value[z]["line_id"]
                                lineid = parseInt(lineid);
                                //log.debug("lineid", lineid)

                                var line = objRecord.findSublistLineWithValue({
                                    sublistId: "item",
                                    fieldId: "orderline",
                                    value: lineid
                                });

                                lineeGestite.push(line)

                                log.debug("line", line)

                                log.debug("value[z]", value[z])
                                log.debug("key", key);
                                var lineNum = objRecord.selectLine({
                                    sublistId: "item",
                                    line: line
                                });
                                
                                var quantity = value[z]["qty"]
                                log.debug("quantity", quantity);

                                var quantityRemaining = objRecord.getCurrentSublistValue({
                                    sublistId: "item",
                                    fieldId: "quantityremaining",
                                    // ignoreFieldChange: true
                                });
                                log.debug("quantityRemaining", quantityRemaining);

                                if (quantity > quantityRemaining) {
                                    //log.error("quantità massima superata per riga", lineid)
                                    var errorString = "quantità massima superata per riga: " + String(lineid) + " quantità massima spedibile: " + String(quantityRemaining)
                                    raiseError(itemFul, payload_log, errorString)

                                }

                                for (const [k, v] of Object.entries(value[z])) {
                                    log.debug("k", k)
                                    log.debug("v", v)

                                    // //fix seriali
                                    // if (k == "custcolxxns_serial_numbers_wms") {
                                    //     log.debug("lunghezza seriale", v.length)

                                    // }
                                    if(k=="sku_code"){

                                        //recupero item
                                        var ss = search.load({
                                            id: "customsearchxxns_sku_depart_class"
                                        });

                                        var filtri = [];
                                        var f1 = search.createFilter({
                                                name: 'custitemxxns_sku_code',
                                                operator: search.Operator.IS,
                                                values: v //inventory.sku_code
                                            });
                                        filtri.push(f1);
                                        ss.filters = ss.filters.concat(filtri);
                                    
                                        var item = ""
                                        ss.run().each(function (r) {
                                            //log.debug("r", r);
                                            item = r.getValue({
                                                name: "internalid",
                                            })
                                            log.debug("item", item);
                                            return true;
                                        });
                                        
                                        if (item == "") {
                                            var etichetta = "Item"
                                            log.error("Non è stato estratto nessun Item dallo sku code fornito", itemFul);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stato estratto nessun Item dallo sku code fornito";

                                            payload_log["custrecordxxns_err_titolo"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descrizione"] = JSON.stringify(itemFul)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_evasione_ordini_log",
                                                isDynamic: true,
                                            })

                                            for (const [key, value] of Object.entries(payload_log)) {
                                                logRecord.setValue({
                                                    fieldId: key,
                                                    value: value
                                                })
                                            }
                                            var logId = logRecord.save();
                                            response.push(data)
                                            return JSON.stringify(response)
                                        }else{
                                            
                                            objRecord.setCurrentSublistValue({
                                                    sublistId: key,
                                                    line:line,
                                                    fieldId: 'item',
                                                    value: item,
                                                    isDynamic: true
                                            });
                                            log.debug("settato item", item);
                                            
                                        }
                                    }else if(k== "unit"){
                                        var unit = "";
                                        //recupero unit
                                        var ss = search.load({
                                            id: "customsearchxxns_unit_id"
                                        });

                                        var filtri = [];
                                        var f1 = search.createFilter({
                                                name: 'name',
                                                operator: search.Operator.IS,
                                                values: v //unit
                                            });
                                        filtri.push(f1);
                                        ss.filters = ss.filters.concat(filtri);

                                        ss.run().each(function (r) {
                                            //log.debug("r", r);
                                            unit = r.getValue({
                                                name: "internalid",
                                            })
                                            log.debug("unit", unit);
                                            return true;
                                        });
                                        
                                        if (unit == "") {
                                            var etichetta = "Unit"
                                            log.error("Non è stato estratto nessun Unit dal nome fornito", itemFul);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stato estratto nessun Unit dal nome fornito";
                                            //responseError.push(data)

                                            payload_log["custrecordxxns_errore_titolo"] = data["error_msg"]
                                            payload_log["custrecordxxns_errore_descrizione"] = JSON.stringify(itemFul)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_evasione_ordini_log",
                                                isDynamic: true,
                                            })

                                            for (const [key, value] of Object.entries(payload_log)) {
                                                logRecord.setValue({
                                                    fieldId: key,
                                                    value: value
                                                });
                                            }
                                            var logId = logRecord.save();
                                            response.push(data);
                                            return JSON.stringify(response)
                                        }else{
                                            
                                            objRecord.setCurrentSublistValue({
                                                    sublistId: key,
                                                    fieldId: 'units',
                                                    value: unit
                                                    //isDynamic: true
                                            });
                                            log.debug("settato unit", unit);
                                            
                                        }
                                    }else if (k == "qty"){
                                        objRecord.setCurrentSublistValue({
                                            sublistId: key,
                                            fieldId: 'quantity',
                                            value: v
                                        });
                                        log.debug("settata qty", v);
                                    }else{
                                        objRecord.setCurrentSublistValue({
                                            sublistId: key,
                                            fieldId: k,
                                            value: v,
                                            // ignoreFieldChange: true
                                        });
                                    }
                                }

                                objRecord.commitLine({
                                    sublistId: key
                                });
                            }

                        }
                        else if (key == "date") {
                            var parts = value.split('/');
                            var newDate = new Date(parts[2], parts[1] - 1, parts[0]);

                            objRecord.setValue({
                                fieldId: "trandate",
                                value: newDate
                            });
                        }
                        else {

                            var chiave = key;
                            var valore = value;
                            /*
                            if (key == "custbodyxxns_ship_status_wms") {
                                objRecord.setValue({
                                    fieldId: key,
                                    value: value
                                });

                                //periodo di fatturazione
                                chiave = "shipstatus"
                                valore = "A"

                                var ss = search.load({
                                    id: "customsearch_xxns_coe_periodo_fatt"
                                });

                                var newFilterExpression = ss.filterExpression;

                                if (newFilterExpression.length !== 0) {
                                    newFilterExpression.push('and');
                                }
                                newFilterExpression.push(["custrecordxxns_coe_billperiod_startdate", 'ONORBEFORE', trandate]);
                                newFilterExpression.push('and');
                                newFilterExpression.push(["custrecordxxns_coe_billperiod_enddate", 'ONORAFTER', trandate]);

                                ss.filterExpression = newFilterExpression; //set new filters
                                ss.run().each(function (res) {
                                    log.debug("res", res)
                                    var custrecordxxns_coe_billperiod_flag_open = res.getValue({
                                        name: "custrecordxxns_coe_billperiod_flag_open",
                                    })
                                    if (custrecordxxns_coe_billperiod_flag_open == true) {
                                        valore = "C";
                                    }
                                    return true;
                                })

                            }

                            if (key == "custbodyxxns_ddt_wms") {
                                valore = tranid;
                            }
                                */
                            // log.debug("valore", valore)
                            // log.debug("key", key);
                            objRecord.setValue({
                                fieldId: chiave,
                                value: valore
                            });
                            if (key == "tranid") {
                                log.debug("valore", valore)
                                log.debug("key", key);

                                var ttrd = objRecord.getValue({
                                    fieldId: chiave
                                });
                                log.debug("ttrd", ttrd)
                            }
                            //log.debug("settato campo di testata: " + chiave, valore)
                        }
                        //log.debug("value", value);
                    }
                    //eliminiamo le linee non gestite
                    var sublistCount = objRecord.getLineCount({
                        sublistId: "item", //custom record add recmach to the connected field(?)
                    });

                    //log.debug("objRecord", objRecord)


                    for (var k = 0; k < sublistCount; k++) {
                        objRecord.selectLine({
                            sublistId: "item",
                            line: k
                        });
                        if (!(lineeGestite.includes(k))) {
                            // objRecord.removeLine({
                            //     sublistId: 'item',
                            //     line: k,
                            //     ignoreRecalc: true
                            // });
                            objRecord.setCurrentSublistValue({
                                sublistId: 'item',
                                fieldId: "quantity",
                                line: k,
                                value: "",
                                // ignoreFieldChange: true
                            });
                            objRecord.commitLine({
                                sublistId: "item"
                            });
                        }
                    }




                //log.debug("proviamo a salvare")
                var id = objRecord.save({
                    ignoreMandatoryFields: true
                });
                // record.submitFields({
                //     type: "itemfulfillment",
                //     id: id,
                //     values: {
                //         tranid: tranid
                //     },
                //     options: {
                //         enableSourcing: false,
                //         ignoreMandatoryFields: true
                //     }
                // });
                log.debug("id fullfilment: ", id);

                payload_log["custrecordxxns_internalid"] = id

                var data = {}
                data["externalid"] = externalId;
                data["internal_id_NS"] = id;
                data["status"] = "success";
                data["status_code"] = "200";
                data["error_msg"] = "";

                response.push(data);

                //aggiorniamo il log
                //log.debug("log creato", logId)
            }
            catch (e) {

                  var data = {}
                data["externalid"] = externalId;
                data["internal_id_NS"] = "";


                if (e.message) {
                    log.error("error", e.message)
                    data["status"] = "error";
                    data["status_code"] = "400";
                    data["error_msg"] = e.message;
                }
                else {
                    log.error("error", e)
                    data["status"] = "error";
                    data["status_code"] = "400";
                    data["error_msg"] = e;
                    }

                payload_log["custrecordxxns_errore_titolo"] = data["status_code"]
                payload_log["custrecordxxns_errore_descrizione"] = JSON.stringify(data["error_msg"])

                response.push(data)

                var logRecord = record.create({
                    type: "customrecordxxns_evasione_ordini_log",
                    isDynamic: true,
                })

                for (const [key, value] of Object.entries(payload_log)) {
                    logRecord.setValue({
                        fieldId: key,
                        value: value
                    })
                }
                var logId = logRecord.save();

                //log.debug("payload_log", payload_log)
                //log.debug("response", response)
                /*
                var resp = ERR.create({
                    name: 400,
                    message: data["error_msg"],
                    notifyOff: true
                })
                throw resp.cause
                */
            }
            var logRecord = record.create({
                type: "customrecordxxns_evasione_ordini_log",
                isDynamic: true,
            })


            for (const [key, value] of Object.entries(payload_log)) {
                logRecord.setValue({
                    fieldId: key,
                    value: value
                })
            }
            var logId = logRecord.save();

            //log.debug("payload_log", payload_log)
            //log.debug("response", response)
            return JSON.stringify(response)
        }

        return { post }

    });
