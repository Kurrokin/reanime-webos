'use strict';
const Service = require('webos-service');
const service = new Service(require('./package.json').name, null, {idleTimer: 50});
const {read} = require('./pages');
service.register('read', message => {
  read(message.payload).then(result => message.respond({returnValue:true, result}),
    err => message.respond({returnValue:false,errorCode:1,errorText:err.message}));
});
