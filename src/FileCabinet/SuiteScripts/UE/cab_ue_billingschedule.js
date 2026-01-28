/**
 * @NApiVersion 2.0
 * @NScriptType UserEventScript
 */
define(['N/log', 'N/record', 'N/currentRecord'],
    /**
     * @param {log} log
     */
    function (log, record, currentRecord) {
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
                title: "BEFORE SUBMIT:"
            });
            var cRecord = scriptContext.newRecord;
            var billingschedule = cRecord.getValue({ fieldId: 'billingschedule' });
            log.debug({
                title: "billingschedule cRecord:",
                details: billingschedule
            });
            var nScheduleLinesBefore = cRecord.getLineCount({
                sublistId: 'billingschedule'
            });
            log.debug({
                title: "nScheduleLinesBefore cRecord:",
                details: nScheduleLinesBefore
            });
            var billingscheduleList = cRecord.getSublist({ sublistId: 'billingschedule' });
            log.debug({
                title: "billingscheduleList:",
                details: billingscheduleList
            });
            var billdate0 = cRecord.getSublistValue({
                sublistId: 'billingschedule',
                fieldId: 'billdate',
                line: 0
            });
            log.debug({
                title: "billdate0:",
                details: billdate0
            });
            var amount0 = cRecord.getSublistValue({
                sublistId: 'item',
                fieldId: 'amount',
                line: 0
            });
            log.debug({
                title: "amount0:",
                details: amount0
            });
            var stRateCurrentRecord = '';
            // non entra nel ciclo:
            for (var i = 0; i < nScheduleLinesBefore; i++) {
                var billdate = cRecord.getSublistValue({
                    sublistId: 'billingschedule',
                    fieldId: 'billdate',
                    line: i
                });
                log.debug({
                    title: "billdate:",
                    details: billdate
                });
                var billamount = cRecord.getSublistValue({
                    sublistId: 'billingschedule',
                    fieldId: 'billamount',
                    line: i
                });
                log.debug({
                    title: "billamount:",
                    details: billamount
                });
                var dateBill = new Date(billdate).toLocaleDateString("en-US"); // Serve a dare il formato della data in forma anglosassone
                stRateCurrentRecord += EuropeoAnglosassone(dateBill) + '---';
                stRateCurrentRecord += ((i !== nScheduleLines - 1) ? billamount.toString().replace('.', ',') + ';;;' : billamount.toString().replace('.', ','));
            }
            log.debug({
                title: "stRateCurrentRecord:",
                details: stRateCurrentRecord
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
            log.debug({
                title: "AFTER SUBMIT:"
            });
            var cRecord = scriptContext.newRecord;
            var billingschedule = cRecord.getValue({ fieldId: 'billingschedule' });
            log.debug({
                title: "billingschedule cRecord:",
                details: billingschedule
            });
            var nScheduleLinesAfter = cRecord.getLineCount({
                sublistId: 'billingschedule'
            });
            log.debug({
                title: "nScheduleLinesAfter cRecord:",
                details: nScheduleLinesAfter
            });
            var billingscheduleList = cRecord.getSublist({ sublistId: 'billingschedule' });
            log.debug({
                title: "billingscheduleList:",
                details: billingscheduleList
            });
            var billdate0 = cRecord.getSublistValue({
                sublistId: 'billingschedule',
                fieldId: 'billdate',
                line: 0
            });
            log.debug({
                title: "billdate0:",
                details: billdate0
            });
            var amount0 = cRecord.getSublistValue({
                sublistId: 'item',
                fieldId: 'amount',
                line: 0
            });
            log.debug({
                title: "amount0:",
                details: amount0
            });
            var stRateCurrentRecord = '';
            // non entra nel ciclo:
            for (var i = 0; i < nScheduleLinesAfter; i++) {
                var billdate = cRecord.getSublistValue({
                    sublistId: 'billingschedule',
                    fieldId: 'billdate',
                    line: i
                });
                log.debug({
                    title: "billdate: " + i,
                    details: billdate
                });
                var billamount = cRecord.getSublistValue({
                    sublistId: 'billingschedule',
                    fieldId: 'billamount',
                    line: i
                });
                log.debug({
                    title: "billamount: " + i,
                    details: billamount
                });
                var dateBill = new Date(billdate).toLocaleDateString("en-US"); // Serve a dare il formato della data in forma anglosassone
                // stRateCurrentRecord += EuropeoAnglosassone(dateBill) + '---';
                // stRateCurrentRecord += ((i !== nScheduleLines - 1) ? billamount.toString().replace('.', ',') + ';;;' : billamount.toString().replace('.', ','));
            }
            log.debug({
                title: "stRateCurrentRecord:",
                details: stRateCurrentRecord
            });
        }

        return {
            beforeLoad: beforeLoad,
            beforeSubmit: beforeSubmit,
            afterSubmit: afterSubmit
        };
    });
