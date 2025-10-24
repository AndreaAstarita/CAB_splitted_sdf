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
                data["externalid"] = "";
                data["internal_id_NS"] = "";
                data["status"] = "error";
                data["status_code"] = "400";
                data["error_msg"] = "Non è presente o non è valorizzato " + etichetta + " nel payload";

                //response.push(data)
                payload_log["custrecordxxns_errore_titolo_stock_pict"] = data["status_code"]
                payload_log["custrecordxxns_errore_descr_stock_pict"] = data["error_msg"]
                payload_log["custrecordxxns_payload_stock_pict"] = JSON.stringify(jsonPayload)

                //LOG Manage
                var logRecord = record.create({
                    type: "customrecordxxns_mailbox_stock_pic",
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
                "giacenze_magazzino": {
                    "id_mailbox":1,
                    "item_reference":15,
                    "committed_qty":40,
                    "available_qty":25,
                    "onhand_qty":15
                }
            }
            */
        const post = (requestBody) => {

            log.debug("requestBody", requestBody);


            var giacenze_mag = requestBody
            var giacenze = "";

            //log.debug("giacenze", giacenze);
            giacenze = giacenze_mag["giacenze_magazzino"];
              
            var response = []

            log.debug("giacenze", giacenze);

            var payload_log = {
                "customrecordxxns_mailbox_stock_pic": JSON.stringify(giacenze),
            }

            var errorState = false;
            var responseError = "";


            responseError = manageError("id_mailbox", giacenze, payload_log)
            responseError = manageError("externalid", giacenze, payload_log)

            var externalId = giacenze["externalid"]
            var ssExtId = search.load({
                                            id: "customsearchxxns_stock_picture_external"
                                        });
                                        var extId ="";
                                        var filtri = [];
                                        var f1 = search.createFilter({
                                                name: 'externalid',
                                                operator: search.Operator.IS,
                                                values: externalId 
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
                                            log.error("Il valore di externalid fornito è già stato caricato in Netsuite", giacenze);
                                            var data = {}
                                            data["externalid"] = extId;
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Il valore di externalid fornito è già stato caricato in Netsuite";

                                            payload_log["custrecordxxns_errore_titolo"] = data["error_msg"]
                                            payload_log["custrecordxxns_errore_descrizione"] = JSON.stringify(giacenze)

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
            payload_log["custrecordxxns_externalid_stock_pict"] = externalId;

            //var responseError = manageError("subsidiary", giacenze, payload_log)

            
            responseError = manageError("item_reference", giacenze, payload_log)

            responseError = manageError("committed_qty", giacenze, payload_log)

            responseError = manageError("available_qty", giacenze, payload_log)

            responseError = manageError("onhand_qty", giacenze, payload_log)

            // responseError = manageError("tranid", giacenze, payload_log)
            // if (responseError.length > 0) {
            //     return JSON.stringify(responseError)
            // }
            // var tranid = giacenze["tranid"]



            //creaiamo un record di giacenza
            try {
                    var objRecord = record.create({
                        type: "customrecordxxns_stock_picture",
                        isDynamic: true
                    });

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
                                            log.error("Non è stato estratta nessuna Subsidiary dal nome fornito", giacenze);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stata estratta nessuna Subsidiary dal nome fornito";
                                            response.push(data)

                                            payload_log["custrecordxxns_errore_titolo_stock_pict"] = data["status_code"]
                                            payload_log["custrecordxxns_errore_descr_stock_pict"] = data["error_msg"]
                                            payload_log["custrecordxxns_payload_stock_pict"] = JSON.stringify(giacenze)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_stock_pic",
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
                        var location ="";
                        var def_location = "Magazzino Mail Boxes";
                        //recupero location
                        var ss = search.load({
                                id: "customsearchxxns_location_id" //Location ID
                            });

                        var filtri = [];
                        var f1 = search.createFilter({
                                name: 'name', 
                                operator: search.Operator.IS,
                                values: def_location
                            });
                            filtri.push(f1);
                            ss.filters = ss.filters.concat(filtri);

                            ss.run().each(function (r) {
                                 //log.debug("r", r);
                                 location = r.getValue({
                                 name: "internalid",
                                })
                            log.debug("location", location);
                            return true;
                            });
                              if (location == "") {
                                            var etichetta = "Location"
                                            log.error("Non è stato estratta nessuna Location dal nome fornito", def_location);
                                            var data = {}
                                            data["externalid"] = externalId;
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stata estratta nessuna Location dal nome fornito "+def_location;
                                            //responseError.push(data)

                                            payload_log["custrecordxxns_errore_titolo_stock_pict"] = data["status_code"]
                                            payload_log["custrecordxxns_errore_descr_stock_pict"] = data["error_msg"]
                                            payload_log["custrecordxxns_payload_stock_pict"] = JSON.stringify(giacenze)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_stock_pic",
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
                                    log.debug("setto location", location);
                                    objRecord.setValue({
                                            fieldId: 'location',
                                            value: location,
                                             ignoreFieldChange: false,
                                             isDynamic :true
                                            });
                                }

                 //gestisco la data
                    var newDate = new Date();

                    objRecord.setValue({
                        fieldId: 'custrecordxxns_cab_mailbox_sp_snap_date',
                        value: newDate
                    });

                //array contenete le linee inviate nel payload

                for (const [key, value] of Object.entries(giacenze)) {
    
                        if(key=="item_reference"){

                                        //recupero item
                                        var ss = search.load({
                                            id: "customsearchxxns_sku_depart_class"
                                        });

                                        var filtri = [];
                                        var f1 = search.createFilter({
                                                name: 'custitemxxns_sku_code',
                                                operator: search.Operator.IS,
                                                values: value //giacenze.sku_code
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
                                            log.error("Non è stato estratto nessun Item dallo sku code fornito", giacenze);
                                            var data = {}
                                            data["externalid"] = "";
                                            data["internal_id_NS"] = "";
                                            data["status"] = "error";
                                            data["status_code"] = "400";
                                            data["error_msg"] = "Non è stato estratto nessun Item dallo sku code fornito";

                                            payload_log["custrecordxxns_errore_titolo_stock_pict"] = data["status_code"]
                                            payload_log["custrecordxxns_errore_descr_stock_pict"] = data["error_msg"]
                                            payload_log["custrecordxxns_payload_stock_pict"] = JSON.stringify(giacenze)

                                            //LOG Manage
                                            var logRecord = record.create({
                                                type: "customrecordxxns_mailbox_stock_pic",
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
                                            
                                            objRecord.setValue({
                                                    fieldId: 'custrecordxxns_cab_mailbox_sp_item_ref',
                                                    value: item,
                                                    isDynamic: true
                                            });
                                            log.debug("settato item", item);
                                            
                                        }
                                    
                        } else if(key === "id_mailbox"){

                            objRecord.setValue({
                                fieldId: 'custrecordxxns_cab_mailbox_sp_ext_i',
                                value: value
                            });

                            //gestisco il nome
                            var newName = "giacenza_"+value;

                            objRecord.setValue({
                                fieldId: 'name',
                                value: newName
                            });

                        }else if(key === "committed_qty"){

                            objRecord.setValue({
                                fieldId: 'custrecordxxns_cab_mailbox_sp_com_qty',
                                value: value
                            });
                            
                        }else if(key === "available_qty"){

                            objRecord.setValue({
                                fieldId: 'custrecordxxns_cab_mailbox_sp_av_qty',
                                value: value
                            });
                            
                        }else if(key === "onhand_qty"){

                            objRecord.setValue({
                                fieldId: 'custrecordxxns_cab_mailbox_sp_oh_qty',
                                value: value
                            });
                            
                        }
                    else {

                        var chiave = key;
                        var valore = value;

                        objRecord.setValue({
                            fieldId: chiave,
                            value: valore
                        });
                        log.debug("settato campo di testata: " + chiave, valore)
                    }

                    // company valore di default
                           

                    //log.debug("key ", key);
                    //log.debug("value "+z, value);
                }





                log.debug("proviamo a salvare")
                var id = objRecord.save({});
                log.debug("id giacenza: ", id);

                payload_log["custrecordxxns_internalid_stock_pict"] = id
                payload_log["custrecordxxns_payload_stock_pict"] = JSON.stringify(giacenze)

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

                payload_log["custrecordxxns_errore_titolo_stock_pict"] = data["status_code"]
                payload_log["custrecordxxns_errore_descr_stock_pict"] = data["error_msg"]
                payload_log["custrecordxxns_payload_stock_pict"] = JSON.stringify(giacenze)

                response.push(data)

                var logRecord = record.create({
                    type: "customrecordxxns_mailbox_stock_pic",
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
                type: "customrecordxxns_mailbox_stock_pic",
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
