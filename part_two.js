// Finds a function with the specified name in the class or its superclasses
function findInClass(cls, funcName) {
    if (Object.prototype.hasOwnProperty.call(cls, funcName) && typeof cls[funcName] === 'function') {
        return cls[funcName];
    }

    var supers = cls.superClasses;

    for (var i = 0; i < supers.length; i++) {
        var found = findInClass(supers[i], funcName);
        if (found) {
            return found;
        }
    }
    return undefined;
}

 // Shared by all instances
var instanceBase = {
    call: function (funcName, parameters) {
        var func;
        if (Object.prototype.hasOwnProperty.call(this, funcName) && typeof this[funcName] === 'function') {
            func = this[funcName];
        } else {
            func = findInClass(this.instanceClass, funcName);
        }
        if (!func) {
            throw new Error("Function '" + funcName + "' not found");
        }
        return func.apply(this, parameters || []);
    }
};

// Shared by all class objects, keeps new() out of the classes' own properties so it is not mistaken for a user-defined class function
function reachesClass(cls, target) {
    var supers = cls.superClasses;
    for (var i = 0; i < supers.length; i++) {
        if (supers[i] === target || reachesClass(supers[i], target)) {
            return true;
        }
    }
    return false;
}


// Base class for all classes
var classBase = {
    addSuperClass: function (superClass) {
        if (superClass === this || reachesClass(superClass, this)) {
            throw new Error("Circular inheritance is not allowed");
        }
        this.superClasses.push(superClass);
    },

    new: function () {
        var instance = Object.create(instanceBase);
        Object.defineProperty(instance, 'instanceClass', {
            value: this,
            enumerable: false
        });
        return instance;
    }
};

// Creates a new class with the specified name and list of superclasses
function createClass(ClassName, superClasses) {
    var cls = Object.create(classBase);
    Object.defineProperty(cls, 'ClassName', { value: ClassName, enumerable: false });
    Object.defineProperty(cls, 'superClasses', { value: superClasses ? superClasses.slice() : [], writable: true, enumerable: false });
    return cls;
}

// Exports the createClass function for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = createClass;
}