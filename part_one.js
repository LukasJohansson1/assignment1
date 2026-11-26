
// Finds a function with the specified name in the object or its prototypes
function findFunction(obj, funcName) {
    if (Object.prototype.hasOwnProperty.call(obj, funcName) && typeof obj[funcName] === 'function') {
        return obj[funcName];
    }   

    var protos = obj.prototypes || [];

    for (var i = 0; i < protos.length; i++) {
        var found = findFunction(protos[i], funcName);
        if (found) {
            return found;
        }
    }
    return undefined;
}

// Checks if the target object is reachable from the given object through its prototypes
function reaches (obj, target) {
    var protos = obj.prototypes || [];
    for (var i = 0; i < protos.length; i++) {
        if (protos[i] === target || reaches(protos[i], target)) {
            return true;
        }
    }
    return false;
}

// Creates a new object with the specified list of prototypes
var myObject = {
    create:function(prototypeList) {
        var obj = Object.create(myObject);
        Object.defineProperty(obj, 'prototypes', {
            value: prototypeList ? prototypeList.slice() : [],
            writable: true,
            enumerable: false,
        });
        return obj;
    },
// Adds a prototype to the object, ensuring no cycles are created
    addPrototype: function(proto) {
        if (proto === this || reaches (proto, this)) {
            throw new Error("Cannot add prototype: would create a cycle.");
        }
        this.prototypes.push(proto);
    },

    // Calls a function by name with the provided parameters, searching through the object and its prototypes
    call: function (funcName, parameters) {
        var func = findFunction(this, funcName);
        if (!func) {
            throw new Error("Function " + funcName + "not found");
        }
        return func.apply(this, parameters);
    }
}

// Defines the 'prototypes' property on myObject, which is an array of prototypes
Object.defineProperty(myObject, 'prototypes', {
    value: [],
    writable: true,
    enumerable: false,
});

// Exports the myObject for use in Node.js environments
if (typeof module !== "undefined") {
    module.exports = myObject;
}