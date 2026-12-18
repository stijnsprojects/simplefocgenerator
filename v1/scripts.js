class SimpleFocGenerator {
    init() {
        this.hideStartup();
        this.hideDownloadWhenOffline();
        this.updateAllArgumentLists();
    }

    hideDownloadWhenOffline() {
        // Opened from the offline ZIP (file://) there is nothing to download.
        if (window.location.protocol === "file:") {
            var download = document.querySelector(".download");
            if (download) {
                download.style.display = "none";
            }
        }
    }

    hideStartup() {
        this.setDisplayByClass("startup", "none");
    }

    setDisplayByClass(className, displayValue) {
        var elements = document.getElementsByClassName(className);
        for (var i = 0; i < elements.length; i++) {
            elements[i].style.display = displayValue;
        }
    }

    setByClassToggle(className, shouldShow, displayValue) {
        this.setDisplayByClass(className, shouldShow ? displayValue : "none");
    }

    isChecked(id) {
        var element = document.getElementById(id);
        return element ? element.checked : false;
    }

    getValue(id) {
        var element = document.getElementById(id);
        return element ? element.value : "";
    }

    updateVar(event, withComma) {
        try {
            var value = event.target.value;
            var id = event.target.id;
            var prefix = withComma ? ", " : "";
            document.querySelector("#var" + id).innerHTML = prefix + value;
            document.querySelector("#var2" + id).innerHTML = prefix + value;
        }
        catch (e) {}
        this.updateAllArgumentLists();
    }

    // Builds a C++ argument list: trailing empty optional arguments are dropped,
    // but empty arguments before a filled one become NOT_SET so that
    // positional constructor arguments do not shift.
    buildArgs(values, required) {
        var lastFilled = -1;
        for (var i = 0; i < values.length; i++) {
            if (values[i].trim() !== "") {
                lastFilled = i;
            }
        }
        if (lastFilled < 0) return "";

        var end = Math.max(required, lastFilled + 1);
        var parts = [];
        for (var k = 0; k < end; k++) {
            parts.push(values[k].trim() === "" ? "NOT_SET" : values[k].trim());
        }
        return parts.join(", ");
    }

    updateArgumentList(className, ids, required) {
        var values = [];
        for (var i = 0; i < ids.length; i++) {
            // "=literal" entries are emitted verbatim (e.g. in1 / 0.01)
            values.push(ids[i].charAt(0) === "=" ? ids[i].substring(1) : this.getValue(ids[i]));
        }
        var text = this.buildArgs(values, required);
        var elements = document.getElementsByClassName(className);
        for (var j = 0; j < elements.length; j++) {
            elements[j].textContent = text;
        }
    }

    updateAllArgumentLists() {
        this.updateArgumentList("arglist-bldcmotor", ["polepairs", "phaseresistance", "kvrating", "inductance", "inductancebldcd"], 1);
        this.updateArgumentList("arglist-steppermotor", ["polepairs", "phaseresistance", "kvrating", "inductanceq", "inductanced"], 1);
        this.updateArgumentList("arglist-driver3pwm", ["pwma", "pwmb", "pwmc", "enable3pwm"], 3);
        this.updateArgumentList("arglist-driver6pwm", ["pwmah", "pwmal", "pwmbh", "pwmbl", "pwmch", "pwmcl", "enable6pwm"], 6);
        this.updateArgumentList("arglist-2pwm4-in1", ["phase1a", "phase1b"], 2);
        this.updateArgumentList("arglist-2pwm4-in2", ["phase2a", "phase2b"], 2);
        this.updateArgumentList("arglist-driver2pwm4", ["pwm1", "=in1", "pwm2", "=in2", "enable2pwm41", "enable2pwm42"], 4);
        this.updateArgumentList("arglist-driver2pwm2", ["pwmphase1", "dirphase1", "pwmphase2", "dirphase2", "enable2pwm21", "enable2pwm22"], 4);
        this.updateArgumentList("arglist-driver4pwm", ["pwm1a", "pwm1b", "pwm2a", "pwm2b", "enable4pwm1", "enable4pwm2"], 4);
        this.updateArgumentList("arglist-encoder", ["a", "b", "ppr", "i"], 3);
        this.updateArgumentList("arglist-hall", ["halla", "hallb", "hallc", "hallpolepairs"], 4);
        this.updateArgumentList("arglist-spi", ["cs", "resspi", "spireg"], 2);
        this.updateArgumentList("arglist-i2c", ["adress", "resi2c", "i2creg", "msbreg"], 4);
        this.updateArgumentList("arglist-analog", ["analogpin", "min", "max"], 3);
        this.updateArgumentList("arglist-pwmsensor", ["pwmpin", "tmin", "tmax"], 3);
        this.updateArgumentList("arglist-inline", ["shunti", "gaini", "currentai", "currentbi", "currentci"], 4);
        this.updateArgumentList("arglist-lowside", ["shuntl", "gainl", "currental", "currentbl", "currentcl"], 4);
        this.updateArgumentList("arglist-inline-shield", ["=0.01", "=50", "currentas", "currentbs"], 4);
    }

    motorcheck() {
    const motorTypes = ["bldc", "stepper", "hybrid"];
    
    motorTypes.forEach(type => {
        this.setDisplayByClass("showon" + type, "none");
        this.setDisplayByClass("hideon" + type, "inline");
    });

    for (const type of motorTypes) {
        if (this.isChecked(type)) {
            this.setDisplayByClass("showon" + type, "inline");
            this.setDisplayByClass("hideon" + type, "none");

            if (type === "stepper" || type === "hybrid") {
                this.setFocModulationSelection(type);
            }

            this.reapplyAlignmentParamVisibility();
            
            // Uncheck any inputs that are now hidden
            motorTypes.forEach(otherType => {
                if (otherType !== type) {
                    this.uncheckHiddenElements("showon" + otherType);
                }
            });
            return;
        }
    }
}

    reapplyAlignmentParamVisibility() {
        var alignmentParams = ["voltagealign", "velocityindex", "sensoroffset", "zeroelectricoffset", "sensordirection"];
        for (var i = 0; i < alignmentParams.length; i++) {
            this.emptycheck(alignmentParams[i]);
        }
    }

    setFocModulationSelection(motorType) {
        this.focmodulationcheck();
    }

    drivercheck() {
        const board = this.getValue("boardselector");
        const isOther = board === "other";
        
        const driveroptions = ["simplefocshield", "simplefocmini", "bg431besc1", "l298n"];
        const pwmoptions = ["3pwm", "6pwm", "2pwm4", "2pwm2", "4pwm"];

        this.setDisplayByClass("showonotherdriverboard", "none");
        driveroptions.forEach(opt => this.setDisplayByClass("showon" + opt, "none"));
        pwmoptions.forEach(opt => this.setDisplayByClass("showon" + opt, "none"));

        if (isOther) {
            this.setDisplayByClass("showonotherdriverboard", "inline");
            
            pwmoptions.forEach(pwm => {
                if (this.isChecked(pwm)) {
                    this.setDisplayByClass("showon" + pwm, "inline");
                }
            });
        }
        else {
            this.uncheckHiddenElements("showonotherdriverboard");
            if (driveroptions.includes(board)) {
                this.setDisplayByClass("showon" + board, "inline");
            }
        }

        this.cleanupHiddenInputs([...driveroptions, ...pwmoptions]);
    }

    sensorcheck() {
        const noneSelected = this.isChecked("nones");
        this.setByClassToggle("showonnones", noneSelected, "inline");
        this.setByClassToggle("showonsensor", !noneSelected, "inline");

        if (noneSelected) {
            this.uncheckHiddenElements("showonsensor");
        }

        const sensoroptions = ["encoder", "halleffect", "analog", "pwm", "blocking", "interrupting"];
        for (var i = 0; i < sensoroptions.length; i++) {
            var isChecked = this.isChecked(sensoroptions[i]);
            this.setByClassToggle("showon" + sensoroptions[i], isChecked, "inline");

            if (!isChecked) {
                this.uncheckHiddenElements("showon" + sensoroptions[i]);
            }
        }

        if (this.isChecked("spi")) {
            const spiValue = this.getValue("spiselector");
            this.setByClassToggle("showonspi", spiValue === "other", "inline");
            this.setByClassToggle("showonas5147", spiValue === "as5147", "inline");
            this.setByClassToggle("showonma730", spiValue === "ma730", "inline");
            
            if (spiValue !== "other") {
                this.uncheckHiddenElements("showonspi");
            }
            if (spiValue !== "as5147") {
                this.uncheckHiddenElements("showonas5147");
            }
            if (spiValue !== "ma730") {
                this.uncheckHiddenElements("showonma730");
            }
        }
        else {
            this.setDisplayByClass("showonma730", "none");
            this.setDisplayByClass("showonas5147", "none");
            this.setDisplayByClass("showonspi", "none");
            
            this.uncheckHiddenElements("showonma730");
            this.uncheckHiddenElements("showonas5147");
            this.uncheckHiddenElements("showonspi");
        }

        if (this.isChecked("i2c")) {
            const i2cValue = this.getValue("i2cselector");
            this.setByClassToggle("showoni2c", i2cValue === "other", "inline");
            this.setByClassToggle("showonas5600", i2cValue === "as5600", "inline");
            this.setByClassToggle("showonas5048", i2cValue === "as5048", "inline");
            this.setByClassToggle("showonanyi2c", true, "inline");
            
            if (i2cValue !== "other") {
                this.uncheckHiddenElements("showoni2c");
            }
            if (i2cValue !== "as5600") {
                this.uncheckHiddenElements("showonas5600");
            }
            if (i2cValue !== "as5048") {
                this.uncheckHiddenElements("showonas5048");
            }
        }
        else {
            this.setDisplayByClass("showonas5048", "none");
            this.setDisplayByClass("showonas5600", "none");
            this.setDisplayByClass("showoni2c", "none");
            this.setDisplayByClass("showonanyi2c", "none");
            
            this.uncheckHiddenElements("showonas5048");
            this.uncheckHiddenElements("showonas5600");
            this.uncheckHiddenElements("showoni2c");
            this.uncheckHiddenElements("showonanyi2c");
        }
    }

    currentsensecheck() {
        const board = this.getValue("currentboardselector");
        const isOther = board === "other";
        const currentOptions = ["simplefocshield", "bg431besc1"];
        const senseMethods = ["nonec", "inline", "lowside"];

        // 1. Global Reset
        this.setByClassToggle("showonothercurrentboard", isOther, "inline");
        currentOptions.forEach(opt => this.setDisplayByClass("showoncurrent" + opt, "none"));
        this.setDisplayByClass("showoninline", "none");
        this.setDisplayByClass("showonlowside", "none");
        this.setDisplayByClass("showonnonec", "none");
        this.setDisplayByClass("showoncurrentsense", "none");

        if (isOther) {
            // --- MANUAL MODE ---
            const noneSelected = this.isChecked("nonec");
            if (noneSelected) {
                this.setDisplayByClass("showonnonec", "inline");
            }
            else if (this.isChecked("inline")) {
                this.setDisplayByClass("showoncurrentsense", "inline");
                this.setDisplayByClass("showoninline", "inline");
            }
            else if (this.isChecked("lowside")) {
                this.setDisplayByClass("showoncurrentsense", "inline");
                this.setDisplayByClass("showonlowside", "inline");
            }
        } else {
            // --- BOARD MODE ---
            // CRITICAL FIX: Uncheck the radio buttons so they don't interfere with the board logic
            senseMethods.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.checked = false;
            });
            this.uncheckHiddenElements("showonothercurrentboard");

            this.setDisplayByClass("showoncurrentsense", "inline");
            this.setDisplayByClass("showoncurrent" + board, "inline");
        }

        this.currentsenseoptionscheck();
    }

    currentsenseoptionscheck() {
        const board = this.getValue("currentboardselector");
        const isOther = board === "other";
        const hasCurrentSense = isOther ? (this.isChecked("inline") || this.isChecked("lowside")) : board !== "other";
        const shouldShow = hasCurrentSense && this.isChecked("skipalign");
        this.setByClassToggle("showonskipalign", shouldShow, "inline");
    }

    motioncontrollercheck() {
        const options = [
            "velocitycontrol", "anglecontrol", "anglenocascadecontrol", 
            "customcontrol", "torquecontrol", "velocityopenloopcontrol", "angleopenloopcontrol"
        ];

        options.forEach(opt => {
            this.setDisplayByClass("showon" + opt, "none");
            this.setDisplayByClass("hideon" + opt, "inline");
        });
        this.setDisplayByClass("showonmotioncontrollers", "none");

        for (const id of options) {
            if (this.isChecked(id)) {
                this.setDisplayByClass("showon" + id, "inline");
                this.setDisplayByClass("hideon" + id, "none");
                
                this.setDisplayByClass("showonmotioncontrollers", "inline");
                
                options.forEach(opt => {
                    if (opt !== id) {
                        this.uncheckHiddenElements("showon" + opt);
                    }
                });
                
                return;
            }
        }
    }

    torquecontrollercheck() {
        const torquecontrolleroptions = ["voltage", "estimatedcurrent", "dccurrent", "foccurrent"];
        for (var i = 0; i < torquecontrolleroptions.length; i++) {
            this.setByClassToggle("showon" + torquecontrolleroptions[i], this.isChecked(torquecontrolleroptions[i]), "inline");
        }
    }

    focmodulationcheck() {
        const focmodulationoptions = ["sinepwm", "trapezoid120", "trapezoid150", "spacevectorpwm"];
        for (var i = 0; i < focmodulationoptions.length; i++) {
            this.setByClassToggle("showon" + focmodulationoptions[i], this.isChecked(focmodulationoptions[i]), "inline");
        }
    }

    commandercheck() {
        this.setByClassToggle("showoncommander", this.isChecked("commander"), "inline");
    }

    monitoringcheck() {
        const isMonitoring = this.isChecked("monitoring");
        this.setByClassToggle("showonmonitoring", isMonitoring, "inline");

        const monitorOptions = ["monitorvariables", "monitordownsample", "monitordecimals", "monitorseparator", "monitorstartchar", "monitorendchar"];
        if (isMonitoring) {
            for (var i = 0; i < monitorOptions.length; i++) {
                this.emptycheck(monitorOptions[i]);
            }
        }
        else {
            for (var j = 0; j < monitorOptions.length; j++) {
                this.setDisplayByClass("showon" + monitorOptions[j], "none");

                this.uncheckHiddenElements("showon" + monitorOptions[j]);
            }
            this.setDisplayByClass("showondisabledebug", "none");
        }

        this.monitoringoptionscheck();
    }

    monitoringoptionscheck() {
        const shouldShow = this.isChecked("monitoring") && this.isChecked("disabledebug");
        this.setByClassToggle("showondisabledebug", shouldShow, "inline");
    }

    uncheckHiddenElements(className) {
        var elements = document.getElementsByClassName(className);
        for (var i = 0; i < elements.length; i++) {
            var inputs = elements[i].querySelectorAll("input[type='radio'], input[type='checkbox']");
            for (var j = 0; j < inputs.length; j++) {
                if (inputs[j].checked) {
                    inputs[j].checked = false;
                    this.setDisplayByClass("showon" + inputs[j].id, "none");
                }
            }
        }
    }

    emptycheck(property) {
        var element = document.getElementById(property);
        var hasValue = element && element.value !== "";
        this.setByClassToggle("showon" + property, hasValue, "inline");
    }

    clearindex() {
        var element = document.getElementById("i");
        if (element) {
            element.value = "";
        }
        this.emptycheck("i");
        this.updateAllArgumentLists();
    }

    copycode() {
        var range = document.createRange();
        range.selectNode(document.getElementById("code"));
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        document.execCommand("copy");
        window.getSelection().removeAllRanges();
    }
}

