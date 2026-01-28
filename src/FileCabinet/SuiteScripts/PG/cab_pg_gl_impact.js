/**
 * Module Description
 * 
 * Version    Date            Author           Remarks
 * 1.00       30 Nov 2022     M3G
 *
 */

function customizeGlImpact(transactionRecord, standardLines, customLines, book) {
    function stornaConti(contoOut, index) {
        nlapiLogExecution('DEBUG', 'sono in storna conti');
        // Solo se i gli ammontare sono diversi da 0 vengono presi in considerazione i conti:
        if (parseInt(standardLines.getLine(index).getCreditAmount()) !== 0) {
            nlapiLogExecution('DEBUG', "sono dentro l'IF del credit !== 0", standardLines.getLine(index).getCreditAmount());
            // Linea di storno:
            var newLine = customLines.addNewLine();
            newLine.setDebitAmount(standardLines.getLine(index).getCreditAmount());
            newLine.setAccountId(standardLines.getLine(index).getAccountId());
            newLine.setClassId(standardLines.getLine(index).getClassId());
            newLine.setLocationId(standardLines.getLine(index).getLocationId());
            newLine.setDepartmentId(standardLines.getLine(index).getDepartmentId());
            newLine.setMemo(standardLines.getLine(index).getMemo());
            newLine.setEntityId(parseInt(transactionRecord.getFieldValue('entity')));
            // transactionRecord.getFieldValue('entity')
            // Linea sostituzione conto:
            var newLine = customLines.addNewLine();
            newLine.setCreditAmount(standardLines.getLine(index).getCreditAmount());
            newLine.setAccountId(contoOut);
            newLine.setClassId(standardLines.getLine(index).getClassId());
            newLine.setLocationId(standardLines.getLine(index).getLocationId());
            newLine.setDepartmentId(standardLines.getLine(index).getDepartmentId());
            newLine.setMemo(standardLines.getLine(index).getMemo());
            newLine.setEntityId(parseInt(transactionRecord.getFieldValue('entity')));
        }
        // stessa cosa nel casso sia un debit invece di un credit:
        if (parseInt(standardLines.getLine(index).getDebitAmount()) !== 0) {
            nlapiLogExecution('DEBUG', "sono dentro l'IF del debit !== 0", standardLines.getLine(index).getDebitAmount());
            // Linea di storno:
            var newLine = customLines.addNewLine();
            newLine.setCreditAmount(standardLines.getLine(index).getDebitAmount());
            newLine.setAccountId(standardLines.getLine(index).getAccountId());
            newLine.setClassId(standardLines.getLine(index).getClassId());
            newLine.setLocationId(standardLines.getLine(index).getLocationId());
            newLine.setDepartmentId(standardLines.getLine(index).getDepartmentId());
            newLine.setMemo(standardLines.getLine(index).getMemo());
            newLine.setEntityId(parseInt(transactionRecord.getFieldValue('entity')));
            // transactionRecord.getFieldValue('entity')
            // Linea sostituzione conto:
            var newLine = customLines.addNewLine();
            newLine.setDebitAmount(standardLines.getLine(index).getDebitAmount());
            newLine.setAccountId(contoOut);
            newLine.setClassId(standardLines.getLine(index).getClassId());
            newLine.setLocationId(standardLines.getLine(index).getLocationId());
            newLine.setDepartmentId(standardLines.getLine(index).getDepartmentId());
            newLine.setMemo(standardLines.getLine(index).getMemo());
            newLine.setEntityId(parseInt(transactionRecord.getFieldValue('entity')));
        }
    }
    function correzioneGL(contiVecchi, contiNuovi) {
        nlapiLogExecution('DEBUG', 'N standardLines: ', standardLines.getCount());
        for (var i = 0; i < standardLines.getCount(); i++) {
            var currLine = standardLines.getLine(i);
            // QUESTI CONTI VENGONO PRESI DAL GL IMPACT E NON DALLA TRANSAZIONE
            nlapiLogExecution('DEBUG', 'currLine', currLine);
            var conto = currLine.getAccountId();
            nlapiLogExecution('DEBUG', 'conto', conto);
            var contoCorretto = 0;
            if (contiVecchi.length > 0) {
                for (var j = 0; j < contiVecchi.length; j++) {
                    if (conto === contiVecchi[j]) { // IL CONTO NON VA TRA APICI a differenza del canale e dell'area geografica
                        contoCorretto = contiNuovi[j];
                    }
                }
            }

            // Fine delle casistiche: storno se il conto nuovo è diverso da 0
            if (contoCorretto !== 0) {
                stornaConti(contoCorretto, i);
            }
        }
    }
    function noempty(val, nonull) {
        return ((val) ? val : nonull);
    }
    /*
    CANALE: 
        2 => No Ecommerce
        1 => Ecommerce
    ZONA GEOGRAFICA:
        1 => ITA
        2 => UE
        3 => EXTRAUE
    */
    var channel = transactionRecord.getFieldValue('csegxxns_cab_chan');
    nlapiLogExecution('DEBUG', 'channel:', channel);
    var zone = transactionRecord.getFieldValue('csegxxns_market_zon');
    nlapiLogExecution('DEBUG', 'zone:', zone);

    // CASO A: Se csegxxns_cab_chan = Ecommerce  a quel punto vedere il mercato csegxxns_market_zon    
    if (channel === '1') { // Devo metteretutti i valori tra apici
        // nlapiLogExecution('DEBUG', 'sono in channel 1');
        // A.1 : se csegxxns_market_zon= ITA
        if (zone === '1') {
            var contiVecchi = [];
            var contiNuovi = [];
        }
        /*
        A.2    se csegxxns_market_zon= UE -> stornare I conti :       
        736 => 47.01.03.10  Prodotti Editoriali - Magazine Ecommerce IT  , 
        730 => 47.01.03.04  Prodotti Ecommerce IT , 
        719 => 47.11.03.01 Prestazioni IT
        e sostituirli con 
        737 => 47.01.03.11   Prodotti Editoriali - Magazine Ecommerce UE 
        731 => 47.01.03.05 Prodotti Ecommerce UE
        720 => 47.11.03.02 Prestazioni UE
        */
        else if (zone === '2') {
            var contiVecchi = [736, 730, 719];
            var contiNuovi = [737, 731, 720];
            /*
                        for (var i = 0; i < standardLines.getCount(); i++) {
                            var currLine = standardLines.getLine(i);
                            nlapiLogExecution('DEBUG', 'currLine', currLine);
                            var conto = currLine.getAccountId();
                            // var creditAmount = currLine.getCreditAmount();
                            nlapiLogExecution('DEBUG', 'conto', conto);
                            // nlapiLogExecution('DEBUG', 'creditAmount', creditAmount);
                            var contoCorretto = 0; // Inizializzo conto corretto da assegnare in modo diverso in base alle diverse casistiche
                            if (conto === 736) { // IL CONTO NON VA TRA APICI a differenza del canale e dell'area geografica
                                contoCorretto = 737;
                                // stornaConti(contoCorretto, i);
                            } else if (conto === 730) {
                                contoCorretto = 731;
                                // nlapiLogExecution('DEBUG', 'sono nel conto 730');   
                            } else if (conto === 719) {
                                contoCorretto = 720;
                            }
            
                            // Fine delle casistiche: storno se il conto nuovo è diverso da 0
                            if (contoCorretto !== 0) {
                                stornaConti(contoCorretto, i);
                            }
            
                        }*/
            /*
        A.3    se csegxxns_market_zon=  EXTRAUE -> stornare I conti :       
        736 => 47.01.03.10  Prodotti Editoriali - Magazine Ecommerce IT  , 
        730 => 47.01.03.04  Prodotti Ecommerce IT , 
        719 => 47.11.03.01 Prestazioni IT
        e sostituirli con 
        738 => 47.01.03.12 Prodotti Editoriali - Magazine Ecommerce Extra UE
        732 => 47.01.03.06   Prodotti Ecommerce Extra UE
        721 => 47.11.03.03	 Prestazioni Extra UE

        */
        } else if (zone === '3') {
            var contiVecchi = [736, 730, 719];
            var contiNuovi = [738, 732, 721];
            /*
            for (var i = 0; i < standardLines.getCount(); i++) {
                var currLine = standardLines.getLine(i);
                nlapiLogExecution('DEBUG', 'currLine', currLine);
                var conto = currLine.getAccountId();
                nlapiLogExecution('DEBUG', 'conto', conto);
                var contoCorretto = 0; // Inizializzo conto corretto da assegnare in modo diverso in base alle diverse casistiche
                if (conto === 736) { // IL CONTO NON VA TRA APICI a differenza del canale e dell'area geografica
                    contoCorretto = 738;
                } else if (conto === 730) {
                    contoCorretto = 732;
                    // nlapiLogExecution('DEBUG', 'sono nel conto 730');   
                } else if (conto === 719) {
                    contoCorretto = 721;
                }
                // Fine delle casistiche: storno se il conto nuovo è diverso da 0
                if (contoCorretto !== 0) {
                    stornaConti(contoCorretto, i);
                }
            }
            */
        }
        // CASO B: Se csegxxns_cab_chan = No Ecommerce  
    } else if (channel === '2') {
        // B.1  se csegxxns_market_zon= ITA
        if (zone === '1') {
            var contiVecchi = [736, 730];
            var contiNuovi = [730, 722];
            /*
                        for (var i = 0; i < standardLines.getCount(); i++) {
                            var currLine = standardLines.getLine(i);
                            nlapiLogExecution('DEBUG', 'currLine', currLine);
                            var conto = currLine.getAccountId();
                            nlapiLogExecution('DEBUG', 'conto', conto);
                            var contoCorretto = 0; // Inizializzo conto corretto da assegnare in modo diverso in base alle diverse casistiche
                            if (conto === 736) { // IL CONTO NON VA TRA APICI a differenza del canale e dell'area geografica
                                contoCorretto = 730;
                            } else if (conto === 730) {
                                contoCorretto = 722;
                                // nlapiLogExecution('DEBUG', 'sono nel conto 730');   
                            }
                            // Fine delle casistiche: storno se il conto nuovo è diverso da 0
                            if (contoCorretto !== 0) {
                                stornaConti(contoCorretto, i);
                            }
                        }*/
        } else if (zone === '2') {
            var contiVecchi = [736, 730, 719];
            var contiNuovi = [734, 723, 720];
            /*
            for (var i = 0; i < standardLines.getCount(); i++) {
                var currLine = standardLines.getLine(i);
                nlapiLogExecution('DEBUG', 'currLine', currLine);
                var conto = currLine.getAccountId();
                nlapiLogExecution('DEBUG', 'conto', conto);
                var contoCorretto = 0; // Inizializzo conto corretto da assegnare in modo diverso in base alle diverse casistiche
                if (conto === 736) { // IL CONTO NON VA TRA APICI a differenza del canale e dell'area geografica
                    contoCorretto = 734;
                } else if (conto === 730) {
                    contoCorretto = 723;
                    // nlapiLogExecution('DEBUG', 'sono nel conto 730');   
                } else if (conto === 719) {
                    contoCorretto = 720;
                }
                // Fine delle casistiche: storno se il conto nuovo è diverso da 0
                if (contoCorretto !== 0) {
                    stornaConti(contoCorretto, i);
                }
            }
            */
        } else if (zone === '3') {
            var contiVecchi = [736, 730, 719];
            var contiNuovi = [735, 724, 721];
            /*
                        for (var i = 0; i < standardLines.getCount(); i++) {
                            var currLine = standardLines.getLine(i);
                            nlapiLogExecution('DEBUG', 'currLine', currLine);
                            var conto = currLine.getAccountId();
                            nlapiLogExecution('DEBUG', 'conto', conto);
                            var contoCorretto = 0; // Inizializzo conto corretto da assegnare in modo diverso in base alle diverse casistiche
                            if (conto === 736) { // IL CONTO NON VA TRA APICI a differenza del canale e dell'area geografica
                                contoCorretto = 735;
                            } else if (conto === 730) {
                                contoCorretto = 724;
                                // nlapiLogExecution('DEBUG', 'sono nel conto 730');   
                            } else if (conto === 719) {
                                contoCorretto = 721;
                            }
                            // Fine delle casistiche: storno se il conto nuovo è diverso da 0
                            if (contoCorretto !== 0) {
                                stornaConti(contoCorretto, i);
                            }
                        }
            */
        }
    } // fine caso B
    // CASO C: Se csegxxns_cab_chan = Wholesale
    else if(channel === '3'){
        if (zone === '1') {
            var contiVecchi = [730,736];
            var contiNuovi = [969,972];
            
        }
        else if (zone === '2') {
            var contiVecchi = [730,736];
            var contiNuovi = [970,973];
            
        }
        else if (zone === '3') {
            var contiVecchi = [730,736];
            var contiNuovi = [971,974];
            
        }
    }
    // CASO D: Se csegxxns_cab_chan = Edicole
    else if(channel === '4'){
        // In questo caso il conto è lo stesso a prescindere dalla MARKET ZONE
            var contiVecchi = [736];
            var contiNuovi = [968];
            
        
    }
    correzioneGL(contiVecchi, contiNuovi); // ESECUZIONE EFFETTIVA
    // LISTA CAMPI DEL GL IMPACT: 
    /*
    var line0 = standardLines.getLine(2);
    var acc = noempty(line0.getAccountId(), '').toString();
    var cls = noempty(line0.getClassId(), '').toString(); // BUSINESS LINE
    var loc = noempty(line0.getLocationId(), '').toString();
    var dep = noempty(line0.getDepartmentId(), '').toString(); // DEPARTMENT
    var key = acc + '|' + cls + '|' + loc + '|' + dep;
    nlapiLogExecution('DEBUG', 'standardLines: ', key);
    
        var newLine = customLines.addNewLine();
       newLine.setCreditAmount(standardLines.getLine(0).getCreditAmount());
       newLine.setAccountId(standardLines.getLine(0).getAccountId());
       newLine.setMemo("Payment catches both revenue and cash.");
       
       var newLine = customLines.addNewLine();
       newLine.setDebitAmount(standardLines.getLine(1).getDebitAmount());
       newLine.setAccountId(standardLines.getLine(1).getAccountId());
       newLine.setMemo("Payment catches both revenue and cash.");
    */
}