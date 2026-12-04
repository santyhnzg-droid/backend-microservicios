const postgres = require('postgres');
let client;
function db(){ if(!client) client=postgres(process.env.DATABASE_URL,{ssl:'require',max:5}); return client; }
module.exports=db;
