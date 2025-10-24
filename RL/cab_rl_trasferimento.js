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
                log.error("Non è presente o non è valorizzato " + etichetta + " id nel payload", jsonPayload);
                var data = {}
                data["externalid"] = "";
                data["internal_id_NS"] = "";
                data["status"] = "error";
                data["status_code"] = "400";
                data["error_msg"] = "Non è presente o non è valorizzato " + etichetta + " id nel payload";

                //response.push(data)

                payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(jsonPayload)

                //LOG Manage
                var logRecord = record.create({
                    type: "customrecordxxns_mailbox_inventory_tra",
                    isDynamic: true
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
        var recordLog = ""//inserire record di log
        /*
        {
        "inventory_adjust": {
        "date":"09/03/2025",
        "adjustment_location":"Magazzino Mail Boxes",
        "adjustment_reason":"Rettifica Inventariale",
        "inventory": [
            {
            "line_id":1,
            "sku_code":"10th Anniversary Vase, Medium - HCVAS11ANN1H0201",
            "unit":"pezzi",
            "adjust_qty":-35
            }
            ]
            }
        }
            */
        const post = (requestBody) => {

            log.debug("requestBody", requestBody);


            var inventory_trasf = requestBody
            var inventory = "";

            //log.debug("inventory", inventory);
            inventory = inventory_trasf["inventory_trasfert"];
              
            var response = []

            log.debug("inventory", inventory);

            var payload_log = {
                "custrecordxxns_payload_inv_transfer": JSON.stringify(inventory),
            }

            var errorState = false;
            var responseError = "";
            //var responseError = manageError("transaction_type", inventory, payload_log)

            var transaction_type = "IT";
            //payload_log["custrecord_xxns_trans_type_rett_trasfe"] = transaction_type;

            responseError = manageError("externalid", inventory, payload_log)
            var ssExtId = search.load({
                                            id: "customsearchxxns_inv_transfer_external"
                                        });
                                        var extId ="";
                                        var filtri = [];
                                        var f1 = search.createFilter({
                                                name: 'externalid',
                                                operator: search.Operator.IS,
                                                values: inventory["externalid"] 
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
                                            log.error("Il valore di externalid fornito è già stato caricato in Netsuite", inventory);
                                            var data = {}
                                            data["externalid"] = extId;
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Il valore di externalid fornito è già stato caricato in Netsuite";

                                            payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(inventory)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_inventory_tra",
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
            var externalId = inventory["externalid"]
            payload_log["custrecordxxns_externalid_inv_transfer"] = externalId;

            //var responseError = manageError("subsidiary", inventory, payload_log)


             responseError = manageError("date", inventory, payload_log)

            if (transaction_type == "IT") {
                responseError = manageError("from_location", inventory, payload_log)
                responseError = manageError("to_location", inventory, payload_log)
            }

            // responseError = manageError("tranid", inventory, payload_log)
            // if (responseError.length > 0) {
            //     return JSON.stringify(responseError)
            // }
            // var tranid = inventory["tranid"]



            //creaiamo un item fulfillments
            try {

                //payload_log["custrecord_sales_order_associato"] = ""

                if (transaction_type == "IA") {

                    var objRecord = record.create({
                        type: record.Type.INVENTORY_ADJUSTMENT,
                        isDynamic: true
                    });
                }
                else if (transaction_type == "IT") {
                    var objRecord = record.create({
                        type: record.Type.INVENTORY_TRANSFER,
                        isDynamic: true
                    });
                }
                else {
                    var etichetta = "transaction_type"
                    log.error("Non è gestito questo valore per il campo " + etichetta + " gestiti IA e IT", inventory);
                    var data = {}
                    data["externalid"] = "";
                    data["internal_id_NS"] = "";
                    data["error_msg"] = "Non è gestito questo valore per il campo " + etichetta + " gestiti IA e IT";
                    responseError.push(data)

                    payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                    payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(inventory)

                    //LOG Manage
                    var logRecord = record.create({
                        type: "customrecordxxns_mailbox_inventory_tra",
                        isDynamic: true
                    })

                    for (const [key, value] of Object.entries(payload_log)) {
                        logRecord.setValue({
                            fieldId: key,
                            value: value
                        })
                    }
                    var logId = logRecord.save();
                    return JSON.stringify(responseError)
                }

                var campiLineaNonGestiti = ["line", "unitcost", "memo"]
                var campiTestataNonGestiti = ["transaction_type", "adjlocation", "custbody_atlas_mfg_std_adjust_reason"]
                if (transaction_type == "IA") {
                    campiLineaNonGestiti = ["line"]
                    campiTestataNonGestiti = ["transaction_type", "transferlocation", "location"]
                    /*
                    inventory["inventory"].forEach(function (item) {
                        item.location = inventory["adjustment_location"];
                    });
                    
   
                        inventory["account"] = "603";
                        inventory["subsidiary"] = "2";
                        inventory["adjlocation"] = "2";

                    */
                    //TODO: inserire il campo account da custbody_atlas_mfg_std_adjust_reason
                }

                var subsidiary ="";
                        //recupero subsidiary
                        var ss = search.load({
                                id: "customsearchxxns_subsidiary_id" //Subsidiary ID
                            });

                        var filtri = [];
                        var f1 = search.createFilter({
                                name: 'name', 
                                operator: search.Operator.IS,
                                values: "Parent Company : Cabana Srl"
                            });
                            filtri.push(f1);
                            ss.filters = ss.filters.concat(filtri);

                            ss.run().each(function (r) {
                                 //log.debug("r", r);
                                 subsidiary = r.getValue({
                                 name: "internalid",
                                })
                            log.debug("subsidiary", subsidiary);
                            return true;
                            });
                            if (subsidiary == "") {
                                            var etichetta = "Subsidiary"
                                            log.error("Non è stato estratta nessuna Subsidiary dal nome fornito", inventory);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stata estratta nessuna Subsidiary dal nome fornito";
                                            response.push(data)

                                            payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(inventory)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_inventory_tra",
                                                isDynamic: true,
                                            })

                                            for (const [key, value] of Object.entries(payload_log)) {
                                                logRecord.setValue({
                                                    fieldId: key,
                                                    value: value
                                                });
                                            }
                                            var logId = logRecord.save();
                                            errorState = true;
                                            return JSON.stringify(response)
                            }else{
                                 objRecord.setValue({
                                    fieldId: 'subsidiary',
                                    value: subsidiary,
                                    isDynamic: true
                                     });
                                log.debug("setto subsidiary", subsidiary);
                            }

                            objRecord.setValue({
                                    fieldId: 'externalid',
                                    value: externalId,
                                    isDynamic: true
                                     });

                 var budget ="";
                        //recupero budget
                        var ss = search.load({
                                id: "customsearchxxns_budget_id" //Budget ID
                            });

                        var filtri = [];
                        var f1 = search.createFilter({
                                name: 'name', 
                                operator: search.Operator.IS,
                                values: "Cabana 19"
                            });
                            filtri.push(f1);
                            ss.filters = ss.filters.concat(filtri);

                            ss.run().each(function (r) {
                                 //log.debug("r", r);
                                 budget = r.getValue({
                                 name: "internalid",
                                })
                            log.debug("budget", budget);
                            return true;
                            });
                            if (budget == "") {
                                            var etichetta = "Budget"
                                            log.error("Non è stato estratto nessun Budget dal nome fornito", inventory);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stato estratto nessun Budget dal nome fornito";
                                            response.push(data)

                                            payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(inventory)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_inventory_tra",
                                                isDynamic: true,
                                            })

                                            for (const [key, value] of Object.entries(payload_log)) {
                                                logRecord.setValue({
                                                    fieldId: key,
                                                    value: value
                                                });
                                            }
                                            var logId = logRecord.save();
                                            errorState = true;
                                            return JSON.stringify(response)
                            }else{
                                 objRecord.setValue({
                                    fieldId: 'department',
                                    value: budget,
                                    isDynamic: true
                                     });
                                log.debug("setto budget", budget);
                            }

                        objRecord.setValue({
                                    fieldId: 'class',
                                    value: '2',
                                    // ignoreFieldChange: true
                                });

                //array contenete le linee inviate nel payload
                var to_location ="";
                for (const [key, value] of Object.entries(inventory)) {

                    if (campiTestataNonGestiti.includes(key)) {
                        continue
                    }
                    
                        
                   if(key === 'from_location' && value != null){
                        var from_location ="";
                        //recupero location
                        var ss = search.load({
                                id: "customsearchxxns_location_id" //Location ID
                            });

                        var filtri = [];
                        var f1 = search.createFilter({
                                name: 'name', 
                                operator: search.Operator.IS,
                                values: value
                            });
                            filtri.push(f1);
                            ss.filters = ss.filters.concat(filtri);

                            ss.run().each(function (r) {
                                 //log.debug("r", r);
                                 from_location = r.getValue({
                                 name: "internalid",
                                })
                            log.debug("from_location", from_location);
                            return true;
                            });
                              if (from_location == "") {
                                            var etichetta = "From Location"
                                            log.error("Non è stato estratta nessuna Location dal nome fornito", value);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stata estratta nessuna Location dal nome fornito";
                                            //responseError.push(data)

                                            payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(inventory)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_inventory_tra",
                                                isDynamic: true,
                                            })

                                            for (const [key, value] of Object.entries(payload_log)) {
                                                logRecord.setValue({
                                                    fieldId: key,
                                                    value: value
                                                });
                                            }
                                            var logId = logRecord.save();
                                            errorState = true;
                                            response.push(data);
                                            return JSON.stringify(response)
                                 }else{
                                    log.debug("setto from location", from_location);
                                    objRecord.setValue({
                                            fieldId: 'location',
                                            value: from_location,
                                             ignoreFieldChange: false,
                                             isDynamic :true
                                            });
                                        }
                    }else if(key == 'to_location' && value != null){
                        
                        //recupero location
                        var ss = search.load({
                                id: "customsearchxxns_location_id" //Location ID
                            });

                        var filtri = [];
                        var f1 = search.createFilter({
                                name: 'name', 
                                operator: search.Operator.IS,
                                values: value
                            });
                            filtri.push(f1);
                            ss.filters = ss.filters.concat(filtri);

                            ss.run().each(function (r) {
                                 //log.debug("r", r);
                                 to_location = r.getValue({
                                 name: "internalid",
                                })
                            
                            return true;
                            });
                            if (to_location == "") {
                                            var etichetta = "To Location"
                                            log.error("Non è stato estratta nessuna Location dal nome fornito", value);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stata estratta nessuna Location dal nome fornito";
                                            //responseError.push(data)

                                            payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(inventory)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_inventory_tra",
                                                isDynamic: true,
                                            })

                                            for (const [key, value] of Object.entries(payload_log)) {
                                                logRecord.setValue({
                                                    fieldId: key,
                                                    value: value
                                                });
                                            }
                                            var logId = logRecord.save();
                                            errorState = true;
                                            response.push(data);
                                            return JSON.stringify(response)
                                 }else{
                                    log.debug("setto to location", to_location);
                                    objRecord.setValue({
                                        fieldId: 'transferlocation',
                                        value: to_location,
                                        // ignoreFieldChange: true
                                        });
                                    }
                    }
                    if ((typeof value) == "object" && (value != null)) {
                        log.debug("dentro linee item "+key);
                        for (var z = 0; z < value.length; z++) {
                            log.debug("dentro linea item "+z);
                            var line = objRecord.selectNewLine({
                                sublistId: key
                            });
                            objRecord.setCurrentSublistValue({
                                                    sublistId: key,
                                                    line:line,
                                                    fieldId: 'lineId',
                                                    value: z+1
                                                    //isDynamic: true
                                            });
                            for (const [k, v] of Object.entries(value[z])) {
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
                                            log.error("Non è stato estratto nessun Item dallo sku code fornito", inventory);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stato estratto nessun Item dallo sku code fornito";

                                            payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(inventory)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_inventory_tra",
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
                                            log.error("Non è stato estratto nessun Unit dal nome fornito", inventory);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stato estratto nessun Unit dal nome fornito";
                                            responseError.push(data)

                                            payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["error_msg"]
                                            payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(inventory)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_inventory_tra",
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
                                                    line:line,
                                                    fieldId: 'units',
                                                    value: unit
                                                    //isDynamic: true
                                            });
                                            
                                        }
                                    }else if (k == "qty"){
                                        objRecord.setCurrentSublistValue({
                                            sublistId: key,
                                            line:line,
                                            fieldId: 'adjustqtyby',
                                            value: v
                                        });
                                        log.debug("settata qty", v);
                                    }/*
                                    else{
                              
                                        objRecord.setCurrentSublistValue({
                                            sublistId: key,
                                            line: line,
                                            fieldId: k,
                                            value: v
                                        });
                                    }*/
                                    
                        }
                            /*
                            objRecord.setCurrentSublistValue({
                                                    sublistId: 'inventory',
                                                    line:line,
                                                    fieldId: 'location',
                                                    value: location
                                                    //isDynamic: true
                            });
                            
                            //default
                            objRecord.setCurrentSublistValue({
                                    sublistId: key,
                                    fieldId: 'department',
                                    value: '11',
                                    // ignoreFieldChange: true
                                });


                            */
                            log.debug("salvo la linea");
                             objRecord.commitLine({
                                sublistId: key
                            });
                        }
                    
                    }
                    else if(key === "date"){
                        var parts = value.split('/');
                        var newDate = new Date(parts[2], parts[1] - 1, parts[0]);

                        objRecord.setValue({
                            fieldId: 'trandate',
                            value: newDate
                        });
                    }

                    /*
                    else {

                        var chiave = key;
                        var valore = value;

                        objRecord.setValue({
                            fieldId: chiave,
                            value: valore
                        });
                        log.debug("settato campo di testata: " + chiave, valore)
                    }*/

                    // company valore di default
                           

                    log.debug("key "+z, key);
                    log.debug("value "+z, value);
                }





                log.debug("proviamo a salvare")
                var id = objRecord.save({});
                log.debug("id invTransfer: ", id);

                payload_log["custrecordxxns_internalid_inv_transfer"] = id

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
                var messageErr = ""
                data["externalid"] = externalId;
                data["internal_id_NS"] = "";


                if (e.message) {
                    log.error("error", e.message)
                    data["status"] = "error";
                    data["status_code"] = e.message;
                    data["error_msg"] = e.message;
                }
                else {
                    log.error("error", e)
                    data["status"] = "error";
                    data["status_code"] = e;
                    data["error_msg"] = e;
                    }

                payload_log["custrecordxxns_err_titolo_inv_transfer"] = data["status_code"]
                payload_log["custrecordxxns_err_descri_inv_transfer"] = JSON.stringify(data["error_msg"])

                response.push(data)

                var logRecord = record.create({
                    type: "customrecordxxns_mailbox_inventory_tra",
                    isDynamic: true,
                })

                for (const [key, value] of Object.entries(payload_log)) {
                    logRecord.setValue({
                        fieldId: key,
                        value: value
                    })
                }
                var logId = logRecord.save();

                log.debug("payload_log", payload_log)
                log.debug("response", response)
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
                type: "customrecordxxns_mailbox_inventory_tra",
                isDynamic: true,
            })

            for (const [key, value] of Object.entries(payload_log)) {
                logRecord.setValue({
                    fieldId: key,
                    value: value
                })
            }
            var logId = logRecord.save();


            //esempio ritorno:
            // var res = {
            //     "risultato": [
            //         {
            //             "externalid": "132",
            //             "internalid": 2430,
            //             "error": {
            //                 "titolo": "",
            //                 "descrizione": ""

            //             }
            //         },
            //     ]

            // }

            log.debug("payload_log", payload_log)
            log.debug("response", response)
            return JSON.stringify(response)
        }

        return { post }

    });
