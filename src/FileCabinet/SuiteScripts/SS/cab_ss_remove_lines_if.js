/**
 * @NApiVersion 2.1
 * @NScriptType ScheduledScript
 */
define(['N/log', './../BUNDLES/SS_MODULE_min', 'N/record', 'N/runtime'],
    /**
     * @param {log} log
     */
    (log, ss_module, record, runtime) => {
        /**
         * Defines the Scheduled script trigger point.
         * @param {Object} scriptContext
         * @param {string} scriptContext.type - Script execution context. Use values from the scriptContext.InvocationType enum.
         * @since 2015.2
         */
        const execute = (scriptContext) => {

            // Get Connection Parameters:
            var scriptObj = runtime.getCurrentScript();
            var itemToRemove = scriptObj.getParameter({ name: 'custscript_item_to_remove' });
            var ssItemToRemove = scriptObj.getParameter({ name: 'custscript_ss_estrazione_oggetti' });
            var ssItemFlagged = scriptObj.getParameter({ name: 'custscript_ss_items_flaggati' });
            // customsearchxxns_fullfill_cancel
            var res = ss_module.ssResults(ssItemToRemove, []);

            var resFlag = ss_module.ssResults(ssItemFlagged, []);
            var idFArr = [];

            // Creo l'array con gli Id degli items che devo rimuovere:
            for (k = 0; k < resFlag.length; k++) {
                var idF = resFlag[k].find(oI => oI['name'] === 'internalid');
                idFArr.push(idF.value);
            }

            // Ciclo sulla SS principale:
            for (j = 0; j < res.length; j++) {

                // var linea = res[j].find(oI => oI['name'] === 'line');
                var id = res[j].find(oI => oI['name'] === 'internalid');
                log.debug({
                    title: 'id record da sflaggare',
                    details: id
                });
                var ifRec = record.load({
                    type: 'itemfulfillment',
                    id: id.value,
                    isDynamic: false // ATTENZIONE: se questa opzione è settata a true, NON POSSO USARE I COMANDI setSublistValue E QUINDI NON POSSO AGGIORNARE I VALORI DI LINEA!!!!
                });   // itemfulfillment
                // itemreceive
                // ifRec.setValue({ fieldId: 'memo', value: 'recordcon item rimossi' });

                var lineCount = ifRec.getLineCount({
                    sublistId: 'item'
                });
                // Setto la variabile a -1 per indicare il valore standard che quindi rappresenta la condizione nella quale il programma non deve fare nulla.
                var remove = -1;
                // customsearchxxns_fullfill_cancel

                for (i = 0; i < lineCount; i++) {
                    // Verifico se l'Item che sto analizzando si trova nell'array degli Items flaggati, per sapre se devo rimuovelo o meno.
                    var isIncluded = idFArr.includes(
                        ifRec.getSublistValue({
                            sublistId: 'item',
                            fieldId: 'item',
                            line: i
                        })
                    );
                    // Se l'Item è incluso procedo con il loop:
                    if (isIncluded) {
                        ifRec.setSublistValue({
                            sublistId: 'item',
                            fieldId: 'itemreceive',
                            line: i,
                            value: false
                        });
                        // controllo se la transazione ha una sola riga:
                        if (lineCount === 1) {
                            log.debug({
                                title: 'caso1:' + id.value,
                                details: 'ho una sola linea - rimuovo il record'
                            });
                            remove = 1;
                        } else {
                            log.debug({
                                title: 'caso2:' + id.value,
                                details: 'ho più linee - rimuovo solo la linea'
                            });
                            remove = 0;
                        }
                    }
                }

                // Se avevo una sola riga devo cancellare l'intera transazione perchè ho rimosso la riga e non posso avere una transazione senza righe.
                if (remove === 1) {
                    record.delete({
                        type: 'itemfulfillment',
                        id: id.value,
                    });
                    // Se esistono più righe devo cancellare soltanto la riga che mi interessa, 
                    // all'interno del ciclo delle righe e di conseguenza quando esco dal ciclo devo solo salvare il record
                } else if (remove === 0) {
                    ifRec.save();
                }
            }
        };

        return {
            execute
        };
    });
