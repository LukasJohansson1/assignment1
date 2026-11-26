
var myObject = require("./part_one.js");
var createClass = require("./part_two.js");

var failures = 0;
function check(label, actual, expected) {
  var ok = actual === expected;
  if (!ok) failures++;
  console.log((ok ? "PASS" : "FAIL") + " - " + label +
    (ok ? "" : " (got " + actual + ", expected " + expected + ")"));
}
function checkThrows(label, fn) {
  var threw = false;
  try { fn(); } catch (e) { threw = true; }
  if (!threw) failures++;
  console.log((threw ? "PASS" : "FAIL") + " - " + label);
}

// ---- Part one: prototypes ----
var obj0 = myObject.create(null);
obj0.func = function (arg) { return "func0: " + arg; };
var obj1 = myObject.create([obj0]);
var obj2 = myObject.create([]);
obj2.func = function (arg) { return "func2: " + arg; };
var obj3 = myObject.create([obj1, obj2]);
check("proto: depth-first, first prototype wins", obj3.call("func", ["hello"]), "func0: hello");

obj0 = myObject.create(null);
obj0.func = function (arg) { return "func0: " + arg; };
obj1 = myObject.create([obj0]);
obj2 = myObject.create([]);
obj3 = myObject.create([obj2, obj1]);
check("proto: searches past empty prototype", obj3.call("func", ["hello"]), "func0: hello");

obj0 = myObject.create(null);
obj0.func = function (arg) { return "func0: " + arg; };
check("proto: receiver's own function", obj0.call("func", ["hello"]), "func0: hello");

obj0 = myObject.create(null);
obj0.func = function () { return this === obj0; };
obj1 = myObject.create([obj0]);
check("proto: 'this' is the receiver", obj1.call("func", []), false);
obj0.func = function () { return this; };
check("proto: receiver passed as this", obj1.call("func", []), obj1);

check("proto: create reachable from created objects",
  typeof myObject.create([]).create, "function");
checkThrows("proto: missing function throws", function () {
  myObject.create([]).call("nope", []);
});

// ---- Part two: classes ----
var class0 = createClass("Class0", null);
class0.func = function (arg) { return "func0: " + arg; };
var class1 = createClass("Class1", [class0]);
var class2 = createClass("Class2", []);
class2.func = function (arg) { return "func2: " + arg; };
var class3 = createClass("Class3", [class1, class2]);
var inst3 = class3.new();
check("class: depth-first, first superclass wins", inst3.call("func", ["hello"]), "func0: hello");

class0 = createClass("Class0", null);
class0.func = function (arg) { return "func0: " + arg; };
class1 = createClass("Class1", [class0]);
class2 = createClass("Class2", []);
class3 = createClass("Class3", [class2, class1]);
inst3 = class3.new();
check("class: searches past empty superclass", inst3.call("func", ["hello"]), "func0: hello");

class0 = createClass("Class0", null);
class0.func = function (arg) { return "func0: " + arg; };
var inst0 = class0.new();
check("class: found in own class", inst0.call("func", ["hello"]), "func0: hello");

inst0.extra = function () { return "extra"; };
check("class: function added directly to instance", inst0.call("extra", []), "extra");
check("class: 'this' is the instance", (function () {
  class0.me = function () { return this; };
  return inst0.call("me", []);
})(), inst0);
checkThrows("class: missing function throws", function () {
  class0.new().call("nope", []);
});

// ---- Circular inheritance ----
var c0 = myObject.create(null);
var c1 = myObject.create([c0]);
checkThrows("circular: prototype cycle rejected", function () { c0.addPrototype(c1); });
checkThrows("circular: self prototype rejected", function () { c0.addPrototype(c0); });
c0.addPrototype(myObject.create([]));
check("circular: valid addPrototype works", c0.prototypes.length, 1);

var k0 = createClass("Class 0", null);
var k1 = createClass("Class 1", [k0]);
checkThrows("circular: superclass cycle rejected", function () { k0.addSuperClass(k1); });
checkThrows("circular: self superclass rejected", function () { k0.addSuperClass(k0); });
k0.addSuperClass(createClass("Other", []));
check("circular: valid addSuperClass works", k0.superClasses.length, 1);

console.log(failures === 0 ? "\nAll tests passed." : "\n" + failures + " test(s) failed.");
process.exitCode = failures === 0 ? 0 : 1;