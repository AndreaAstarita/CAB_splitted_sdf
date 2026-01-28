/**
 * @NApiVersion 2.0
 * @NScriptType ClientScript
 * @NModuleScope SameAccount
 */
define(['N/log', 'N/record', 'N/currentRecord'],
    /**
     * @param {log} log
     */
    function (log, record, currentRecord) {
        /**
         * Function to be executed after page is initialized.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.mode - The mode in which the record is being accessed (create, copy, or edit)
         *
         * @since 2015.2
         */
        
        function EuropeoAnglosassone(dataSearch){
            log.debug('dataSearch: ' + dataSearch);
            var cmdArray = dataSearch.split("/");
            for (var i = 0; i < cmdArray.length; i++){
                  msgText = cmdArray[i];
            }
            newDate= String(cmdArray[1]+'/'+cmdArray[0]+'/'+cmdArray[2]);
            log.debug('newDate: ' + newDate);
            
            return newDate;
        }

        function pageInit(scriptContext) {

        }

        /**
         * Function to be executed when field is changed.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.sublistId - Sublist name
         * @param {string} scriptContext.fieldId - Field name
         * @param {number} scriptContext.lineNum - Line number. Will be undefined if not a sublist or matrix field
         * @param {number} scriptContext.columnNum - Line number. Will be undefined if not a matrix field
         *
         * @since 2015.2
         */
        function fieldChanged(scriptContext) {

        }

        /**
         * Function to be executed when field is slaved.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.sublistId - Sublist name
         * @param {string} scriptContext.fieldId - Field name
         *
         * @since 2015.2
         */
        function postSourcing(scriptContext) {

        }

        /**
         * Function to be executed after sublist is inserted, removed, or edited.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.sublistId - Sublist name
         *
         * @since 2015.2
         */
        function sublistChanged(scriptContext) {

        }

        /**
         * Function to be executed after line is selected.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.sublistId - Sublist name
         *
         * @since 2015.2
         */
        function lineInit(scriptContext) {

        }

        /**
         * Validation function to be executed when field is changed.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.sublistId - Sublist name
         * @param {string} scriptContext.fieldId - Field name
         * @param {number} scriptContext.lineNum - Line number. Will be undefined if not a sublist or matrix field
         * @param {number} scriptContext.columnNum - Line number. Will be undefined if not a matrix field
         *
         * @returns {boolean} Return true if field is valid
         *
         * @since 2015.2
         */
        function validateField(scriptContext) {
            return true;
        }

        /**
         * Validation function to be executed when sublist line is committed.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.sublistId - Sublist name
         *
         * @returns {boolean} Return true if sublist line is valid
         *
         * @since 2015.2
         */
        function validateLine(scriptContext) {
            return true;
        }

        /**
         * Validation function to be executed when sublist line is inserted.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.sublistId - Sublist name
         *
         * @returns {boolean} Return true if sublist line is valid
         *
         * @since 2015.2
         */
        function validateInsert(scriptContext) {
            return true;
        }

        /**
         * Validation function to be executed when record is deleted.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @param {string} scriptContext.sublistId - Sublist name
         *
         * @returns {boolean} Return true if sublist line is valid
         *
         * @since 2015.2
         */
        function validateDelete(scriptContext) {
            return true;
        }

        /**
         * Validation function to be executed when record is saved.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.currentRecord - Current form record
         * @returns {boolean} Return true if record is valid
         *
         * @since 2015.2
         */
        function saveRecord(scriptContext) {

            var cId = scriptContext.currentRecord.id;
            log.debug({
                title: "cId:",
                details: cId
            });
            // PER RECUPERARE I DATI CHE MI SERVONO SONO COSTRETTO A CARICARE LO STESSO RECORD CHE STO ANALIZZANDO.
            var cRec = record.load({ type: 'invoice', id: cId });
            log.debug({
                title: "cRec:",
                details: cRec
            });

            var nScheduleLines = cRec.getLineCount({
                sublistId: 'recmachcustrecordxxns_fullfillment'
            });
            log.debug({
                title: "nScheduleLines:",
                details: nScheduleLines
            });

            var stPackage ='';
            for (var i = 0; i < nScheduleLines; i++) {
                stPackage += cRec.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_numero_imballi',
                    line: i
                }).toString().replace('.',',') + '---';
                stPackage += cRec.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_packaging_type',
                    line: i
                }) + '---';
                stPackage += cRec.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_peso_ddt',
                    line: i
                }).toString().replace('.',',') + '---';
                stPackage += cRec.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_altezza_ddt',
                    line: i
                }).toString().replace('.',',') + '---';
                stPackage += cRec.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_larghezza',
                    line: i
                }).toString().replace('.',',') + '---';
                stPackage += cRec.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_note_ddt',
                    line: i
                });
                
             
                stPackage += ((i !== nScheduleLines-1) ? ';;;': '');     
            }
            // Rimuovo l'ultimo 
            // stRate = stRate.substring(0,stRate.length-3);
            /*
                        var billamount = cRec.getSublistValue({
                            sublistId: 'billingschedule',
                            fieldId: 'billamount',
                            line: 1
                        })
                        log.debug({
                            title: "billamount:",
                            details: billamount
                        });
            */
           

            // PER SETTARE I VALORI DEL RECORD CHE STO ANALIZZANDO DEVO USARE I PARAMETRI PASSATI DALLA FUNZIONE DELLO SCRIPT
            // NON DEVO USARE IL RECORD PRECARICATO cRec
            scriptContext.currentRecord.setValue({
                fieldId: 'custbody_cab_packageddt_invoice',
                value: stPackage,
                ignoreFieldChange: true,
                forceSyncSourcing: true
            });
            // cRec.save({enableSourcing : true});
            return true;
        }

        return {
            pageInit: pageInit,
            fieldChanged: fieldChanged,
            postSourcing: postSourcing,
            sublistChanged: sublistChanged,
            lineInit: lineInit,
            validateField: validateField,
            validateLine: validateLine,
            validateInsert: validateInsert,
            validateDelete: validateDelete,
            saveRecord: saveRecord
        };
    });
