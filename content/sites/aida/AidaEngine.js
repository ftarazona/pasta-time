/** AidaEngine.js
 * 
 * Last modification on 12/11/2026 by F. TARAZONA
 *  Commenting
 */


class AidaContentStore extends ContentStore {

    getName(content) {
        if(content.objectType === "bill") {
            return "Facture";
        } else if(content.objectType === "reception") {
            return "Réception";
        } else if(content.objectType === "shipping") {
            return "Livraison";
        } else {
            return "Inconnu";
        }
    }

    getSummary(content) {
        if(content.objectType === "bill") {
            const nTransactions = content.transactions.length;
            return `${nTransactions} transactions`;
        } else if(content.objectType === "reception") {
            const nLines = content.lines.length;
            return `${nLines} lignes`;
        } else if(content.objectType === "shipping") {
            const nLines = content.lines.length;
            return `${nLines} lignes`;
        } else {
            return "Illisible";
        }
    }

}

class AidaEngine extends Engine {

    static ContentStoreClass = AidaContentStore;
    static SiteName = "aida";

    static ObjectTypes = {
        "Factures": "bill",
        "Réceptions": "reception",
        "Livraisons": "shipping",
    };


    /** Some observers are needed to detect mode changes and set new
     * paths and plans and new filter for data store. */
    constructor() {
        super();

        this.prevObjectType = null;

        this.observer = new MutationObserver(
            this.checkPage.bind(this)
        );

        this.observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    async init() {
        await super.init();

        await this.loadPaths("general_paths.json")
    }



    /********************/
    /** BUTTON ACTIONS **/
    /********************/

    get addButton()     { return this.fieldSearcher.search("addButton"); }
    get saveButton()    { return this.fieldSearcher.search("saveButton"); }
    get checkButton()   { return this.fieldSearcher.search("checkButton"); }
    get closeButton()   { return this.fieldSearcher.search("closeButton"); }

    new()       { Actions.click(this.addButton); }
    check()     { Actions.click(this.checkButton); }
    save()      { this.check(); Actions.click(this.saveButton); }
    cancel()    { Actions.click(this.closeButton); }



    /**************************/
    /** MODE CHANGE HANDLING **/
    /**************************/

    get objectType() {
        const breadcrumbs = document.querySelectorAll(".s_breadcrumb_step_link");
        const text = breadcrumbs
            ?.item(breadcrumbs.length - 1)
            ?.ariaLabel;
        return AidaEngine.ObjectTypes[text] || null;
    }

    get structureType() {
        const role = document.querySelector(".s_profile_bar_textlink_role");
        if(role?.ariaLabel.includes("Epicerie"))    return "epicerie"
        else if(role?.ariaLabel.includes("CD"))     return "aa"
        else return null;
    }

    async checkPage() {
        const objectType = this.objectType;
        if(objectType === this.prevObjectType) return;

        this.prevObjectType = objectType;

        if(objectType === "bill") {
            const structureType = this.structureType;

            if(structureType === "epicerie") {

                await this.loadPlan("bill_es_plan.json");
                await this.loadPaths("bill_es_paths.json");

            } else if(structureType === "aa") {

                await this.loadPlan("bill_aa_plan.json");
                await this.loadPaths("bill_aa_paths.json");

            }

        } else if(objectType === "reception") {

            await this.loadPlan("reception_plan.json");
            await this.loadPaths("reception_paths.json");

        } else if(objectType === "shipping") {

            await this.loadPlan("shipping_plan.json");
            await this.loadPaths("shipping_paths.json");

        }

        await this.data.filter(objectType);
    }
}

const engine = new AidaEngine;
engine.init();
