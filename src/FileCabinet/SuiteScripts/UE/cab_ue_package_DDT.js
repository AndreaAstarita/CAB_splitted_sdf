/**
 * @NApiVersion 2.0
 * @NScriptType UserEventScript
 */
define(['N/log','N/currentRecord','N/record'],
    /**
     * @param {log} log
     */
    function(log, currentRecord, record) {
        /**
         * Defines the function definition that is executed before record is loaded.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @param {Form} scriptContext.form - Current form
         * @param {ServletRequest} scriptContext.request - HTTP request information sent from the browser for a client action only.
         * @since 2015.2
         */
        function beforeLoad(scriptContext) {

        }

        /**
         * Defines the function definition that is executed before record is submitted.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @since 2015.2
         */
        function beforeSubmit(scriptContext) {
            log.debug({
                title: "SONO NEL BeFORE SUBMIT"
            });

            var nScheduleLines = scriptContext.newRecord.getLineCount({
                sublistId: 'recmachcustrecordxxns_fullfillment'
            });
            log.debug({
                title: "nScheduleLines:",
                details: nScheduleLines
            });

            var stPackage ='';
            for (var i = 0; i < nScheduleLines; i++) {
                stPackage += scriptContext.newRecord.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_numero_imballi',
                    line: i
                }).toString().replace('.',',') + '---';

                var packageTypeID = scriptContext.newRecord.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_packaging_type',
                    line: i
                });
                var packageTypeText = (packageTypeID === '1' ? 'Box' : 'Pallet');
            
                stPackage += packageTypeText + '---';
                /*
                stPackage += scriptContext.newRecord.getCurrentSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_packaging_type',
                    line: i
                }) + '---';
                */
                stPackage += scriptContext.newRecord.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_peso_ddt',
                    line: i
                }).toString().replace('.',',') + '---';
                stPackage += scriptContext.newRecord.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_altezza_ddt',
                    line: i
                }).toString().replace('.',',') + '---';
                stPackage += scriptContext.newRecord.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_larghezza',
                    line: i
                }).toString().replace('.',',') + '---';
                stPackage += scriptContext.newRecord.getSublistValue({
                    sublistId: 'recmachcustrecordxxns_fullfillment',
                    fieldId: 'custrecordxxns_cab_prodfondita',
                    line: i
                }).toString().replace('.',',') + '---';
                stPackage += scriptContext.newRecord.getSublistValue({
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
           
            log.debug({
                title: "stPackage:",
                details: stPackage
            });

            scriptContext.newRecord.setValue({
                fieldId: 'custbody_cab_packageddt_invoice',
                value: stPackage,
                ignoreFieldChange: true,
                forceSyncSourcing: true
            });
        }

        /**
         * Defines the function definition that is executed after record is submitted.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @since 2015.2
         */
        function afterSubmit(scriptContext) {

        }

        return {
            beforeLoad: beforeLoad,
            beforeSubmit: beforeSubmit,
            afterSubmit: afterSubmit
        };
    });
