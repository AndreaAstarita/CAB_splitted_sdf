/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(['N/currentRecord', 'N/log', 'N/record', 'N/render', 'N/search', 'N/file'],
    /**
 * @param{currentRecord} currentRecord
 * @param{log} log
 * @param{record} record
 * @param{render} render
 * @param{search} search
 * @param{file} file
 */
    (currentRecord, log, record, render, search, file) => {
        /**
         * Defines the Suitelet script trigger point.
         * @param {Object} scriptContext
         * @param {ServerRequest} scriptContext.request - Incoming request
         * @param {ServerResponse} scriptContext.response - Suitelet response
         * @since 2015.2
         */


        function toFixedTrunc(x, n) {
            x = toFixed(x)
            // From here on the code is the same than the original answer
            const v = (typeof x === 'string' ? x : x.toString()).split('.');
            if (n <= 0) return v[0];
            let f = v[1] || '';
            if (f.length > n) return `${v[0]}.${f.substr(0, n)}`;
            while (f.length < n) f += '0';
            return `${v[0]}.${f}`
        }

        function toFixed(x) {
            if (Math.abs(x) < 1.0) {
                let e = parseInt(x.toString().split('e-')[1]);
                if (e) {
                    x *= Math.pow(10, e - 1);
                    x = '0.' + (new Array(e)).join('0') + x.toString().substring(2);
                }
            } else {
                let e = parseInt(x.toString().split('+')[1]);
                if (e > 20) {
                    e -= 20;
                    x /= Math.pow(10, e);
                    x += (new Array(e + 1)).join('0');
                }
            }
            return x;
        }

        const onRequest = (scriptContext) => {
            log.debug("function called")
            log.debug({
                title: 'scriptContext:',
                details: scriptContext
            });
            const internalId = scriptContext.request.parameters.ID_rec
            log.debug({
                title: 'internalId:',
                details: internalId,
            });
            var rec = record.load({
                type: "salesorder",
                id: internalId,
                isDynamic: true,
            });
            log.debug("record loaded: ", rec)
            let request = scriptContext.request;
            let response = scriptContext.response;

            /*
            var prezzo_scontato = rec.getValue("custrecordxxns_pl_prezzo_scontato");
            var mostra_sconti = rec.getValue("custrecordxxns_pl_mostra_sconti");

            //border = "1px solid black" border-collapse= "collapse"
            let str = '<table padding = "2px">\n';
            str += '<tr padding = "10px">\n';
            str += '<th padding-left = "10px" padding-right = "10px" text-align = "center"></th>\n'
            str += '<th padding-left = "10px" padding-right = "10px" text-align = "center">Cod.Art.</th>\n'
            str += '<th padding-left = "10px" padding-right = "10px" text-align = "center">Descrizione</th>\n'
            str += '<th padding-left = "10px" padding-right = "10px" text-align = "center"><b>Potenza ingresso Max (W)</b></th>\n'
            str += '<th padding-left = "10px" padding-right = "10px" text-align = "center">Potenza Uscita Max (W)</th>\n'
            str += '<th padding-left = "10px" padding-right = "10px" text-align = "center">Dimensioni alt x largh x lung (mm)</th>\n'
            str += '<th padding-left = "10px" padding-right = "10px" text-align = "center">Peso (kg)</th>\n'
            str += '<th padding-left = "10px" padding-right = "10px" text-align = "center"><b>Prezzo Netto (€)</b></th>\n'
            if (mostra_sconti) {
                str += '<th padding-left = "10px" padding-right = "10px" text-align = "center">SCONTI</th>\n'
            }
            str += '</tr>\n'
            //count sublist values to iterate
            var sublistCount = rec.getLineCount({
                sublistId: "recmachcustrecordxxns_pli_price_list", //custom record add recmach to the connected field(?)
            });
            for (var i = 0; i < sublistCount; i++) {
                try {

                    //item name
                    var item = rec.getSublistText({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_item",
                        line: i,
                    });
                    //item id
                    var item_id = rec.getSublistValue({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_item",
                        line: i,
                    });
                    //log.debug("item: ", item)
                    //discount1
                    var d1 = rec.getSublistValue({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_discount1",
                        line: i,
                    });
                    //discount2
                    var d2 = rec.getSublistValue({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_discount2",
                        line: i,
                    });
                    //discount3
                    var d3 = rec.getSublistValue({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_discount3",
                        line: i,
                    });
                    //discount4
                    var d4 = rec.getSublistValue({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_discount4",
                        line: i,
                    });
                    //discount5
                    var d5 = rec.getSublistValue({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_discount5",
                        line: i,
                    });
                    //base price
                    var basePrice = rec.getSublistValue({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_base_price",
                        line: i,
                    });
                    //discount label
                    var discountLabel = rec.getSublistValue({
                        sublistId: "recmachcustrecordxxns_pli_price_list",
                        fieldId: "custrecordxxns_pli_discount_label",
                        line: i,
                    });
                    var discounts = [d1, d2, d3, d4, d5]
                    if (prezzo_scontato) {
                        discounts.forEach(function (discount, index) {
                            //log.debug("discount: ", discount);
                            if (discount) {
                                basePrice = basePrice * (100 - discount) / 100
                            }
                            //log.debug("new price: ", basePrice)
                        });
                    }

                    //Anagrafica Aricolo
                    var rec_anagrafica = record.load({
                        type: "inventoryitem",
                        id: item_id,
                        isDynamic: true,
                    });

                    //TODO IMG
                    var img_value = rec_anagrafica.getValue("custitem_atlas_item_image");
                    log.debug("img value: ", img_value);
                    var img_text = rec_anagrafica.getText("custitem_atlas_item_image");
                    log.debug("img text: ", img_text);
                    var img_url = "/";
                    if (img_text != "") {

                        var fileObj = file.load({
                            id: 'Images/' + img_text,
                        });
                        img_url = fileObj.url;
                        log.debug("image: ", fileObj);
                        log.debug("image url: ", img_url);
                    }

                    //Peso
                    var weight = rec_anagrafica.getValue("weight");
                    //XXNS - POTENZA INGRESSO MAX (W)
                    var pot_ingr_max = rec_anagrafica.getValue("custitemxxns_item_power_in");
                    //XXNS - POTENZA USCITA MAX (W)
                    var pot_usc_max = rec_anagrafica.getValue("custitemxxns_item_power_out");
                    //DIMENSIONI ALT X LARGH X LUNG (MM)
                    var dim = rec_anagrafica.getValue("custitemxxns_item_dimensioni");
                    //SALES DESCRIPTION
                    var description = rec_anagrafica.getValue("salesdescription");
                    //UPC CODE
                    var upc_code = rec_anagrafica.getValue("upccode");
                    //VENDOR NAME/CODE
                    var item_name = rec_anagrafica.getValue("vendorname");

                    log.debug("record anagrafica Articolo: ", rec_anagrafica)

                    str += '<tr border = "1px solid black">\n';
                    // str+='<th padding = "4px"><img src='+'"'+"../../Images/"+String(img_text)+'"'+' style="float: left; margin: 7px" /></th>'
                    str += '<th padding = "4px"><img src=' + '"' + img_url + '"' + ' width="30" height= "30" /></th>'
                    str += '<th padding = "4px">' + String(upc_code) + '</th>\n'
                    str += '<th padding = "4px"><b>' + String(item_name) + '</b><br/>' + String(description) + '</th>\n'
                    str += '<th padding = "4px">' + String(pot_ingr_max) + '</th>\n'
                    str += '<th padding = "4px">' + String(pot_usc_max) + '</th>\n'
                    str += '<th padding = "4px">' + String(dim) + '</th>\n'
                    str += '<th padding = "4px">' + String(weight) + '</th>\n'
                    str += '<th padding = "4px"><b>' + String(toFixedTrunc(basePrice, 2)) + '</b></th>\n'
                    if (mostra_sconti) {
                        str += '<th padding = "4px">' + String(discountLabel) + '</th>\n'
                    }
                    str += '</tr>\n'
                }
                catch (e) {
                    log.debug({
                        title: 'Error',
                        details: e
                    });
                }
            }
            str += "</table>"
            log.debug("table str: ", str)

            let xmlStr = `<?xml version="1.0" encoding="UTF-8"?>
            <!DOCTYPE pdf PUBLIC "-//big.faceless.org//report" "report-1.1.dtd">
            <pdf lang="ru=RU" xml:lang="ru-RU">
                <head>
                    <link name="russianfont" type="font" subtype="opentype" src="NetSuiteFonts/verdana.ttf" src-bold="NetSuiteFonts/verdanab.ttf" src-italic="NetSuiteFonts verdanai.ttf" src-bolditalic=" NetSuiteFonts verdanabi.ttf" bytes=" 2" />
                </head>
                <body font-family="russianfont" font-size="7" >${str}</body>
            </pdf>`;

            //log.debug("xml: ", xmlStr)
            xmlStr = xmlStr.replaceAll("&", "&amp;");
            //log.debug("xml: ", xmlStr)
            let renderer = render.create();
            renderer.templateContent = xmlStr;

            var printFile = renderer.renderAsPdf();
        
            response.writeFile({
                file: printFile,
                isInline: false
            })
*/

           
        }

        return { onRequest }
    });