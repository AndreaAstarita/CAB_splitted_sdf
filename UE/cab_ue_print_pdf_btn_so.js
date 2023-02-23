/**
 * @NApiVersion 2.x
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 */
define(['N/currentRecord', 'N/http', 'N/https', 'N/log', 'N/record', 'N/runtime', 'N/url'],
    /**
     * @param {currentRecord} currentRecord
     * @param {http} http
     * @param {https} https
     * @param {log} log
     * @param {record} record
     */
    function (currentRecord, http, https, log, record, runtime, urlMod) {

        /**
         * Function definition to be triggered before record is loaded.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {string} scriptContext.type - Trigger type
         * @param {Form} scriptContext.form - Current form
         * @Since 2015.2
         */
        function beforeLoad(scriptContext) {

        }

        /**
         * Function definition to be triggered before record is loaded.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type
         * @Since 2015.2
         */
        function beforeSubmit(scriptContext) {

        }

        /**
         * Function definition to be triggered before record is loaded.
         *
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type
         * @Since 2015.2
         */
        function afterSubmit(scriptContext) {

        }

        // Funzione che carica il pulsante legato alla suitelet:
        function beforeLoad_addButton(scriptContext) {

            log.debug({
                title: 'sono nello script'
            });

            try {
                const objForm = scriptContext.form;
                // Recupero le informazioni necessarie dal JSon scriptContext e da esso scopro come ottenere l'ID del record che sto considerando 
                const internalId = scriptContext.request.parameters.id

                const stSuiteletLinkParam = runtime.getCurrentScript().getParameter({
                    name: 'custscript_id_suitelet_pdf_so' // Questo ID � quello del parametro, NON QUELLO DELLO SCRIPT!!!
                });

                // MOdalit� di apertura del record
                type = scriptContext.type;

                log.debug({
                    title: 'internalId:',
                    details: internalId
                });

                log.debug({
                    title: 'scriptContext:',
                    details: scriptContext
                });

                log.debug({
                    title: 'type:',
                    details: type
                });

                log.debug({
                    title: 'Link Suitelet:',
                    details: "window.open(\"" + stSuiteletLinkParam + "&ID_rec=" + internalId + "\",\"suitletpopup\",\"width=800,height=600\")"
                });

                if (type === 'view') {
                    objForm.addButton({
                        id: 'custpage_print_pdf_btn',
                        label: 'Stampa PDF SO',
                        //functionName:  buttonCallSuitelet
                        functionName: "window.open(\"" + stSuiteletLinkParam + "&ID_rec=" + internalId + "\",\"suitletpopup\",\"width=800,height=600\")"
                    });
                    log.debug({
                        title: 'dopo la chiamata:',
                    });
                } // fine if type view
            } catch (error) {
                log.error('beforeLoad_addButton', error.message);
            }
        }

        return ({

            beforeLoad: beforeLoad_addButton

        });

    });