var simpleFocGenerator = new SimpleFocGenerator();

window.onload = function () {
    simpleFocGenerator.init();
};

function changevar(event) {
    simpleFocGenerator.updateVar(event, false);
}

function changevarwithcomma(event) {
    simpleFocGenerator.updateVar(event, true);
}

function motorcheck() {
    simpleFocGenerator.motorcheck();
}

function drivercheck() {
    simpleFocGenerator.drivercheck();
}

function sensorcheck() {
    simpleFocGenerator.sensorcheck();
}

function currentsensecheck() {
    simpleFocGenerator.currentsensecheck();
}

function currentsenseoptionscheck() {
    simpleFocGenerator.currentsenseoptionscheck();
}

function motioncontrollercheck() {
    simpleFocGenerator.motioncontrollercheck();
}

function torquecontrollercheck() {
    simpleFocGenerator.torquecontrollercheck();
}

function focmodulationcheck() {
    simpleFocGenerator.focmodulationcheck();
}

function commandercheck() {
    simpleFocGenerator.commandercheck();
}

function monitoringcheck() {
    simpleFocGenerator.monitoringcheck();
}

function monitoringoptionscheck() {
    simpleFocGenerator.monitoringoptionscheck();
}

function emptycheck(property) {
    simpleFocGenerator.emptycheck(property);
}

function clearindex() {
    simpleFocGenerator.clearindex();
}

function copycode() {
    simpleFocGenerator.copycode();
}