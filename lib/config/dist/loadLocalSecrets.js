"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadLocalSecrets = void 0;
const promises_1 = require("fs/promises");
const interface_1 = require("./interface");
const loadLocalSecrets = async () => {
    const env = interface_1.secretsSchema.parse(JSON.parse(await (0, promises_1.readFile)('./secrets.json', 'utf-8')));
    return env;
};
exports.loadLocalSecrets = loadLocalSecrets;
