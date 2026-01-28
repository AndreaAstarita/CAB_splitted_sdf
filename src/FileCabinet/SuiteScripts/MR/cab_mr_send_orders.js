/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 */
define(['N/search', 'N/compress', 'N/file', 'N/https', 'N/log', 'N/runtime', 'N/encode','../MODULES/SS_MODULE_V5.js', 'N/xml'],
    /**
     * @param {log} log
     * @param {runtime} runtime
     */
    (search, compress, file, https, log, runtime, encode, SS_MODULE, xml) => {


             /**
         * Defines the function that is executed at the beginning of the map/reduce process and generates the input data.
         * @param {Object} inputContext
         * @param {boolean} inputContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {Object} inputContext.ObjectRef - Object that references the input data
         * @typedef {Object} ObjectRef
         * @property {string|number} ObjectRef.id - Internal ID of the record instance that contains the input data
         * @property {string} ObjectRef.type - Type of the record instance that contains the input data
         * @returns {Array|O
         * bject|Search|ObjectRef|File|Query} The input data to use in the map/reduce process
         * @since 2015.2
         */

        const getInputData = (inputContext) => {
            
            log.debug('runtime: ' + runtime);
            var ss_order_header;
            ss_order_header = 'customsearchxxns_evasioni_mailbox';
            log.debug('Script parameter ss: ' + ss_order_header);
            return SS_MODULE.ssResults(ss_order_header, []);

            };

        /**
         * Defines the function that is executed when the map entry point is triggered. This entry point is triggered automatically
         * when the associated getInputData stage is complete. This function is applied to each key-value pair in the provided
         * context.
         * @param {Object} mapContext - Data collection containing the key-value pairs to process in the map stage. This parameter
         *     is provided automatically based on the results of the getInputData stage.
         * @param {Iterator} mapContext.errors - Serialized errors that were thrown during previous attempts to execute the map
         *     function on the current key-value pair
         * @param {number} mapContext.executionNo - Number of times the map function has been executed on the current key-value
         *     pair
         * @param {boolean} mapContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {string} mapContext.key - Key to be processed during the map stage
         * @param {string} mapContext.value - Value to be processed during the map stage
         * @since 2015.2
         */
        const map = (mapContext) => {
            log.debug('map');
            const res = JSON.parse(mapContext.value);
            log.debug('searchResult', res);

            try {
                // var doc = '<record><internalid>' +
                //     res.find(oI => oI['label'] === 'Internal ID').value[0].value +
                //     '</internalid><trandate>' +
                //     res.find(oI => oI['label'] === 'Date').value +
                //     '</trandate></record>';
                
                // Regex per trovare i caratteri non validi nei nomi dei tag XML: FONDAMENTALE PER OTTENERE UN XML VALIDO
                var resCompress = SS_MODULE.compressOutput(res);
                var jsonInputMailbox = {}
                jsonInputMailbox.orders = '{'
                for(k=0; k<res.length; k++){
                   jsonInputMailbox += '"'+res[k].label+'":"'+res[k].value+'",';
                }
                //jsonInputMailbox.orders += '}'
                log.debug({
                    title: 'Result Search trasformato in json:',
                    details: jsonInputMailbox
                });
                var dataString = JSON.stringify(jsonInputMailbox);
                var ss_order_lines;
                ss_order_lines = 'customsearchxxns_linee_evasioni_mailbox';
                var ss = search.load({
                                            id: ss_order_lines
                                        });
                                        var filtri = [];
                                        var f1 = search.createFilter({
                                                name: 'internal id del sales order',
                                                operator: search.Operator.IS,
                                                values: jsonInputMailbox["internalId"]
                                            });
                                        filtri.push(f1);
                                        ss.filters = ss.filters.concat(filtri);
                                        ss.filters = filtri;
                                        log.debug("filtri ", ss.filters);
                                        ss.run().each(function (r) {
                                            log.debug("r", r);
                                            var jsonLineMailbox = {}
                                            jsonLineMailbox.items = r;
                                            log.debug({
                                                title: 'Result Search Linee trasformato in json:',
                                                details: jsonLineMailbox
                                            });
                                            return true;
                                        });
                const sendXmlToThirdParty = async () => {
                    try{
                        var request = '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ric="http://ricevutapdf.p730.sanita.sogei.it/">'+
                        '<soapenv:Header/>'+
                        '<soapenv:Body>'+
                        '<ric:RicevutaPdf>'+
                        '<DatiInputRichiesta>'+
                            '<pinCode>'+pincode+'</pinCode>'+
                            '<protocollo>'+protocollo+'</protocollo>'+
                            '<opzionale1></opzionale1>'+
                            '<opzionale2></opzionale2>'+
                            '<opzionale3></opzionale3>'+
                        '</DatiInputRichiesta>'+
                        '</ric:RicevutaPdf>'+
                    '</soapenv:Body>'+
                    '</soapenv:Envelope>';

                    var headers = {
                            'Content-Type': 'text/xml; charset=utf-8', //'multipart/related',
                            'Accept-Encoding': 'gzip,deflate',
                            'SOAPAction': 'urn:ricevutaPdf',
                            'Authorization': 'Basic QVNDN1k3MlM6U2FsdmUxMjM='
                            };

                    const responseWS = await https.request({
                        method: https.Method.POST,
                        url: 'https://test.m3gproxy.com/Ricevute730ServiceWeb/ricevutePdf',
                        //url: 'https://invioSS730pTest.sanita.finanze.it/InvioTelematicoSS730pMtomWeb/InvioTelematicoSS730pMtomPort',
                        body: request,
                        headers: headers
                    });
                    log.debug('HTTP POST Response', responseWS);
                 var resp = xml.Parser.fromString({ text: responseWS.body}); 
                    var respNode = xml.XPath.select({
                        node: resp,
                        xpath: '//ns2:RicevutaPdfResponse/DatiOutputRichiesta/esitiPositivi/dettagliEsito'
                    });
                    log.debug('HTTP POST node', respNode);
                    var doc = respNode[0].getElementsByTagName({
                        tagName : 'pdf'
                    })[0].textContent;
                    log.debug('HTTP POST doc', doc);
                    
                    //if(doc !== ""){
                    /*
                    var pdf = encode.convert({
                                        string: doc,
                                        inputEncoding: encode.Encoding.BASE_64,
                                        outputEncoding: encode.Encoding.UTF_8
                                    });
                        log.debug('HTTP POST pdf', pdf);*/
                        var folderIdIds = 1698; //findFolder('IDS', 'Attachments Received/Spese Sanitarie');
                        var fileObjIds = file.create({
                            name: protocollo+'_ricevuta.pdf',
                            fileType: file.Type.PDF,
                            contents: doc
                        });
                        fileObjIds.folder=folderIdIds;
                        log.debug('Salvo file');
                        var fileIdIds = fileObjIds.save();
                        log.debug('File ID', fileIdIds);

                     try{
                         request = '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:det="http://dettaglioerrori.p730.sanita.sogei.it/">'+
                        '<soapenv:Header/>'+
                        '<soapenv:Body>'+
                            '<det:DettaglioErrori>'+
                                                '<DatiInputRichiesta>'+
                                    '<pinCode>'+pincode+'</pinCode>'+
                                    '<protocollo>'+protocollo+'</protocollo>'+
                                '</DatiInputRichiesta>'+
                            '</det:DettaglioErrori>'+
                                            '</soapenv:Body>'+
                                            '</soapenv:Envelope>';
                    log.debug(' request csv ',request);
                    headers = {
                            'Content-Type': 'text/xml; charset=utf-8', //'multipart/related',
                            'Accept-Encoding': 'gzip,deflate',
                            //'SOAPAction': 'urn:dettaglioErrori',
                            'Authorization': 'Basic QVNDN1k3MlM6U2FsdmUxMjM='
                            };
                       log.debug(' headers csv ',headers);
                    const responseWS = await https.request({
                        method: https.Method.POST,
                        url: 'https://test.m3gproxy.com/EsitoStatoInviiWEB/DettaglioErrori730Service',
                        //url: 'https://invioSS730pTest.sanita.finanze.it/InvioTelematicoSS730pMtomWeb/InvioTelematicoSS730pMtomPort',
                        body: request,
                        headers: headers
                    });
                    log.debug('HTTP POST Response csv', responseWS.body);
                   var resp = xml.Parser.fromString({ text: responseWS.body}); 
                     respNode = xml.XPath.select({
                        node: resp,
                        xpath: '//ns2:DettaglioErroriResponse/DatiOutputRichiesta'
                    });
                    log.debug('HTTP POST node csv', respNode);
                    var esito = respNode[0].getElementsByTagName({
                        tagName : 'esitoChiamata'
                    })[0].textContent;
                    log.debug('HTTP POST esito', esito);
                    
     
                     return responseWS.body;
                   } catch (e) {
                    log.error('HTTP POST Failed', e);
                   }
                   } catch (e) {
                    log.error('HTTP POST Failed', e);
                   }
                }

               

                //var responseWS = sendXmlToThirdParty();


                //var responseCSV = sendXmlToThirdPartyCSV();
                
                    //}
 
            } catch (e) {
                log.debug('Error invoking ws', e);
                mapContext.write({
                    key: 1,
                    value: e
                });
             }
            
    };
    return {
            getInputData,
            map
        };
    });
